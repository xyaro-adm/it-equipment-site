/* Список запроса («корзина» без цен) — хранится в localStorage браузера. */
export interface RequestItem {
  key: string;
  slug: string;
  title: string;
  pn?: string;
  url?: string;
  art?: string;
  qty: number;
  config?: string;
}

const KEY = 'site.request.v1';
const EVT = 'request:change';

export function getItems(): RequestItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function save(items: RequestItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(EVT));
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function addItem(item: Omit<RequestItem, 'key'>) {
  const items = getItems();
  const key = `${item.slug}:${hash(item.config || '')}`;
  const found = items.find((i) => i.key === key);
  if (found) found.qty += item.qty;
  else items.push({ ...item, key });
  save(items);
}

export function setQty(key: string, qty: number) {
  const items = getItems();
  const it = items.find((i) => i.key === key);
  if (it) it.qty = Math.max(1, qty);
  save(items);
}

export function removeItem(key: string) {
  save(getItems().filter((i) => i.key !== key));
}

export function clearItems() {
  save([]);
}

export function onChange(fn: () => void) {
  window.addEventListener(EVT, fn);
  window.addEventListener('storage', (e) => e.key === KEY && fn());
}

/** Текст позиций для отправки в форме и в письме. */
export function itemsAsText(): string {
  return getItems()
    .map((i, n) => `${n + 1}. ${i.title}${i.pn ? ` (PN ${i.pn})` : ''} — ${i.qty} шт.${i.config ? `\n   ${i.config.replace(/\n/g, '\n   ')}` : ''}`)
    .join('\n');
}
