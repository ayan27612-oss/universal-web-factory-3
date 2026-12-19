import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://bulk-format-converter.pages.dev',
  output: 'static',
  integrations: [preact(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'converter-engine': ['src/lib/converter/engine.ts', 'src/lib/converter/formats.ts'],
            'converter-ui': ['src/components/preact/Converter.tsx'],
          },
        },
      },
      chunkSizeWarningLimit: 600,
    },
  },
});