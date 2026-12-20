import type { APIRoute, GetStaticPaths } from 'astro';
import { cardRecord, productsIn, productsOfBrand } from '../../lib/catalog';
import { sections } from '../../data/taxonomy';
import { brands } from '../../data/brands';

/**
 * Данные для списков товаров: раздел (/catalog-data/<раздел>.json) или бренд
 * (/catalog-data/brand-<бренд>.json). Страница отдаёт первые карточки в HTML,
 * остальные — фильтры, сортировка, «Показать ещё» — берутся отсюда.
 */
export const getStaticPaths: GetStaticPaths = () => [
  ...sections.map((s) => ({ params: { key: s.slug }, props: { items: productsIn(s) } })),
  ...brands.map((b) => ({ params: { key: `brand-${b.slug}` }, props: { items: productsOfBrand(b.name) } })),
];

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify((props.items as Parameters<typeof cardRecord>[0][]).map(cardRecord)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
