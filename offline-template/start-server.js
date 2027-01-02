#!/usr/bin/env node
/**
 * Serves the Mermaid Slides offline package from this folder with Node's standard library, for users
 * who have Node.js but not Python. It listens on 127.0.0.1 unless --host says otherwise, and serves a
 * request only when its decoded path resolves to a file inside this folder.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const args = process.argv.slice(2);
let PORT = 3000;
// Loopback only by default, so other machines on the network cannot read the deck. Docker passes
// --host 0.0.0.0 because a container must listen on its own interface for port publishing to work.
let HOST = '127.0.0.1';
let noBrowser = false;

for (let i = 0; i < args.length; i++) {
    if (args[i] === '-p' || args[i] === '--port') {
        PORT = parseInt(args[i + 1]);
        i++;
    } else if (args[i] === '--host') {
        HOST = args[i + 1];
        i++;
    } else if (args[i] === '--no-browser') {
        noBrowser = true;
    } else if (args[i] === '-h' || args[i] === '--help') {
        console.log('Mermaid Slides Offline Server');
        console.log('Usage: node start-server.js [options]');
        console.log('Options:');
        console.log('  -p, --port <number>  Port to run the server on (default: 3000)');
        console.log('  --host <address>     Address to listen on (default: 127.0.0.1)');
        console.log('  --no-browser         Do not automatically open browser');
        console.log('  -h, --help           Show this help message');
        process.exit(0);
    }
}

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.txt': 'text/plain; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.wav': 'audio/wav',
    '.mp4': 'video/mp4',
    '.woff': 'application/font-woff',
    '.ttf': 'application/font-ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'application/font-otf',
    '.wasm': 'application/wasm'
};

const ROOT = path.resolve(__dirname);

// Maps a request URL to a file inside ROOT, or returns null. Query strings are ignored, directories
// resolve to their index.html when present, and decoded paths outside ROOT (for example "/..%2f")
// are refused.
function resolveRequestPath(requestUrl) {
    const pathname = decodeURIComponent(new URL(requestUrl, 'http://localhost').pathname);
    if (pathname.includes('\0')) {
        return null;
    }
    let filePath = path.resolve(ROOT, `.${path.sep}${pathname === '/' ? 'index.html' : pathname}`);
    if (!filePath.startsWith(ROOT + path.sep)) {
        return null;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
        if (!filePath.startsWith(ROOT + path.sep)) {
            return null;
        }
    }
    return filePath;
}

const server = http.createServer((req, res) => {
    let filePath;
    try {
        filePath = resolveRequestPath(req.url);
    } catch {
        res.writeHead(400);
        res.end('Bad request');
        return;
    }

    if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('File not found');
        return;
    }

    const extname = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(500);
            res.end('Server error');
            return;
        }

        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    });
});

server.listen(PORT, HOST, () => {
    const url = `http://${HOST === '0.0.0.0' ? '127.0.0.1' : HOST}:${PORT}`;
    console.log('🧜‍♀️ Mermaid Slides - Offline Server');
    console.log('='.repeat(40));
    console.log(`✅ Server running at: ${url}`);
    console.log(`📁 Serving files from: ${__dirname}`);
    console.log('\n🚀 Opening in your default browser...');
    console.log('💡 Press Ctrl+C to stop the server\n');

    if (!noBrowser) {
        const start = process.platform === 'darwin' ? 'open' :
                      process.platform === 'win32' ? 'start' : 'xdg-open';
        exec(`${start} ${url}`);
    }
});