// Generates the DDD Landscapes logo. Run: node design/logo/generate.mjs
// Option: OUT=<dir> writes the SVGs elsewhere.
//
// Three identical D-shaped leaves in a row, drawn as outlines, each one lying
// on top of the one before. In each D, the straight stroke is the leaf's
// midrib and the bowl is the blade. Where a leaf overlaps the one behind, a
// gap is cut out of the one behind, so the logo works in one colour and on
// any background.
//
// Every measurement is the leaf's height, h, times a power of PHI:
//   PHI^-1 = 0.618  PHI^-2 = 0.382  PHI^-3 = 0.236  PHI^-4 = 0.146
//   PHI^-5 = 0.090  PHI^-6 = 0.056
// The one exception is the 45° tilt.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PHI = (1 + Math.sqrt(5)) / 2;
const g = (n) => PHI ** -n; // golden fraction: g(1) = 0.618, g(2) = 0.382 ...
const out = process.env.OUT ?? dirname(fileURLToPath(import.meta.url));
const f = (n) => +n.toFixed(3);

const h = 100; // leaf height
const w = h * g(1); // leaf width: each leaf fills a golden rectangle
const LINE = h * g(5); // outline and vein thickness
const GAP = h * g(6); // gap cut where a leaf overlaps the one behind
const SPACING = h * g(1); // distance between leaves along the row
const TILT = 45; // degrees clockwise: leaves lean up and to the right
const PAD = h * g(2); // margin around the mark in the square icon

// One D-leaf, base corner at the origin, tip straight up. It is widest at
// 1/PHI of its height from the tip; the curve's control points are golden
// fractions of its golden rectangle.
const LEAF = [
  [
    [0, -h],
    [w * g(2), -h + h * g(5)],
    [w, -h + h * g(3)],
    [w, -h + h * g(1)],
  ],
  [
    [w, -h + h * g(1)],
    [w, -h + h * (1 - g(4))],
    [w * g(1), 0],
    [0, 0],
  ],
];
// Bézier helpers. Points are [x, y].
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const bez = ([a, b, c, d], t) =>
  lerp(
    lerp(lerp(a, b, t), lerp(b, c, t), t),
    lerp(lerp(b, c, t), lerp(c, d, t), t),
    t,
  );
// The part of a segment from 0 to t, and from t to 1.
function head([a, b, c, d], t) {
  const ab = lerp(a, b, t),
    bc = lerp(b, c, t),
    cd = lerp(c, d, t);
  const abc = lerp(ab, bc, t),
    bcd = lerp(bc, cd, t);
  return [a, ab, abc, lerp(abc, bcd, t)];
}
const rev = ([a, b, c, d]) => [d, c, b, a];
const tail = (seg, t) => rev(head(rev(seg), 1 - t));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Both corners of the D, where the straight midrib meets the bowl, are
// rounded with a circle that touches both the midrib and the bowl, so the
// outline runs smoothly round each corner with no kink. The tip is sharper
// than the base.
const TIP_RADIUS = h * g(+(process.env.TIP ?? 6));
const BASE_RADIUS = h * g(5);
function fillet(seg, from, step, CORNER) {
  const N = 2000;
  const near = (c) => {
    let best = { d: Infinity };
    for (let i = 0; i <= N; i++) {
      const p = bez(seg, i / N);
      const d = dist(c, p);
      if (d < best.d) best = { d, t: i / N, p };
    }
    return best;
  };
  // Slide the circle along the midrib, starting at the corner, until it
  // fits inside the leaf and just touches the bowl.
  for (let y = from; Math.abs(y - from) < h / 2; y += step) {
    const c = [CORNER, y];
    const n = near(c);
    const bowlX = n.p[0]; // the bowl lies to the right of the circle's centre
    if (bowlX > CORNER && n.d >= CORNER)
      return { c, t: n.t, p: n.p, m: [0, y], r: CORNER };
  }
  throw new Error('corner radius too large');
}
const tip = fillet(LEAF[0], -h, h / 20000, TIP_RADIUS);
const base = fillet(LEAF[1], 0, -h / 20000, BASE_RADIUS);
const BOWL = [tail(LEAF[0], tip.t), head(LEAF[1], base.t)];

