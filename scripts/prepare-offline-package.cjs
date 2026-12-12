#!/usr/bin/env node
/**
 * Completes `offline-package/` after the Vite offline build: copies the launchers and offline README
 * from `offline-template/`, writes a CommonJS package marker for the Node launcher, and normalizes
 * file permissions so the release zip and non-root Docker image can read every file.
 */

const fs = require('node:fs');
const path = require('node:path');

const sourceDir = path.join(__dirname, '..');
const templateDir = path.join(sourceDir, 'offline-template');
const offlineDir = path.join(sourceDir, 'offline-package');

// Vite already copies `public/` (icons, previews, examples, test fixtures) into `offline-package/`.
// Only the standalone launchers and offline README live outside `public/` so they never ship in `dist/`.
const filesToCopy = [
  'start-server.py',
  'start-server.js',
  'start-server.sh',
  'start-server.bat',
  'README.md',
];

for (const file of filesToCopy) {
  const srcPath = path.join(templateDir, file);
  const destPath = path.join(offlineDir, file);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing offline template file: ${srcPath}`);
  }
  fs.copyFileSync(srcPath, destPath);
}

// The Node launcher is CommonJS. Without this marker, Node treats it as an ES module whenever the
// package is extracted below a folder whose package.json declares "type": "module".
fs.writeFileSync(
  path.join(offlineDir, 'package.json'),
  `${JSON.stringify({ private: true, type: 'commonjs' }, null, 2)}\n`
);

// Git records only 644 and 755, but a working copy can hold owner-only files. Normalize modes so the
// zip and the Docker image, which serves as a non-root user, can read every file.
normalizeModes(offlineDir);

function normalizeModes(dir) {
  fs.chmodSync(dir, 0o755);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      normalizeModes(entryPath);
    } else {
      fs.chmodSync(entryPath, /\.(sh|py)$/.test(entry.name) ? 0o755 : 0o644);
    }
  }
}
