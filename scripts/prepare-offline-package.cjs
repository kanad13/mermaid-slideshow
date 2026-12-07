#!/usr/bin/env node
/**
 * Completes `offline-package/` after the Vite offline build: copies the launchers, the package README,
 * and the bundled examples, marks the Node launcher as CommonJS, and normalizes file modes. The result
 * is what the release zip and the Docker image ship.
 */

const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..');
const offlineDir = path.join(sourceDir, 'offline-package');

// Files to copy to the offline package
const filesToCopy = [
  { src: 'public/favicon.ico', dest: 'favicon.ico' },
  { src: 'public/offline-template/start-server.py', dest: 'start-server.py' },
  { src: 'public/offline-template/start-server.js', dest: 'start-server.js' },
  { src: 'public/offline-template/start-server.sh', dest: 'start-server.sh' },
  { src: 'public/offline-template/start-server.bat', dest: 'start-server.bat' },
  { src: 'public/offline-template/README.md', dest: 'README.md' },
];

// Directories to copy
const dirsToCopy = [{ src: 'public/examples', dest: 'examples' }];

console.log('📦 Preparing offline package...');

// Copy files
filesToCopy.forEach(({ src, dest }) => {
  const srcPath = path.join(sourceDir, src);
  const destPath = path.join(offlineDir, dest);

  if (fs.existsSync(srcPath)) {
    console.log(`📄 Copying ${src} → ${dest}`);
    fs.copyFileSync(srcPath, destPath);
  } else {
    console.warn(`⚠️  Source file not found: ${src}`);
  }
});

// Copy directories
dirsToCopy.forEach(({ src, dest }) => {
  const srcPath = path.join(sourceDir, src);
  const destPath = path.join(offlineDir, dest);

  if (fs.existsSync(srcPath)) {
    console.log(`📁 Copying directory ${src} → ${dest}`);
    copyDir(srcPath, destPath);
  } else {
    console.warn(`⚠️  Source directory not found: ${src}`);
  }
});

// The Node launcher is CommonJS. Without this marker, Node treats it as an ES module whenever the
// package is extracted below a folder whose package.json declares "type": "module".
fs.writeFileSync(
  path.join(offlineDir, 'package.json'),
  `${JSON.stringify({ private: true, type: 'commonjs' }, null, 2)}\n`
);

// Git records only 644 and 755, but a working copy can hold owner-only files (for example after a
// sync tool rewrites them). Normalize modes so the zip and the Docker image, which serves as a
// non-root user, can read every file.
normalizeModes(offlineDir);

console.log('✅ Offline package prepared successfully!');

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

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const items = fs.readdirSync(src);

  for (const item of items) {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);

    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}
