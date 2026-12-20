/**
 * Рисованные иллюстрации оборудования (SVG) — замена фото, пока их нет.
 * Каждый вид отдаётся отдельным файлом /art/<вид>.svg (см. src/pages/art/[kind].svg.ts),
 * чтобы не встраивать тяжёлую графику в каждую страницу и карточку.
 */
const id = 'a';

function server(units: number, bays: number, id = 'a') {
  const W = 660;
  const H = units === 1 ? 64 : units === 2 ? 120 : 236;
  const g = `
    <defs>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#c9d0da"/><stop offset="1" stop-color="#a9b2bf"/>
      </linearGradient>
      <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a4252"/><stop offset="1" stop-color="#1d2230"/>
      </linearGradient>
      <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#9aa3b0"/><stop offset="1" stop-color="#cfd5dd"/>
      </linearGradient>
    </defs>`;
  let s = g;
  // корпус и «уши»
  s += `<rect x="0" y="0" width="26" height="${H}" rx="5" fill="url(#${id}e)"/>`;
  s += `<rect x="${W - 26}" y="0" width="26" height="${H}" rx="5" fill="url(#${id}e)"/>`;
  s += `<rect x="7" y="${H / 2 - 14}" width="12" height="28" rx="6" fill="none" stroke="#7d8796" stroke-width="2"/>`;
  s += `<rect x="${W - 19}" y="${H / 2 - 14}" width="12" height="28" rx="6" fill="none" stroke="#7d8796" stroke-width="2"/>`;
  s += `<rect x="24" y="0" width="${W - 48}" height="${H}" rx="6" fill="url(#${id}b)" stroke="#8f99a7"/>`;
  // левая панель
  s += `<rect x="34" y="8" width="54" height="${H - 16}" rx="4" fill="#20263a"/>`;
  s += `<circle cx="61" cy="${H / 2}" r="${Math.min(10, H / 8)}" fill="#0f1422" stroke="#5ee08f" stroke-width="2.5"/>`;
  s += `<rect x="44" y="16" width="34" height="6" rx="3" fill="#2f3850"/>`;
  s += `<circle cx="46" cy="${H - 18}" r="2.6" fill="#5ee08f"/><circle cx="56" cy="${H - 18}" r="2.6" fill="#4f8cff"/><circle cx="66" cy="${H - 18}" r="2.6" fill="#5ee08f"/>`;
  // зона дисков
  const x0 = 98;
  const x1 = W - 104;
  const top = units === 4 ? H - 104 : 8;
  const bh = units === 1 ? H - 16 : units === 2 ? H - 16 : 96;
  if (units === 4) {
    // верхняя решётка вентиляции для GPU-сервера
    s += `<rect x="${x0}" y="8" width="${x1 - x0 + 70}" height="${H - 124}" rx="4" fill="#1f2433"/>`;
    for (let r = 0; r < 10; r++)
      for (let c = 0; c < 42; c++)
        s += `<rect x="${x0 + 8 + c * 14.1}" y="${16 + r * 10.6}" width="9" height="5" rx="2" fill="#0d111b"/>`;
  }
  const bw = (x1 - x0) / bays;
  for (let i = 0; i < bays; i++) {
    const x = x0 + i * bw;
    s += `<rect x="${x + 1.2}" y="${top}" width="${bw - 2.4}" height="${bh}" rx="2.5" fill="url(#${id}d)"/>`;
    s += `<rect x="${x + 3}" y="${top + 4}" width="${bw - 6}" height="${Math.max(6, bh * 0.16)}" rx="1.5" fill="#4a5468"/>`;
    for (let k = 0; k < Math.floor(bh / 9) - 3; k++)
      s += `<rect x="${x + bw / 2 - 2.2}" y="${top + bh * 0.26 + k * 7}" width="4.4" height="3" rx="1" fill="#141925"/>`;
    s += `<circle cx="${x + bw / 2 - 3}" cy="${top + bh - 7}" r="1.7" fill="${i % 7 === 3 ? '#4f8cff' : '#5ee08f'}"/>`;
    s += `<circle cx="${x + bw / 2 + 3}" cy="${top + bh - 7}" r="1.7" fill="#5ee08f" opacity=".6"/>`;
  }
  // правая панель
  const rx = x1 + 6;
  s += `<rect x="${rx}" y="8" width="${W - 34 - rx}" height="${H - 16}" rx="4" fill="#20263a"/>`;
  for (let r = 0; r < Math.floor((H - 30) / 9); r++)
    for (let c = 0; c < 5; c++) s += `<circle cx="${rx + 10 + c * 10.5}" cy="${18 + r * 9}" r="2.6" fill="#0d111b"/>`;
  s += `<rect x="${rx + 10}" y="${H - 24}" width="16" height="8" rx="2" fill="#0d111b" stroke="#55607a"/>`;
  return { vb: `0 0 ${W} ${H}`, body: s };
}

