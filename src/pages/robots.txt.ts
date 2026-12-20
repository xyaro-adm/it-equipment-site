import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const GET: APIRoute = ({ site: siteUrl }) => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const sitemap = new URL(`${base}/sitemap-index.xml`, siteUrl).toString();
  const body = site.seo.noindex
    ? `User-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\nDisallow: ${base}/search/\nDisallow: ${base}/request/\n\nSitemap: ${sitemap}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