// The vein: from the middle of the rounded base corner, bowing out towards
// the edge, then up to a point 1/PHI across and 1/PHI up the leaf.
const angle = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
const baseMid = (() => {
  const a = (angle(base.c, base.p) + angle(base.c, base.m)) / 2;
  return [base.c[0] + base.r * Math.cos(a), base.c[1] + base.r * Math.sin(a)];
})();
const VEIN = [baseMid, [w * g(1), -h * g(3)], [w * g(2), -h * g(1)]];

const pt = ([x, y]) => `${f(x)},${f(y)}`;
const arc = (r, to) => `A${f(r)},${f(r)} 0 0 1 ${pt(to)}`;
const leafPath =
  `M${pt(tip.m)}${arc(tip.r, BOWL[0][0])}` +
  BOWL.map((s) => `C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}`).join('') +
  `${arc(base.r, base.m)}Z`;
const veinPath = `M${pt(VEIN[0])}Q${pt(VEIN[1])} ${pt(VEIN[2])}`;
const place = (i) => `translate(${f(i * SPACING)} 0) rotate(${TILT})`;

// The bounding box of the mark, including line thickness, found by sampling
// the outline (curves and corner arcs) and rotating it into place.
const bounds = (() => {
  const a = (TILT * Math.PI) / 180;
  const rot = ([x, y]) => [
    x * Math.cos(a) - y * Math.sin(a),
    x * Math.sin(a) + y * Math.cos(a),
  ];
  const points = [];
  for (const seg of BOWL)
    for (let s = 0; s <= 200; s++) points.push(bez(seg, s / 200));
  for (const { c, p, m, r } of [tip, base]) {
    const a0 = angle(c, m);
    let a1 = angle(c, p);
    if (Math.abs(a1 - a0) > Math.PI) a1 += a1 < a0 ? 2 * Math.PI : -2 * Math.PI;
    for (let s = 0; s <= 50; s++) {
      const t = a0 + ((a1 - a0) * s) / 50;
      points.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]);
    }
  }
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < 3; i++)
    for (const q of points) {
      const [x, y] = rot(q);
      x0 = Math.min(x0, x + i * SPACING);
      x1 = Math.max(x1, x + i * SPACING);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  const r = LINE / 2;
  return { x: x0 - r, y: y0 - r, w: x1 - x0 + 2 * r, h: y1 - y0 + 2 * r };
})();

// The mark. `inks` gives a colour per leaf, back to front; one value colours
// them all. `id` keeps mask ids unique when several logos share a page.
function mark(inks, id) {
  const ink = (i) => inks[i] ?? inks[0];
  const leaf = (i) =>
    `<g transform="${place(i)}" fill="none" stroke="${ink(i)}" stroke-width="${f(LINE)}" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${leafPath}"/><path d="${veinPath}"/></g>`;
  // What a leaf cuts out of the leaves behind it: its whole shape, plus GAP
  // all round its outline.
  const cut = (i) =>
    `<path transform="${place(i)}" d="${leafPath}" fill="#000" stroke="#000" stroke-width="${f(LINE + 2 * GAP)}" stroke-linejoin="round"/>`;
  const m = {
    x: f(bounds.x - LINE),
    y: f(bounds.y - LINE),
    w: f(bounds.w + 2 * LINE),
    h: f(bounds.h + 2 * LINE),
  };
  let defs = '';
  let body = leaf(0);
  for (let i = 1; i < 3; i++) {
    defs +=
      `<mask id="${id}-${i}" maskUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}">` +
      `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="#fff"/>${cut(i)}</mask>`;
    body = `<g mask="url(#${id}-${i})">${body}</g>${leaf(i)}`;
  }
  return `<defs>${defs}</defs>${body}`;
}

