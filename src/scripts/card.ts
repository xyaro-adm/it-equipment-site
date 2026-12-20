/**
 * Карточка товара на клиенте: списки раздела, бренда и страница поиска.
 * Разметка совпадает с src/components/ProductCard.astro.
 */
export type Rec = {
  t: string; u: string; b: string; s?: string; n?: string; c: number; y?: number | string; r?: 1;
  pn?: string; se?: string; a: string; ph?: 1 | 2; g?: string[]; sp?: [string, string][]; cf?: 1; st?: 'eol' | 'soon';
  _q?: string;
};

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Строка для поиска по товару: название, PN, бренд, серия, категория, характеристики. */
export const haystack = (d: Rec, extra = '') =>
  [d.t, d.pn, d.b, d.se, d.n, extra, ...(d.sp ?? []).map((x) => x[1])].filter(Boolean).join(' ').toLowerCase().replace(/ё/g, 'е');

export function cardHtml(d: Rec, base: string, artSizes: Record<string, [number, number]>): string {
  const [w, h] = artSizes[d.a] ?? [660, 120];
  const badges = d.g?.length
    ? d.g.map((t) => `<span class="badge badge-dark">${esc(t)}</span>`).join('')
    : d.n ? `<span class="badge">${esc(d.n)}</span>` : '';
  const sub = d.pn ? `<div class="pn mono">PN ${esc(d.pn)}</div>` : d.se ? `<div class="pn">${esc(d.b)} · ${esc(d.se)}</div>` : '';
  const specs = d.sp?.length
    ? `<dl>${d.sp.map(([k, v]) => `<div>${k ? `<dt>${esc(k)}</dt>` : ''}<dd>${esc(v)}</dd></div>`).join('')}</dl>`
    : '';
  const state = d.st === 'eol' ? '<span class="eol">Снят с произв.</span>' : d.st === 'soon' ? '<span class="soon">Анонсирован</span>' : '<span class="ok">Под заказ</span>';
  const dir = `${base}/photos/${d.u.split('/')[2]}/`;
  const pic = d.ph
    ? `<div class="pcard-art has-photo"><img class="photo${d.ph === 2 ? ' is-wide' : ''}" src="${esc(dir)}800.webp" srcset="${esc(dir)}400.webp 400w, ${esc(dir)}800.webp 800w" sizes="(max-width: 640px) 88vw, 300px" width="1600" height="1200" alt="${esc(d.t)}" loading="lazy" decoding="async" /></div>`
    : `<div class="pcard-art"><img class="art" src="${base}/art/${esc(d.a)}.svg" width="${w}" height="${h}" alt="" loading="lazy" decoding="async" /></div>`;
  return `<article class="pcard" data-product-card>
  <div class="pcard-top"><div>${badges}</div><div class="pcard-state">Новое${d.r ? ' / восст.' : ''}<br />${state}</div></div>
  ${pic}
  <h3><a href="${esc(base + d.u)}">${esc(d.t)}</a></h3>
  ${sub}${specs}
  <div class="pcard-grow"></div>
  <div class="pcard-price"><b>Цена по запросу</b><span>Срок и цена — в КП · с НДС</span></div>
  <div class="pcard-actions">
    <button class="btn btn-outline" type="button" data-quote data-product="${esc(d.t)}">Запросить КП</button>
    <a class="btn btn-primary" href="${esc(base + d.u + (d.cf ? '#config' : ''))}">${d.cf ? 'Конфигурировать' : 'Подробнее'}</a>
  </div>
</article>`;
}
