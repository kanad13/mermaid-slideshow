#!/usr/bin/env python3
"""Serve the Mermaid Slides offline package from this folder with Python's standard library.

The launcher exists so users can open the app without Node.js or an internet connection. It listens
on 127.0.0.1 unless --host says otherwise, fixes the MIME types that browsers require for module
scripts, and relies on SimpleHTTPRequestHandler to keep request paths inside this folder.
"""

import http.server
import signal
import webbrowser
import os
import sys
import argparse
from pathlib import Path

# Configuration
PORT = 3000
# Loopback only by default, so other machines on the network cannot read the deck. Docker passes
# --host 0.0.0.0 because a container must listen on its own interface for port publishing to work.
HOST = '127.0.0.1'


class Handler(http.server.SimpleHTTPRequestHandler):
    # Windows can map .js to text/plain through the registry, and browsers refuse to run module
    # scripts with that type, so the types the build emits are fixed here.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.css': 'text/css',
        '.svg': 'image/svg+xml',
        '.wasm': 'application/wasm',
    }

    def send_head(self):
        # open() raises on an encoded null byte and the connection drops; answer 404 instead.
        if '\x00' in self.translate_path(self.path):
            self.send_error(404, 'File not found')
            return None
        return super().send_head()


def find_available_port(host, start_port=3000):
    """Find an available port starting from the given port."""
    import socket
    port = start_port
    while port < start_port + 100:  # Try up to 100 ports
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.bind((host, port))
                return port
        except OSError:
            port += 1
    return None

def main():
    # As PID 1 in a container, Python ignores SIGTERM unless it installs a handler, so `docker stop`
    # would wait for its kill timeout. Exit cleanly instead.
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))

    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Mermaid Slides Offline Server')
    parser.add_argument('-p', '--port', type=int, default=PORT, 
                       help=f'Port to run the server on (default: {PORT})')
    parser.add_argument('--host', default=HOST,
                       help=f'Address to listen on (default: {HOST})')
    parser.add_argument('--no-browser', action='store_true',
                       help='Do not automatically open browser')
    args = parser.parse_args()

    # Change to the directory containing this script
    script_dir = Path(__file__).parent
    os.chdir(script_dir)

    print("🧜‍♀️ Mermaid Slides - Offline Server")
    print("=" * 40)

    # Find available port
    port = find_available_port(args.host, args.port)
    if port is None:
        print(f"❌ Error: Could not find an available port starting from {args.port}")
        sys.exit(1)

    # Set up the server
    try:
        with http.server.ThreadingHTTPServer((args.host, port), Handler) as httpd:
            shown_host = '127.0.0.1' if args.host == '0.0.0.0' else args.host
            url = f"http://{shown_host}:{port}"
            print(f"✅ Server running at: {url}", flush=True)
            print(f"📁 Serving files from: {script_dir}")
            print("\n🚀 Opening in your default browser...")
            print("💡 Press Ctrl+C to stop the server\n")

            # Open browser (unless disabled)
            if not args.no_browser:
                webbrowser.open(url)

            # Start serving
            httpd.serve_forever()

    except KeyboardInterrupt:
        print("\n👋 Server stopped. Thanks for using Mermaid Slides!")
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()