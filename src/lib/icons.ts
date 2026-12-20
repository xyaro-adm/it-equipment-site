import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { u } from './url';

/**
 * Иконки Lucide собираются в один спрайт /icons.svg (src/pages/icons.svg.ts),
 * а на страницах остаются короткие ссылки <use href="/icons.svg#имя">.
 * Так иконки не дублируются в каждой странице и кешируются браузером.
 *
 * В спрайт попадают все иконки, чьи имена встречаются в исходниках (src/) как
 * строковые литералы. Если имя собирается динамически, сборка упадёт с понятной ошибкой.
 */
const iconsDir = path.resolve(process.cwd(), 'node_modules/lucide-static/icons');
const srcDir = path.resolve(process.cwd(), 'src');

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(astro|ts|js|mjs|json)$/.test(e.name) && !e.name.endsWith('.generated.json')) out.push(p);
  }
  return out;
}

let names: string[] | null = null;
/** Имена иконок для спрайта (найденные в исходниках и существующие в lucide-static). */
export function spriteNames(): string[] {
  if (names) return names;
  const found = new Set<string>();
  for (const f of walk(srcDir)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/["'`]([a-z][a-z0-9]*(?:-[a-z0-9]+)*)["'`]/g)) {
      if (fs.existsSync(path.join(iconsDir, `${m[1]}.svg`))) found.add(m[1]);
    }
  }
  names = [...found].sort();
  return names;
}

function inner(name: string): string {
  const raw = fs.readFileSync(path.join(iconsDir, `${name}.svg`), 'utf8');
  return raw.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').trim();
}

let sprite: string | null = null;
/** Содержимое /icons.svg. */
export function spriteSvg(): string {
  if (sprite) return sprite;
  const symbols = spriteNames().map((n) => `<symbol id="${n}" viewBox="0 0 24 24">${inner(n)}</symbol>`);
  sprite = `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join('')}</svg>`;
  return sprite;
}

let href: string | null = null;
function spriteHref(): string {
  if (!href) {
    const v = crypto.createHash('sha1').update(spriteSvg()).digest('hex').slice(0, 8);
    href = `${u('/icons.svg')}?${v.slice(0, 6)}`;
  }
  return href;
}

/** SVG-иконка по имени (kebab-case) — ссылка на символ спрайта. */
export function iconSvg(name: string, cls = 'icon', strokeWidth?: number): string {
  if (!spriteNames().includes(name)) {
    throw new Error(`Иконка «${name}» не найдена в lucide-static или не встречается в исходниках строкой`);
  }
  // Цвет, толщина и скругления линий заданы в CSS (.icon), здесь — только отличие от умолчания.
  const style = strokeWidth && strokeWidth !== 2 ? ` style="stroke-width:${strokeWidth}"` : '';
  return `<svg class="${cls}"${style} aria-hidden="true"><use href="${spriteHref()}#${name}"/></svg>`;
}
