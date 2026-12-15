import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: 'static',
  trailingSlash: 'always',
  integrations: process.env.PUBLIC_SITE_URL ? [sitemap()] : [],
  vite: { plugins: [tailwindcss()] },
});
