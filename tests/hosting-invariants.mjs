/**
 * Validates Cloudflare Workers Static Assets configuration (`wrangler.jsonc`),
 * HTTP header rules (`public/_headers`), `dist/404.html`, and ensures Cloudflare-only
 * files never leak into `offline-package/`.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseJsonc(text) {
  return JSON.parse(text.replace(/^\s*\/\/.*$/gm, ''));
}

function parseHeaders(text) {
  const rules = [];
  let current = null;
  for (const [index, rawLine] of text.split(/\r?\n/).entries()) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!/^[ \t]/.test(rawLine)) {
      current = { pattern: trimmed, headers: new Map(), detaches: [] };
      rules.push(current);
      continue;
    }
    assert.ok(current, `_headers line ${index + 1}: header without a path pattern`);
    if (trimmed.startsWith('!')) {
      assert.ok(
        trimmed.startsWith('! ') && trimmed.slice(2).trim().length > 0,
        `_headers line ${index + 1}: detach rule must use "! Header-Name"`
      );
      current.detaches.push(trimmed.slice(2).trim().toLowerCase());
      continue;
    }
    const colon = trimmed.indexOf(':');
    assert.ok(colon > 0, `_headers line ${index + 1}: expected "Header-Name: value"`);
    const name = trimmed.slice(0, colon).trim().toLowerCase();
    const value = trimmed.slice(colon + 1).trim();
    const prev = current.headers.get(name);
    current.headers.set(name, prev ? `${prev}, ${value}` : value);
  }
  return rules;
}

test('wrangler.jsonc declares a static-only Worker for mermaid-slides.com', () => {
  const wrangler = parseJsonc(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
  assert.equal(wrangler.name, 'mermaid-slides');
  assert.equal(wrangler.main, undefined);
  assert.equal(wrangler.workers_dev, false);
  assert.equal(wrangler.preview_urls, false);
  assert.equal(wrangler.assets?.directory, './dist');
  assert.equal(wrangler.assets?.html_handling, 'auto-trailing-slash');
  assert.equal(wrangler.assets?.not_found_handling, '404-page');
  assert.ok(
    Array.isArray(wrangler.routes) &&
      wrangler.routes.some((r) => r.pattern === 'mermaid-slides.com' && r.custom_domain === true),
    'wrangler.jsonc must bind custom_domain mermaid-slides.com'
  );
});

test('public/_headers defines valid security headers and scopes immutable cache to /assets/*', () => {
  const rules = parseHeaders(fs.readFileSync(path.join(root, 'public/_headers'), 'utf8'));
  const rootRule = rules.find((r) => r.pattern === '/*');
  assert.ok(rootRule, 'public/_headers must include a /* rule');
  assert.equal(rootRule.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(rootRule.headers.get('x-frame-options'), 'DENY');
  assert.equal(rootRule.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(rootRule.headers.get('content-signal'), 'search=yes, ai-input=yes, ai-train=yes');
  assert.equal(rootRule.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
  assert.ok((rootRule.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"));
  assert.ok(!(rootRule.headers.get('cache-control') || '').includes('immutable'));

  const assetsRule = rules.find((r) => r.pattern === '/assets/*');
  assert.ok(assetsRule, 'public/_headers must include /assets/* rule');
  assert.equal(assetsRule.headers.get('cache-control'), 'public, max-age=31536000, immutable');

  const licensesRule = rules.find((r) => r.pattern === '/THIRD-PARTY-LICENSES.txt');
  assert.ok(licensesRule, 'public/_headers must include /THIRD-PARTY-LICENSES.txt rule');
  assert.equal(licensesRule.headers.get('content-type'), 'text/plain; charset=utf-8');
});

test('public/robots.txt declares Content-Signal matching HTTP headers', () => {
  const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf8');
  assert.ok(
    robots.includes('Content-Signal: search=yes, ai-input=yes, ai-train=yes'),
    'public/robots.txt must declare Content-Signal: search=yes, ai-input=yes, ai-train=yes'
  );
});

test('dist includes Cloudflare artifacts and offline-package strips them', () => {
  assert.ok(fs.existsSync(path.join(root, 'dist/_headers')), 'dist/_headers must exist');
  assert.ok(fs.existsSync(path.join(root, 'dist/.assetsignore')), 'dist/.assetsignore must exist');
  const notFound = fs.readFileSync(path.join(root, 'dist/404.html'), 'utf8');
  assert.ok(notFound.includes('Page not found'), 'dist/404.html must contain Page not found');
  assert.ok(notFound.includes('noindex'), 'dist/404.html must declare noindex');
  assert.ok(!fs.existsSync(path.join(root, 'offline-package/_headers')), 'offline-package/_headers must be stripped');
  assert.ok(!fs.existsSync(path.join(root, 'offline-package/.assetsignore')), 'offline-package/.assetsignore must be stripped');
});

test('dist and offline-package ship complete third-party and MIT license notices', () => {
  const distLicensesPath = path.join(root, 'dist/THIRD-PARTY-LICENSES.txt');
  const offlineLicensesPath = path.join(root, 'offline-package/THIRD-PARTY-LICENSES.txt');
  assert.ok(fs.existsSync(distLicensesPath), 'dist/THIRD-PARTY-LICENSES.txt must exist');
  assert.ok(fs.existsSync(offlineLicensesPath), 'offline-package/THIRD-PARTY-LICENSES.txt must exist');

  const distLicenses = fs.readFileSync(distLicensesPath, 'utf8');
  const offlineLicenses = fs.readFileSync(offlineLicensesPath, 'utf8');
  assert.equal(offlineLicenses, distLicenses, 'web and offline license notices must match');

  for (const pkg of [
    'react@',
    'mermaid@',
    'pptxgenjs@',
    'lucide-react@',
    'elkjs@',
    'dompurify@',
    'chevrotain@',
    'khroma@',
    'es-toolkit@',
    'jszip@',
  ]) {
    assert.ok(distLicenses.includes(`Package: ${pkg}`), `THIRD-PARTY-LICENSES.txt must include ${pkg}`);
  }

  assert.ok(
    distLicenses.includes('Source:  https://github.com/kieler/elkjs'),
    'THIRD-PARTY-LICENSES.txt must include upstream source URL for elkjs (EPL-2.0)'
  );
  assert.ok(
    distLicenses.includes('Eclipse Public License - v 2.0'),
    'THIRD-PARTY-LICENSES.txt must include EPL-2.0 license text for elkjs'
  );
  assert.ok(
    distLicenses.includes('--- NOTICE ---'),
    'THIRD-PARTY-LICENSES.txt must preserve bundled NOTICE files'
  );
  assert.ok(
    !distLicenses.includes('Package: image-size@'),
    'THIRD-PARTY-LICENSES.txt must exclude Node-only packages not bundled for browsers'
  );

  const rootLicense = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  const offlineLicensePath = path.join(root, 'offline-package/LICENSE');
  assert.ok(fs.existsSync(offlineLicensePath), 'offline-package/LICENSE must exist');
  assert.equal(fs.readFileSync(offlineLicensePath, 'utf8'), rootLicense, 'offline-package/LICENSE must match root LICENSE');
});