function sw() {
  const W = 660, H = 64;
  let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3446"/><stop offset="1" stop-color="#151a27"/></linearGradient></defs>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" rx="6" fill="url(#${id}s)"/>`;
  s += `<rect x="14" y="14" width="40" height="36" rx="4" fill="#0e1220"/><circle cx="26" cy="26" r="3" fill="#5ee08f"/><circle cx="40" cy="26" r="3" fill="#4f8cff"/>`;
  for (let i = 0; i < 24; i++)
    for (let r = 0; r < 2; r++) {
      const x = 70 + i * 18.6 + Math.floor(i / 6) * 4;
      s += `<rect x="${x}" y="${12 + r * 22}" width="15" height="17" rx="2" fill="#0a0d16" stroke="#4b5568"/>`;
      s += `<rect x="${x + 3}" y="${12 + r * 22 + 3}" width="9" height="3" fill="${(i + r) % 5 ? '#5ee08f' : '#f2bf00'}" opacity=".85"/>`;
    }
  for (let i = 0; i < 4; i++) s += `<rect x="${540 + i * 26}" y="18" width="22" height="28" rx="3" fill="#0a0d16" stroke="#8a95a8"/>`;
  return { vb: `0 0 ${W} ${H}`, body: s };
}

function drive() {
  let s = `<defs><linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset="1" stop-color="#b7bfca"/></linearGradient></defs>`;
  s += `<rect x="10" y="10" width="300" height="200" rx="14" fill="url(#${id}h)" stroke="#8f99a7" stroke-width="2"/>`;
  s += `<rect x="34" y="34" width="190" height="110" rx="8" fill="#fff" stroke="#c9d0da"/>`;
  s += `<rect x="50" y="52" width="110" height="12" rx="3" fill="#1f5eff"/><rect x="50" y="74" width="150" height="7" rx="3" fill="#c9d0da"/><rect x="50" y="90" width="120" height="7" rx="3" fill="#c9d0da"/><rect x="50" y="116" width="70" height="14" rx="2" fill="#0b1220"/>`;
  s += `<rect x="236" y="34" width="50" height="150" rx="8" fill="#dfe4ea"/>`;
  for (let i = 0; i < 8; i++) s += `<rect x="${44 + i * 22}" y="172" width="14" height="22" rx="2" fill="#c8a44a"/>`;
  return { vb: '0 0 320 220', body: s };
}

function card() {
  let s = `<rect x="10" y="20" width="420" height="150" rx="10" fill="#14361f"/>`;
  s += `<rect x="30" y="38" width="250" height="114" rx="10" fill="#1d2230"/>`;
  for (let i = 0; i < 16; i++) s += `<rect x="${40 + i * 15}" y="46" width="8" height="98" rx="2" fill="#3a4252"/>`;
  s += `<rect x="300" y="50" width="56" height="56" rx="6" fill="#0b1220"/><rect x="368" y="50" width="44" height="22" rx="3" fill="#2b3a2f"/><rect x="368" y="80" width="44" height="22" rx="3" fill="#2b3a2f"/>`;
  for (let i = 0; i < 26; i++) s += `<rect x="${60 + i * 12}" y="170" width="8" height="18" fill="#d9b24c"/>`;
  s += `<rect x="430" y="10" width="14" height="190" rx="2" fill="#b7bfca"/>`;
  return { vb: '0 0 450 200', body: s };
}

