#!/usr/bin/env node
/**
 * Импорт каталога из CSV в src/data/catalog.generated.json.
 *
 *   npm run import:catalog -- путь/к/IT_catalog_main.csv [ещё.csv ...]
 *
 * Без аргументов берётся catalog/IT_catalog_main.csv из репозитория. Импорт запускается
 * сам перед `npm run dev` и `npm run build` (predev / prebuild в package.json), так что
 * для обновления каталога достаточно заменить CSV и закоммитить его.
 *
 * Формат CSV: UTF-8 (BOM допускается), разделитель «;», поля в кавычках по RFC 4180.
 * Колонки — как в выгрузке каталога:
 *   № ; Раздел ; Подкатегория ; Бренд ; Группа бренда (ваш список) ; Линейка / серия ;
 *   Модель (название товара) ; Артикул / PN ; Год выхода ; Статус ; Ключевые характеристики ;
 *   Достоверность ; Можно как восстановленный ; Источник ; Примечание ; ID для импорта (slug)
 *
 * Сгенерированный файл не коммитится (.gitignore) — сайт подхватывает его при сборке,
 * если он есть. Карточки из src/data/products.json (витринные, с описанием и
 * конфигуратором) имеют приоритет: строки CSV с тем же брендом и моделью пропускаются.
 * Адрес страницы (slug) строится из названия модели; исходный ID из CSV
 * сохраняется в поле importId.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify } from '../src/lib/slug.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'src/data/catalog.generated.json');

const defaultCsv = path.join(root, 'catalog/IT_catalog_main.csv');
const inputs = process.argv.slice(2);
if (!inputs.length) {
  if (!fs.existsSync(defaultCsv)) {
    // Каталога нет — сайт соберётся только с витринными карточками из products.json.
    if (fs.existsSync(outFile)) fs.rmSync(outFile);
    console.log('Каталог: catalog/IT_catalog_main.csv не найден, импорт пропущен.');
    process.exit(0);
  }
  inputs.push(defaultCsv);
}

/** Разбор CSV с кавычками, переводами строк внутри полей и BOM. */
function parseCsv(text, sep = ';') {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += c;
      continue;
    }
    if (c === '"') quoted = true;
    else if (c === sep) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((v) => v !== '')) rows.push(row); }
  return rows;
}

const COLS = {
  num: '№',
  section: 'Раздел',
  subcategory: 'Подкатегория',
  brand: 'Бренд',
  brandGroup: 'Группа бренда (ваш список)',
  series: 'Линейка / серия',
  model: 'Модель (название товара)',
  pn: 'Артикул / PN',
  year: 'Год выхода',
  status: 'Статус',
  keySpecs: 'Ключевые характеристики',
  confidence: 'Достоверность',
  refurbOk: 'Можно как восстановленный',
  source: 'Источник',
  note: 'Примечание',
  slug: 'ID для импорта (slug)',
};

const curated = JSON.parse(fs.readFileSync(path.join(root, 'src/data/products.json'), 'utf8'));
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '');
const curatedKeys = new Set(curated.map((p) => `${norm(p.brand)}|${norm(p.model)}`));
const seen = new Set(curated.map((p) => p.slug));

/** Короткий читаемый slug: модель (бренд добавляется, только если его нет в названии). */
function niceSlug(brand, model) {
  const base = norm(model).startsWith(norm(brand)) ? model : `${brand} ${model}`;
  return slugify(base).slice(0, 90).replace(/-+$/, '');
}

const out = [];
const stats = { rows: 0, skippedDup: 0, skippedEmpty: 0, renamed: 0 };

for (const file of inputs) {
  const rows = parseCsv(fs.readFileSync(path.resolve(file), 'utf8'));
  const header = rows.shift().map((h) => h.trim());
  const idx = Object.fromEntries(Object.entries(COLS).map(([k, name]) => [k, header.indexOf(name)]));
  const missing = Object.entries(idx).filter(([k, i]) => i < 0 && k !== 'slug').map(([k]) => COLS[k]);
  if (missing.length) {
    console.error(`${file}: нет колонок: ${missing.join(', ')}`);
    process.exit(1);
  }
  for (const r of rows) {
    stats.rows++;
    const get = (k) => (idx[k] >= 0 ? (r[idx[k]] ?? '').trim() : '');
    const model = get('model');
    if (!model || !get('section')) { stats.skippedEmpty++; continue; }
    // Модель уже есть среди витринных карточек (products.json) — оставляем витринную.
    if (curatedKeys.has(`${norm(get('brand'))}|${norm(model)}`)) { stats.skippedDup++; continue; }

    let slug = niceSlug(get('brand'), model);
    if (seen.has(slug) && get('pn')) slug = `${slug}-${slugify(get('pn'))}`.slice(0, 110);
    if (seen.has(slug)) {
      let n = 2;
      while (seen.has(`${slug}-${n}`)) n++;
      slug = `${slug}-${n}`;
      stats.renamed++;
    }
    seen.add(slug);

    const yearRaw = get('year');
    const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : yearRaw || undefined;
    const item = {
      num: Number(get('num')) || undefined,
      section: get('section'),
      subcategory: get('subcategory'),
      brand: get('brand'),
      brandGroup: get('brandGroup') || undefined,
      series: get('series') || undefined,
      model,
      pn: get('pn') || undefined,
      year,
      status: get('status') || undefined,
      keySpecs: get('keySpecs') || undefined,
      confidence: get('confidence') || undefined,
      refurbOk: /^да$/i.test(get('refurbOk')),
      source: get('source') || undefined,
      note: get('note') || undefined,
      slug,
      importId: get('slug') || undefined,
    };
    out.push(JSON.parse(JSON.stringify(item)));
  }
}

fs.writeFileSync(outFile, JSON.stringify(out));
console.log(
  `Готово: ${out.length} позиций → ${path.relative(root, outFile)}\n` +
  `строк прочитано: ${stats.rows}, пустых пропущено: ${stats.skippedEmpty}, ` +
  `совпали с витринными карточками: ${stats.skippedDup}, slug с номером: ${stats.renamed}`,
);
