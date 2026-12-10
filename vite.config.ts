import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** GitHub Pages serves 404.html for unknown paths, so deep links still boot the SPA. */
const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  closeBundle() {
    const dist = resolve(__dirname, 'dist');
    copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
  },
});

// GitHub Pages serves the site from /<repo>/; Vercel/Netlify and local dev serve it from /.
const base = process.env.GITHUB_PAGES === 'true' ? '/adim-studio-website/' : '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), spaFallback()],
  build: {
    target: 'es2022',
    // three.js is ~530 kB raw but only loads, on desktop, when the services ribbon is reached.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/gsap')) return 'gsap';
          return undefined;
        },
      },
    },
  },
});
