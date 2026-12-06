import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  return {
    plugins: [react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify(isBuild ? 'production' : 'development'),
    },
    build: {
      outDir: path.resolve(__dirname, '../static/games'),
      emptyOutDir: false,
      sourcemap: false,
      cssCodeSplit: false,
      lib: {
        entry: path.resolve(__dirname, 'src/gameNightEntry.tsx'),
        name: 'ShatteredDungeonUI',
        formats: ['iife'],
        fileName: () => 'shattered.js',
      },
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'shattered.css';
            return 'shattered-[name][extname]';
          },
        },
      },
    },
  };
});
