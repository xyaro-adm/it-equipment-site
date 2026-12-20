/**
 * Сбор фото для позиций каталога.
 *
 *   node scripts/photos/collect.mjs pages  <список.json>   — страницы-источники → кандидаты на фото
 *   node scripts/photos/collect.mjs images <список.json>   — скачать лучший кандидат для каждой позиции
 *   node scripts/photos/collect.mjs pick   <список.json>   — скачать кандидатов, выбранных вручную
 *                                                          (scripts/photos/review.json → pick: {slug: номер})
 *
 * Правила: только сайты производителей и Wikimedia Commons (с лицензией); robots.txt соблюдается
 * (RFC 9309); к одному сайту — не чаще раза в 1,5 с; робот представляется своим именем и
 * не обходит блокировки: закрытый сайт просто попадает в отчёт.
 * Состояние — .photos-cache/state.json, оригиналы — .photos-cache/orig/.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
import { loadCatalog, sourceOf, isSoftware } from './sources.mjs';

const UA = 'catalog-photo-pilot/0.1';
const GAP_MS = 1500;
const CACHE = new URL('../../.photos-cache/', import.meta.url);
const STATE = new URL('state.json', CACHE);
mkdirSync(new URL('orig/', CACHE), { recursive: true });

const [stage, listFile] = process.argv.slice(2);
const slugs = JSON.parse(readFileSync(listFile, 'utf8'));
const catalog = loadCatalog();
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 1));

// ---------- вежливые запросы ----------
const nextSlot = new Map();
async function politeFetch(url, opts = {}) {
  // Очередь по сайту: каждый запрос заранее занимает своё время, поэтому параллельные
  // задачи к одному сайту всё равно идут с интервалом GAP_MS.
  const host = new URL(url).hostname;
  const slot = Math.max(Date.now(), nextSlot.get(host) ?? 0);
  nextSlot.set(host, slot + GAP_MS);
  if (slot > Date.now()) await new Promise((r) => setTimeout(r, slot - Date.now()));
  return fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(30000), ...opts, headers: { 'User-Agent': UA, ...(opts.headers || {}) } });
}

// ---------- robots.txt (RFC 9309) ----------
const robots = new Map();
async function robotsFor(origin) {
  if (!robots.has(origin)) {
    robots.set(origin, (async () => {
      try {
        const r = await politeFetch(`${origin}/robots.txt`);
        if (r.status >= 500) return { all: false };
        if (!r.ok) return { all: true };
        return { rules: parseRobots(await r.text()) };
      } catch {
        return { all: false, error: true };
      }
    })());
  }
  return robots.get(origin);
}
function parseRobots(txt) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = m[2].trim();
    if (key === 'user-agent') {
      if (!lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === 'allow' || key === 'disallow')) cur.rules.push({ allow: key === 'allow', path: val });
    }
  }
  const mine = groups.filter((g) => g.agents.some((a) => a !== '*' && UA.toLowerCase().startsWith(a)));
  const chosen = mine.length ? mine : groups.filter((g) => g.agents.includes('*'));
  return chosen.flatMap((g) => g.rules).filter((r) => r.path);
}
function allowed(rob, url) {
  if (rob.all !== undefined) return rob.all;
  const u = new URL(url);
  const path = u.pathname + u.search;
  let best = null;
  for (const r of rob.rules) {
    const re = new RegExp('^' + r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
    if (re.test(path) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  }
  return !best || best.allow;
}

// ---------- кандидаты на фото со страницы ----------
// Логотипы, заглушки и общие картинки сайта для соцсетей — не фото товара.
const BAD = /logo|favicon|sprite|icon|default[-_]?share|social|og[-_]?default|default[-_]og|meta_og|meta_twitter|__theme|missing[-_]product|placeholder|banner|hero[-_]bg|avatar|certification/i;
function attrs(tag) {
  const o = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) o[m[1].toLowerCase()] = m[3] ?? m[4];
  return o;
}
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x2F;/gi, '/').replace(/&quot;/g, '"');
function tokens(model) {
  // Части названия модели с цифрами: R760, SR650, V3, NF5280A7 — по ним узнаём фото товара на странице.
  return [...new Set(model.split(/[\s/(),–—-]+/).filter((w) => w.length >= 3 && /\d/.test(w) && /[a-z]/i.test(w)).map((w) => w.toLowerCase()))];
}
function candidatesFrom(html, pageUrl, model) {
  const out = [];
  const add = (u, why) => {
    if (!u) return;
    // Бывает несколько адресов в одной строке через запятую (так делает HPE).
    if (/,\s*https?:\/\//.test(u)) return u.split(/,\s*(?=https?:\/\/)/).forEach((x) => add(x, why));
    try {
      const abs = new URL(decode(u.trim()), pageUrl).href;
      if (!/^https?:/.test(abs) || /\.(svg|gif)(\?|$)/i.test(abs) || BAD.test(abs)) return;
      if (!out.some((c) => c.url === abs)) out.push({ url: abs, why });
    } catch {}
  };
  // 1) JSON-LD Product
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (x) => {
        if (!x || typeof x !== 'object') return;
        if (Array.isArray(x)) return x.forEach(walk);
        const t = [].concat(x['@type'] || []).join(' ');
        if (/Product/i.test(t) && x.image) [].concat(x.image).forEach((im) => add(typeof im === 'string' ? im : im?.url, 'json-ld'));
        Object.values(x).forEach(walk);
      };
      walk(JSON.parse(m[1]));
    } catch {}
  }
  // 2) <img>, в адресе или подписи которого есть модель
  const tk = tokens(model);
  if (tk.length) {
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const a = attrs(m[0]);
      const src = a['data-src'] || a.src || (a.srcset || '').split(',').pop()?.trim().split(/\s+/)[0];
      const hay = `${src || ''} ${a.alt || ''} ${a.title || ''}`.toLowerCase();
      if (src && tk.some((t) => hay.includes(t))) add(src, 'img+model');
    }
  }
  // 3) og:image / twitter:image / image_src
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    const k = (a.property || a.name || '').toLowerCase();
    if (['og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image', 'twitter:image:src'].includes(k)) add(a.content, k);
  }
  for (const m of html.matchAll(/<link\b[^>]*rel=["']image_src["'][^>]*>/gi)) add(attrs(m[0]).href, 'image_src');
  return out.slice(0, 8);
}

// ---------- Википедия: главное фото статьи и его лицензия (Wikimedia Commons) ----------
async function wikiCandidate(url) {
  const title = decodeURIComponent(new URL(url).pathname.replace(/^\/wiki\//, ''));
  const api = 'https://en.wikipedia.org/w/api.php?format=json&action=query&redirects=1';
  const r = await (await politeFetch(`${api}&prop=pageimages&piprop=original|name&titles=${encodeURIComponent(title)}`)).json();
  const page = Object.values(r.query?.pages || {})[0];
  if (!page?.pageimage) return [];
  const ii = await (await politeFetch(`${api}&prop=imageinfo&iiprop=url|extmetadata&titles=${encodeURIComponent('File:' + page.pageimage)}`)).json();
  const info = Object.values(ii.query?.pages || {})[0]?.imageinfo?.[0];
  if (!info) return [];
  const md = info.extmetadata || {};
  const strip = (s) => String(s?.value ?? '').replace(/<[^>]+>/g, '').trim();
  return [{
    url: info.url,
    why: 'wikipedia',
    license: strip(md.LicenseShortName),
    author: strip(md.Artist).slice(0, 120),
    filePage: info.descriptionurl,
  }];
}

// ---------- этапы ----------
async function pages() {
  const byHost = new Map();
  for (const slug of slugs) {
    const p = catalog.get(slug);
    const st = (state[slug] ||= { slug });
    st.model = p.model; st.brand = p.brand; st.section = p.section; st.sub = p.subcategory;
    const src = sourceOf(p);
    st.sourceKind = src.kind; st.page = src.url;
    if (isSoftware(p)) { st.status = 'software'; continue; }
    if (src.kind === 'none') { st.status = 'no-source'; continue; }
    if (src.kind === 'third-party') { st.status = 'third-party-source'; continue; }
    if (st.candidates) continue; // уже собрано
    if (!byHost.has(src.host)) byHost.set(src.host, []);
    byHost.get(src.host).push([slug, p, src]);
  }
  save();
  let done = 0;
  const total = [...byHost.values()].reduce((n, a) => n + a.length, 0);
  await Promise.all([...byHost.values()].map(async (items) => {
    for (const [slug, p, src] of items) {
      const st = state[slug];
      try {
        if (src.kind === 'wiki') {
          st.candidates = await wikiCandidate(src.url);
          st.status = st.candidates.length ? 'candidates' : 'no-image-on-page';
        } else {
          const rob = await robotsFor(new URL(src.url).origin);
          if (!allowed(rob, src.url)) { st.status = 'robots-disallow'; continue; }
          const r = await politeFetch(src.url, { headers: { Accept: 'text/html' } });
          st.http = r.status;
          st.finalUrl = r.url;
          if (!r.ok) { st.status = r.status === 403 || r.status === 429 ? 'blocked' : 'page-error'; continue; }
          const html = await r.text();
          st.candidates = candidatesFrom(html, r.url, p.model);
          st.status = st.candidates.length ? 'candidates' : 'no-image-on-page';
        }
      } catch (e) {
        st.status = 'page-error';
        st.error = String(e.message || e).slice(0, 160);
      } finally {
        done++;
        if (done % 10 === 0 || done === total) { save(); console.log(`страницы: ${done}/${total}`); }
      }
    }
  }));
  save();
}

/** Скачать один кандидат; true — если это годное фото (image/*, длинная сторона от 300 px). */
async function download(st, c) {
  try {
    const r = await politeFetch(c.url, { headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*' } });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) { st.tried.push(`${r.status} ${type.slice(0, 24)}`); return false; }
    const buf = Buffer.from(await r.arrayBuffer());
    const meta = await sharp(buf).metadata();
    if (Math.max(meta.width || 0, meta.height || 0) < 300) { st.tried.push(`мелкое ${meta.width}×${meta.height}`); return false; }
    const file = `orig/${st.slug}.${meta.format === 'jpeg' ? 'jpg' : meta.format}`;
    writeFileSync(new URL(file, CACHE), buf);
    Object.assign(st, { status: 'downloaded', file, image: c.url, why: c.why, width: meta.width, height: meta.height, alpha: !!meta.hasAlpha });
    if (c.license) Object.assign(st, { license: c.license, author: c.author, filePage: c.filePage });
    return true;
  } catch (e) {
    st.tried.push(String(e.message || e).slice(0, 80));
    return false;
  }
}

/** Обойти позиции, по очереди на каждый сайт (сайты — параллельно). */
async function perHost(todo, work) {
  const byHost = new Map();
  for (const slug of todo) {
    const host = new URL(state[slug].candidates[0].url).hostname;
    if (!byHost.has(host)) byHost.set(host, []);
    byHost.get(host).push(slug);
  }
  let done = 0;
  await Promise.all([...byHost.values()].map(async (list) => {
    for (const slug of list) {
      await work(state[slug]);
      if (++done % 10 === 0) { save(); console.log(`фото: ${done}/${todo.length}`); }
    }
  }));
  save();
  console.log(`фото: ${done}/${todo.length}`);
}

async function images() {
  const todo = slugs.filter((s) => state[s]?.status === 'candidates' || state[s]?.status === 'image-error');
  await perHost(todo, async (st) => {
    st.tried = [];
    for (const c of st.candidates.filter((x) => !BAD.test(x.url))) if (await download(st, c)) break;
    if (st.status !== 'downloaded') st.status = 'image-error';
  });
}

async function pick() {
  const review = JSON.parse(readFileSync(new URL('../../scripts/photos/review.json', import.meta.url), 'utf8'));
  const todo = slugs.filter((s) => review.pick?.[s] !== undefined && state[s]?.candidates?.[review.pick[s]]);
  await perHost(todo, async (st) => {
    st.tried = [];
    const n = review.pick[st.slug];
    if (await download(st, st.candidates[n])) st.picked = n;
  });
}

if (stage === 'pages') await pages();
else if (stage === 'images') await images();
else if (stage === 'pick') await pick();
else { console.error('Этап: pages, images или pick'); process.exit(1); }
