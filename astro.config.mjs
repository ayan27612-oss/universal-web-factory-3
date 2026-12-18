import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://welovepdf.pages.dev',
  output: 'static',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi', 'es', 'de', 'fr', 'pt'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [preact(), sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', hi: 'hi', es: 'es', de: 'de', fr: 'fr', pt: 'pt' } } })],
  vite: { plugins: [tailwindcss()] },
});
