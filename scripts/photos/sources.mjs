/**
 * Общие правила конвейера фото: откуда фото брать можно, а откуда нет,
 * и какие позиции вообще не нуждаются в фото (ПО, подписки, сервисы).
 */
import { readFileSync } from 'node:fs';

/** Сайты реселлеров, СМИ и каталогов: права на их фото не наши, фото оттуда не берём. */
export const NOT_OURS = new Set([
  'happyware.com', 'icd3s.com', 'www.bechtle.com', 'www.avadirect.com', 'www.networktigers.com', 'viperatech.com',
  'www.viperatech.com', 'www.servershop24.de', 'www.broadberry.eu', 'www.servnetuk.com', 'servermall.com',
  'blocksandfiles.com', 'www.blocksandfiles.com', 'www.computerweekly.com', 'www.storagereview.com',
  'www.servethehome.com', 'techradar.com', 'futurumgroup.com', 'www.tomshardware.com', 'www.businesswire.com',
  'www.morningstar.com', 'catalog.redhat.com',
]);
export const WIKI = new Set(['en.wikipedia.org']);

// ПО, лицензии, подписки и сервисы: фото товара у них нет, на сайте — иконка категории.
const SOFT_WORDS = [
  'подписк', 'лиценз', 'support', 'software', 'subscription', 'license', 'z/os', 'linux', 'windows server',
  'vmware', 'vsphere', 'vsan', 'cloud ', 'cloudvision', 'сервис', 'услуг', 'платформа управления', 'edition',
  'essentials', 'premier', 'junos flex', 'evergreen', 'aistation', 'lepton', 'secure access', 'threat management',
  'as-a-service', 'saas', ' agni',
];
export function isSoftware(p) {
  if (p.subcategory === 'Лицензии на ПО') return true;
  const t = ` ${p.model} `.toLowerCase();
  return SOFT_WORDS.some((w) => t.includes(w));
}

export function sourceOf(p) {
  const url = String(p.source || '').trim().split(/\s+/)[0];
  if (!/^https?:\/\//.test(url)) return { kind: 'none' };
  const host = new URL(url).hostname;
  if (WIKI.has(host)) return { kind: 'wiki', url, host };
  if (NOT_OURS.has(host)) return { kind: 'third-party', url, host };
  return { kind: 'vendor', url, host };
}

export function loadCatalog() {
  const root = new URL('../../src/data/', import.meta.url);
  const gen = JSON.parse(readFileSync(new URL('catalog.generated.json', root), 'utf8'));
  const cur = JSON.parse(readFileSync(new URL('products.json', root), 'utf8'));
  return new Map([...gen, ...cur].map((p) => [p.slug, p]));
}
