/// <reference types="vitest" />
/**
 * Builds the web app (root-relative assets) and, with `--mode offline`, the offline package
 * (relative assets, so it works from any folder). Injects a build-time Content Security Policy
 * meta tag so web, offline, and Docker channels share one policy without breaking Vite dev HMR.
 * Also configures Vitest and its coverage thresholds.
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { fileURLToPath, URL } from 'node:url'

// Mermaid injects inline SVG <style> rules, PowerPoint export rasterizes SVG blobs and data URLs,
// and user Markdown may reference remote images; scripts stay restricted to bundled origin files.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https: http:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const injectBuildCsp = () => ({
  name: 'inject-build-csp',
  apply: 'build',
  transformIndexHtml() {
    return [
      {
        tag: 'meta',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: CONTENT_SECURITY_POLICY,
        },
        injectTo: 'head-prepend',
      },
    ]
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), injectBuildCsp()],
  base: mode === 'offline' ? './' : '/',
  root: fileURLToPath(new URL('..', import.meta.url)),
  css: {
    postcss: './config/postcss.config.js'
  },
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: {
          // React and core dependencies
          'react-vendor': ['react', 'react-dom'],
          // Lucide icons
          'icons': ['lucide-react'],
          // Mermaid will be dynamically imported and automatically chunked
        }
      }
    },
    // Increase chunk size warning limit to reduce noise for Mermaid chunks
    chunkSizeWarningLimit: 600
  },
  test: {
    environment: 'jsdom',
    // Playwright owns tests/browser; Vitest runs only the jsdom unit and component tests.
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/__tests__/**',
        'src/test/**',
        'src/types/**'
      ],
      reporter: ['text', 'json-summary'],
      reportsDirectory: 'coverage',
      thresholds: {
        statements: 79.16,
        branches: 81.86,
        functions: 73.25,
        lines: 79.16
      }
    }
  }
}))