const svg = (viewBox, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`;

// The mark on its own, trimmed to its edges.
const markBox = `${f(bounds.x)} ${f(bounds.y)} ${f(bounds.w)} ${f(bounds.h)}`;

// The mark centred in a rounded square, for favicons and profile pictures.
const side = Math.max(bounds.w, bounds.h) + 2 * PAD;
const iconX = bounds.x + bounds.w / 2 - side / 2;
const iconY = bounds.y + bounds.h / 2 - side / 2;
const iconBox = `${f(iconX)} ${f(iconY)} ${f(side)} ${f(side)}`;
const square = (fill) =>
  `<rect x="${f(iconX)}" y="${f(iconY)}" width="${f(side)}" height="${f(side)}" rx="${f(PAD * g(1))}" fill="${fill}"/>`;

const INK = '#000';
const PAPER = '#fff';
const PALE = '#ecf39e'; // lime cream
const OLIVE = '#7a8450'; // on light backgrounds
const TERRACOTTA = '#d1603d';

const files = {
  // One colour. currentColor lets a web page set the colour with CSS.
  'mark-mono.svg': svg(markBox, mark(['currentColor'], 'ddd-mono')),
  'mark-black.svg': svg(markBox, mark([INK], 'ddd-black')),
  'mark-white.svg': svg(markBox, mark([PAPER], 'ddd-white')),
  'icon-black.svg': svg(iconBox, square(INK) + mark([PAPER], 'ddd-icon')),
  // Colour versions, same geometry.
  'mark-colour.svg': svg(markBox, mark([OLIVE], 'ddd-colour')),
  'icon-colour.svg': svg(
    iconBox,
    square(OLIVE) + mark([PALE], 'ddd-icon-colour'),
  ),
};
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(out, name), content);
}

// The site favicon: the leaves filled solid in terracotta on a clear background,
// with no square behind them. Each leaf still has a gap cut out of the ones
// behind it, and its vein cut out as negative space. The box is square and fits the mark's width exactly, so the wide
// mark is as big as it can be at 16 and 32px.
function filledMark(ink, id) {
  const m = {
    x: f(bounds.x - LINE),
    y: f(bounds.y - LINE),
    w: f(bounds.w + 2 * LINE),
    h: f(bounds.h + 2 * LINE),
  };
  const mask = (name, cutout) =>
    `<mask id="${name}" maskUnits="userSpaceOnUse" x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}">` +
    `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="#fff"/>${cutout}</mask>`;
  // Each leaf has its vein cut out of it, as a gap the width of LINE. The
  // vein carries straight on back past the base, the way it was heading, so
  // the cut goes right through the leaf's edge.
  const [v0, v1] = VEIN;
  const dir = [v0[0] - v1[0], v0[1] - v1[1]];
  const len = Math.hypot(...dir);
  const out = [v0[0] + (dir[0] / len) * 2 * LINE, v0[1] + (dir[1] / len) * 2 * LINE];
  const throughVein = `M${pt(out)}L${pt(v0)}Q${pt(VEIN[1])} ${pt(VEIN[2])}`;
  const vein = (i) =>
    `<path transform="${place(i)}" d="${throughVein}" fill="none" stroke="#000" stroke-width="${f(LINE)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const leaf = (i) =>
    `<g mask="url(#${id}-v${i})"><path transform="${place(i)}" d="${leafPath}" fill="${ink}" stroke="${ink}" stroke-width="${f(LINE)}" stroke-linejoin="round"/></g>`;
  const cut = (i) =>
    `<path transform="${place(i)}" d="${leafPath}" fill="#000" stroke="#000" stroke-width="${f(LINE + 2 * GAP)}" stroke-linejoin="round"/>`;
  let defs = '';
  for (let i = 0; i < 3; i++) defs += mask(`${id}-v${i}`, vein(i));
  let body = leaf(0);
  for (let i = 1; i < 3; i++) {
    defs += mask(`${id}-${i}`, cut(i));
    body = `<g mask="url(#${id}-${i})">${body}</g>${leaf(i)}`;
  }
  return `<defs>${defs}</defs>${body}`;
}
const favSide = bounds.w;
const favX = bounds.x;
const favY = bounds.y + bounds.h / 2 - favSide / 2;
const favicon = svg(
  `${f(favX)} ${f(favY)} ${f(favSide)} ${f(favSide)}`,
  filledMark(TERRACOTTA, 'ddd-favicon'),
);
const site = process.env.OUT ?? join(out, '../../public');
writeFileSync(join(site, 'favicon.svg'), favicon);

console.log([...Object.keys(files), 'favicon.svg (public)'].join('\n'));
