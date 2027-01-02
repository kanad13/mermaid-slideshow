/**
 * Vite/Rollup build plugin that inspects the exact `node_modules` packages bundled into browser
 * chunks and emits a deterministic `THIRD-PARTY-LICENSES.txt` file containing each package's
 * license metadata, upstream repository URL, license text, and any bundled `NOTICE` file.
 */
import fs from 'node:fs';
import path from 'node:path';

const LICENSE_FILE_RE = /^(licen[cs]e|copying)(\.(md|markdown|txt))?$/i;
const NOTICE_FILE_RE = /^notice(\.(md|markdown|txt))?$/i;
const SEPARATOR = '='.repeat(80);

function normalizeRepoUrl(pkg) {
  const raw = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url;
  if (raw && typeof raw === 'string') {
    let url = raw.trim().replace(/^git\+/, '').replace(/\.git$/, '');
    if (url.startsWith('github:')) {
      url = `https://github.com/${url.slice('github:'.length)}`;
    } else if (url.startsWith('git://github.com/')) {
      url = `https://github.com/${url.slice('git://github.com/'.length)}`;
    } else if (url.startsWith('ssh://git@github.com/')) {
      url = `https://github.com/${url.slice('ssh://git@github.com/'.length)}`;
    } else if (/^[\w.-]+\/[\w.-]+$/.test(url)) {
      url = `https://github.com/${url}`;
    }
    return url;
  }
  return typeof pkg.homepage === 'string' ? pkg.homepage.trim() : '';
}

function resolveLicenseIdentifier(pkg, licenseText) {
  if (typeof pkg.license === 'string' && pkg.license.trim()) {
    return pkg.license.trim();
  }
  if (pkg.license && typeof pkg.license === 'object' && typeof pkg.license.type === 'string') {
    return pkg.license.type.trim();
  }
  if (Array.isArray(pkg.licenses) && pkg.licenses.length > 0) {
    const types = pkg.licenses
      .map((entry) => (typeof entry === 'string' ? entry : entry?.type))
      .filter(Boolean);
    if (types.length > 0) {
      return types.join(' OR ');
    }
  }
  if (licenseText) {
    const firstLine = licenseText.split('\n')[0].trim();
    if (/^(the\s+)?mit\s+license\b/i.test(firstLine)) {
      return 'MIT';
    }
    if (/^isc\s+license\b/i.test(firstLine)) {
      return 'ISC';
    }
    if (/^apache\s+license/i.test(firstLine)) {
      return 'Apache-2.0';
    }
  }
  return '';
}

function findEnclosingPackageDir(modulePath) {
  let dir = path.dirname(modulePath);
  while (dir && dir !== path.dirname(dir)) {
    const pkgPath = path.join(dir, 'package.json');
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (typeof pkg.name === 'string' && typeof pkg.version === 'string') {
          return { dir, pkg };
        }
      } catch {
        // Ignore non-manifest JSON files inside package subdirectories.
      }
    }
    if (path.basename(dir) === 'node_modules') {
      break;
    }
    dir = path.dirname(dir);
  }
  return null;
}

function readMatchingFile(dir, pattern) {
  const entries = fs.readdirSync(dir).sort();
  const match = entries.find((name) => pattern.test(name));
  if (!match) {
    return '';
  }
  const fullPath = path.join(dir, match);
  if (!fs.statSync(fullPath).isFile()) {
    return '';
  }
  return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n').trim();
}

export function generateThirdPartyLicenses() {
  return {
    name: 'generate-third-party-licenses',
    apply: 'build',
    generateBundle(_options, bundle) {
      const packages = new Map();

      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') {
          continue;
        }
        for (const moduleId of Object.keys(output.modules)) {
          if (moduleId.startsWith('\0')) {
            continue;
          }
          const cleanPath = moduleId.split('?')[0].split('#')[0];
          if (!cleanPath.includes(`${path.sep}node_modules${path.sep}`) && !cleanPath.includes('/node_modules/')) {
            continue;
          }
          const found = findEnclosingPackageDir(cleanPath);
          if (!found) {
            continue;
          }
          const key = `${found.pkg.name}@${found.pkg.version}`;
          if (packages.has(key)) {
            continue;
          }
          const licenseText = readMatchingFile(found.dir, LICENSE_FILE_RE);
          const noticeText = readMatchingFile(found.dir, NOTICE_FILE_RE);
          const license = resolveLicenseIdentifier(found.pkg, licenseText);
          if (!license && !licenseText) {
            throw new Error(`Bundled package ${key} has neither a license field nor a LICENSE file.`);
          }
          packages.set(key, {
            name: found.pkg.name,
            version: found.pkg.version,
            license: license || 'See license text below',
            sourceUrl: normalizeRepoUrl(found.pkg),
            licenseText,
            noticeText,
          });
        }
      }

      if (packages.size === 0) {
        throw new Error('Expected bundled third-party packages, but none were detected.');
      }

      const sorted = Array.from(packages.values()).sort((a, b) =>
        a.name === b.name ? a.version.localeCompare(b.version) : a.name.localeCompare(b.name)
      );

      const header = [
        'Mermaid Slides — Third-Party Open-Source Licenses',
        '',
        'This file lists the third-party open-source packages bundled into this build of',
        'Mermaid Slides, generated automatically from the Rollup bundle graph.',
        '',
        'Packages licensed under weak-copyleft or dual licenses (such as elkjs under',
        'EPL-2.0 OR GPL-3.0-or-later) are bundled unmodified; their upstream source',
        'repositories are listed in the Source field of each entry below.',
        '',
        `Total bundled third-party packages: ${sorted.length}`,
      ].join('\n');

      const sections = sorted.map((entry) => {
        const lines = [
          SEPARATOR,
          `Package: ${entry.name}@${entry.version}`,
          `License: ${entry.license}`,
        ];
        if (entry.sourceUrl) {
          lines.push(`Source:  ${entry.sourceUrl}`);
        }
        lines.push('');
        if (entry.licenseText) {
          lines.push(entry.licenseText);
        } else {
          lines.push(`Licensed under ${entry.license} (no separate LICENSE file included in package).`);
        }
        if (entry.noticeText) {
          lines.push('', '--- NOTICE ---', '', entry.noticeText);
        }
        return lines.join('\n');
      });

      this.emitFile({
        type: 'asset',
        fileName: 'THIRD-PARTY-LICENSES.txt',
        source: `${header}\n\n${sections.join('\n\n')}\n`,
      });
    },
  };
}
