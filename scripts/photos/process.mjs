/**
 * Обработка скачанных фото: белый фон, обрезка полей, единый холст 4:3, WebP в трёх размерах.
 *
 *   node scripts/photos/process.mjs <список.json>
 *
 * Фон: по рамке изображения решаем, что делать.
 *   - прозрачный (PNG) → заливаем белым;
 *   - уже белый → только обрезаем поля;
 *   - любой другой → вырезаем товар моделью rembg (Python, `pip install "rembg[cpu]"`)
 *     и кладём на белый. Путь к Python с rembg — переменная REMBG_PYTHON.
 * Автоматическая отбраковка:
 *   - маска rembg рваная или почти пустая (фон не отделился — обычно баннер или фото помещения);
 *   - одна и та же картинка у разных моделей (общая заставка раздела, чужой товар);
 *   - после обрезки остаётся узкая полоса (длиннее короткой стороны больше чем в 12 раз).
 * Ручная отбраковка — scripts/photos/review.json (reject).
 * Результат: public/photos/<slug>/{400,800,1600}.webp, src/data/photos.json
 * и src/data/photo-pilot.json — итоги по каждой позиции для страницы проверки.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';
import { loadCatalog, sourceOf, isSoftware } from './sources.mjs';

const ROOT = new URL('../../', import.meta.url);
const CACHE = new URL('.photos-cache/', ROOT);
const OUT = new URL('public/photos/', ROOT);
const BEFORE = new URL('public/photos/_pilot/before/', ROOT);
// Поля холста: по бокам 7%, сверху и снизу 10% — чтобы бейдж в галерее не ложился на высокий товар.
const W = 1600, H = 1200, PADX = 0.07, PADY = 0.1;
const SIZES = [400, 800, 1600];

const slugs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const state = JSON.parse(readFileSync(new URL('state.json', CACHE), 'utf8'));
const reviewFile = new URL('scripts/photos/review.json', ROOT);
const review = existsSync(reviewFile) ? JSON.parse(readFileSync(reviewFile, 'utf8')) : {};
const rejected = review.reject || {};
const catalog = loadCatalog();
mkdirSync(BEFORE, { recursive: true });

/** Доля прозрачных и белых пикселей в рамке шириной 3%. */
async function border(img) {
  const { data, info } = await img.clone().resize(256, 256, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const bw = Math.max(2, Math.round(info.width * 0.03)), bh = Math.max(2, Math.round(info.height * 0.03));
  let n = 0, clear = 0, white = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (x >= bw && x < info.width - bw && y >= bh && y < info.height - bh) continue;
      const i = (y * info.width + x) * 4;
      n++;
      if (data[i + 3] < 16) clear++;
      else if (data[i] >= 238 && data[i + 1] >= 238 && data[i + 2] >= 238) white++;
    }
  return { clear: clear / n, white: white / n };
}

const tmpIn = new URL('rembg-in/', CACHE), tmpOut = new URL('rembg-out/', CACHE);
rmSync(tmpIn, { recursive: true, force: true });
rmSync(tmpOut, { recursive: true, force: true });
mkdirSync(tmpIn, { recursive: true });
mkdirSync(tmpOut, { recursive: true });

/** Слова модели с цифрой и буквой (r760, gen11, sn861) — по ним узнаём «свою» картинку. */
const tokens = (slug) => (catalog.get(slug)?.model || slug).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && /\d/.test(w) && /[a-z]/.test(w));

