/**
 * Pins the coverage scope and thresholds, so coverage cannot drop without a reviewed change here.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import createViteConfig from '../config/vite.config.js';

function coverageConfig() {
    const config = createViteConfig({ command: 'serve', mode: 'test' });
    return config.test?.coverage;
}

test('coverage includes every executable source file, including untested files', () => {
    const coverage = coverageConfig();

    assert.equal(coverage?.provider, 'v8');
    assert.equal(coverage?.all, true);
    assert.deepEqual(coverage?.include, ['src/**/*.{ts,tsx}']);
    assert.deepEqual(coverage?.exclude, [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/__tests__/**',
        'src/test/**',
        'src/types/**',
    ]);
});

test('coverage thresholds preserve the measured all-source baseline', () => {
    assert.deepEqual(coverageConfig()?.thresholds, {
        statements: 79.16,
        branches: 81.86,
        functions: 73.25,
        lines: 79.16,
    });
});
