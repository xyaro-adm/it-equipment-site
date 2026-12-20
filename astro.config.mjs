// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Адрес сайта и базовый путь задаются переменными окружения при сборке:
//   SITE_URL=https://example.ru BASE_PATH=/ npm run build
// Для GitHub Pages workflow сам подставляет нужные значения.
const site = process.env.SITE_URL || 'https://xyaro-adm.github.io';
const base = process.env.BASE_PATH || '/';
// В dev-сервере 'always' мешает отдавать /art/*.svg и /catalog-data/*.json, поэтому там 'ignore'.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site,
  base,
  trailingSlash: isDev ? 'ignore' : 'always',
  build: { format: 'directory' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
