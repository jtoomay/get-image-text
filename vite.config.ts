import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Everything the app needs is served from its own origin. This policy makes the
// browser refuse any request to another host, so an image or its text cannot
// leave the machine even if a dependency tried to send it.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "worker-src 'self' blob:",
  "img-src 'self' blob: data:",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

// Dev mode is left out: Vite's hot reload needs inline scripts and a websocket.
function cspMetaTag(): Plugin {
  return {
    name: 'csp-meta-tag',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

export default defineConfig({
  plugins: [react(), cspMetaTag()],
  preview: {
    // Sent as a header too, so the policy also covers the OCR worker script.
    headers: { 'Content-Security-Policy': contentSecurityPolicy },
  },
});
