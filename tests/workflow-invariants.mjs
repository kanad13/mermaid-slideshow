/**
 * Verifies CI supply-chain pinning, Node version alignment between `.nvmrc` and `package.json`,
 * and the release-tag validator (`scripts/validate-release-tag.cjs`) against a real Git fixture.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workflow = readFileSync(
  join(repositoryRoot, '.github/workflows/deploy.yml'),
  'utf8'
);
const releaseValidator = join(repositoryRoot, 'scripts/validate-release-tag.cjs');

test('Node version in .nvmrc matches package.json engines.node floor', () => {
  const packageJson = JSON.parse(
    readFileSync(join(repositoryRoot, 'package.json'), 'utf8')
  );
  const nvmrc = readFileSync(join(repositoryRoot, '.nvmrc'), 'utf8').trim();

  assert.equal(
    packageJson.engines.node,
    `>=${nvmrc}`,
    '.nvmrc must match engines.node'
  );
});

test('third-party workflow actions are pinned to commit SHAs with version comments', () => {
  const actionReferences = [
    ...workflow.matchAll(/^\s+-?\s*uses:\s*(\S+)(?:\s+#\s*(\S+))?$/gm),
  ];

  assert.ok(actionReferences.length > 0, 'Expected the workflow to use actions');
  for (const [, reference, versionComment] of actionReferences) {
    assert.match(
      reference,
      /@[0-9a-f]{40}$/i,
      `${reference} is not pinned to a commit SHA`
    );
    assert.match(
      versionComment ?? '',
      /^v\d/,
      `${reference} is missing its release tag comment`
    );
  }
});

const fixtureRoot = mkdtempSync(join(tmpdir(), 'mermaid-slides-release-'));
let mainCommit;
let featureCommit;

function git(...args) {
  return execFileSync('git', args, { cwd: fixtureRoot, encoding: 'utf8' }).trim();
}

function runReleaseValidator(overrides = {}) {
  return spawnSync(process.execPath, [releaseValidator], {
    cwd: fixtureRoot,
    encoding: 'utf8',
    env: {
      ...process.env,
      GITHUB_REF_TYPE: 'tag',
      GITHUB_REF_NAME: 'v1.2.1',
      GITHUB_SHA: mainCommit,
      GITHUB_OUTPUT: '',
      ...overrides,
    },
  });
}

before(() => {
  git('init', '--initial-branch=main');
  git('config', 'user.name', 'Workflow Test');
  git('config', 'user.email', 'workflow@example.com');
  writeFileSync(join(fixtureRoot, 'package.json'), '{"version":"1.2.1"}\n');
  git('add', 'package.json');
  git('commit', '-m', 'initial');
  mainCommit = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', mainCommit);
  git('switch', '--quiet', '-c', 'feature');
  writeFileSync(join(fixtureRoot, 'feature.txt'), 'feature\n');
  git('add', 'feature.txt');
  git('commit', '-m', 'feature');
  featureCommit = git('rev-parse', 'HEAD');
});

after(() => rmSync(fixtureRoot, { recursive: true, force: true }));

test('release validator accepts a matching tag on main history', () => {
  const outputPath = join(fixtureRoot, 'github-output');
  const result = runReleaseValidator({ GITHUB_OUTPUT: outputPath });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Validated release v1\.2\.1/);
  assert.equal(readFileSync(outputPath, 'utf8'), 'version=1.2.1\n');
});

test('release validator rejects a tag that does not match package.json', () => {
  const result = runReleaseValidator({ GITHUB_REF_NAME: 'v1.2.2' });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /must match package\.json version 1\.2\.1/);
});

test('release validator rejects a commit outside main history', () => {
  const result = runReleaseValidator({ GITHUB_SHA: featureCommit });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /does not belong to main history/);
});
