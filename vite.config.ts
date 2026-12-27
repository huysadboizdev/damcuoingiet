import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    target: 'esnext',
    assetsInlineLimit: 4096,
  },
});
