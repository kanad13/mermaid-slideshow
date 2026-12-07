/**
 * Pins the Knip configuration, so nobody widens an ignore list to silence unused-code findings.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('Knip analyzes every real runtime, tool, validation, and test entry point', () => {
    const config = JSON.parse(
        readFileSync(join(repositoryRoot, 'config/knip.json'), 'utf8'),
    );

    assert.deepEqual(config, {
        $schema: 'https://unpkg.com/knip@6/schema.json',
        entry: [
            'config/*.config.js',
            // Playwright's globalTeardown, which Knip does not resolve from a config outside the root.
            'config/playwright-docker-teardown.js',
            'tests/*.mjs',
            'public/offline-template/start-server.js',
        ],
        project: [
            'src/**/*.{ts,tsx}',
            'src/**/*.css',
            'config/**/*.js',
            'scripts/**/*.{cjs,js}',
            'tests/**/*.mjs',
        ],
        // External tools installed outside npm: actionlint for workflows, Poppler for PDF tests.
        ignoreBinaries: ['actionlint', 'pdftoppm'],
        treatConfigHintsAsErrors: true,
    });
});
