import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const realRoot = fs.realpathSync(process.cwd());

export default defineConfig({
  root: realRoot,
  plugins: [react()],
  build: {
    outDir: path.resolve(realRoot, 'dist'),
    emptyOutDir: true
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});