/** Доля непрозрачных пикселей и их плотность внутри своей рамки — годится ли маска rembg. */
async function maskOk(buf) {
  const { data, info } = await sharp(buf).resize(256, 256, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let op = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 200) { op++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const fill = op ? op / ((x1 - x0 + 1) * (y1 - y0 + 1)) : 0;
  return { ok: op / (info.width * info.height) >= 0.02 && fill >= 0.5, fill: +fill.toFixed(2) };
}

/** Почти белый фон (светло-серая подложка, лёгкий градиент) → чисто белый: заливка от краёв кадра. */
async function whiten(buf) {
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const light = (p) => Math.min(data[p * 3], data[p * 3 + 1], data[p * 3 + 2]) >= 236;
  const seen = new Uint8Array(w * h);
  const stack = [];
  const push = (p) => { if (!seen[p] && light(p)) { seen[p] = 1; stack.push(p); } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (stack.length) {
    const p = stack.pop(), x = p % w;
    data[p * 3] = data[p * 3 + 1] = data[p * 3 + 2] = 255;
    if (x > 0) push(p - 1);
    if (x < w - 1) push(p + 1);
    if (p >= w) push(p - w);
    if (p < w * (h - 1)) push(p + w);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
}

const all = slugs.map((s) => state[s]).filter((st) => st?.status === 'downloaded');
for (const st of all) delete st.reject;
for (const st of all) if (rejected[st.slug]) st.reject = { by: 'review', why: rejected[st.slug] };

// Одна картинка у разных моделей: оставляем только той, чьё имя есть в адресе картинки.
const byImage = new Map();
for (const st of Object.values(state)) if (st.status === 'downloaded' && st.image) byImage.set(st.image, [...(byImage.get(st.image) || []), st.slug]);
for (const st of all) {
  const same = byImage.get(st.image) || [];
  if (same.length > 1 && !st.reject && !tokens(st.slug).some((t) => st.image.toLowerCase().includes(t)))
    st.reject = { by: 'auto', why: "та же картинка, что у другой модели" };
}

const items = all.filter((st) => !st.reject);
// 1) классифицируем фон, «цветные» отправляем в rembg одним пакетом
for (const st of items) {
  const img = sharp(readFileSync(new URL(st.file, CACHE))).rotate();
  const b = await border(img);
  st.bg = b.clear >= 0.3 ? 'transparent' : b.white >= 0.9 ? 'white' : 'removed';
  st.border = { clear: +b.clear.toFixed(2), white: +b.white.toFixed(2) };
  if (st.bg === 'removed') await img.clone().png().toFile(new URL(`${st.slug}.png`, tmpIn).pathname);
}
const toRemove = items.filter((st) => st.bg === 'removed');
if (toRemove.length) {
  const py = process.env.REMBG_PYTHON || 'python3';
  console.log(`удаление фона: ${toRemove.length} фото…`);
  execFileSync(py, [new URL('scripts/photos/rembg_batch.py', ROOT).pathname, tmpIn.pathname, tmpOut.pathname], { stdio: 'inherit' });
}

// 2) белый холст 4:3, обрезка полей, WebP
const manifest = {};
for (const st of items) {
  // миниатюра оригинала — для страницы проверки пилота (и у отбракованных тоже)
  await sharp(readFileSync(new URL(st.file, CACHE))).rotate().resize(360, 270, { fit: 'inside' }).flatten({ background: '#dfe3ea' }).webp({ quality: 70 }).toFile(new URL(`${st.slug}.webp`, BEFORE).pathname);
  let srcBuf = readFileSync(new URL(st.file, CACHE));
  if (st.bg === 'removed') {
    srcBuf = readFileSync(new URL(`${st.slug}.png`, tmpOut));
    const m = await maskOk(srcBuf);
    st.mask = m.fill;
    if (!m.ok) { st.reject = { by: 'auto', why: 'фон не отделился от товара' }; continue; }
  }
  // Едва заметную тень и остатки фона (непрозрачность ниже 12%) убираем: обрезанная по рамке,
  // она выглядит на белом как серый прямоугольник.
  if (st.bg !== 'white') {
    const { data, info } = await sharp(srcBuf).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += 4) if (data[i] < 31) data[i] = 0;
    srcBuf = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  }
  let flat = await sharp(srcBuf).rotate().flatten({ background: '#ffffff' }).png().toBuffer();
  if (st.bg === 'white') flat = await whiten(flat);
  const trimmed = await sharp(flat).trim({ background: '#ffffff', threshold: 14 }).toBuffer({ resolveWithObject: true }).catch(() => sharp(flat).toBuffer({ resolveWithObject: true }));
  const { width: tw, height: th } = trimmed.info;
  if (Math.max(tw / th, th / tw) > 12) { st.reject = { by: 'auto', why: 'узкая полоса — в карточке не читается' }; continue; }
  const innerW = Math.round(W * (1 - 2 * PADX)), innerH = Math.round(H * (1 - 2 * PADY));
  const scale = Math.min(innerW / tw, innerH / th);
  // Не растягиваем мелкие фото больше чем в 1,6 раза: размер 1600 тогда не делаем.
  const sizes = scale > 1.6 ? SIZES.filter((s) => s <= 800) : SIZES;
  const pw = Math.round(tw * scale), ph = Math.round(th * scale);
  const product = await sharp(trimmed.data).resize(pw, ph, { kernel: 'lanczos3' }).toBuffer();
  const canvas = await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } })
    .composite([{ input: product, left: Math.round((W - pw) / 2), top: Math.round((H - ph) / 2) }])
    .png()
    .toBuffer();
  const dir = new URL(`${st.slug}/`, OUT);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let bytes = 0;
  for (const s of sizes) {
    const out = await sharp(canvas).resize(s, Math.round((s * H) / W)).webp({ quality: s <= 400 ? 80 : 82, effort: 5 }).toBuffer();
    writeFileSync(new URL(`${s}.webp`, dir), out);
    bytes += out.length;
  }
  st.sizes = sizes;
  st.bytes = bytes;
  manifest[st.slug] = {
    sizes,
    bg: st.bg,
    // доля высоты холста, занятая товаром: широкие (до 0,7) на сайте можно кадрировать по белым полям
    h: +(ph / H).toFixed(2),
    page: st.finalUrl || st.page,
    ...(st.license ? { license: st.license, author: st.author, filePage: st.filePage } : {}),
  };
}