function chip() {
  let s = `<rect x="40" y="40" width="160" height="160" rx="12" fill="#1d2230"/><rect x="62" y="62" width="116" height="116" rx="8" fill="#2c3446"/><circle cx="74" cy="74" r="5" fill="#5b6577"/>`;
  for (let i = 0; i < 9; i++) {
    const p = 56 + i * 16;
    s += `<rect x="${p}" y="18" width="8" height="22" rx="2" fill="#b7bfca"/><rect x="${p}" y="200" width="8" height="22" rx="2" fill="#b7bfca"/>`;
    s += `<rect x="18" y="${p}" width="22" height="8" rx="2" fill="#b7bfca"/><rect x="200" y="${p}" width="22" height="8" rx="2" fill="#b7bfca"/>`;
  }
  s += `<rect x="92" y="108" width="56" height="10" rx="3" fill="#1f5eff"/>`;
  return { vb: '0 0 240 240', body: s };
}

function rack() {
  let s = `<rect x="20" y="10" width="200" height="320" rx="10" fill="#1d2230"/><rect x="34" y="24" width="172" height="292" rx="6" fill="#0d111b"/>`;
  const rows = [16, 16, 30, 16, 30, 46, 16, 30, 16];
  let y = 32;
  rows.forEach((h, i) => {
    s += `<rect x="42" y="${y}" width="156" height="${h - 3}" rx="2" fill="${i % 3 === 2 ? '#2c3446' : '#a9b2bf'}"/>`;
    s += `<circle cx="52" cy="${y + (h - 3) / 2}" r="2.4" fill="#5ee08f"/>`;
    y += h + 3;
  });
  return { vb: '0 0 240 340', body: s };
}

function cable() {
  let s = `<path d="M30 160 C 120 40, 220 260, 330 120" fill="none" stroke="#1d2230" stroke-width="14" stroke-linecap="round"/>`;
  s += `<rect x="8" y="140" width="56" height="40" rx="6" fill="#b7bfca"/><rect x="300" y="100" width="56" height="40" rx="6" fill="#b7bfca"/><rect x="18" y="150" width="20" height="20" rx="2" fill="#1f5eff"/><rect x="326" y="110" width="20" height="20" rx="2" fill="#1f5eff"/>`;
  return { vb: '0 0 360 240', body: s };
}

/** Первый экран: участок стойки — GPU-сервер, серверы 2U и 1U, коммутатор на рейках. */
function heroStack() {
  const W = 660;
  const gap = 10;
  const units: [string, { vb: string; body: string }][] = [
    ['g', server(4, 8, 'g')],
    ['p', server(2, 24, 'p')],
    ['s', sw()],
    ['q', server(1, 10, 'q')],
    ['r', server(2, 24, 'r')],
  ];
  const H = units.reduce((h, [, u]) => h + Number(u.vb.split(' ')[3]), 0) + gap * (units.length - 1);
  // рейки стойки с отверстиями — видны в промежутках между устройствами
  let s = `<defs><linearGradient id="rk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3142"/><stop offset="1" stop-color="#3b4458"/></linearGradient></defs>`;
  for (const x of [0, W - 26]) {
    s += `<rect x="${x}" y="-6" width="26" height="${H + 12}" rx="3" fill="url(#rk)"/>`;
    for (let y = 4; y < H; y += 16) s += `<rect x="${x + 9}" y="${y}" width="8" height="8" rx="1.5" fill="#111521"/>`;
  }
  let y = 0;
  for (const [, u] of units) {
    const h = Number(u.vb.split(' ')[3]);
    s += `<svg x="0" y="${y}" width="${W}" height="${h}" viewBox="${u.vb}">${u.body}</svg>`;
    y += h + gap;
  }
  return { vb: `0 -6 ${W} ${H + 12}`, body: s };
}

const map: Record<string, () => { vb: string; body: string }> = {
  'server-1u': () => server(1, 10),
  'server-2u': () => server(2, 24),
  'server-4u': () => server(4, 8),
  gpu: () => server(4, 8),
  switch: sw,
  drive,
  card,
  chip,
  rack,
  cable,
  'hero-stack': heroStack,
};

export const artKinds = Object.keys(map);

function draw(kind: string) {
  return (map[kind] ?? map['server-2u'])();
}

/** Размеры иллюстрации (для width/height у <img>, чтобы не было сдвига вёрстки). */
export function artSize(kind: string): { w: number; h: number } {
  const [, , w, h] = draw(kind).vb.split(' ').map(Number);
  return { w, h };
}

/** Готовый SVG-файл иллюстрации. */
export function artSvg(kind: string): string {
  const art = draw(kind);
  const { w, h } = artSize(kind);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${art.vb}" width="${w}" height="${h}">${art.body}</svg>`;
}
