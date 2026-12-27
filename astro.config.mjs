import { defineConfig } from 'astro/config';

// On GitHub Pages the site lives in /<repo-name>/; the deploy workflow passes it in BASE_PATH.
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  server: { port: 4321 },
  // the walkthrough used to live on its own page
  redirects: { '/projects/boca-raton/tour': `${base}/projects/boca-raton/` },
  // small per-page CSS goes straight into the HTML: no extra render-blocking requests
  build: { inlineStylesheets: 'always' },
});
