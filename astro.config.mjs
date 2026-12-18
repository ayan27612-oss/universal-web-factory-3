import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://sky-hunter-3d.pages.dev',
  output: 'static',
  integrations: [preact(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'three': ['three'],
            'fps-game': ['src/lib/fps/scene.ts', 'src/lib/fps/types.ts'],
            'skyhunter-game': ['src/lib/game/scene.ts', 'src/lib/game/engine.ts'],
          },
        },
      },
      chunkSizeWarningLimit: 600,
    },
  },
});