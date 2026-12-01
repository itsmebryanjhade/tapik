// Builds Tapik's logo kit: outlined Onest wordmark (plain i dot) + the mark (person, shoulder tap, one ripple)
// on a softly lit teal tile + lockups. Matches components/landing/Logo.tsx (64-grid geometry x 8 = 512 grid).
// Run: node docs/brand/tools/build-logo.mjs docs/brand  (needs opentype.js and @fontsource/onest installed).
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';

const OUT = process.argv[2];
const C = { teal: '#06525c', tealTop: '#0b6a75', paper: '#f7f9f8', tap: '#f2b705', ink: '#0b2a2e', inkDark: '#e6efee', bgDark: '#0c1c1e' };
const r2 = (n) => Math.round(n * 100) / 100;

// ---------- Icon geometry (512 grid), traced from concept B and centred as one group ----------
const ICON = {
  pill: { x: 156, y: 192, w: 136, h: 240 },     // the person
  dot: { cx: 328, cy: 144, r: 60 },             // the tap, resting off the right shoulder
  ring: { cx: 328, cy: 144, r: 116 },           // one quiet ripple, centred on the tap
};
const pillEl = (p, fill) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.w / 2}" fill="${fill}"/>`;

function iconInner({ ring = true } = {}) {
  const { pill, dot, ring: rg } = ICON;
  return [
    ring ? `<circle cx="${rg.cx}" cy="${rg.cy}" r="${rg.r}" fill="none" stroke="${C.tap}" stroke-opacity="0.32" stroke-width="10" clip-path="url(#tapik-clip)"/>` : '',
    pillEl(pill, C.paper),
    `<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="url(#tapik-tap)"/>`,
  ].join('');
}

// Shared gradients: the lit teal tile, its top sheen, the warm tap. Clip keeps the ripple inside the tile.
const DEFS = `<defs><linearGradient id="tapik-tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e7f8a"/><stop offset="1" stop-color="#043f48"/></linearGradient><linearGradient id="tapik-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="tapik-tap" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffd84d"/><stop offset="1" stop-color="${C.tap}"/></radialGradient><clipPath id="tapik-clip"><rect width="512" height="512" rx="120"/></clipPath></defs>`;

// rounded tile (rx 120 on 512 = 15 on 64), lit from the top, with a hairline inner edge
const squircle = (s) => {
  const rx = r2(s * 120 / 512), k = s / 512;
  return `<rect width="${s}" height="${s}" rx="${rx}" fill="url(#tapik-tile)"/><rect width="${s}" height="${s}" rx="${rx}" fill="url(#tapik-sheen)"/><rect x="${r2(4 * k)}" y="${r2(4 * k)}" width="${r2(s - 8 * k)}" height="${r2(s - 8 * k)}" rx="${r2(rx - 4 * k)}" fill="none" stroke="#fff" stroke-opacity="0.12" stroke-width="${r2(8 * k)}"/>`;
};

const svg = (vb, body, label = 'Tapik') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${label}">${body.includes('url(#tapik-') ? DEFS : ''}${body}</svg>\n`;

// ---------- Wordmark: Onest Medium outlines, dotless i + a plain tittle centred on the stem ----------
const fontBuf = fs.readFileSync(path.resolve('node_modules/@fontsource/onest/files/onest-latin-500-normal.woff'));
const font = opentype.parse(fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength));
const SIZE = 200, TRACK = -0.022 * SIZE;
function wordmark(fill, dotFill = fill) {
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
  const r = stemW * 0.6;
  // a plain i dot in the letter colour; the yellow tap lives only in the icon
  const dot = { cx: (iBox.x1 + iBox.x2) / 2, cy: iBox.y1 - r - stemW * 0.59, r };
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
  `<rect width="512" height="512" fill="url(#tapik-tile)"/><g transform="translate(51.2 51.2) scale(0.8)">${iconInner()}</g>`);

// 3. Favicon: same tile, no ripple, heavier shapes for 16-32px
files['tapik-favicon.svg'] = svg('0 0 64 64',
  `<g transform="scale(0.125)">${squircle(512)}</g><rect x="19" y="22" width="18" height="32" rx="9" fill="${C.paper}"/><circle cx="41" cy="18" r="8" fill="url(#tapik-tap)"/>`);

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
  const bg = ''; // transparent on dark grounds too; only the letters change colour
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
  files['tapik-mark-mono.svg'] = svg('140 70 260 380',
    `${pillEl(pill, C.teal)}<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="${C.teal}"/>`);
}

fs.mkdirSync(OUT, { recursive: true });
for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), body);
console.log(Object.keys(files).map((n) => `${n} ${fs.statSync(path.join(OUT, n)).size}B`).join('\n'));
