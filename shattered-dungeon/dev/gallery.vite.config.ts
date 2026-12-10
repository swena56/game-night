import { defineConfig } from 'vite';
import path from 'node:path';

/**
 * Dev model gallery as static files (`npm run build:gallery` → shattered-dungeon/dist/gallery/, git-ignored), so Game
 * Night can serve it at /model-gallery/ (server.py, developer-tools gate) without a Vite dev server. three is bundled in.
 * The server rebuilds it when the model sources are newer than the build.
 */
export default defineConfig({
  root: __dirname,
  base: './',
  logLevel: 'warn',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    outDir: path.resolve(__dirname, '../dist/gallery'),
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: { input: { index: path.resolve(__dirname, 'gallery.html') } },
  },
});