// Удаляем фото отбракованных и выпавших из списка позиций.
for (const d of readdirSync(OUT)) if (!d.startsWith('_') && !manifest[d]) rmSync(new URL(`${d}/`, OUT), { recursive: true, force: true });
for (const f of readdirSync(BEFORE)) if (!all.some((st) => `${st.slug}.webp` === f)) rmSync(new URL(f, BEFORE));

// Отбракованные до rembg тоже получают миниатюру оригинала.
for (const st of all) if (st.reject && !existsSync(new URL(`${st.slug}.webp`, BEFORE)))
  await sharp(readFileSync(new URL(st.file, CACHE))).rotate().resize(360, 270, { fit: 'inside' }).flatten({ background: '#dfe3ea' }).webp({ quality: 70 }).toFile(new URL(`${st.slug}.webp`, BEFORE).pathname);

writeFileSync(new URL('src/data/photos.json', ROOT), JSON.stringify(manifest, null, 1) + '\n');
writeFileSync(new URL('state.json', CACHE), JSON.stringify(state, null, 1));

// Итоги пилота по каждой позиции: откуда фото, что с ним стало.
const pilot = slugs.map((slug) => {
  const p = catalog.get(slug) || {};
  const st = state[slug] || {};
  const src = sourceOf(p);
  const stage = manifest[slug] ? 'ok' : st.reject ? `reject-${st.reject.by}` : isSoftware(p) ? 'software' : st.status || 'none';
  return {
    slug, section: p.section, brand: p.brand, source: isSoftware(p) ? 'software' : src.kind, host: src.host, stage,
    ...(st.reject ? { why: st.reject.why } : {}),
    ...(st.tried?.length && stage === 'image-error' ? { why: st.tried.at(-1) } : {}),
    ...(manifest[slug] ? { bg: st.bg, kb: Math.round(st.bytes / 1024) } : {}),
  };
});
// Весь каталог по типу источника — для прогноза покрытия.
const whole = {};
for (const p of catalog.values()) { const k = isSoftware(p) ? 'software' : sourceOf(p).kind; whole[k] = (whole[k] || 0) + 1; }
writeFileSync(new URL('src/data/photo-pilot.json', ROOT), JSON.stringify({ catalog: whole, items: pilot }, null, 1) + '\n');

const bg = {};
const ok = items.filter((st) => manifest[st.slug]);
ok.forEach((st) => (bg[st.bg] = (bg[st.bg] || 0) + 1));
const stages = {};
pilot.forEach((x) => (stages[x.stage] = (stages[x.stage] || 0) + 1));
console.log(`готово: ${ok.length} фото`, bg, `≈${Math.round(ok.reduce((n, st) => n + st.bytes, 0) / 1024)} КБ`);
console.log(stages);
