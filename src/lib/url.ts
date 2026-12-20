// Ссылки с учётом базового пути (GitHub Pages публикует сайт в /<repo>/).
const BASE = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export function u(path = '/'): string {
  if (/^(https?:|mailto:|tel:|#|data:)/.test(path)) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

export const basePath = BASE;

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
