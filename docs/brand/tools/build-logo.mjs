// Builds Tapik's flat logo kit from concept B: outlined Onest wordmark + flat icon + lockups.
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';

const OUT = process.argv[2];
const C = { teal: '#06525c', tealTop: '#0b6a75', paper: '#f7f9f8', tap: '#f2b705', ink: '#0b2a2e', inkDark: '#e6efee', bgDark: '#0c1c1e' };
const r2 = (n) => Math.round(n * 100) / 100;

// ---------- Icon geometry (512 grid), traced from concept B and centred as one group ----------
const ICON = {
  pill: { x: 161, y: 166, w: 124, h: 244 },     // the person
  dot: { cx: 312, cy: 152, r: 48 },             // the tap, just touching the right shoulder (6px air)
  ring: { cx: 322, cy: 150, r: 100 },           // the quiet signal, centred on the tap
};
const pillEl = (p, fill) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.w / 2}" fill="${fill}"/>`;

function iconInner({ ring = true } = {}) {
  const { pill, dot, ring: rg } = ICON;
  return [
    ring ? `<circle cx="${rg.cx}" cy="${rg.cy}" r="${rg.r}" fill="${C.tap}" fill-opacity="0.08" stroke="${C.tap}" stroke-opacity="0.45" stroke-width="5"/>` : '',
    pillEl(pill, C.paper),
    `<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="${C.tap}"/>`,
  ].join('');
}

// rounded square at the iOS-like 22.5% corner
const squircle = (s, x = 0, y = 0) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r2(s * 0.225)}" fill="${C.teal}"/>`;

const svg = (vb, body, label = 'Tapik') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${label}">${body}</svg>\n`;

// ---------- Wordmark: Onest Medium outlines, dotless i + the tap dot kissing the stem ----------
const fontBuf = fs.readFileSync(path.resolve('node_modules/@fontsource/onest/files/onest-latin-500-normal.woff'));
const font = opentype.parse(fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength));
const SIZE = 200, TRACK = -0.022 * SIZE;
function wordmark(fill, dotFill = C.tap) {
  const glyphs = font.stringToGlyphs('tapık');
  let x = 0, d = '', iBox = null;
  const scale = SIZE / font.unitsPerEm;
  glyphs.forEach((g, i) => {
    const p = g.getPath(x, 0, SIZE);
    d += p.toPathData(2);
    if (i === 3) iBox = p.getBoundingBox();
    const next = glyphs[i + 1];
    x += g.advanceWidth * scale + (next ? font.getKerningValue(g, next) * scale : 0) + (next ? TRACK : 0);
  });
  const stemW = iBox.x2 - iBox.x1;
  const r = stemW * 0.8;
  // rests on the stem's right shoulder, like the icon's tap: a hair of space, nudged right
  const dot = { cx: (iBox.x1 + iBox.x2) / 2 + stemW * 0.38, cy: iBox.y1 - r - stemW * 0.14, r };
  const all = new opentype.Path(); all.commands = font.getPath('tapk', 0, 0, SIZE).commands;
  const box = { x1: 0, x2: x - TRACK * 0, y1: Math.min(font.getPath('k', 0, 0, SIZE).getBoundingBox().y1, dot.cy - r), y2: 0 };
  // descender of p
  box.y2 = font.getPath('p', 0, 0, SIZE).getBoundingBox().y2;
  const xh = -font.getPath('a', 0, 0, SIZE).getBoundingBox().y1; // x-height in px
  return {
    body: `<path d="${d}" fill="${fill}"/><circle cx="${r2(dot.cx)}" cy="${r2(dot.cy)}" r="${r2(dot.r)}" fill="${dotFill}"/>`,
    box, xh, width: x,
  };
}

const files = {};

// 1. App icon (flat companion of B)
files['tapik-icon.svg'] = svg('0 0 512 512', squircle(512) + iconInner());

// 2. Maskable PWA icon: full bleed, artwork in the 80% safe zone
files['tapik-icon-maskable.svg'] = svg('0 0 512 512',
  `<rect width="512" height="512" fill="${C.teal}"/><g transform="translate(51.2 51.2) scale(0.8)">${iconInner()}</g>`);

// 3. Favicon: no ring, heavier shapes for 16-32px
files['tapik-favicon.svg'] = svg('0 0 64 64',
  `${squircle(64)}<rect x="19" y="22" width="18" height="32" rx="9" fill="${C.paper}"/><circle cx="41" cy="18" r="8" fill="${C.tap}"/>`);

// 4. Wordmark alone (ink on light)
{
  const w = wordmark(C.ink);
  const pad = 8;
  files['tapik-wordmark.svg'] = svg(`${r2(w.box.x1 - pad)} ${r2(w.box.y1 - pad)} ${r2(w.width + pad * 2)} ${r2(w.box.y2 - w.box.y1 + pad * 2)}`, w.body);
}

// 5. Lockups: icon height = 2.2 x the wordmark x-height, gap = 0.5 icon, clear space = 0.25 icon
function horizontal(dark) {
  const w = wordmark(dark ? C.inkDark : C.ink);
  const H = w.xh * 2.2, s = H / 512, gap = H * 0.42, clear = H * 0.25;
  const textX = H + gap;
  const baseline = H / 2 + w.xh / 2; // centre the x-height on the icon
  const top = Math.min(0, baseline + w.box.y1), bottom = Math.max(H, baseline + w.box.y2);
  const width = textX + w.width;
  const bg = dark ? `<rect x="${r2(-clear)}" y="${r2(top - clear)}" width="${r2(width + clear * 2)}" height="${r2(bottom - top + clear * 2)}" fill="${C.bgDark}"/>` : '';
  return svg(`${r2(-clear)} ${r2(top - clear)} ${r2(width + clear * 2)} ${r2(bottom - top + clear * 2)}`,
    `${bg}<g transform="scale(${r2(s * 1000) / 1000})">${squircle(512)}${iconInner()}</g><g transform="translate(${r2(textX)} ${r2(baseline)})">${w.body}</g>`);
}
files['tapik-lockup-horizontal.svg'] = horizontal(false);
files['tapik-lockup-horizontal-dark.svg'] = horizontal(true);

{
  const w = wordmark(C.ink);
  const H = w.width * 0.62, s = H / 512, gap = H * 0.22, clear = H * 0.25;
  const textX = (H - w.width) / 2;
  const baseline = H + gap - w.box.y1;
  const bottom = baseline + w.box.y2;
  files['tapik-lockup-stacked.svg'] = svg(`${r2(Math.min(0, textX) - clear)} ${r2(-clear)} ${r2(Math.max(H, w.width) + clear * 2)} ${r2(bottom + clear * 2)}`,
    `<g transform="scale(${r2(s * 1000) / 1000})">${squircle(512)}${iconInner()}</g><g transform="translate(${r2(textX)} ${r2(baseline)})">${w.body}</g>`);
}

// 6. One-colour mark (teal, for stamps, embossing, single-ink print)
{
  const { pill, dot } = ICON;
  files['tapik-mark-mono.svg'] = svg('140 40 220 390',
    `${pillEl(pill, C.teal)}<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="${C.teal}"/>`);
}

fs.mkdirSync(OUT, { recursive: true });
for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), body);
console.log(Object.keys(files).map((n) => `${n} ${fs.statSync(path.join(OUT, n)).size}B`).join('\n'));
