import type { APIRoute } from 'astro';
import { catalog } from '../lib/catalog';
import { sections } from '../data/taxonomy';

// Индекс для поиска на клиенте: товары + разделы и подкатегории.
export const GET: APIRoute = () => {
  const rows = [
    // keySpecs обрезаны: для поиска хватает начала строки, а индекс грузится целиком.
    ...catalog.map((p) => ({ t: p.displayTitle, u: p.url, b: p.brand, s: p.series ?? '', pn: p.pn ?? '', c: p.sub?.name ?? p.sec.name, k: (p.keySpecs ?? '').slice(0, 120) })),
    ...sections.flatMap((s) => [
      { t: s.name, u: `/catalog/${s.slug}/`, b: '', s: '', pn: '', c: 'Раздел каталога', k: s.lead },
      ...s.subs.map((sub) => ({ t: sub.name, u: `/catalog/${s.slug}/${sub.slug}/`, b: '', s: '', pn: '', c: `Подкатегория · ${s.name}`, k: '' })),
    ]),
  ];
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
