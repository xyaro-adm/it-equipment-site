import baseProducts from '../data/products.json';
import photoManifest from '../data/photos.json';
import { sections, sectionByCsv, subByName, type Section, type Sub } from '../data/taxonomy';
import { brandByName } from '../data/brands';

export type SpecGroup = { group: string; items: [string, string][] };
export type CfgOption = {
  id: string;
  label: string;
  type: 'select' | 'segmented' | 'checks';
  options: string[];
  qty?: [number, number];
  optional?: boolean;
};

/** Поля 1:1 с колонками CSV каталога + поля для витрины (необязательные). */
export interface Product {
  num?: number;
  section: string;
  subcategory: string;
  brand: string;
  brandGroup?: string;
  series?: string;
  model: string;
  pn?: string;
  year?: number | string;
  status?: string;
  keySpecs?: string;
  confidence?: string;
  refurbOk?: boolean;
  source?: string;
  note?: string;
  slug: string;
  // витрина
  title?: string;
  kind?: string;
  art?: string;
  tags?: string[];
  cardSpecs?: [string, string][];
  summary?: string;
  description?: string[];
  specs?: SpecGroup[];
  configurator?: CfgOption[];
}

/** Фото товара, обработанное scripts/photos/process.mjs: белый фон, холст 4:3, WebP 400/800/1600. */
export interface Photo {
  /** Путь к папке без базового префикса: /photos/<slug>/ */
  dir: string;
  sizes: number[];
  /** Доля высоты холста, занятая товаром. */
  h?: number;
  /** Широкий товар (занимает до 70% высоты холста): на сайте кадрируем по белым полям. */
  wide?: boolean;
  /** Страница производителя, откуда взято фото. */
  page?: string;
  license?: string;
  author?: string;
  filePage?: string;
}
const photos = photoManifest as Record<string, Omit<Photo, 'dir'>>;

export interface CatalogItem extends Product {
  sec: Section;
  sub?: Sub;
  url: string;
  displayTitle: string;
  artKind: string;
  brandSlug?: string;
  photo?: Photo;
}

// Сгенерированный из CSV каталог (npm run import:catalog) подхватывается, если файл есть.
const generated = import.meta.glob<Product[]>('../data/catalog.generated.json', { eager: true, import: 'default' });
const extra: Product[] = Object.values(generated)[0] ?? [];

function artFor(p: Product, sec: Section): string {
  if (p.art) return p.art;
  const sub = p.subcategory || '';
  const ks = p.keySpecs || '';
  switch (sec.num) {
    case 1: return /\b1U\b/.test(ks) ? 'server-1u' : /\b4U\b|5U|6U|8U/.test(ks) ? 'server-4u' : 'server-2u';
    case 2: return /Отдельные|Ускорители|Мосты/.test(sub) ? 'card' : 'gpu';
    case 3: return /Процессоры|память/i.test(sub) ? 'chip' : 'card';
    case 4: return /диски|SSD/i.test(sub) ? 'drive' : 'server-2u';
    case 5: return /карты|Адаптеры/i.test(sub) ? 'card' : 'switch';
    case 6: return 'cable';
    case 7: return 'card';
    case 8: return 'chip';
    case 9: return 'rack';
    default: return 'server-1u';
  }
}

function enrich(p: Product): CatalogItem | null {
  const sec = sectionByCsv(p.section);
  if (!sec) return null;
  const sub = subByName(sec, p.subcategory);
  return {
    ...p,
    sec,
    sub,
    url: `/product/${p.slug}/`,
    displayTitle: p.title || p.model,
    artKind: artFor(p, sec),
    brandSlug: brandByName(p.brand)?.slug,
    ...(photos[p.slug] ? { photo: { dir: `/photos/${p.slug}/`, ...photos[p.slug], wide: (photos[p.slug].h ?? 1) <= 0.7 } } : {}),
  };
}

const seen = new Set<string>();
export const catalog: CatalogItem[] = [...(baseProducts as Product[]), ...extra]
  .filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)))
  .map(enrich)
  .filter((x): x is CatalogItem => x !== null);

export function productsIn(sec: Section, sub?: Sub) {
  return catalog.filter((p) => p.sec.num === sec.num && (!sub || p.sub?.slug === sub.slug));
}

export function countIn(sec: Section, sub?: Sub) {
  return productsIn(sec, sub).length;
}

export function productsOfBrand(name: string) {
  return catalog.filter((p) => p.brand.toLowerCase() === name.toLowerCase());
}

/** Жизненный цикл модели по полю «Статус»: в продаже, снята с производства, анонсирована. */
export function lifecycle(status?: string): 'active' | 'eol' | 'soon' {
  const v = (status ?? '').toLowerCase();
  if (v.includes('снят')) return 'eol';
  if (v.includes('анонс')) return 'soon';
  return 'active';
}

/** Ключевые характеристики для карточки: явные или из строки keySpecs. */
export function cardSpecsOf(p: Product): [string, string][] {
  if (p.cardSpecs?.length) return p.cardSpecs;
  if (!p.keySpecs) return [];
  return p.keySpecs
    .split(/,\s+(?![^()]*\))/)
    .slice(0, 4)
    .map((v, i) => [['Характеристики', '', '', ''][i] ?? '', v.trim()] as [string, string]);
}

export { sections };

/** Компактная запись товара для списков на клиенте (/catalog-data/*.json). */
export interface CardRecord {
  t: string; // название
  u: string; // адрес страницы
  b: string; // бренд
  s?: string; // slug подкатегории
  n?: string; // название подкатегории
  c: number; // номер раздела
  y?: number | string; // год
  r?: 1; // можно восстановленное
  pn?: string;
  se?: string; // серия
  a: string; // вид иллюстрации
  ph?: 1 | 2; // есть фото: /photos/<slug>/{400,800}.webp; 2 — широкий товар
  g?: string[]; // бейджи
  sp?: [string, string][]; // характеристики в карточке
  cf?: 1; // есть конфигуратор
  st?: 'eol' | 'soon'; // снят с производства / анонсирован
}

export function cardRecord(p: CatalogItem): CardRecord {
  const specs = cardSpecsOf(p);
  return {
    t: p.displayTitle,
    u: p.url,
    b: p.brand,
    ...(p.sub ? { s: p.sub.slug, n: p.sub.name } : {}),
    c: p.sec.num,
    ...(p.year ? { y: p.year } : {}),
    ...(p.refurbOk ? { r: 1 as const } : {}),
    ...(p.pn ? { pn: p.pn } : {}),
    ...(p.series ? { se: p.series } : {}),
    a: p.artKind,
    ...(p.photo ? { ph: p.photo.wide ? (2 as const) : (1 as const) } : {}),
    ...(p.tags?.length ? { g: p.tags } : {}),
    ...(specs.length ? { sp: specs } : {}),
    ...(p.configurator ? { cf: 1 as const } : {}),
    ...(lifecycle(p.status) !== 'active' ? { st: lifecycle(p.status) as 'eol' | 'soon' } : {}),
  };
}
