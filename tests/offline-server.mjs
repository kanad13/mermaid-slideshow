/**
 * Starts the real Node offline launcher from a temporary package and sends normal and hostile HTTP
 * requests, so path containment is proven over the network rather than by inspecting code.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { request } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = 'outside-the-package';

let workspace;
let server;
let port;

const freePort = () =>
  new Promise((resolvePort, reject) => {
    const probe = createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port: chosen } = probe.address();
      probe.close(() => resolvePort(chosen));
    });
  });

/** Sends the path exactly as written; Node's http client does not normalize dot segments. */
const get = (path) =>
  new Promise((resolveResponse, reject) => {
    const outgoing = request(
      { host: '127.0.0.1', port, path, method: 'GET' },
      (response) => {
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          body += chunk;
        });
        response.on('end', () =>
          resolveResponse({ status: response.statusCode, body })
        );
      }
    );
    outgoing.on('error', reject);
    outgoing.end();
  });

before(async () => {
  workspace = mkdtempSync(join(tmpdir(), 'mermaid-slides-server-'));
  const packageRoot = join(workspace, 'package');
  mkdirSync(join(packageRoot, 'assets'), { recursive: true });
  copyFileSync(
    join(repositoryRoot, 'public/offline-template/start-server.js'),
    join(packageRoot, 'start-server.js')
  );
  writeFileSync(
    join(packageRoot, 'index.html'),
    '<title>Mermaid Slides</title>'
  );
  writeFileSync(join(packageRoot, 'assets', 'app.js'), 'console.log("app");');
  writeFileSync(join(workspace, 'secret.txt'), SECRET);

  port = await freePort();
  server = spawn(
    process.execPath,
    ['start-server.js', '--port', String(port), '--no-browser'],
    {
      cwd: packageRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    }
  );
  await new Promise((resolveStart, reject) => {
    server.once('exit', (code) =>
      reject(new Error(`launcher exited with ${code}`))
    );
    server.stdout.on('data', (chunk) => {
      if (String(chunk).includes('Server running')) {
        resolveStart();
      }
    });
  });
});

after(() => {
  server?.kill();
  rmSync(workspace, { recursive: true, force: true });
});

test('serves the application and its assets', async () => {
  assert.equal((await get('/')).status, 200);
  assert.match((await get('/')).body, /Mermaid Slides/);
  assert.equal((await get('/assets/app.js')).status, 200);
});

test('ignores query strings and fragments when locating files', async () => {
  const response = await get('/assets/app.js?v=1');
  assert.equal(response.status, 200);
  assert.match(response.body, /app/);
});

test('never serves files outside the package', async () => {
  for (const path of [
    '/../secret.txt',
    '/assets/../../secret.txt',
    '/..%2fsecret.txt',
    '/%2e%2e/secret.txt',
    '/assets/%2e%2e%2f%2e%2e%2fsecret.txt',
    '/..\\secret.txt',
  ]) {
    const response = await get(path);
    assert.notEqual(response.status, 200, path);
    assert.doesNotMatch(response.body, new RegExp(SECRET), path);
  }
});

test('answers malformed and missing paths without crashing', async () => {
  assert.equal((await get('/%E0%A4%A')).status, 400);
  assert.equal((await get('/missing.js')).status, 404);
  assert.equal((await get('/assets/')).status, 404);
  assert.equal((await get('/index.html%00.js')).status, 404);
  assert.equal((await get('/')).status, 200, 'server still running');
});
