import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  // Dev: the portal calls /api/... on its own origin and Vite forwards to the API gateway,
  // so the browser never makes a cross-origin request (the gateway has CORS off).
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_GATEWAY_URL ?? 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
  test: { globals: true, environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], css: false },
});
