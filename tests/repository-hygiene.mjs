/**
 * Rejects sync-conflict copies such as `Editor 2.tsx` or `assets 2/`. File-sync tools create them
 * beside the original; a copy that Vite, Knip, or the docs validator picks up silently forks the code.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// A path segment that ends in a space and a number, optionally followed by an extension.
const SYNC_COPY = /(^|\/)[^/]* \d+(\.[^./]+)?(\/|$)/;

test('the repository holds no sync-conflict copies', () => {
  const files = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard'],
    { cwd: repositoryRoot, encoding: 'utf8' }
  )
    .split('\n')
    .filter(Boolean);

  assert.deepEqual(
    files.filter((file) => SYNC_COPY.test(file)),
    []
  );
});

test('the pattern catches file and folder copies but not ordinary names', () => {
  for (const copy of [
    'src/Editor 2.tsx',
    'public/examples/assets 2/a.jpg',
    'README 3.md',
  ]) {
    assert.match(copy, SYNC_COPY, copy);
  }
  for (const name of [
    'public/examples/assets/320×213-pixels.jpg',
    'src/utils/mermaidParser.ts',
    'docs/ADR 2024 notes',
  ]) {
    assert.doesNotMatch(name, SYNC_COPY, name);
  }
});
