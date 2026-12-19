import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Ravi_Portfolio/',
  server: { port: 5173, host: '127.0.0.1' },
  build: { chunkSizeWarningLimit: 900 }
});
