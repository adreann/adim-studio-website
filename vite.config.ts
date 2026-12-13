import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { PAGE_META } from './src/data/pageMeta';
import { resolve } from 'node:path';

// Public address of the deployed site, used for canonical links and link-preview images.
const SITE_URL = (process.env.SITE_URL ?? (process.env.GITHUB_PAGES === 'true' ? 'https://adreann.github.io/adim-studio-website' : '')).replace(/\/$/, '');

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Writes one HTML file per route (services.html, studio.html, ...) with that page's title,
 * description, canonical link and link-preview tags, so WhatsApp, Facebook and search engines see
 * the right text without running JavaScript, and each page is served with a 200 status. 404.html
 * (a copy of the home shell) still boots the app for any other path.
 */
const pageFiles = (): Plugin => ({
  name: 'page-files',
  apply: 'build',
  closeBundle() {
    const dist = resolve(__dirname, 'dist');
    const shell = readFileSync(resolve(dist, 'index.html'), 'utf8');
    const image = SITE_URL ? `${SITE_URL}/og-image.jpg` : '';
    for (const [path, meta] of Object.entries(PAGE_META)) {
      const url = SITE_URL ? `${SITE_URL}${path === '/' ? '/' : path}` : '';
      const tags = [
        `<meta property="og:site_name" content="ADIM Studio" />`,
        `<meta property="og:title" content="${esc(meta.title)}" />`,
        `<meta property="og:description" content="${esc(meta.description)}" />`,
        `<meta property="og:type" content="website" />`,
        url && `<meta property="og:url" content="${url}" />`,
        image && `<meta property="og:image" content="${image}" />`,
        image && `<meta property="og:image:width" content="1200" />`,
        image && `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        url && `<link rel="canonical" href="${url}" />`,
      ]
        .filter(Boolean)
        .join('\n    ');
      const html = shell
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
        .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(meta.description)}" />`)
        .replace(/\s*<meta property="og:[^>]*>/g, '')
        .replace('</head>', `    ${tags}\n  </head>`);
      writeFileSync(resolve(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`), html);
      if (path === '/') writeFileSync(resolve(dist, '404.html'), html);
    }
  },
});

// GitHub Pages serves the site from /<repo>/; Vercel/Netlify and local dev serve it from /.
const base = process.env.GITHUB_PAGES === 'true' ? '/adim-studio-website/' : '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), pageFiles()],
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
