/**
 * Выборка позиций для пилота фото: пропорционально разделам каталога,
 * внутри раздела — по очереди из разных брендов (случайно, но воспроизводимо).
 * Запуск: node scripts/photos/sample.mjs [кол-во=200] > scripts/photos/pilot.json
 */
import { readFileSync } from 'node:fs';

const N = Number(process.argv[2] || 200);
const catalog = JSON.parse(readFileSync(new URL('../../src/data/catalog.generated.json', import.meta.url), 'utf8'));
// Позиции с главной страницы берём всегда — чтобы результат был виден сразу.
const must = ['dell-poweredge-r760', 'hpe-proliant-dl380-gen11', 'lenovo-thinksystem-sr650-v3'];

let seed = 20261220;
const rnd = () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const bySection = new Map();
for (const p of catalog) {
  if (must.includes(p.slug)) continue;
  if (!bySection.has(p.section)) bySection.set(p.section, []);
  bySection.get(p.section).push(p);
}
const rest = N - must.length;
const picked = [...must];
for (const [, items] of [...bySection].sort()) {
  const quota = Math.max(3, Math.round((rest * items.length) / catalog.length));
  const byBrand = new Map();
  for (const p of shuffle([...items])) {
    if (!byBrand.has(p.brand)) byBrand.set(p.brand, []);
    byBrand.get(p.brand).push(p);
  }
  const queues = shuffle([...byBrand.values()]);
  let taken = 0;
  while (taken < quota && queues.some((q) => q.length)) {
    for (const q of queues) {
      if (taken >= quota) break;
      const p = q.shift();
      if (p) { picked.push(p.slug); taken++; }
    }
  }
}
console.log(JSON.stringify(picked.slice(0, N), null, 1));
