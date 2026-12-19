// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// GitHub Pages serves this repo at https://melmae.github.io/design-thinking/
// If you move to a custom domain, set `site` to it and remove `base`.
export default defineConfig({
  site: 'https://melmae.github.io',
  base: '/design-thinking',
  trailingSlash: 'ignore',
  integrations: [react()],
});
