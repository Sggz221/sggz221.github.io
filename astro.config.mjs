import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://sggz221.github.io',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: 'vesper' } },
  // El código publicado sale minificado y sin mapas de origen.
  vite: { build: { sourcemap: false, minify: true } },
});
