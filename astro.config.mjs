// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Primary production domain. Used for sitemap, canonical URLs and OG tags.
const SITE = 'https://devontroedel.com';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Addresses from the old site that people may still have.
  redirects: { '/about': '/#experience', '/projects': '/#work', '/blog': '/blog/asking-better-questions' },
  integrations: [
    sitemap(),
  ],
  // Build to ./dist — this is what gets deployed to GitHub Pages.
  build: {
    format: 'directory',
  },
});
