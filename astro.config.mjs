import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://universal-web-factory-3.pages.dev',
  output: 'static',
  integrations: [preact(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
