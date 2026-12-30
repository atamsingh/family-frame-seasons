// One screensaver for every day in seasons.json, on one canvas, with nothing to load.
//
// A day says what it wants to see in its `show`: { "scene": "snow", "colors": ["#ffffff", "#9cc8ff"] }. Without colours a scene has its
// own. Without a scene, or with one that isn't in here, soft lights drift by.
//
// Every scene has the same few parts:
//
//   step(dt)     moves everything along. No drawing and no browser in here, so node --test can run it for hours
//   draw(g)      paints what step left behind
//   poke(x, y)   a finger came down, or moved
//
// Distances are the same on every screen: its short side is 1000 long. What moves is painted once on a small canvas of its own
// (Paint) and then only copied, which a slow tablet can do 30 times a second. Everything lives in lists of a fixed length.

const TAU = Math.PI * 2;
const { sin, cos, abs, min, max, hypot, floor, PI, exp } = Math;
const clamp = (v, low, high) => max(low, min(high, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** Up at the start of a life, down at its end, and 1 in between. */
const life = (age, long, up, down) => smooth(age / up) * smooth((long - age) / down);
/** Around the edge and in again on the other side. */
const wrap = (v, low, high) => (v < low ? v + high - low : v > high ? v - high + low : v);
/** From -1 to 1 and back once every `turn`, without waiting at the ends as a sine does: a bright number shouldn't wait anywhere. */
export const sway = (turn) => Math.asin(0.97 * sin(TAU * turn)) / Math.asin(0.97);
const many = (count, make) => Array.from({ length: count }, (_, i) => make(i));

// ---------------------------------------------------------------------------------------------------------- The time

/** "9:41" or "21:41", as this screen writes it. */
export function timeText(now, language = []) {
  const parts = new Intl.DateTimeFormat(language, { hour: "numeric", minute: "2-digit", numberingSystem: "latn" }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get("hour")}:${get("minute")}`;
}

/** Late in the evening everything is darker still: 1 by day, 0.6 at night, and slowly in between. */
export function brightness(now) {
  const hour = now.getHours() + now.getMinutes() / 60;
  const night = hour < 12 ? 1 - clamp(hour - 6, 0, 1) : clamp((hour - 20) / 1.5, 0, 1);
  return 1 - 0.4 * night;
}

// Drawn here, not with a font: a font may not be there. Each is 1 tall and about 0.54 wide around its middle.
const loop = (c, x, y, rx, ry) => { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
const GLYPHS = {
  0: (c) => loop(c, 0, 0, 0.27, 0.5),
  1: (c) => { c.moveTo(-0.17, -0.33); c.lineTo(0.05, -0.5); c.lineTo(0.05, 0.5); },
  2: (c) => { c.moveTo(-0.26, -0.27); c.bezierCurveTo(-0.24, -0.58, 0.27, -0.6, 0.27, -0.22); c.bezierCurveTo(0.27, 0.05, -0.12, 0.2, -0.27, 0.5); c.lineTo(0.28, 0.5); },
  3: (c) => { c.moveTo(-0.24, -0.4); c.bezierCurveTo(-0.1, -0.56, 0.25, -0.54, 0.25, -0.26); c.bezierCurveTo(0.25, -0.08, 0.08, -0.03, -0.06, -0.03); c.bezierCurveTo(0.12, -0.03, 0.28, 0.03, 0.28, 0.23); c.bezierCurveTo(0.28, 0.56, -0.14, 0.58, -0.27, 0.37); },
  4: (c) => { c.moveTo(0.12, 0.5); c.lineTo(0.12, -0.5); c.lineTo(-0.3, 0.2); c.lineTo(0.3, 0.2); },
  5: (c) => { c.moveTo(0.23, -0.5); c.lineTo(-0.19, -0.5); c.lineTo(-0.23, -0.06); c.bezierCurveTo(-0.1, -0.17, 0.28, -0.2, 0.28, 0.17); c.bezierCurveTo(0.28, 0.56, -0.12, 0.58, -0.27, 0.38); },
  6: (c) => { c.moveTo(0.17, -0.48); c.bezierCurveTo(-0.08, -0.38, -0.27, -0.1, -0.27, 0.21); loop(c, 0, 0.21, 0.27, 0.29); },
  7: (c) => { c.moveTo(-0.27, -0.5); c.lineTo(0.27, -0.5); c.bezierCurveTo(0.1, -0.2, -0.06, 0.1, -0.08, 0.5); },
  8: (c) => { loop(c, 0, -0.26, 0.22, 0.24); loop(c, 0, 0.24, 0.27, 0.26); },
  9: (c) => { c.moveTo(-0.17, 0.48); c.bezierCurveTo(0.08, 0.38, 0.27, 0.1, 0.27, -0.21); loop(c, 0, -0.21, 0.27, 0.29); },
  ":": (c) => { c.moveTo(0, -0.17); c.lineTo(0, -0.165); c.moveTo(0, 0.24); c.lineTo(0, 0.245); },
};
const TALL = 118, WIDE = { ":": 0.36 };
const across = (text) => [...text].reduce((sum, c) => sum + (WIDE[c] ?? 0.76), 0) * TALL;

/** The time wanders over the whole screen, never fast and never still. */
export class Clock {
  constructor(world) { this.world = world; this.text = ""; this.at = world.random() * 5000; this.x = this.y = 0; this.step(0); }
  step(dt) {
    this.at += dt;
    const { w, h } = this.world;
    this.x = w / 2 + (w / 2 - across(this.text || "00:00") / 2 - 50) * sway(this.at / 431);
    this.y = h / 2 + (h / 2 - TALL - 30) * sway(this.at / 677);
  }
  draw(g, paint, color) {
    if (!this.text) return;
    const wide = across(this.text) + 60;
    g.globalAlpha = 0.62;
    paint.put(g, `time ${this.text}`, [-wide / 2, -TALL, wide, TALL * 2], (c) => {
      c.strokeStyle = color;
      c.lineWidth = TALL * 0.085;
      let x = -across(this.text) / 2;
      for (const char of this.text) {
        const step = (WIDE[char] ?? 0.76) * TALL;
        c.save(); c.translate(x + step / 2, 0); c.beginPath();
        c.scale(TALL, TALL); GLYPHS[char](c); c.scale(1 / TALL, 1 / TALL);
        c.stroke(); c.restore();
        x += step;
      }
    }, this.x, this.y);
    g.globalAlpha = 1;
  }
  tell(text, paint) {
    if (text === this.text) return;
    paint?.drop(`time ${this.text}`); // one picture at a time
    this.text = text;
  }
}

// ------------------------------------------------------------------------------------------------------------- Paint

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
export const isColor = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

/** Pictures painted once, at the size the screen needs, and copied from then on. */
export class Paint {
  constructor(scale) { this.scale = scale; this.kept = new Map(); }
  /** `box` is x, y, width and height around the thing's own middle. */
  put(g, key, box, paint, x, y, turn = 0, sx = 1, sy = sx) {
    let image = this.kept.get(key);
    if (!image) {
      image = document.createElement("canvas");
      image.width = max(1, Math.ceil(box[2] * this.scale));
      image.height = max(1, Math.ceil(box[3] * this.scale));
      const c = image.getContext("2d");
      c.scale(image.width / box[2], image.height / box[3]);
      c.translate(-box[0], -box[1]);
      c.lineCap = c.lineJoin = "round";
      paint(c);
      this.kept.set(key, image);
    }
    const s = this.scale;
    if (turn) { const a = cos(turn) * s, b = sin(turn) * s; g.setTransform(a * sx, b * sx, -b * sy, a * sy, x * s, y * s); }
    else g.setTransform(sx * s, 0, 0, sy * s, x * s, y * s);
    g.drawImage(image, box[0], box[1], box[2], box[3]);
  }
  /** A soft round light. */
  glow(g, color, x, y, r, seen = 1, ry = r) {
    if (seen < 0.01) return;
    g.globalAlpha = min(1, seen);
    this.put(g, `glow${color}`, [-32 / this.scale, -32 / this.scale, 64 / this.scale, 64 / this.scale], (c) => {
      const r = 32 / this.scale, light = c.createRadialGradient(0, 0, 0, 0, 0, r), tone = rgb(color);
      for (const [where, much] of [[0, 1], [0.16, 0.72], [0.42, 0.2], [1, 0]]) light.addColorStop(where, `rgba(${tone},${much})`);
      c.fillStyle = light;
      c.fillRect(-r, -r, r * 2, r * 2);
    }, x, y, 0, (r * this.scale) / 32, (ry * this.scale) / 32);
    g.globalAlpha = 1;
  }
  /** For lines and shapes that are different every time. */
  free(g) { g.setTransform(this.scale, 0, 0, this.scale, 0, 0); }
  drop(key) { const image = this.kept.get(key); if (image) { image.width = image.height = 0; this.kept.delete(key); } }
  clear() { for (const key of [...this.kept.keys()]) this.drop(key); }
}

const shape = (c, fill, d) => { c.fillStyle = fill; c.fill(new Path2D(d)); };
const stroke = (c, color, wide, d) => { c.strokeStyle = color; c.lineWidth = wide; c.stroke(new Path2D(d)); };
const disc = (c, fill, x, y, rx, ry = rx) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };

const MAPLE = "M0-50L9-32 20-38 16-13 28-26 32-17 48-20 42-4 49 2 26 20 29 29 3 25 4 52H-4L-3 25-29 29-26 20-49 2-42-4-48-20-32-17-28-26-16-13-20-38-9-32Z";
const LEAVES = [
  MAPLE,
  "M0-50C10-50 12-41 9-35 20-40 27-29 16-21 30-23 34-9 19-5 33-2 32 13 17 12 25 20 15 32 4 27L3 52H-3L-4 27C-15 32-25 20-17 12-32 13-33-2-19-5-34-9-30-23-16-21-27-29-20-40-9-35-12-41-10-50 0-50Z",
  "M0-50C22-32 28-4 3 30L3 52H-3L-3 30C-28-4-22-32 0-50Z",
  "M-3 52C-2 30-4 14-8 6-24 2-42-6-48-18-40-34-20-44-4-42L0-28 4-42C20-44 40-34 48-18 42-6 24 2 8 6 4 14 2 30 3 52Z",
];

// ------------------------------------------------------------------------------------------------------------ Scenes
//
// `world` has the size as w and h, `random`, `calm` for people who want little movement, and `colors`.

class Scene {
  static sky = ["#04060f", "#0b1226"];
  static ink = "#dfe8f5";
  static colors = ["#7fa6e8", "#b9a2ec", "#7fd0c8"];
  constructor(world) {
    Object.assign(this, { world, ...world, now: 0 });
    this.colors = world.colors?.length ? world.colors : this.constructor.colors;
  }
  in(low, high) { return low + (high - low) * this.random(); }
  of(list) { return list[floor(this.random() * list.length)]; }
  spot() { return { x: this.random() * this.w, y: this.random() * this.h }; }
  color(i) { return this.colors[i % this.colors.length]; }
  step(dt) { this.now += dt; }
  draw() {}
  poke() {}
  /** Once, after it has run for a bit and before anyone sees it. */
  ready() {}
  /** What flies out of a finger: a fixed number of small things, the oldest makes room for the newest. */
  sparks(count) { this.flying = many(count, () => ({ x: 0, y: 0, vx: 0, vy: 0, age: 9, long: 1, k: 0, r: 0, turn: 0, spin: 0 })); this.next = 0; }
  throw(x, y, count, fast, long, size) {
    for (let i = 0; i < count; i++) {
      const f = this.flying[this.next = (this.next + 1) % this.flying.length], a = this.random() * TAU, v = fast * this.in(0.35, 1);
      Object.assign(f, { x, y, vx: cos(a) * v, vy: sin(a) * v, age: 0, long: long * this.in(0.7, 1), k: floor(this.random() * 12), r: size * this.in(0.6, 1), turn: a, spin: this.in(-2, 2) });
    }
  }
  fly(dt, weight) {
    for (const f of this.flying) {
      if (f.age > f.long) continue;
      const slow = exp(-dt * 1.7);
      f.vx *= slow; f.vy = f.vy * slow + weight * dt;
      f.x += f.vx * dt; f.y += f.vy * dt; f.turn += f.spin * dt; f.age += dt;
    }
  }
  drawFlying(draw) { for (const f of this.flying) if (f.age < f.long) draw(f, life(f.age, f.long, 0.12, f.long * 0.6)); }
}

/** Nothing on, or something this version doesn't know: soft lights that drift and breathe. */
class Drift extends Scene {
  constructor(world) {
    super(world);
    this.lights = many(26, (i) => ({ ...this.spot(), r: this.in(30, 130), a: this.random() * TAU, b: this.random() * TAU, v: this.in(5, 13), k: i }));
    this.rings = many(5, () => ({ x: 0, y: 0, age: 99 }));
    this.next = 0;
  }
  step(dt) {
    super.step(dt);
    for (const l of this.lights) {
      l.a += dt * 0.05 * sin(this.now * 0.07 + l.k); l.b += dt * 0.35;
      l.x = wrap(l.x + cos(l.a) * l.v * dt, -140, this.w + 140); l.y = wrap(l.y - (4 + abs(sin(l.a)) * l.v) * dt, -140, this.h + 140);
    }
    for (const r of this.rings) r.age += dt;
  }
  draw(g, paint) {
    for (const l of this.lights) paint.glow(g, this.color(l.k), l.x, l.y, l.r, 0.3 + 0.16 * sin(l.b));
    paint.free(g);
    for (const [i, r] of this.rings.entries()) if (r.age < 4) {
      g.globalAlpha = 0.5 * life(r.age, 4, 0.2, 3); g.strokeStyle = this.color(i); g.lineWidth = 5;
      g.beginPath(); g.arc(r.x, r.y, 20 + 260 * (1 - exp(-r.age * 0.9)), 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
  }
  poke(x, y) {
    if (this.rings[this.next].age < 0.18) return;
    this.next = (this.next + 1) % this.rings.length;
    Object.assign(this.rings[this.next], { x, y, age: 0 });
    for (const l of this.lights) { const d = hypot(l.x - x, l.y - y); if (d < 320) l.a = Math.atan2(l.y - y, l.x - x); }
  }
}

/** Snow, under northern lights that come and go. */
class Snow extends Scene {
  static sky = ["#030716", "#0c1c38"];
  static ink = "#e2edf9";
  static colors = ["#f4f9ff", "#cfe2f7"];
  constructor(world, { lights = true, flakes = 96 } = {}) {
    super(world);
    this.flakes = many(flakes, (i) => { const far = i < flakes * 0.7; return { ...this.spot(), r: far ? this.in(3, 7) : this.in(8, 13), v: far ? this.in(16, 30) : this.in(32, 48), a: this.random() * TAU, seen: far ? this.in(0.3, 0.6) : this.in(0.45, 0.75) }; });
    this.stars = many(13, (i) => ({ ...this.spot(), r: this.in(0.55, 1.15), v: this.in(24, 38), a: this.random() * TAU, turn: this.random() * TAU, spin: this.in(-0.25, 0.25), k: i % 4 }));
    this.beams = many(lights ? 46 : 0, (i) => i);
    this.from = this.random() * 900;
    this.wind = 0;
    this.sparks(36);
  }
  step(dt) {
    super.step(dt);
    const t = this.now + this.from;
    this.wind = 16 * sin(t * 0.05) + 9 * sin(t * 0.13);
    for (const s of [...this.flakes, ...this.stars]) {
      s.a += dt * 0.6;
      s.x = wrap(s.x + (this.wind * (s.v / 34) + sin(s.a) * 9) * dt, -60, this.w + 60);
      s.y = wrap(s.y + s.v * dt, -60, this.h + 60);
      if (s.spin) s.turn += s.spin * dt;
    }
    this.fly(dt, 26);
  }
  crystal(g, paint, k, x, y, turn, r) {
    paint.put(g, `crystal${k}`, [-32, -32, 64, 64], (c) => {
      const arm = [[[-11, 9], [-20, 7]], [[-8, 6], [-15, 9], [-22, 5]], [[-14, 11]], [[-9, 5], [-18, 10]]][k];
      for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); stroke(c, this.color(0), 2.2, `M0 0V-29${arm.map(([at, long]) => `M${-long * 0.8} ${at - long * 0.62}L0 ${at} ${long * 0.8} ${at - long * 0.62}`).join("")}`); }
      if (k > 1) stroke(c, this.color(1), 2, "M0-7L6-3.5V3.5L0 7-6 3.5V-3.5Z");
    }, x, y, turn, r);
  }
  draw(g, paint) {
    if (this.beams.length) {
      const t = this.now + this.from, base = this.h * (0.36 + 0.2 * sway(t / 900)), wide = this.w / 34;
      for (const i of this.beams) {
        const x = (i - 6) * wide, k = 0.5 + 0.5 * sin(t * 0.021 + i * 0.13), seen = (0.45 + 0.55 * sin(i * 0.47 + t * 0.11) * sin(i * 0.19 - t * 0.043)) * 0.5 * (0.7 + 0.3 * sin(t * 0.017));
        if (seen < 0.015) continue;
        const color = k > 0.5 ? "#3fd9a6" : "#7e78ee", tall = 210 + 130 * sin(i * 0.31 + t * 0.05);
        g.globalAlpha = seen;
        paint.put(g, `beam${color}`, [-20, -100, 40, 100], (c) => {
          const up = c.createLinearGradient(0, -100, 0, 0), tone = rgb(color);
          for (const [where, much] of [[0, 0], [0.5, 0.35], [0.9, 1], [1, 0]]) up.addColorStop(where, `rgba(${tone},${much})`);
          c.fillStyle = up; c.fillRect(-20, -100, 40, 100);
          // Soft at the sides, so that they flow into each other.
          const side = c.createLinearGradient(-20, 0, 20, 0);
          for (const [where, much] of [[0, 0], [0.5, 1], [1, 0]]) side.addColorStop(where, `rgba(0,0,0,${much})`);
          c.globalCompositeOperation = "destination-in"; c.fillStyle = side; c.fillRect(-20, -100, 40, 100);
        }, x, base + 70 * sin(i * 0.16 + t * 0.03) + 26 * sin(i * 0.41 - t * 0.05), 0, (wide * 3) / 40, tall / 100);
      }
      g.globalAlpha = 1;
    }
    for (const [i, s] of this.flakes.entries()) paint.glow(g, this.color(i), s.x, s.y, s.r * 1.6, s.seen);
    g.globalAlpha = 0.7;
    for (const s of this.stars) this.crystal(g, paint, s.k, s.x, s.y, s.turn, s.r);
    this.drawFlying((f, seen) => { g.globalAlpha = seen; this.crystal(g, paint, f.k % 4, f.x, f.y, f.turn, f.r); });
    g.globalAlpha = 1;
  }
  poke(x, y) {
    this.throw(x, y, 3, 330, 3.4, 0.9);
    for (const s of this.flakes) { const dx = s.x - x, dy = s.y - y, d = hypot(dx, dy) + 1; if (d < 170) { s.x += (dx / d) * 14; s.y += (dy / d) * 14; } }
  }
}

/** Blossom on a light wind. Petals turn over as they fall. */
class Petals extends Scene {
  static sky = ["#0c0716", "#221330"];
  static ink = "#f7e3ec";
  static colors = ["#f3a3bf", "#e07fa3", "#fbd3e0"];
  constructor(world) {
    super(world);
    this.petals = many(66, (i) => ({ ...this.spot(), r: this.in(0.45, 1.25), v: this.in(20, 42), a: this.random() * TAU, b: this.random() * TAU, s: this.in(0.5, 1.1), k: i }));
    this.flowers = many(9, () => ({ ...this.spot(), r: this.in(0.6, 1.15), v: this.in(16, 26), a: this.random() * TAU, turn: this.random() * TAU, s: this.in(-0.3, 0.3) }));
    this.from = this.random() * 500;
    this.sparks(42);
  }
  step(dt) {
    super.step(dt);
    const wind = 34 + 26 * sin((this.now + this.from) * 0.08);
    for (const p of this.petals) { p.a += p.s * dt; p.b += p.s * 1.7 * dt; p.x = wrap(p.x + (wind * p.r + 26 * sin(p.a)) * dt, -40, this.w + 40); p.y = wrap(p.y + p.v * (0.7 + 0.5 * cos(p.a)) * dt, -40, this.h + 40); }
    for (const f of this.flowers) { f.a += dt * 0.5; f.turn += f.s * dt; f.x = wrap(f.x + (wind * 0.7 + 14 * sin(f.a)) * dt, -60, this.w + 60); f.y = wrap(f.y + f.v * dt, -60, this.h + 60); }
    this.fly(dt, 30);
  }
  petal(g, paint, k, x, y, turn, r, over) {
    const color = this.color(k);
    paint.put(g, `petal${color}`, [-17, -24, 34, 48], (c) => { shape(c, color, "M0 22C-15 10-18-12-7-22L0-15 7-22C18-12 15 10 0 22Z"); stroke(c, "rgba(255,255,255,.3)", 1.6, "M0 16V-6"); }, x, y, turn, r * over, r);
  }
  draw(g, paint) {
    for (const p of this.petals) { g.globalAlpha = 0.35 + 0.35 * abs(cos(p.b)); this.petal(g, paint, p.k, p.x, p.y, p.a * 1.3, p.r, 0.25 + 0.75 * abs(cos(p.b))); }
    g.globalAlpha = 0.72;
    for (const f of this.flowers) paint.put(g, "flower", [-34, -34, 68, 68], (c) => {
      for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); shape(c, this.color(i % 2 ? 0 : 2), "M0 0C-19-9-17-31-4-31L0-26 4-31C17-31 19-9 0 0Z"); }
      disc(c, this.color(1), 0, 0, 7); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); disc(c, "#ffe3a6", 0, -11, 2.2); }
    }, f.x, f.y, f.turn, f.r);
    this.drawFlying((f, seen) => { g.globalAlpha = seen * 0.85; this.petal(g, paint, f.k, f.x, f.y, f.turn, f.r, 0.3 + 0.7 * abs(cos(f.age * 3 + f.k))); });
    g.globalAlpha = 1;
  }
  poke(x, y) { this.throw(x, y, 4, 420, 3.6, 1.1); }
}

/** A warm night: fireflies, and dandelion seeds that go up. They come to a finger. */
class Fireflies extends Scene {
  static sky = ["#040a14", "#0a1f22"];
  static ink = "#eef2d8";
  static colors = ["#f6e27a", "#d7f27e", "#ffc86b"];
  constructor(world) {
    super(world);
    this.flies = many(44, (i) => ({ ...this.spot(), a: this.random() * TAU, v: this.in(16, 34), b: this.random() * 40, every: this.in(5, 9), k: i, r: this.in(20, 42) }));
    this.seeds = many(13, () => ({ ...this.spot(), a: this.random() * TAU, v: this.in(9, 19), r: this.in(0.6, 1.3) }));
    this.blades = many(54, (i) => ({ x: (i + this.random()) * (this.w / 54), tall: this.in(70, 230), lean: this.in(-40, 40), a: this.random() * TAU }));
    this.call = { x: 0, y: 0, left: 0 };
  }
  step(dt) {
    super.step(dt);
    this.call.left -= dt;
    for (const f of this.flies) {
      f.b += dt;
      f.a += (sin(this.now * 0.6 + f.k * 1.7) + 0.6 * sin(this.now * 0.23 + f.k)) * dt;
      let vx = cos(f.a) * f.v, vy = sin(f.a) * f.v * 0.7;
      if (this.call.left > 0) { const dx = this.call.x + 110 * cos(f.k * 2.4 + this.now * 0.5) - f.x, dy = this.call.y + 110 * sin(f.k * 2.4 + this.now * 0.5) - f.y, d = hypot(dx, dy) + 1, pull = min(130, d * 0.8); vx += (dx / d) * pull; vy += (dy / d) * pull; }
      f.x = wrap(f.x + vx * dt, -50, this.w + 50); f.y = wrap(f.y + vy * dt, -50, this.h + 50);
    }
    for (const s of this.seeds) { s.a += dt * 0.45; s.x = wrap(s.x + (12 + 12 * sin(s.a)) * dt, -60, this.w + 60); s.y = wrap(s.y - s.v * (0.8 + 0.4 * sin(s.a * 0.7)) * dt, -60, this.h + 60); }
  }
  draw(g, paint) {
    paint.free(g);
    // Grass, almost as dark as the night.
    g.lineCap = "round"; g.lineWidth = 7; g.strokeStyle = "#0c2a26"; g.beginPath();
    for (const b of this.blades) { const lean = b.lean + 14 * sin(this.now * 0.4 + b.a); g.moveTo(b.x, this.h + 10); g.quadraticCurveTo(b.x, this.h - b.tall * 0.6, b.x + lean, this.h - b.tall); }
    g.stroke();
    g.globalAlpha = 0.42;
    for (const s of this.seeds) paint.put(g, "seed", [-34, -40, 68, 90], (c) => {
      for (let i = -5; i <= 5; i++) { const a = i * 0.27; stroke(c, "#f2f0e0", 1.6, `M0-4L${sin(a) * 31} ${-4 - cos(a) * 31}`); disc(c, "#f2f0e0", sin(a) * 31, -4 - cos(a) * 31, 2); }
      stroke(c, "#d9d2b0", 2, "M0-4V34"); disc(c, "#b99a62", 0, 40, 2.8, 7);
    }, s.x, s.y, 0.35 * sin(s.a), s.r);
    g.globalAlpha = 1;
    for (const f of this.flies) {
      const lit = max(0, sin((f.b / f.every) * TAU)) ** 1.5 * 0.85 + 0.1;
      paint.glow(g, this.color(f.k), f.x, f.y, f.r * 1.7, lit * 0.8); paint.glow(g, "#fffbe0", f.x, f.y, 9, lit);
    }
  }
  poke(x, y) { Object.assign(this.call, { x, y, left: 5 }); for (const f of this.flies) if (f.k % 3 === 0) f.b = f.every * 0.2; }
}

/** Leaves that rock from side to side on their way down. */
class Leaves extends Scene {
  static sky = ["#0d0710", "#26120f"];
  static ink = "#f6e4cc";
  static colors = ["#d9661f", "#e39a2b", "#b03a24", "#a98d3a"];
  constructor(world) {
    super(world);
    this.leaves = many(44, (i) => ({ x: this.random() * this.w, y: this.random() * this.h, r: this.in(0.4, 1.15), v: this.in(18, 34), a: this.random() * TAU, s: this.in(0.55, 0.95), wide: this.in(30, 95), turn: this.random() * TAU, spin: this.in(-0.12, 0.12), kick: 0, vx: 0, vy: 0, k: i }));
    this.leaves.sort((a, b) => a.r - b.r); // the large ones in front
  }
  step(dt) {
    super.step(dt);
    const slow = exp(-dt * 0.8);
    for (const l of this.leaves) {
      l.a += l.s * dt; l.turn += (l.spin + l.kick) * dt; l.kick *= slow; l.vx *= slow; l.vy *= slow;
      l.x = wrap(l.x + (l.wide * cos(l.a) * l.s + 6 + l.vx) * dt, -80, this.w + 80);
      l.y = wrap(l.y + (l.v * (0.55 + 0.75 * abs(cos(l.a))) + l.vy) * dt, -80, this.h + 80);
    }
  }
  draw(g, paint) {
    for (const l of this.leaves) {
      const color = this.color(l.k), kind = (l.k * 7) % LEAVES.length;
      g.globalAlpha = 0.3 + 0.42 * l.r;
      paint.put(g, `leaf${kind}${color}`, [-52, -54, 104, 110], (c) => { shape(c, color, LEAVES[kind]); stroke(c, "rgba(20,6,6,.42)", 2.4, "M0-32V46M0 10L-19-6M0 10L19-6M0-8L-12-20M0-8L12-20"); }, l.x + sin(l.a) * 10, l.y, l.turn + 0.75 * sin(l.a), l.r, l.r * (0.72 + 0.28 * cos(l.a * 1.3)));
    }
    g.globalAlpha = 1;
  }
  poke(x, y) {
    for (const l of this.leaves) { const dx = l.x - x, dy = l.y - y, d = hypot(dx, dy); if (d < 330) { const push = (1 - d / 330) * 210; l.vx += (dx / (d + 1)) * push - (dy / (d + 1)) * push * 0.6; l.vy += (dy / (d + 1)) * push + (dx / (d + 1)) * push * 0.6; l.vx = clamp(l.vx, -420, 420); l.vy = clamp(l.vy, -420, 420); l.kick = clamp(l.kick + this.in(-3, 3), -4, 4); } }
  }
}

/** Fireworks that open slowly, like flowers, one after another. */
class Fireworks extends Scene {
  static sky = ["#03040c", "#0c1130"];
  static ink = "#f8efd9";
  static colors = ["#ffd27a", "#f3a0b4", "#93b9ff", "#fff0cf"];
  constructor(world, { most = 6, rest = [1.5, 3.2] } = {}) {
    super(world);
    this.rest = rest;
    this.blooms = many(most, () => ({ x: 0, y: 0, r: 0, age: 99, k: 0, rays: 30, turn: 0, rise: 0 }));
    this.next = 0;
    this.stars = many(34, () => ({ ...this.spot(), a: this.random() * TAU, s: this.in(0.2, 0.7) }));
    this.wait = 0;
  }
  open(x, y, r, rise) {
    this.next = (this.next + 1) % this.blooms.length;
    Object.assign(this.blooms[this.next], { x, y, r, rise, age: rise ? -2.6 : 0, k: floor(this.random() * 12), rays: 18 + 2 * floor(this.random() * 6), turn: this.random() * TAU });
  }
  /** In full bloom from the first picture. */
  ready() { for (const b of this.blooms) b.age = 99; for (const [i, age] of [1.1, 2.3, 0.6].slice(0, this.blooms.length > 3 ? 3 : 1).entries()) { this.open(this.w * [0.3, 0.72, 0.5][i] + this.in(-60, 60), this.h * [0.34, 0.55, 0.78][i] + this.in(-60, 60), this.in(170, 250), 0); this.blooms[this.next].age = age; } }
  step(dt) {
    super.step(dt);
    for (const b of this.blooms) b.age += dt;
    for (const s of this.stars) { s.a += s.s * dt; s.x = wrap(s.x - 1.3 * dt, -5, this.w + 5); }
    this.wait -= dt;
    if (this.wait <= 0) { this.wait = this.in(...this.rest) * (this.calm ? 1.6 : 1); this.open(this.in(0.12, 0.88) * this.w, this.in(0.1, 0.72) * this.h, this.in(130, 260), this.in(260, 460)); }
  }
  draw(g, paint) {
    for (const s of this.stars) paint.glow(g, "#dfe6ff", s.x, s.y, 6, 0.3 + 0.25 * sin(s.a));
    for (const b of this.blooms) {
      if (b.age < 0) { // on its way up
        const t = 1 + b.age / 2.6, y = b.y + b.rise * (1 - t) ** 2;
        paint.glow(g, this.color(b.k), b.x + 4 * sin(b.age * 9), y, 15, 0.6 * smooth(t * 5)); paint.glow(g, this.color(b.k), b.x, y + 30, 9, 0.28 * smooth(t * 5), 34);
        continue;
      }
      if (b.age > 7) continue;
      const seen = life(b.age, 7, 0.35, 5), open = 1 - exp(-b.age * 1.15), tail = 1 - exp(-max(0, b.age - 0.5) * 0.75), drop = 9 * b.age * b.age;
      paint.glow(g, this.color(b.k), b.x, b.y, b.r * 1.35, 0.2 * seen * exp(-b.age * 0.4));
      for (let ring = 0; ring < 3; ring++) {
        const color = this.color(b.k + (ring === 1 ? 1 : 0)), r = b.r * [1, 0.68, 0.36][ring];
        paint.free(g);
        g.strokeStyle = color; g.lineWidth = 3.2; g.lineCap = "round"; g.globalAlpha = seen * 0.5; g.beginPath();
        for (let i = 0; i < b.rays; i++) { const a = b.turn + ((i + ring * 0.5) / b.rays) * TAU, dx = cos(a) * r, dy = sin(a) * r; g.moveTo(b.x + dx * tail * 0.92, b.y + dy * tail * 0.92 + drop * 0.6); g.lineTo(b.x + dx * open, b.y + dy * open + drop); }
        g.stroke();
        for (let i = 0; i < b.rays; i++) { const a = b.turn + ((i + ring * 0.5) / b.rays) * TAU; paint.glow(g, color, b.x + cos(a) * r * open, b.y + sin(a) * r * open + drop, 15, seen * (this.calm ? 0.7 : 0.72 + 0.25 * sin(b.age * 5 + i * 2.6))); }
      }
    }
    g.globalAlpha = 1;
  }
  poke(x, y) { if (this.blooms[this.next].age > 0.45 || this.blooms[this.next].age < 0) this.open(x, y, 180, 0); }
}

/** Red paper lanterns that rise, each at its own pace. */
class Lanterns extends Scene {
  static sky = ["#090308", "#2a080c"];
  static ink = "#ffe6bd";
  static colors = ["#d92b20", "#e8a23a", "#f0697c"];
  constructor(world) {
    super(world);
    this.lanterns = many(19, (i) => { const r = 0.26 + 0.74 * (i / 18) ** 1.4; return { x: this.random() * this.w, y: this.random() * (this.h + 500) - 250, r, v: 11 + 20 * r, a: this.random() * TAU, b: this.random() * TAU, lit: 0 }; });
    this.petals = many(20, (i) => ({ ...this.spot(), a: this.random() * TAU, v: this.in(10, 20), r: this.in(0.5, 0.9), k: i }));
  }
  step(dt) {
    super.step(dt);
    for (const l of this.lanterns) {
      l.a += dt * 0.42; l.b += dt * 2.1; l.lit = max(0, l.lit - dt / 5);
      l.x = wrap(l.x + (3 + 13 * sin(l.a * 0.7)) * dt, -130, this.w + 130); l.y -= l.v * (1 + l.lit) * dt;
      if (l.y < -260) { l.y = this.h + 220; l.x = this.random() * this.w; }
    }
    for (const p of this.petals) { p.a += dt * 0.7; p.x = wrap(p.x + (10 + 16 * sin(p.a)) * dt, -30, this.w + 30); p.y = wrap(p.y + p.v * dt, -30, this.h + 30); }
  }
  draw(g, paint) {
    for (const p of this.petals) { g.globalAlpha = 0.5; paint.put(g, "plum", [-12, -13, 24, 26], (c) => shape(c, this.color(2), "M0 11C-12 4-12-9-3-11L0-8 3-11C12-9 12 4 0 11Z"), p.x, p.y, p.a, p.r * (0.4 + 0.6 * abs(cos(p.a))), p.r); }
    for (const l of this.lanterns) {
      const lit = 0.5 + 0.06 * sin(l.b) + 0.04 * sin(l.b * 2.7) + l.lit * 0.4, turn = 0.09 * sin(l.a * 1.3), far = 0.35 + 0.45 * l.r;
      paint.glow(g, "#ff6a2a", l.x, l.y, 168 * l.r, far * lit * 0.72);
      g.globalAlpha = far;
      paint.put(g, "lantern", [-92, -86, 184, 262], (c) => {
        const light = c.createRadialGradient(0, 14, 6, 0, 0, 92);
        light.addColorStop(0, "#ffb45a"); light.addColorStop(0.42, "#e8512a"); light.addColorStop(1, this.color(0));
        c.fillStyle = light; c.fill(new Path2D("M-34-62C-104-46-104 46-34 62H34C104 46 104-46 34-62Z"));
        for (const k of [-0.8, -0.44, 0, 0.44, 0.8]) stroke(c, "rgba(96,10,12,.55)", 2.8, `M${k * 26}-61C${k * 104}-40 ${k * 104} 40 ${k * 26} 61`);
        shape(c, this.color(1), "M-30-72H30L35-58H-35ZM-35 58H35L30 72H-30Z"); stroke(c, this.color(1), 4, "M0-72V-84M0 72V88"); disc(c, this.color(1), 0, 94, 7);
        for (const k of [-10, -5, 0, 5, 10]) stroke(c, this.color(0), 3.2, `M${k * 0.5} 102L${k} 168`);
      }, l.x, l.y, turn, l.r);
      paint.glow(g, "#ffcf7a", l.x, l.y, 74 * l.r, far * lit * 0.8);
    }
  }
  poke(x, y) {
    let best = null, near = 260;
    for (const l of this.lanterns) { const d = hypot(l.x - x, l.y - y); if (d < near) { near = d; best = l; } }
    if (!best) { best = this.lanterns.reduce((a, b) => (b.y < a.y && !b.lit ? b : a)); Object.assign(best, { x, y: y + 20 }); }
    best.lit = 1;
  }
}

/** Painted eggs that roll over the hills, with butterflies. A touch hatches a chick. */
class Eggs extends Scene {
  static sky = ["#090818", "#1c1838"];
  static ink = "#f3ebff";
  static colors = ["#b98be8", "#f590ad", "#6cb6e6", "#f0c652", "#6fcaa2"];
  constructor(world) {
    super(world);
    this.eggs = many(6, (i) => ({ x: (i / 6) * (this.w + 300) - 150 + this.in(-40, 40), r: this.in(0.72, 1.12), v: this.in(18, 30) * (i % 2 ? 1 : -1), hop: 0, turn: this.random() * TAU, k: i, row: i % 2 }));
    this.wings = many(11, (i) => ({ ...this.spot(), a: this.random() * TAU, b: this.random() * TAU, v: this.in(22, 40), r: this.in(0.55, 1), k: i }));
    this.nests = many(4, () => ({ x: 0, y: 0, age: 99, k: 0 }));
    this.next = 0;
    this.from = this.random() * 700;
    this.call = { x: 0, y: 0, left: 0 };
  }
  /** The hills go by very slowly, and up and down. */
  ground(x, row) { const t = this.now + this.from; return this.h * (row ? 0.86 : 0.7) + 60 * sway(t / 640 + row / 3) + 46 * sin(x / 230 + t * 0.012 + row * 2) + 18 * sin(x / 97 + row); }
  step(dt) {
    super.step(dt);
    this.call.left -= dt;
    for (const e of this.eggs) { const v = e.v * (e.hop > 0 ? 2.2 : 1); e.x = wrap(e.x + v * dt, -150, this.w + 150); e.turn += (v * dt) / (64 * e.r); e.hop = max(0, e.hop - dt / 1.1); }
    for (const b of this.wings) {
      b.b += dt * (this.calm ? 3 : 7) * (1.2 - b.r * 0.4); b.a += (sin(this.now * 0.7 + b.k * 2.1) * 1.3 + 0.2) * dt;
      let vx = cos(b.a) * b.v, vy = sin(b.a) * b.v + 10 * sin(b.b);
      if (this.call.left > 0) { const dx = this.call.x + 120 * cos(b.k * 2.4) - b.x, dy = this.call.y - 60 + 90 * sin(b.k * 2.4) - b.y, d = hypot(dx, dy) + 1; vx += (dx / d) * min(120, d); vy += (dy / d) * min(120, d); }
      b.x = wrap(b.x + vx * dt, -50, this.w + 50); b.y = wrap(b.y + vy * dt, -50, this.h + 50);
    }
    for (const n of this.nests) n.age += dt;
  }
  egg(g, paint, k, x, y, turn, r) {
    const base = this.color(k), a = this.color(k + 1), b = "#efe8f8";
    paint.put(g, `egg${k % 5}`, [-58, -74, 116, 144], (c) => {
      const outline = new Path2D("M0-70C34-70 54-20 54 14 54 48 30 66 0 66S-54 48-54 14C-54-20-34-70 0-70Z");
      c.save(); c.clip(outline); c.fillStyle = base; c.fillRect(-60, -75, 120, 150);
      if (k % 5 === 0) { stroke(c, b, 8, "M-60-22l15-14 15 14 15-14 15 14 15-14 15 14 15-14 15 14"); stroke(c, a, 13, "M-60 8H60"); for (let i = -2; i < 3; i++) disc(c, b, i * 21, 38, 6); }
      if (k % 5 === 1) for (const [i, [px, py]] of [[-28, -26], [6, -42], [32, -14], [-12, 4], [18, 20], [-36, 28], [-6, 42], [38, 44]].entries()) disc(c, i % 3 ? b : a, px, py, i % 2 ? 9 : 12);
      if (k % 5 === 2) for (const [y, color] of [[-34, b], [-10, a], [14, b], [38, a]]) stroke(c, color, 8, `M-60 ${y}q10-14 20 0t20 0 20 0 20 0 20 0 20 0`);
      if (k % 5 === 3) { c.fillStyle = b; c.fillRect(-60, -14, 120, 36); for (const px of [-36, -12, 12, 36]) for (let i = 0; i < 5; i++) disc(c, a, px + sin((i / 5) * TAU) * 7, 4 + cos((i / 5) * TAU) * 7, 4); stroke(c, a, 5, "M-60-24H60M-60 32H60"); }
      if (k % 5 === 4) { stroke(c, b, 4, "M-80 0L0-80M-80 40L40-80M-60 60L70-70M-30 70L70-30M10 70L70 10M80 0L0-80M80 40L-40-80M60 60L-70-70M30 70L-70-30M-10 70L-70 10"); }
      c.fillStyle = "rgba(20,10,50,.2)"; c.fill(new Path2D("M18-72C64-40 64 62-14 72H62V-72Z")); c.restore();
    }, x, y, turn, r);
  }
  draw(g, paint) {
    for (const row of [0, 1]) {
      paint.free(g);
      g.fillStyle = row ? "#132b2a" : "#1a2a3c"; g.beginPath(); g.moveTo(-10, this.h + 10);
      for (let x = -10; x <= this.w + 40; x += 40) g.lineTo(x, this.ground(x, row));
      g.lineTo(this.w + 40, this.h + 10); g.fill();
      g.globalAlpha = row ? 0.72 : 0.5;
      for (const e of this.eggs) if (e.row === row) { const r = e.r * (row ? 1 : 0.72), high = 58 * r * (1 + 0.1 * cos(e.turn * 2)); this.egg(g, paint, e.k, e.x, this.ground(e.x, row) - high - 150 * sin(e.hop * PI) + 4, e.turn, r); }
      g.globalAlpha = 1;
    }
    for (const b of this.wings) {
      const color = this.color(b.k), open = 0.25 + 0.75 * abs(cos(b.b));
      g.globalAlpha = 0.62;
      for (const side of [-1, 1]) paint.put(g, `wing${color}`, [0, -32, 40, 60], (c) => { shape(c, color, "M0 0C8-24 34-32 37-13 38 2 16 6 0 2 14 6 26 14 20 22 12 29 2 14 0 4Z"); disc(c, "rgba(255,255,255,.45)", 25, -13, 5); }, b.x, b.y, 0.3 * sin(b.a), side * open * b.r, b.r);
    }
    for (const n of this.nests) {
      if (n.age > 9) continue;
      const seen = life(n.age, 9, 0.3, 1.5), out = smooth((n.age - 1.3) / 0.8), wobble = n.age < 1.3 ? 0.16 * sin(n.age * 17) * smooth(n.age) : 0, y = n.y;
      g.globalAlpha = seen * 0.85;
      if (!out) { this.egg(g, paint, n.k, n.x, y, wobble, 1); continue; }
      paint.put(g, "chick", [-46, -76, 92, 110], (c) => {
        disc(c, "#f2cb4f", 0, 4, 38, 34); disc(c, "#f2cb4f", 0, -34, 28); shape(c, "#f2cb4f", "M-4-60C-10-74 2-76 2-66 8-76 14-66 6-58Z"); shape(c, "#dba93a", "M-36-2C-50 6-40 20-28 18ZM36-2C50 6 40 20 28 18Z");
        shape(c, "#ee8a35", "M-8-32L0-38 8-32 0-24Z"); disc(c, "#2b1d33", -11, -39, 3.6); disc(c, "#2b1d33", 11, -39, 3.6); disc(c, "rgba(240,120,110,.55)", -19, -30, 5); disc(c, "rgba(240,120,110,.55)", 19, -30, 5);
      }, n.x, y + 30 - 34 * out - 5 * abs(sin(n.age * 3)), 0.08 * sin(n.age * 2.6), 0.8 + 0.2 * out);
      const base = this.color(n.k);
      paint.put(g, `cup${n.k % 5}`, [-56, -12, 112, 82], (c) => { shape(c, base, "M-54 0L-40-10-27 4-13-10 0 4 13-10 27 4 40-10 54 0C56 44 34 66 0 66S-56 44-54 0Z"); stroke(c, "#efe8f8", 7, "M-50 26q10-12 20 0t20 0 20 0 20 0 20 0"); }, n.x, y + 4, 0);
      paint.put(g, `cap${n.k % 5}`, [-50, -56, 100, 72], (c) => { shape(c, base, "M-48 12L-36 0-24 13-12 0 0 13 12 0 24 13 36 0 48 12C44-28 24-54 0-54S-44-28-48 12Z"); disc(c, "#efe8f8", -14, -20, 7); disc(c, "#efe8f8", 14, -24, 6); }, n.x + 34 * out, y - 20 - 74 * sin(out * 1.9) * 1.1, 0.9 * out, 1);
    }
    g.globalAlpha = 1;
  }
  poke(x, y) {
    Object.assign(this.call, { x, y, left: 5 });
    for (const e of this.eggs) if (hypot(e.x - x, this.ground(e.x, e.row) - 60 - y) < 120 && !e.hop) { e.hop = 1; return; }
    if (this.nests.some((n) => n.age < 0.9 || (n.age < 7 && hypot(n.x - x, n.y - y) < 170))) return;
    this.next = (this.next + 1) % this.nests.length;
    Object.assign(this.nests[this.next], { x: clamp(x, 60, this.w - 60), y: clamp(y, 160, this.h - 80), age: 0, k: floor(this.random() * 5) });
  }
}

/** Kites on long strings, and marigold petals. A kite comes to a finger. */
class Kites extends Scene {
  static sky = ["#041018", "#0e2c30"];
  static ink = "#fff0cf";
  static colors = ["#e0476c", "#f2a93a", "#2aa79c", "#8a55b5", "#4f86d9"];
  constructor(world) {
    super(world);
    this.kites = many(7, (i) => ({ x: this.w / 2, y: this.h / 2, vx: 0, a: this.random() * TAU, b: this.random() * TAU, s: this.in(0.05, 0.085), r: 0.62 + 0.09 * i, turn: 0, k: i, home: ((i * 3) % 7 + 0.5) / 7, tail: many(11, () => ({ x: this.w / 2, y: this.h / 2 })) }));
    this.petals = many(34, (i) => ({ ...this.spot(), a: this.random() * TAU, v: this.in(13, 26), r: this.in(0.5, 1), k: i }));
    this.call = { x: 0, y: 0, left: 0, k: -1 };
    this.sparks(40);
  }
  step(dt) {
    super.step(dt);
    this.call.left -= dt;
    for (const k of this.kites) {
      k.a += k.s * dt * TAU * 0.5; k.b += k.s * dt * TAU * 0.33;
      let tx = this.w * (k.home + 0.2 * sin(k.a) + 0.07 * sin(k.a * 2.7)), ty = this.h * (0.42 + 0.34 * sin(k.b + k.k)) + 40 * sin(k.a * 3.1);
      if (this.call.left > 0 && this.call.k === k.k) { tx = this.call.x + 40 * sin(this.now * 1.6); ty = this.call.y + 26 * cos(this.now * 1.9); }
      const go = 1 - exp(-dt * (this.call.k === k.k && this.call.left > 0 ? 1.6 : 0.6)), x = k.x + (tx - k.x) * go;
      k.vx = mix(k.vx, dt ? (x - k.x) / dt : 0, 1 - exp(-dt * 2)); k.x = x; k.y += (ty - k.y) * go;
      k.turn = clamp(k.vx / 190, -0.6, 0.6) + 0.1 * sin(this.now * 0.9 + k.k);
      let from = { x: k.x - sin(k.turn) * 96 * k.r, y: k.y + cos(k.turn) * 96 * k.r };
      for (const [i, p] of k.tail.entries()) {
        // Hangs, waves, and is pulled along.
        p.x += 9 * sin(this.now * 1.4 - i * 0.55 + k.k) * dt * 2; p.y += 60 * dt;
        const dx = p.x - from.x, dy = p.y - from.y, d = hypot(dx, dy) || 1, long = 21 * k.r;
        if (d > long) { p.x = from.x + (dx / d) * long; p.y = from.y + (dy / d) * long; }
        from = p;
      }
    }
    for (const p of this.petals) { p.a += dt * 0.75; p.x = wrap(p.x + (14 + 20 * sin(p.a)) * dt, -30, this.w + 30); p.y = wrap(p.y + p.v * dt, -30, this.h + 30); }
    this.fly(dt, 34);
  }
  petal(g, paint, k, x, y, turn, r) { const color = k % 3 ? "#e8842a" : "#f0b631"; paint.put(g, `marigold${color}`, [-12, -13, 24, 26], (c) => { shape(c, color, "M0 12C-11 4-12-8-6-11L-2-8 0-12 3-8 7-10C12-7 11 4 0 12Z"); stroke(c, "rgba(120,40,0,.4)", 1.4, "M0 8V-3"); }, x, y, turn, r * (0.35 + 0.65 * abs(cos(turn * 1.7))), r); }
  draw(g, paint) {
    g.globalAlpha = 0.55;
    for (const p of this.petals) this.petal(g, paint, p.k, p.x, p.y, p.a, p.r);
    paint.free(g);
    g.strokeStyle = "#e6d6a8"; g.lineWidth = 1.6; g.globalAlpha = 0.22; g.beginPath();
    for (const k of this.kites) { const end = this.w * k.home + (k.k % 2 ? 260 : -260); g.moveTo(k.x, k.y); g.quadraticCurveTo((k.x + end) / 2 + (k.k % 2 ? -90 : 90), mix(k.y, this.h, 0.65), end, this.h + 20); }
    g.stroke();
    g.lineCap = g.lineJoin = "round";
    for (const k of this.kites) {
      const a = this.color(k.k), b = this.color(k.k + 1), d = this.color(k.k + 3);
      paint.free(g);
      g.globalAlpha = 0.5; g.strokeStyle = b; g.lineWidth = 4 * k.r; g.beginPath(); g.moveTo(k.x - sin(k.turn) * 90 * k.r, k.y + cos(k.turn) * 90 * k.r);
      for (const p of k.tail) g.lineTo(p.x, p.y);
      g.stroke();
      for (let i = 2; i < k.tail.length; i += 3) { const p = k.tail[i], q = k.tail[i - 1]; paint.put(g, `bow${d}`, [-20, -10, 40, 20], (c) => shape(c, d, "M0 0L-18-9V9ZM0 0L18-9V9Z"), p.x, p.y, Math.atan2(p.y - q.y, p.x - q.x) + PI / 2, k.r); }
      g.globalAlpha = 0.52 + 0.2 * k.r;
      paint.put(g, `kite${k.k}`, [-88, -96, 176, 202], (c) => {
        shape(c, a, "M0-92L84 0H0ZM-84 0H0V86Z"); shape(c, b, "M0-92L-84 0H0ZM84 0H0V86Z"); shape(c, d, "M0 70L22 104H-22Z"); disc(c, d, 0, -8, 20); disc(c, "#f6e6c0", 0, -8, 9);
        stroke(c, "rgba(24,10,30,.65)", 3, "M0-90V84M-82 0Q0-56 82 0");
      }, k.x, k.y, k.turn, k.r);
    }
    this.drawFlying((f, seen) => { g.globalAlpha = seen; this.petal(g, paint, f.k, f.x, f.y, f.turn, f.r); });
    g.globalAlpha = 1;
  }
  poke(x, y) {
    if (this.call.left <= 0) this.call.k = this.kites.reduce((a, b) => (hypot(b.x - x, b.y - y) < hypot(a.x - x, a.y - y) ? b : a)).k;
    Object.assign(this.call, { x, y: max(y, 60), left: 5 });
    this.throw(x, y, 3, 300, 3, 1.1);
  }
}

/** Maple leaves that roll over the wind in loops, and now and then a firework in the same colours. */
class Maple extends Fireworks {
  static sky = ["#070308", "#250a12"];
  static ink = "#fbe9e9";
  static colors = ["#d8263a", "#f1e6e8", "#a81c2e"];
  constructor(world) {
    super(world, { most: 3, rest: [9, 16] });
    this.leaves = many(27, (i) => ({ x: this.random() * (this.w + 240) - 120, y: this.random() * this.h, r: this.in(0.5, 1.3), v: this.in(28, 52), a: this.random() * TAU, s: this.in(0.5, 0.95), loop: this.in(26, 74), vy: 0, k: i }));
    this.leaves.sort((a, b) => a.r - b.r);
  }
  step(dt) {
    super.step(dt);
    for (const l of this.leaves) {
      l.a += l.s * dt; l.vy *= exp(-dt * 0.9);
      l.x += l.v * dt; l.y = wrap(l.y + (5 * sin(this.now * 0.1 + l.k) + l.vy) * dt, -150, this.h + 150);
      if (l.x > this.w + 150) { l.x = -150; l.y = this.random() * this.h; }
    }
  }
  draw(g, paint) {
    super.draw(g, paint);
    for (const l of this.leaves) {
      const color = this.color(l.k % 4 === 1 ? 1 : l.k % 4 === 3 ? 2 : 0);
      g.globalAlpha = 0.28 + 0.34 * l.r;
      paint.put(g, `maple${color}`, [-52, -54, 104, 110], (c) => { shape(c, color, MAPLE); stroke(c, "rgba(60,0,10,.4)", 2.2, "M0-30V46M0 20L-30-4M0 20L30-4M0 4L-15-16M0 4L15-16"); }, l.x + cos(l.a) * l.loop, l.y + sin(l.a) * l.loop, l.a * 0.8 + l.k, l.r, l.r * (0.55 + 0.45 * cos(l.a * 0.7)));
    }
    g.globalAlpha = 1;
  }
  poke(x, y) { super.poke(x, y); for (const l of this.leaves) if (hypot(l.x - x, l.y - y) < 260) l.vy = clamp(l.vy + (l.y > y ? 60 : -60), -240, 240); }
}

/** Bats, shy ghosts, and pumpkins that light up somewhere in the dark. */
class Spooks extends Scene {
  static sky = ["#06030f", "#1c0e33"];
  static ink = "#f1e4ff";
  static colors = ["#e8762a", "#8f6fd0", "#e4defa"];
  constructor(world) {
    super(world);
    this.bats = many(11, (i) => ({ x: this.random() * this.w, y: this.random() * this.h, a: this.in(-0.5, 0.5) + (i % 2 ? PI : 0), b: this.random() * TAU, r: this.in(0.5, 1.15), v: this.in(48, 84), fast: 0, k: i }));
    this.pumpkins = many(5, (i) => { const long = this.in(26, 44); return { ...this.place(), age: this.random() * long * 0.8, long, wait: 0, r: this.in(0.7, 1.15), k: i % 3, hop: 0 }; });
    this.ghosts = many(2, (i) => ({ x: this.random() * this.w, y: this.h * (0.25 + 0.4 * i), a: this.random() * TAU, v: i ? 13 : -16, shy: 0 }));
    this.eyes = many(6, () => ({ ...this.spot(), age: this.random() * 14, long: this.in(8, 15) }));
    this.moon = this.random();
  }
  place() { return { x: this.in(0.12, 0.88) * this.w, y: this.in(0.2, 0.92) * this.h }; }
  step(dt) {
    super.step(dt);
    this.moon = (this.moon + dt / 1500) % 1;
    for (const b of this.bats) {
      b.fast = max(0, b.fast - dt / 2.5); b.b += dt * (this.calm ? 3 : 6.5) * (1 + b.fast);
      b.a += 0.35 * sin(this.now * 0.31 + b.k * 1.9) * dt;
      const v = b.v * (1 + 2.4 * b.fast);
      b.x = wrap(b.x + cos(b.a) * v * dt, -110, this.w + 110); b.y = wrap(b.y + (sin(b.a) * v + 16 * sin(b.b)) * dt, -90, this.h + 90);
    }
    for (const p of this.pumpkins) { p.age += dt; p.hop = max(0, p.hop - dt / 0.8); p.y += 1.2 * sin(this.now * 0.4 + p.k) * dt; p.x += 1.5 * dt; if (p.age > p.long + 3) Object.assign(p, this.place(), { age: 0, long: this.in(26, 44), r: this.in(0.7, 1.15) }); }
    for (const s of this.ghosts) { s.a += dt * 0.55; s.shy = max(0, s.shy - dt / 6); s.x = wrap(s.x + s.v * (1 + 3 * s.shy) * dt, -110, this.w + 110); s.y = clamp(s.y + 12 * sin(s.a) * dt, 120, this.h - 160); }
    for (const e of this.eyes) { e.age += dt; if (e.age > e.long) Object.assign(e, this.spot(), { age: 0, long: this.in(8, 15) }); }
  }
  draw(g, paint) {
    const mx = mix(-160, this.w + 160, this.moon), my = this.h * 0.34 - this.h * 0.16 * sin(this.moon * PI);
    paint.glow(g, "#b7a3e6", mx, my, 260, 0.22);
    g.globalAlpha = 0.3; paint.put(g, "moon", [-92, -92, 184, 184], (c) => { disc(c, "#cfc3e6", 0, 0, 90); disc(c, "#b3a5d2", -34, -24, 17); disc(c, "#b3a5d2", 28, 32, 24); disc(c, "#b3a5d2", 34, -36, 11); }, mx, my);
    for (const e of this.eyes) { // someone's looking
      const seen = life(e.age, e.long, 1, 1), blink = abs(((e.age * 0.31) % 1) - 0.5) < 0.03 ? 0.1 : 1;
      g.globalAlpha = seen * 0.55; paint.put(g, "eyes", [-24, -10, 48, 20], (c) => { disc(c, "#f0d66a", -13, 0, 8, 7); disc(c, "#f0d66a", 13, 0, 8, 7); disc(c, "#120a1f", -11, 0, 2.8, 6); disc(c, "#120a1f", 15, 0, 2.8, 6); }, e.x, e.y, 0, 1, blink);
    }
    for (const s of this.ghosts) {
      g.globalAlpha = 0.42 * (1 - 0.75 * smooth(s.shy * 1.5));
      paint.put(g, "ghost", [-78, -90, 156, 166], (c) => { shape(c, this.color(2), "M-46 60C-52-10-50-84 0-86S52-10 46 60C38 50 30 50 22 62 14 74 6 50-2 62-10 74-20 50-26 62-34 70-40 52-46 60Z"); shape(c, this.color(2), "M-44 6C-70-4-74-24-66-34-58-26-48-24-42-22ZM44 6C70-4 74-24 66-34 58-26 48-24 42-22Z"); disc(c, "#2a1849", -15, -40, 7, 11); disc(c, "#2a1849", 15, -40, 7, 11); disc(c, "#2a1849", 0, -14, 8, 10); disc(c, "#e8a3c4", -29, -22, 8, 5); disc(c, "#e8a3c4", 29, -22, 8, 5); }, s.x, s.y, 0.12 * sin(s.a * 1.3), s.v > 0 ? 1 : -1, 1);
    }
    for (const p of this.pumpkins) {
      const seen = life(p.age, p.long, 3.5, 5), lit = smooth((p.age - 2) / 3) * (0.8 + 0.12 * sin(p.age * 3.1) + 0.08 * sin(p.age * 7.7)), y = p.y - 70 * sin(p.hop * PI);
      paint.glow(g, "#ff8a2a", p.x, y - 20, 195 * p.r, seen * lit * 0.45);
      g.globalAlpha = seen * 0.72;
      paint.put(g, "pumpkin", [-102, -132, 204, 172], (c) => { shape(c, "#4a5e30", "M-8-86C-10-108-2-122 14-128L24-116C12-112 10-100 10-86Z"); disc(c, "#a84a18", -56, -28, 42, 56); disc(c, "#a84a18", 56, -28, 42, 56); disc(c, "#cc6222", -30, -30, 42, 62); disc(c, "#cc6222", 30, -30, 42, 62); disc(c, this.color(0), 0, -30, 34, 65); }, p.x, y, 0.06 * sin(p.age * 0.7), p.r);
      g.globalAlpha = seen * lit * 0.9;
      paint.put(g, `face${p.k}`, [-60, -70, 120, 104], (c) => { shape(c, "#ffd76a", ["M-40-34L-24-60-8-34ZM40-34L24-60 8-34ZM-52-14C-30 0 30 0 52-14 44 22 18 30 12 28V16H-2V30C-30 30-48 14-52-14Z", "M-40-12Q0 14 40-12 30 24 0 24T-40-12ZM-38-40a12 12 0 1 0 24 0a12 12 0 1 0-24 0ZM14-40a12 12 0 1 0 24 0a12 12 0 1 0-24 0Z", "M-46-36Q-28-62-10-36-28-42-46-36ZM46-36Q28-62 10-36 28-42 46-36ZM-30-8Q0 10 30-8 20 16 0 16T-30-8ZM0-32L8-18H-8Z"][p.k]); }, p.x, y, 0.06 * sin(p.age * 0.7), p.r);
    }
    g.globalAlpha = 0.9;
    for (const b of this.bats) {
      const up = sin(b.b), frame = up > 0.35 ? 0 : up < -0.35 ? 2 : 1;
      paint.put(g, `bat${frame}`, [-80, -40, 160, 80], (c) => { const lift = [-24, -6, 16][frame], w = [`-26 ${lift * 0.7 - 12}-50 ${lift - 10}-74 ${lift}-64 ${lift + 8}-58 ${lift + 14}-56 ${lift + 26}`, `56 ${lift + 26} 58 ${lift + 14} 64 ${lift + 8} 74 ${lift} 50 ${lift - 10} 26 ${lift * 0.7 - 12}`]; shape(c, "#4d3a7a", `M0-8L-7-22-9-9C${w[0]}-46 ${lift * 0.6 + 12}-34 ${lift * 0.4 + 12}-26 20-18 10-8 12 0 22 8 12 18 10 26 20 34 ${lift * 0.4 + 12} 46 ${lift * 0.6 + 12} ${w[1]} 9-9L7-22Z`); disc(c, "#f0d66a", -4, -8, 1.8); disc(c, "#f0d66a", 4, -8, 1.8); }, b.x, b.y, 0.25 * sin(b.a), b.r);
    }
    g.globalAlpha = 1;
  }
  poke(x, y) {
    for (const b of this.bats) if (hypot(b.x - x, b.y - y) < 300 && !b.fast) { b.a = Math.atan2(b.y - y, b.x - x); b.fast = 1; }
    for (const s of this.ghosts) if (hypot(s.x - x, s.y - y) < 130) s.shy = 1;
    const near = this.pumpkins.find((p) => p.age < p.long && hypot(p.x - x, p.y - 30 - y) < 130);
    if (near) { if (!near.hop) { near.hop = 1; near.k = (near.k + 1) % 3; } return; }
    const old = this.pumpkins.reduce((a, b) => (b.long - b.age < a.long - a.age ? b : a));
    if (this.now - (this.last ?? -9) > 1.2) { this.last = this.now; Object.assign(old, { x: clamp(x, 80, this.w - 80), y: clamp(y + 30, 140, this.h - 40), age: 2.2, long: 16, hop: 0 }); }
  }
}

const RINGS = [ // from the inside: how many, where, how long, how wide, which colour
  [8, 14, 46, 22, 2], [8, 50, 56, 24, 4], [8, 70, 74, 36, 1], [16, 128, 0, 7, 5], [16, 146, 62, 25, 3], [16, 178, 76, 33, 0], [32, 268, 0, 6, 5],
];
const PIECES = RINGS.reduce((sum, r) => sum + r[0], 0);

/** Clay lamps that float by on dark water, and rangoli that draws itself, petal by petal. */
class Diyas extends Scene {
  static sky = ["#07040f", "#1d0b2e"];
  static ink = "#ffecc8";
  static colors = ["#d83c7c", "#ef8f2e", "#f0c348", "#22a99d", "#8650c8", "#f2e2c6"];
  constructor(world) {
    super(world);
    this.lamps = many(13, (i) => { const deep = (i + this.random() * 0.8) / 13; return { x: this.random() * this.w, y: this.h * (0.06 + 0.9 * deep), r: 0.45 + 0.75 * deep, v: this.in(6, 11) * (0.5 + deep), a: this.random() * TAU, b: this.random() * 90, lit: 0 }; });
    this.patterns = many(5, () => ({ x: 0, y: 0, r: 1, age: 999, long: 1, slow: 1, turn: 0 }));
    this.next = 1;
    this.put(this.in(0.3, 0.7) * this.w, this.in(0.25, 0.75) * this.h, this.in(0.95, 1.15), 0);
    this.patterns[0].age = this.in(8, 30);
  }
  put(x, y, r, i) { Object.assign(this.patterns[i], { x, y, r, age: 0, turn: this.random() * TAU, long: i ? 9 : 62, slow: i ? 0.016 : 0.22 }); }
  step(dt) {
    super.step(dt);
    for (const l of this.lamps) { l.a += dt * 0.5; l.b += dt; l.lit = max(0, l.lit - dt / 5); l.x = wrap(l.x + (l.v + 5 * sin(l.a * 0.6)) * dt, -120, this.w + 120); }
    for (const p of this.patterns) { p.age += dt; p.turn += dt * 0.035; p.y -= p.long > 20 ? 1.6 * dt : 0; }
    if (this.patterns[0].age > this.patterns[0].long + 2) this.put(this.in(0.22, 0.78) * this.w, this.in(0.18, 0.86) * this.h, this.in(0.85, 1.15), 0);
  }
  draw(g, paint) {
    for (const p of this.patterns) {
      if (p.age > p.long) continue;
      const seen = life(p.age, p.long, 0.5, p.long > 20 ? 9 : 3) * (p.long > 20 ? 0.5 : 0.75);
      let count = 0;
      for (const [ring, [many, from, long, wide, k]] of RINGS.entries()) for (let i = 0; i < many; i++, count++) {
        const grown = smooth((p.age - count * p.slow) / 1.4);
        if (!grown) break;
        const color = this.color(k), a = p.turn + ((i + (ring % 2) * 0.5) / many) * TAU;
        g.globalAlpha = seen * grown;
        if (!long) paint.put(g, `bead${color}`, [-8, -8, 16, 16], (c) => disc(c, color, 0, 0, 7), p.x + sin(a) * from * p.r, p.y - cos(a) * from * p.r, 0, (wide / 7) * p.r);
        else paint.put(g, `rangoli${ring}`, [-wide, -long, wide * 2, long], (c) => {
          shape(c, color, ring % 2 ? `M0 0Q${-wide} ${-long / 2} 0 ${-long}Q${wide} ${-long / 2} 0 0Z` : `M0 0C${-wide} ${-long * 0.3} ${-wide} ${-long * 0.9} 0 ${-long}C${wide} ${-long * 0.9} ${wide} ${-long * 0.3} 0 0Z`);
          if (ring > 1) { const inner = this.color(k + 2); shape(c, inner, `M0 ${-long * 0.18}C${-wide * 0.42} ${-long * 0.35} ${-wide * 0.42} ${-long * 0.74} 0 ${-long * 0.8}C${wide * 0.42} ${-long * 0.74} ${wide * 0.42} ${-long * 0.35} 0 ${-long * 0.18}Z`); }
        }, p.x + sin(a) * from * p.r, p.y - cos(a) * from * p.r, a, p.r * (0.3 + 0.7 * grown));
      }
    }
    for (const l of this.lamps) {
      const y = l.y + 4 * sin(l.a), lit = 0.72 + 0.1 * sin(l.b * 5.3) + 0.08 * sin(l.b * 8.9 + 1) + l.lit * 0.6, far = 0.4 + 0.4 * l.r;
      paint.glow(g, "#ff9a35", l.x, y + 44 * l.r, 62 * l.r, far * lit * 0.32, 100 * l.r); // on the water
      paint.glow(g, "#ff9a35", l.x, y - 44 * l.r, 118 * l.r, far * lit * 0.56);
      g.globalAlpha = far * 0.8;
      paint.put(g, "diya", [-76, -56, 152, 60], (c) => { shape(c, "#a4502a", "M-66-46C-40-34 40-34 66-46 74-50 76-42 70-34 56-10 30 0 0 0S-56-10-70-34C-76-42-74-50-66-46Z"); shape(c, "#5c2513", "M-66-46C-40-34 40-34 66-46 40-26-40-26-66-46Z"); for (const x of [-42, -21, 0, 21, 42]) disc(c, "#f0c348", x, -21 - abs(x) * 0.12, 4); }, l.x, y, 0.05 * sin(l.a * 1.4), l.r);
      g.globalAlpha = min(1, far * lit);
      paint.put(g, "flame", [-17, -66, 34, 68], (c) => { shape(c, "#f58b2a", "M0 0C-15-8-16-28-4-44-2-50 0-56 1-62 7-50 18-34 15-18 13-6 7 0 0 0Z"); shape(c, "#ffe07a", "M0-2C-8-8-8-20-1-34 7-22 10-10 6-4Z"); }, l.x, y - 38 * l.r, 0.09 * sin(l.b * 2.3), l.r * 0.9, l.r * (0.86 + 0.1 * sin(l.b * 6.1) + 0.3 * l.lit));
    }
    g.globalAlpha = 1;
  }
  poke(x, y) {
    for (const l of this.lamps) if (hypot(l.x - x, l.y - 30 - y) < 150) l.lit = 1;
    const last = this.patterns[this.next];
    if (last.age < 0.7 || (last.age < 5 && hypot(last.x - x, last.y - y) < 130)) return;
    this.next = 1 + (this.next % (this.patterns.length - 1));
    this.put(x, y, 0.55, this.next);
  }
}

/** Christmas: strings of coloured lights that swing past in the snow. */
class Lights extends Snow {
  static sky = ["#04100f", "#0c2422"];
  static ink = "#fdeed6";
  static colors = ["#e0483e", "#f0b742", "#4fb27c", "#5f9fe0", "#d977b0"];
  constructor(world) {
    super({ ...world, colors: null }, { lights: false, flakes: 58 });
    this.bulbs = world.colors?.length ? world.colors : Lights.colors;
    this.colors = Snow.colors;
    this.strings = many(4, (i) => ({ from: this.random() * 2000, y: this.random(), v: (i % 2 ? -1 : 1) * this.in(9, 14), sag: this.in(70, 120), a: this.random() * TAU }));
    this.flare = { x: 0, y: 0, age: 99 };
  }
  step(dt) {
    super.step(dt);
    this.flare.age += dt;
    for (const s of this.strings) { s.from += s.v * dt; s.a += dt * 0.3; s.y = (s.y + dt / 520) % 1; }
  }
  /** How far below its ends a string hangs, `x` along it. */
  hang(s, x) { const k = (((x / 420) % 1) + 1) % 1; return s.sag * 4 * k * (1 - k) * (1 + 0.08 * sin(s.a)); }
  draw(g, paint) {
    super.draw(g, paint);
    for (const s of this.strings) {
      const y = mix(-200, this.h + 60, s.y);
      paint.free(g);
      g.strokeStyle = "#2f5a4c"; g.lineWidth = 3; g.globalAlpha = 0.7; g.beginPath();
      for (let x = -20; x <= this.w + 20; x += 20) { const at = y + this.hang(s, x - s.from); if (x < 0) g.moveTo(x, at); else g.lineTo(x, at); }
      g.stroke();
      const gap = 70, first = Math.ceil((-40 - s.from) / gap);
      for (let i = first; i * gap + s.from < this.w + 40; i++) {
        const x = i * gap + s.from, at = y + this.hang(s, i * gap), k = ((i % this.bulbs.length) + this.bulbs.length) % this.bulbs.length, color = this.bulbs[k];
        const wave = this.flare.age < 5 ? exp(-((hypot(x - this.flare.x, at - this.flare.y) - this.flare.age * 330) ** 2) / 9000) * (1 - this.flare.age / 5) : 0;
        const lit = 0.5 + 0.3 * sin(this.now * 0.8 + i * 1.9 + s.sag) + 0.8 * wave;
        paint.glow(g, color, x, at + 26, 62 + 50 * wave, lit * 0.55);
        g.globalAlpha = min(1, 0.35 + 0.5 * lit);
        paint.put(g, `bulb${color}`, [-13, -4, 26, 50], (c) => { shape(c, "#2f5a4c", "M-6-3H6V10H-6Z"); shape(c, color, "M0 44C-10 34-13 22-8 10H8C13 22 10 34 0 44Z"); disc(c, "rgba(255,255,255,.4)", -3, 20, 2, 6); }, x, at, 0.12 * sin(s.a * 2 + i));
      }
    }
    g.globalAlpha = 1;
  }
  poke(x, y) { super.poke(x, y); if (this.flare.age > 0.8) Object.assign(this.flare, { x, y, age: 0 }); }
}

/** By the name a day gives as `scene`. */
export const SCENES = { drift: Drift, snow: Snow, petals: Petals, fireflies: Fireflies, leaves: Leaves, fireworks: Fireworks, lanterns: Lanterns, eggs: Eggs, kites: Kites, maple: Maple, spooks: Spooks, diyas: Diyas, lights: Lights };

/** The scene for a day, already on its way, so it never starts empty. `day` can be null, or from a later version. */
export function sceneFor(day, world) {
  const Kind = (typeof day?.scene === "string" && Object.hasOwn(SCENES, day.scene) && SCENES[day.scene]) || Drift;
  const colors = Array.isArray(day?.colors) ? day.colors.filter(isColor).slice(0, 12) : [];
  const scene = new Kind({ random: Math.random, calm: false, ...world, colors });
  for (let i = 0; i < 300; i++) scene.step(1 / 15);
  scene.ready();
  return scene;
}

// ----------------------------------------------------------------------------------------------------------- On a screen

const MOST = 1_250_000; // pixels: more than this looks the same from a few steps back

export function mount(el, frame) {
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d", { alpha: false });
  canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  el.style.cssText += ";overflow:hidden;background:#000;height:100%";
  el.append(canvas);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let scene, clock, paint, sky, scale = 1, most = MOST, small = false, stopped = false, asked = 0, before = 0, slow = 0, minute = -1;

  /** Everything that depends on the size. */
  function size(again = true) {
    const box = el.getBoundingClientRect(), wide = max(1, box.width), tall = max(1, box.height);
    small = wide * tall < 160_000;
    const dense = min(devicePixelRatio || 1, Math.sqrt((small ? 240_000 : most) / (wide * tall)));
    canvas.width = Math.round(wide * dense); canvas.height = Math.round(tall * dense);
    scale = min(canvas.width, canvas.height) / 1000;
    const w = canvas.width / scale, h = canvas.height / scale;
    paint?.clear();
    paint = new Paint(scale);
    if (again || !scene) {
      scene = sceneFor(frame.settings?.day, { w, h, calm: calm.matches });
      clock = new Clock({ w, h, random: Math.random });
      minute = -1;
    }
    sky = g.createLinearGradient(0, 0, 0, canvas.height);
    scene.constructor.sky.forEach((color, i) => sky.addColorStop(i, color));
  }
  function paintAll() {
    const now = new Date();
    if (minute !== now.getMinutes()) { minute = now.getMinutes(); clock.tell(timeText(now), paint); canvas.style.opacity = brightness(now); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, canvas.width, canvas.height);
    scene.draw(g, paint);
    clock.draw(g, paint, scene.constructor.ink);
  }
  function tick(at) {
    if (stopped) return;
    asked = requestAnimationFrame(tick);
    const gone = at - before;
    if (gone < (small ? 62 : 31)) return; // 30 a second at most
    before = at;
    if (gone > 1000) return; // it was away
    // Can't keep up for a while: fewer pixels.
    slow = small ? 0 : slow * 0.98 + (gone > 48 ? 0.02 : 0);
    if (slow > 0.6 && most > 400_000) { most *= 0.7; slow = 0; size(false); }
    const dt = min(0.1, gone / 1000) * (calm.matches ? 0.4 : 1);
    scene.step(dt); clock.step(dt);
    paintAll();
  }
  const run = () => { cancelAnimationFrame(asked); if (!document.hidden && !stopped) { before = performance.now(); asked = requestAnimationFrame(tick); } };
  const touch = (e) => {
    if (e.type === "pointermove" && !e.buttons && e.pointerType === "mouse") return;
    const box = canvas.getBoundingClientRect();
    scene.poke(((e.clientX - box.left) / box.width) * scene.w, ((e.clientY - box.top) / box.height) * scene.h);
  };
  const turned = new ResizeObserver(() => { const box = el.getBoundingClientRect(); if (box.width && abs(box.width / box.height - canvas.width / canvas.height) > 0.02) { size(); paintAll(); } });
  const calmer = () => size();

  size(); paintAll();
  turned.observe(el);
  el.addEventListener("pointerdown", touch); el.addEventListener("pointermove", touch);
  document.addEventListener("visibilitychange", run); calm.addEventListener("change", calmer);
  run();
  return () => {
    stopped = true;
    cancelAnimationFrame(asked); turned.disconnect(); paint.clear(); canvas.width = canvas.height = 0;
    el.removeEventListener("pointerdown", touch); el.removeEventListener("pointermove", touch);
    document.removeEventListener("visibilitychange", run); calm.removeEventListener("change", calmer);
  };
}
