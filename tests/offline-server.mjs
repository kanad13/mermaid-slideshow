/**
 * Starts each real offline launcher (Node and Python) from a temporary package and sends normal and
 * hostile HTTP requests, so path containment and the loopback-only default are proven over the
 * network rather than by inspecting code.
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { request } from 'node:http';
import { connect, createServer } from 'node:net';
import { networkInterfaces, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SECRET = 'outside-the-package';
const hasPython =
  spawnSync('python3', ['--version'], { stdio: 'ignore' }).status === 0;

const LAUNCHERS = [
  {
    name: 'Node launcher',
    file: 'start-server.js',
    command: process.execPath,
    available: true,
  },
  {
    name: 'Python launcher',
    file: 'start-server.py',
    command: 'python3',
    available: hasPython,
  },
];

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
const get = (port, path) =>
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
          resolveResponse({
            status: response.statusCode,
            type: response.headers['content-type'],
            body,
          })
        );
      }
    );
    outgoing.on('error', reject);
    outgoing.end();
  });

/** Resolves true when a TCP connection to host:port succeeds, false when it is refused. */
const canConnect = (host, port) =>
  new Promise((resolveConnect) => {
    const socket = connect({ host, port });
    socket.setTimeout(2000);
    socket.once('connect', () => {
      socket.destroy();
      resolveConnect(true);
    });
    socket.once('error', () => resolveConnect(false));
    socket.once('timeout', () => {
      socket.destroy();
      resolveConnect(false);
    });
  });

const externalAddress = () =>
  Object.values(networkInterfaces())
    .flat()
    .find((entry) => entry && entry.family === 'IPv4' && !entry.internal)
    ?.address;

for (const launcher of LAUNCHERS) {
  describe(
    launcher.name,
    { skip: !launcher.available && 'python3 is not installed' },
    () => {
      let workspace;
      let server;
      let port;

      before(async () => {
        workspace = mkdtempSync(join(tmpdir(), 'mermaid-slides-server-'));
        const packageRoot = join(workspace, 'package');
        mkdirSync(join(packageRoot, 'assets'), { recursive: true });
        mkdirSync(join(packageRoot, 'guides'), { recursive: true });
        copyFileSync(
          join(repositoryRoot, 'offline-template', launcher.file),
          join(packageRoot, launcher.file)
        );
        writeFileSync(
          join(packageRoot, 'index.html'),
          '<title>Mermaid Slides</title>'
        );
        writeFileSync(
          join(packageRoot, 'guides', 'index.html'),
          '<title>Mermaid Slides Guides</title>'
        );
        writeFileSync(
          join(packageRoot, 'assets', 'app.js'),
          'console.log("app");'
        );
        writeFileSync(
          join(packageRoot, 'THIRD-PARTY-LICENSES.txt'),
          'Mermaid Slides — Third-Party Open-Source Licenses\n'
        );
        writeFileSync(join(workspace, 'secret.txt'), SECRET);

        port = await freePort();
        server = spawn(
          launcher.command,
          [launcher.file, '--port', String(port), '--no-browser'],
          { cwd: packageRoot, stdio: ['ignore', 'pipe', 'pipe'] }
        );
        await new Promise((resolveStart, reject) => {
          server.once('exit', (code) =>
            reject(new Error(`${launcher.file} exited with ${code}`))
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

      test('serves the application, nested directory index pages, and scripts as JavaScript', async () => {
        const page = await get(port, '/');
        assert.equal(page.status, 200);
        assert.match(page.body, /Mermaid Slides/);
        const guides = await get(port, '/guides/');
        assert.equal(guides.status, 200);
        assert.match(guides.body, /Mermaid Slides Guides/);
        const script = await get(port, '/assets/app.js');
        assert.equal(script.status, 200);
        assert.match(script.type, /^text\/javascript/);
        const licenses = await get(port, '/THIRD-PARTY-LICENSES.txt');
        assert.equal(licenses.status, 200);
        assert.equal(licenses.type, 'text/plain; charset=utf-8');
        assert.match(licenses.body, /Third-Party Open-Source Licenses/);
      });

      test('ignores query strings when locating files', async () => {
        const response = await get(port, '/assets/app.js?v=1');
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
          const response = await get(port, path);
          assert.doesNotMatch(response.body, new RegExp(SECRET), path);
        }
      });

      test('keeps running after malformed and missing paths', async () => {
        for (const path of ['/%E0%A4%A', '/missing.js', '/index.html%00.js']) {
          assert.notEqual((await get(port, path)).status, 200, path);
        }
        assert.equal(
          (await get(port, '/')).status,
          200,
          'server still running'
        );
      });

      test('listens only on the loopback interface by default', async (context) => {
        const address = externalAddress();
        if (!address) {
          context.skip('this machine has no non-loopback IPv4 address');
          return;
        }
        assert.equal(await canConnect('127.0.0.1', port), true);
        assert.equal(await canConnect(address, port), false, address);
      });
    }
  );
}

test('the Node launcher answers malformed, missing, and directory paths with exact codes', async () => {
  const workspace = mkdtempSync(join(tmpdir(), 'mermaid-slides-codes-'));
  mkdirSync(join(workspace, 'assets'));
  copyFileSync(
    join(repositoryRoot, 'offline-template/start-server.js'),
    join(workspace, 'start-server.js')
  );
  writeFileSync(join(workspace, 'index.html'), '<title>Mermaid Slides</title>');
  const port = await freePort();
  const server = spawn(
    process.execPath,
    ['start-server.js', '--port', String(port), '--no-browser'],
    { cwd: workspace, stdio: ['ignore', 'pipe', 'ignore'] }
  );
  try {
    await new Promise((resolveStart) =>
      server.stdout.on('data', (chunk) => {
        if (String(chunk).includes('Server running')) {
          resolveStart();
        }
      })
    );
    assert.equal((await get(port, '/%E0%A4%A')).status, 400);
    assert.equal((await get(port, '/missing.js')).status, 404);
    assert.equal((await get(port, '/assets/')).status, 404);
    assert.equal((await get(port, '/index.html%00.js')).status, 404);
  } finally {
    server.kill();
    rmSync(workspace, { recursive: true, force: true });
  }
});

test('offline-template provides every platform launcher and its README', () => {
  for (const file of [
    'start-server.js',
    'start-server.py',
    'start-server.sh',
    'start-server.bat',
    'README.md',
  ]) {
    assert.equal(
      existsSync(join(repositoryRoot, 'offline-template', file)),
      true,
      `missing offline-template/${file}`
    );
  }
});
