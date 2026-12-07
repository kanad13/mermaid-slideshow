/**
 * Pins the npm command contract that docs/TESTING.md documents, so a renamed or dropped gate fails here
 * instead of silently leaving validate:all.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(
    readFileSync(join(repositoryRoot, 'package.json'), 'utf8'),
);
const scripts = packageJson.scripts;

test('canonical commands use the configured unit and build tools', () => {
    assert.equal(scripts['test:unit'], 'vitest run --config config/vite.config.js');
    assert.equal(scripts['build:all'], 'npm run build && npm run build:offline');
    assert.equal(scripts['test:commands'], 'node --test tests/package-scripts.mjs');
    assert.equal(
        scripts['test:docs'],
        'node --test tests/documentation-integrity.mjs && node scripts/validate-documentation.cjs',
    );
    assert.equal(
        scripts['test:coverage'],
        'node --test tests/coverage-config.mjs && vitest run --config config/vite.config.js --coverage',
    );
    assert.equal(
        scripts['test:dead-code'],
        'node --test tests/knip-config.mjs && knip --config config/knip.json',
    );
    assert.equal(scripts['test:fixtures'], 'node --test tests/fixture-deck.mjs');
    assert.equal(scripts['test:hygiene'], 'node --test tests/repository-hygiene.mjs');
    assert.equal(scripts['test:server'], 'node --test tests/offline-server.mjs');
    assert.equal(
        scripts['test:browser'],
        'playwright test --config config/playwright.config.js',
    );
    assert.equal(
        scripts['test:docker'],
        'npm run build:offline && PLAYWRIGHT_DOCKER=1 playwright test --config config/playwright.config.js --project docker',
    );
    assert.equal(scripts['test:ui'], undefined, 'the Vitest UI package is not installed');
    assert.equal(scripts['test:run'], undefined, 'test:run was replaced by test:unit');
});

test('validate:all runs every configured gate and builds before artifact and browser checks', () => {
    const expectedCommands = [
        'npm run typecheck',
        'npm run lint',
        'npm run test:unit',
        'npm run test:coverage',
        'npm run test:commands',
        'npm run test:hygiene',
        'npm run test:fixtures',
        'npm run test:server',
        'npm run test:docs',
        'npm run test:dead-code',
        'npm run test:workflows',
        'npm run build:all',
        'npm run validate:compatibility',
        'npm run test:browser',
    ];

    assert.equal(scripts['validate:all'], expectedCommands.join(' && '));
});
