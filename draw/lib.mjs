// Small helpers for drawing SVG. A scene is a square of 1600 by 1600 that covers the wall and sticks to its bottom, so a tall
// wall shows its middle (about 350 to 1250 across) and a wide one its lower part (from about 700 down).

export const SIDE = 1600;
export const n = (v) => String(Math.round(v * 10) / 10);

/** The same "random" numbers every time, so a drawing only changes when its code does. */
export function dice(seed) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.in = (low, high) => low + (high - low) * next();
  next.of = (list) => list[Math.floor(next() * list.length)];
  return next;
}

/** A line that flows through points. */
export function flow(points, start = "M") {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `${start}${n(points[0][0])} ${n(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(a[0] + (b[0] - p[0]) / 6)} ${n(a[1] + (b[1] - p[1]) / 6)} ${n(b[0] - (q[0] - a[0]) / 6)} ${n(b[1] - (q[1] - a[1]) / 6)} ${n(b[0])} ${n(b[1])}`;
  }
  return d;
}

export const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}"${more && ` ${more}`}/>`;
export const line = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"${more && ` ${more}`}/>`;
export const dot = (x, y, r, fill, more = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${more && ` ${more}`}/>`;
export const oval = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${more && ` ${more}`}/>`;
export const box = (x, y, w, h, fill, more = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${more && ` ${more}`}/>`;
export const group = (inside, more) => `<g ${more}>${inside}</g>`;
export const at = (x, y, inside, { scale = 1, turn = 0, flip = false, more = "" } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)})${turn ? ` rotate(${n(turn)})` : ""}${scale !== 1 || flip ? ` scale(${flip ? `${-scale} ${scale}` : scale})` : ""}"${more && ` ${more}`}>${inside}</g>`.replace(/scale\(([^)]*)\)/, (_, s) => `scale(${s.split(" ").map((v) => Math.round(v * 1000) / 1000).join(" ")})`);

/** Ground with gentle waves. `y(x)` says where its top is, so things can stand on it. */
export function hill(top, height, seed, waves = 1) {
  const r = dice(seed), [a, b, c] = [r() * 7, r() * 7, r() * 7];
  const y = (x) => top + height * (0.6 * Math.sin((x / SIDE) * 3.4 * waves + a) + 0.3 * Math.sin((x / SIDE) * 7.3 * waves + b) + 0.1 * Math.sin((x / SIDE) * 15 * waves + c));
  const points = [];
  for (let x = -40; x <= SIDE + 40; x += 80) points.push([x, y(x)]);
  return { y, line: flow(points), d: `${flow(points)}V${SIDE + 120}H-40Z` };
}

/** One drawing, with the gradients and parts it uses more than once. */
export class Picture {
  constructor(width = SIDE, height = SIDE, sticks = "xMidYMax slice") {
    this.head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"${sticks ? ` preserveAspectRatio="${sticks}"` : ""}>`;
    this.defs = new Map();
    this.body = [];
  }
  /** Moves everything up a little, away from the bar at the bottom of the wall. */
  lift(by) { this.body = [`<g transform="translate(0 ${-by})">`, ...this.body, "</g>"]; return this; }
  add(...parts) { this.body.push(...parts.flat(9)); return this; }
  define(key, make) {
    if (!this.defs.has(key)) { const id = `a${this.defs.size}`; this.defs.set(key, { id, made: make(id) }); }
    return this.defs.get(key).id;
  }
  /** From top to bottom, or as `turn` says: "x1 y1 x2 y2" from 0 to 1. */
  slope(stops, turn = "0 0 0 1") {
    const [x1, y1, x2, y2] = turn.split(" ");
    return `url(#${this.define(`s${stops}${turn}`, (id) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${this.stops(stops)}</linearGradient>`)})`;
  }
  round(stops) { return `url(#${this.define(`r${stops}`, (id) => `<radialGradient id="${id}">${this.stops(stops)}</radialGradient>`)})`; }
  stops(stops) { return stops.map(([where, color, seen = 1]) => `<stop offset="${where}" stop-color="${color}"${seen === 1 ? "" : ` stop-opacity="${seen}"`}/>`).join(""); }
  /** A soft light. */
  glow(x, y, r, color, seen = 1) { return dot(x, y, r, this.round([[0, color, seen], [0.25, color, seen * 0.5], [0.6, color, seen * 0.13], [1, color, 0]])); }
  /** Something drawn once and put in many places. */
  stamp(key, inside, x, y, { scale = 1, turn = 0, flip = false, more = "" } = {}) {
    const id = this.define(`p${key}`, (id) => `<g id="${id}">${inside}</g>`);
    const s = (v) => Math.round(v * 1000) / 1000;
    return `<use href="#${id}" transform="translate(${n(x)} ${n(y)})${turn ? `rotate(${n(turn)})` : ""}${scale !== 1 || flip ? `scale(${flip ? `${s(-scale)} ${s(scale)}` : s(scale)})` : ""}"${more && ` ${more}`}/>`;
  }
  clip(shape, inside) { return `<g clip-path="url(#${this.define(`c${shape}`, (id) => `<clipPath id="${id}"><path d="${shape}"/></clipPath>`)})">${inside}</g>`; }
  toString() { return `${this.head}${this.defs.size ? `<defs>${[...this.defs.values()].map((d) => d.made).join("")}</defs>` : ""}${this.body.join("")}</svg>\n`; }
}

export const stars = (r, count, color, { top = 0, bottom = 1000 } = {}) =>
  Array.from({ length: count }, () => dot(r() * SIDE, r.in(top, bottom), r.of([1.5, 2, 2, 2.6, 3.6]), color, `opacity="${n(r.in(0.35, 1))}"`));

/** Leaves, about 100 tall, around their middle. */
export const MAPLE = "M0-50L9-32 20-38 16-13 28-26 32-17 48-20 42-4 49 2 26 20 29 29 3 25 4 52H-4L-3 25-29 29-26 20-49 2-42-4-48-20-32-17-28-26-16-13-20-38-9-32Z";
export const OAK = "M0-50C10-50 12-41 9-35 20-40 27-29 16-21 30-23 34-9 19-5 33-2 32 13 17 12 25 20 15 32 4 27L3 52H-3L-4 27C-15 32-25 20-17 12-32 13-33-2-19-5-34-9-30-23-16-21-27-29-20-40-9-35-12-41-10-50 0-50Z";
export const BEECH = "M0-50C22-32 28-4 3 30L3 52H-3L-3 30C-28-4-22-32 0-50Z";
export const GINKGO = "M-3 52C-2 30-4 14-8 6-24 2-42-6-48-18-40-34-20-44-4-42L0-28 4-42C20-44 40-34 48-18 42-6 24 2 8 6 4 14 2 30 3 52Z";

/** Five petals around 0, about 2 wide. */
export function blossom(petal, middle, heart) {
  const one = "M0 0C-.62-.3-.55-1-.12-1L0-.86 .12-1C.55-1 .62-.3 0 0Z";
  const around = (a, inside) => `<g transform="rotate(${a})">${inside}</g>`;
  return [0, 72, 144, 216, 288].map((a) => around(a, `<path d="${one}" fill="${petal}"/>`) + around(a + 36, `<circle cy="-.42" r=".07" fill="${heart}"/>`)).join("") + `<circle r=".27" fill="${middle}"/>`;
}

/** A firework: rays that bend down a little, with a light at the end of each. */
export function burst(r, size, rays, color, spark, { rings = [1, 0.62] } = {}) {
  const out = [];
  for (const [i, ring] of rings.entries()) for (let k = 0; k < rays; k++) {
    const a = ((k + i * 0.5) / rays) * Math.PI * 2, long = size * ring * r.in(0.9, 1.05);
    const x = Math.cos(a) * long, y = Math.sin(a) * long, sag = long * 0.12;
    out.push(line(`M${n(x * 0.28)} ${n(y * 0.28)}Q${n(x * 0.7)} ${n(y * 0.7 - sag * 0.2)} ${n(x)} ${n(y + sag)}`, color, size * 0.017, `opacity="${ring}"`), dot(x, y + sag, size * 0.028, spark));
  }
  return out.join("");
}

/** A bird far away. */
export const bird = (x, y, s, color) => line(`M${n(x - s)} ${n(y - s * 0.32)}Q${n(x - s * 0.4)} ${n(y - s * 0.5)} ${n(x)} ${n(y)}Q${n(x + s * 0.4)} ${n(y - s * 0.5)} ${n(x + s)} ${n(y - s * 0.32)}`, color, s * 0.16);

/** A fluffy cloud with a flat bottom. */
export const cloud = (x, y, s, fill, more = "") => path(`M${n(x - s)} ${n(y)}a${n(s * 0.24)} ${n(s * 0.24)} 0 0 1 ${n(s * 0.2)} ${n(-s * 0.36)}a${n(s * 0.36)} ${n(s * 0.36)} 0 0 1 ${n(s * 0.62)} ${n(-s * 0.2)}a${n(s * 0.3)} ${n(s * 0.3)} 0 0 1 ${n(s * 0.55)} ${n(s * 0.16)}a${n(s * 0.22)} ${n(s * 0.22)} 0 0 1 ${n(s * 0.38)} ${n(s * 0.4)}Z`, fill, more);
