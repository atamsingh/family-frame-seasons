// The holidays. Christmas isn't here: its pictures come from the Christmas theme.
import { at, bird, blossom, box, burst, cloud, dice, dot, flow, group, hill, line, MAPLE, n, oval, path, Picture, SIDE, stars } from "./lib.mjs";

const { PI, sin, cos, abs } = Math;
const TAU = PI * 2;

// ------------------------------------------------------------------------------------------------- New Year: fireworks over the city

export function newYear(night) {
  const p = new Picture(), r = dice(2027);
  const c = night
    ? { rows: ["#1a2350", "#121a3f", "#0a102b"], lit: ["#ffd98a", "#ffc65c", "#ffeec2"], water: "#0b1331", ray: ["#ffd57a", "#fff3d1", "#f7a6b4", "#9fc4ff"], spark: "#fffaf0", seen: 0.85 }
    : { rows: ["#e3d3b8", "#d2bd9b", "#b99f78"], lit: ["#fff6e0", "#f6e7c6", "#fffaf0"], water: "#e6d8c0", ray: ["#c8973a", "#d9b15a", "#c27a6b", "#8a9bb8"], spark: "#b8862b", seen: 0.8 };
  if (night) p.add(stars(r, 70, "#fff", { bottom: 900 }));
  const show = [[640, 830, 215, 26, 0], [1045, 900, 160, 22, 2], [905, 560, 250, 28, 1], [480, 420, 170, 22, 3], [1190, 330, 190, 24, 0], [760, 190, 150, 20, 2], [250, 880, 170, 22, 1], [1390, 830, 190, 24, 3], [130, 520, 150, 20, 0], [1500, 520, 140, 20, 1]];
  for (const [x, y, size, rays, k] of show) {
    if (night) p.add(p.glow(x, y, size * 1.25, c.ray[k], 0.26));
    p.add(at(x, y, burst(r, size, rays, c.ray[k], night ? c.spark : c.ray[k]), { more: `opacity="${c.seen}"` }));
  }
  // The city: three rows of houses, the nearest one darkest.
  const base = 1470, skyline = (row, from, low, high, wide) => {
    const out = [];
    for (let x = from; x < 1640;) {
      const w = r.in(...wide), t = r.in(low, high) * (1 - 0.35 * abs(x + w / 2 - 800) / 800), top = base - t, kind = r();
      let roof = "";
      if (kind < 0.2) roof = path(`M${n(x)} ${n(top + 1)}L${n(x + w / 2)} ${n(top - w * 0.55)}L${n(x + w)} ${n(top + 1)}Z`, c.rows[row]) + line(`M${n(x + w / 2)} ${n(top - w * 0.4)}v${n(-w * 0.6)}`, c.rows[row], 4);
      else if (kind < 0.4) roof = box(x + w * 0.2, top - 26, w * 0.6, 28, c.rows[row]) + box(x + w * 0.34, top - 46, w * 0.32, 22, c.rows[row]);
      else if (kind < 0.55) roof = path(`M${n(x)} ${n(top + 1)}A${n(w / 2)} ${n(w * 0.42)} 0 0 1 ${n(x + w)} ${n(top + 1)}Z`, c.rows[row]);
      else if (kind < 0.7) roof = path(`M${n(x)} ${n(top + 1)}V${n(top - w * 0.4)}L${n(x + w)} ${n(top + 1)}Z`, c.rows[row]);
      out.push(roof, box(x, top, w + 1, t + 10, c.rows[row]));
      if (row > 0) for (let wy = top + 18; wy < base - 20; wy += 30) for (let wx = x + 13; wx < x + w - 18; wx += 25) if (r() < (night ? 0.4 : 0.55)) out.push(box(wx, wy, 11, 16, r.of(c.lit), `rx="1.5"${night ? ` opacity="${n(r.in(0.5, 1))}"` : ""}`));
      x += w + (r() < 0.25 ? r.in(6, 24) : 0);
    }
    return out;
  };
  p.add(skyline(0, -30, 210, 400, [60, 110]), skyline(1, -50, 130, 300, [76, 130]), skyline(2, -20, 70, 170, [90, 150]));
  p.add(box(-20, base, 1640, 150, c.water));
  for (let i = 0; i < 70; i++) { const y = r.in(base + 8, 1596); p.add(box(r() * 1600, y, r.in(20, 90), 3.4, night ? r.of([...c.ray, "#ffc65c"]) : "#fffaf0", `rx="1.7" opacity="${n(r.in(0.25, 0.7))}"`)); }
  // Confetti that's still coming down.
  const colors = night ? ["#ffd57a", "#f7a6b4", "#9fc4ff", "#fff3d1"] : ["#d9a93f", "#d98c86", "#8fa6cc", "#b8862b"];
  for (let i = 0; i < 90; i++) { const x = r() * 1600, y = r.in(0, 1420), k = r(), s = r.in(5, 10); p.add(k < 0.5 ? at(x, y, box(-s, -s / 2.4, s * 2, s / 1.2, r.of(colors)), { turn: r() * 180 }) : k < 0.8 ? dot(x, y, s * 0.6, r.of(colors)) : line(`M${n(x)} ${n(y)}q8-14 16 0t16 0 16 0`, r.of(colors), 3.6)); }
  return p;
}

// ------------------------------------------------------------------------------------------------- Lunar New Year: lanterns

/** A paper lantern that hangs from 0,0. About 150 wide. */
function lantern(p, c, night) {
  const ribs = [-0.78, -0.45, 0, 0.45, 0.78].map((k) => line(`M${n(k * 26)} 26C${n(k * 98)} 50 ${n(k * 98)} 126 ${n(k * 26)} 150`, c.rib, 2.6)).join("");
  return [
    night ? p.glow(0, 88, 210, "#ff8a3c", 0.5) : "", line("M0 0V20", c.gold, 4),
    path("M-34 26C-98 40-98 136-34 150H34C98 136 98 40 34 26Z", night ? p.round([[0, "#ffd27a"], [0.45, "#ff7a3a"], [1, "#d8261f"]]) : p.slope([[0, "#ea3b2e"], [1, "#c51d24"]])), ribs,
    path("M-30 16H30L34 30H-34ZM-34 146H34L30 160H-30Z", c.gold), dot(0, 88, 25, "none", `stroke="${c.gold}" stroke-width="4"`), path("M0 70L18 88 0 106-18 88Z", c.gold),
    line("M0 160V176", c.gold, 4), dot(0, 181, 7, c.gold), ...[-9, -4.5, 0, 4.5, 9].map((x) => line(`M${x * 0.5} 188L${x} 244`, c.tassel, 3.4)),
  ].join("");
}
/** A lucky cloud: scrolls on a flat bottom. */
function scroll(x, y, s, fill, ink, flip = false) {
  const curl = (cx, cy, k) => { const pts = []; for (let i = 0; i <= 22; i++) { const a = PI * 0.9 + i * 0.42, d = k * (1 - i / 27); pts.push([cx + cos(a) * d, cy + sin(a) * d]); } return line(flow(pts), ink, 5); };
  const lobes = [[-150, -34, 42], [-88, -70, 58], [0, -98, 80], [92, -62, 60], [156, -30, 38]];
  return at(x, y, [path(`M-190 0H196Q200-24 176-30H-170Q-196-24-190 0Z`, fill), ...lobes.map(([a, b, k]) => dot(a, b, k, fill)), box(-170, -60, 330, 60, fill), ...lobes.map(([a, b, k]) => curl(a, b, k * 0.78)), line("M-186 0H192", ink, 5)].join(""), { scale: s, flip });
}
const lunarInk = (night) => (night ? { gold: "#f3bd55", rib: "#a81a1a", tassel: "#e2402f" } : { gold: "#e7ab3c", rib: "#9c1219", tassel: "#d42a2a" });

export function lunarNewYear(night) {
  const p = new Picture(), r = dice(88);
  const c = night ? { far: "#7e1a22", mid: "#651019", near: "#4a0a14", snow: "#a8302f", ink: "#f0b651", clouds: ["#8c1c22", "#a3262a", "#6f131b"], wood: "#24060c", bloom: ["#ff9aa0", "#c43c4c", "#ffd98a"] } : { far: "#f3c1a6", mid: "#ea9c83", near: "#d96a5b", snow: "#fdf0e2", ink: "#d99a34", clouds: ["#fffaf0", "#fbe3cd", "#f7cdb4"], wood: "#5c2d28", bloom: ["#f0596b", "#c4283f", "#ffe3a0"] };
  p.add(p.glow(800, 905, 520, night ? "#ff9a4a" : "#fffdf3", night ? 0.45 : 1), dot(800, 905, 176, night ? "#ffd98f" : "#fff9ea", night ? "" : 'stroke="#f2cf9b" stroke-width="5"'));
  // Pointed mountains, as on a scroll, with lines that follow their shape.
  const peak = (x, base, w, t, fill, ink) => {
    const shape = (k) => `M${n(x - w * k)} ${base}C${n(x - w * 0.42 * k)} ${n(base - t * 0.35 * k)} ${n(x - w * 0.24 * k)} ${n(base - t * 0.92 * k)} ${n(x)} ${n(base - t * k)}C${n(x + w * 0.2 * k)} ${n(base - t * 0.94 * k)} ${n(x + w * 0.46 * k)} ${n(base - t * 0.3 * k)} ${n(x + w * k)} ${base}Z`;
    return path(shape(1), fill) + [0.84, 0.68, 0.52].map((k) => line(shape(k).replace("Z", ""), ink, 3.4, 'opacity=".55"')).join("");
  };
  p.add([[180, 330, 330], [560, 280, 250], [1010, 300, 280], [1400, 360, 350]].map(([x, w, t]) => peak(x, 1330, w, t, c.far, c.snow)));
  p.add([[380, 330, 270], [1200, 330, 300], [20, 260, 220], [1600, 280, 230]].map(([x, w, t]) => peak(x, 1400, w, t, c.mid, c.snow)));
  p.add([[790, 420, 190], [1500, 330, 200], [130, 330, 190]].map(([x, w, t]) => peak(x, 1460, w, t, c.near, night ? "#8c1c22" : "#f2a78f")));
  for (const [x, y, s, k, f] of [[230, 1400, 0.85, 1], [1130, 1392, 0.9, 1, true], [640, 1452, 0.95, 0], [1480, 1470, 1, 0], [60, 1500, 1, 0], [980, 1510, 1.1, 2, true], [380, 1545, 1.15, 2], [1320, 1580, 1.2, 0], [720, 1610, 1.25, 1], [150, 1620, 1.2, 1, true], [1560, 1620, 1.1, 2]]) p.add(scroll(x, y, s, c.clouds[k], c.ink, f));
  p.add(scroll(1130, 700, 0.5, c.clouds[1], c.ink), scroll(470, 560, 0.42, c.clouds[1], c.ink, true), scroll(1420, 880, 0.5, c.clouds[1], c.ink, true), scroll(170, 860, 0.46, c.clouds[1], c.ink));
  // A plum branch from the side, in flower.
  const flower = blossom(c.bloom[0], c.bloom[1], c.bloom[2]);
  const branch = (x, y, flip, s) => at(x, y, [line("M-900 330C-500 250-200 90-20 60 80 40 130-20 230-30S380-90 450-70", c.wood, 18), line("M230-30C260-80 250-130 290-170", c.wood, 10), line("M110 10C140-40 120-80 150-120", c.wood, 9), line("M340-62C370-30 400-20 440-14", c.wood, 8),
    ...[[290, -172, 28], [262, -112, 24], [150, -122, 26], [130, -50, 22], [230, -32, 30], [320, -66, 24], [392, -82, 28], [452, -70, 24], [440, -14, 26], [372, -34, 20], [60, 34, 24]].map(([a, b, k]) => p.stamp("bloom", flower, a, b, { scale: k, turn: (a * 7) % 72 })), ...[[300, -205], [170, -150], [480, -84], [468, -6], [208, -66]].map(([a, b]) => dot(a, b, 9, c.bloom[1]))].join(""), { scale: s, flip });
  p.add(branch(330, 1010, false, 0.85), branch(1290, 560, true, 0.85), branch(1400, 1150, true, 0.8));
  for (let i = 0; i < 26; i++) { const x = r() * 1600, y = r.in(80, 1300); p.add(path(`M${n(x)} ${n(y)}c-9-5-8-17 2-18s14 10 8 16-6 4-10 2Z`, c.bloom[0], 'opacity=".85"')); }
  return p;
}
export function lanterns(night) {
  const p = new Picture(1600, 1600, "xMidYMin slice"), c = lunarInk(night);
  const one = lantern(p, c, night);
  for (const [x, y, s] of [[430, 230, 1], [640, 60, 0.72], [800, 420, 0.9], [985, 150, 1.12], [1165, 40, 0.75], [250, 90, 0.85], [90, 300, 1], [1340, 260, 1], [1510, 110, 0.85], [560, 500, 0.62], [1090, 490, 0.7]]) p.add(line(`M${x}-10V${y + 2}`, c.gold, 3), p.stamp("lantern", one, x, y, { scale: s }));
  return p;
}

// ------------------------------------------------------------------------------------------------- Easter: eggs in the grass

const EGG = "M0-70C34-70 54-20 54 14 54 48 30 66 0 66S-54 48-54 14C-54-20-34-70 0-70Z";
function egg(p, look, [base, a, b, d], shade) {
  const zig = (y, h, step) => { let s = `M-60 ${y}`; for (let x = -60, i = 0; x < 60; x += step, i++) s += `l${step} ${i % 2 ? h : -h}`; return s; };
  const wave = (y) => `M-60 ${y}q10-16 20 0t20 0 20 0 20 0 20 0 20 0`;
  const inside = [
    () => box(-60, -34, 120, 15, a) + line(zig(12, 16, 15), b, 7) + box(-60, 28, 120, 13, a) + [-40, -20, 0, 20, 40].map((x) => dot(x, 50, 4.5, d)).join("") + [-22, 0, 22].map((x) => dot(x, -46, 4.5, d)).join(""),
    () => [[-32, -24], [0, -40], [30, -20], [-14, 2], [18, 12], [-38, 24], [-8, 38], [34, 40]].map(([x, y], i) => dot(x, y, i % 2 ? 9 : 12, i % 3 ? a : b)).join(""),
    () => line(wave(-30), a, 8) + line(wave(-10), b, 8) + line(wave(10), d, 8) + line(wave(30), a, 8) + line(wave(50), b, 8),
    () => box(-60, -14, 120, 40, a) + [-36, -12, 12, 36].map((x) => at(x, 6, [0, 72, 144, 216, 288].map((t) => `<ellipse cy="-7" rx="4" ry="6" fill="${b}" transform="rotate(${t})"/>`).join("") + dot(0, 0, 3, d))).join("") + line("M-60-20H60M-60 32H60", d, 4),
    () => { let s = ""; for (let i = -7; i < 8; i++) s += `M${i * 20 - 60} 80L${i * 20 + 60}-80M${i * 20 + 60} 80L${i * 20 - 60}-80`; return line(s, a, 4) + [[-20, -26], [20, -26], [0, 0], [-40, 0], [40, 0], [-20, 27], [20, 27], [0, -52], [0, 53]].map(([x, y]) => dot(x, y, 6, b)).join(""); },
  ][look]();
  return p.clip(EGG, path(EGG, base) + inside + path("M20-70C60-40 62 60-10 70H60V-70Z", shade, 'opacity=".16"') + oval(-22, -34, 9, 17, "#fff", 'opacity=".4" transform="rotate(18 -22 -34)"'));
}
const daffodil = (c) => line("M0 0C4-40-6-70 0-108", c.stem, 6) + path("M0 0C-10-40-26-60-30-88-12-70-2-30 0 0ZM2 0C10-30 22-44 30-70 14-56 4-24 2 0Z", c.stem) + at(0, -114, [0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0C-13-10-11-28 0-34 11-28 13-10 0 0Z" fill="${c.petal}" transform="rotate(${a})"/>`).join("") + dot(0, 0, 11, c.trumpet) + dot(0, 0, 6, c.throat));
/** A rabbit that sits and looks left. */
const rabbit = (c) => [
  dot(92, 32, 20, c.tail), path("M-20-40C10-62 92-52 96 20 98 56 70 64 30 64H-34C-44 40-44-14-20-40Z", c.fur), path("M34 60C24 26 44-2 72 6 98 16 96 60 66 64H40Z", c.dark, 'opacity=".5"'),
  path("M-34-70C-52-120-46-168-32-172-14-170-10-118-14-74Z", c.fur), path("M-16-74C-20-126 2-168 14-166 30-158 16-108 2-66Z", c.fur), path("M-31-82C-42-118-38-150-32-154-24-150-20-116-22-82Z", c.ear), path("M-9-78C-9-116 4-146 11-147 17-140 8-106-2-74Z", c.ear),
  path("M-74-38C-74-66-46-84-18-80 8-76 20-54 12-32 4-12-22-6-46-8-64-10-74-22-74-38Z", c.fur), dot(-44, -48, 5.5, c.eye), dot(-45.5, -50, 1.8, "#fff"), path("M-77-41L-66-44-68-34Z", c.ear), oval(-32, -28, 9, 6, c.ear, 'opacity=".7"'), path("M-38 64C-50 52-46 40-34 42L-18 64ZM20 64C6 52 14 42 28 46L50 64Z", c.fur),
].join("");

export function easter(night) {
  const p = new Picture(), r = dice(41);
  const c = night
    ? { far: "#4d4680", mid: "#3d4a78", near: "#2f4a68", front: "#223c52", blades: ["#2f5a63", "#28505c", "#386a6c"], stem: "#3a6e68", petal: "#e9d48f", trumpet: "#d49a45", throat: "#a86f2c", fur: "#cfc6e4", dark: "#9f93c6", ear: "#d99fbd", tail: "#efe9fa", eye: "#1e1838", egg: [["#b78fd6", "#f2dd9a", "#8fd0c4", "#f0e8fb"], ["#e59ab4", "#fbe9ef", "#f2dd9a", "#fff"], ["#7fb4dd", "#f0e8fb", "#f2dd9a", "#e59ab4"], ["#e8c46f", "#f0e8fb", "#d98aa6", "#8f7fd0"], ["#86c9a9", "#f0e8fb", "#e59ab4", "#fff"]], shade: "#1c1440" }
    : { far: "#d3e8b4", mid: "#b5da96", near: "#93c878", front: "#74b45f", blades: ["#5da24f", "#86c56b", "#6fb35a"], stem: "#4d9a4c", petal: "#ffe162", trumpet: "#ff9f2e", throat: "#e57f14", fur: "#ffffff", dark: "#e2d8ea", ear: "#f6b7cc", tail: "#fff", eye: "#3b2b45", egg: [["#b98be8", "#ffe26b", "#fff", "#fff"], ["#ff8fb0", "#fff", "#ffe26b", "#fff"], ["#62b7ee", "#fff", "#ffe26b", "#ff8fb0"], ["#ffcf3f", "#fff", "#ff7fa6", "#9a72dc"], ["#5fcaa0", "#fff", "#ff8fb0", "#fff"]], shade: "#4a2a6b" };
  if (night) p.add(stars(r, 60, "#fff", { bottom: 960 }), p.glow(1080, 830, 330, "#fff2c9", 0.55), dot(1080, 830, 84, "#fff4d6"), dot(1052, 808, 15, "#f0dfb4"), dot(1108, 852, 21, "#f0dfb4"));
  else p.add(p.glow(1080, 830, 420, "#fffce2", 1), cloud(480, 760, 160, "#fff", 'opacity=".9"'), cloud(1220, 1010, 120, "#fff", 'opacity=".85"'), cloud(930, 380, 170, "#fff", 'opacity=".85"'), cloud(420, 230, 120, "#fff", 'opacity=".8"'), cloud(180, 1000, 120, "#fff", 'opacity=".85"'));
  const hills = [hill(1130, 60, 51), hill(1235, 54, 33), hill(1340, 38, 58), hill(1500, 22, 19)];
  // The far hills have stripes, like the eggs.
  const field = (h, fill, stripe) => { p.add(path(h.d, fill)); for (let i = 1; i < 5; i++) p.add(at(0, i * 24, line(h.line, stripe, 5, 'opacity=".5" stroke-dasharray="1 22"'))); };
  field(hills[0], c.far, night ? "#6d63a6" : "#fff8c9");
  p.add(path(hills[1].d, c.mid));
  for (let i = 0; i < 90; i++) { const x = r() * 1600, y = hills[1].y(x) + r.in(14, 110); p.add(dot(x, y, r.in(3, 5.5), r.of(night ? ["#e59ab4", "#e9d48f", "#cfc6e4"] : ["#ff9fbd", "#ffe162", "#fff"]))); }
  p.add(path(hills[2].d, c.near));
  const eggs = [], put = (h, x, dy, s, k, turn) => eggs.push(p.stamp(`egg${k}`, egg(p, k, c.egg[k], c.shade), x, h.y(x) + dy, { scale: s, turn }));
  const tuft = (h, x, dy, count, tall) => Array.from({ length: count }, () => { const a = x + r.in(-60, 60), t = tall * r.in(0.55, 1.1); return path(`M${n(a - 5)} ${n(h.y(a) + dy)}Q${n(a + r.in(-4, 4))} ${n(h.y(a) + dy - t * 0.6)} ${n(a + r.in(-22, 22))} ${n(h.y(a) + dy - t)}Q${n(a + 6)} ${n(h.y(a) + dy - t * 0.5)} ${n(a + 6)} ${n(h.y(a) + dy)}Z`, r.of(c.blades)); }).join("");
  put(hills[2], 300, -4, 0.6, 2, -14); put(hills[2], 1330, 2, 0.62, 0, 12); put(hills[2], 620, 0, 0.56, 3, 8);
  p.add(eggs.splice(0), tuft(hills[2], 300, 44, 9, 44), tuft(hills[2], 1330, 46, 9, 44), tuft(hills[2], 620, 42, 9, 40));
  p.add(at(960, hills[2].y(960) + 14, rabbit(c), { scale: 1.12 }), at(1500, hills[2].y(1500) + 20, rabbit(c), { scale: 0.7 }), at(130, hills[2].y(130) + 24, rabbit(c), { scale: 0.75, flip: true }));
  for (const [x, s] of [[405, 1], [455, 1.15], [505, 0.9], [1155, 1.1], [1205, 0.95], [1255, 1.12], [40, 1], [1560, 1.1], [700, 0.85]]) p.add(p.stamp("daffodil", daffodil(c), x, hills[2].y(x) + 80, { scale: s, turn: r.in(-6, 6) }));
  p.add(path(hills[3].d, c.front));
  for (const [x, k, s, t] of [[70, 1, 1, -10], [225, 0, 1.1, 8], [470, 3, 1.15, -9], [606, 1, 1.3, 7], [770, 2, 1.12, -5], [1040, 4, 1.25, 9], [1190, 0, 1.12, -8], [1385, 3, 1.05, 10], [1530, 2, 1.1, -8]]) put(hills[3], x, -26, s, k, t);
  p.add(eggs);
  for (let x = 10; x < 1610; x += 72) p.add(tuft(hills[3], x, 58, 11, 62));
  if (!night) p.add(bird(700, 640, 24, "#8f7fb8"), bird(770, 612, 18, "#8f7fb8"));
  return p.lift(40);
}

/** A line with paper eggs on it, along the top. It repeats. */
export function eggLine(night) {
  const p = new Picture(900, 260, ""), colors = night ? ["#b78fd6", "#e59ab4", "#7fb4dd", "#e8c46f", "#86c9a9"] : ["#a873e0", "#ff7fa6", "#4faeea", "#ffc72e", "#4fc296"], second = night ? "#f0e8fb" : "#ffffff";
  const sag = (x) => 14 + 62 * Math.sin((x / 450 % 1) * PI);
  for (const x of [0, 450]) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([x + i * 45, 14 + 62 * Math.sin((i / 10) * PI)]); p.add(line(flow(pts), night ? "#9f93c6" : "#8a6bb5", 4)); }
  for (let i = 0; i < 10; i++) {
    const x = 45 + i * 90, y = sag(x), k = i % 5;
    const mark = [line("M-30 0H30M-26 18H26", second, 7), [[-14, -14], [12, -4], [-8, 16], [16, 20]].map(([a, b]) => dot(a, b, 6, second)).join(""), line("M-32 6l11-12 11 12 11-12 11 12 11-12 11 12", second, 6), dot(0, 4, 13, second) + dot(0, 4, 6, colors[k]), line("M-30-8q8-10 15 0t15 0 15 0 15 0M-30 14q8-10 15 0t15 0 15 0 15 0", second, 6)][k];
    p.add(line(`M${x} ${n(y)}v20`, night ? "#9f93c6" : "#8a6bb5", 3), at(x, y + 60, p.clip("M0-42C20-42 32-12 32 9 32 29 18 40 0 40S-32 29-32 9C-32-12-20-42 0-42Z", box(-40, -50, 80, 100, colors[k]) + mark), { turn: (i % 3) * 6 - 6 }));
  }
  return p;
}

// ------------------------------------------------------------------------------------------------- Vaisakhi: the wheat is ripe

const stalk = (c) => {
  const grain = (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="13" fill="${c.grain}" transform="rotate(${a} ${x} ${y})"/>`;
  let s = line("M0 0C4-90-4-170 2-250", c.straw, 5) + path("M1-90C-20-130-40-140-62-128-40-122-20-100 1-70ZM1-140C18-176 40-184 60-174 38-168 20-146 1-122Z", c.straw);
  let beards = "";
  for (let i = 0; i < 6; i++) { const y = -250 - i * 15; beards += `M-8 ${y}l${-20 + i * 2}-62M8 ${y}l${20 - i * 2}-62`; s += grain(-8, y, -22) + grain(8, y - 7, 22); }
  return line(`${beards}M0-340v-60`, c.beard, 2) + s + `<ellipse cx="0" cy="-346" rx="5.5" ry="13" fill="${c.grain}"/>`;
};
const marigold = (a, b, d) => {
  const ring = (count, rad, k, fill) => Array.from({ length: count }, (_, i) => dot(cos((i / count) * TAU) * rad, sin((i / count) * TAU) * rad, k, fill)).join("");
  return ring(12, 20, 7.5, a) + dot(0, 0, 20, a) + ring(9, 12, 6.5, b) + dot(0, 0, 12, b) + ring(6, 5, 4.5, d) + dot(0, 0, 4, a);
};
/** A diamond kite with its little tail fin, about 150 wide. */
const kite = (a, b, d, stick) => path("M0-90L82 0H0Z", a) + path("M0-90L-82 0H0Z", b) + path("M-82 0H0V84Z", a) + path("M82 0H0V84Z", b) + path("M0 66L26 104H-26Z", d) + dot(0, -8, 21, d) + dot(0, -8, 10, a) + line("M0-88V82M-80 0Q0-54 80 0", stick, 3);
/** Embroidery of the Punjab: diamonds in rows. */
function phulkari(p, y, c) {
  const one = path("M0-34L34 0 0 34-34 0Z", c[0]) + path("M0-22L22 0 0 22-22 0Z", c[1]) + path("M0-11L11 0 0 11-11 0Z", c[2]) + [[-34, -26], [34, -26], [-34, 26], [34, 26]].map(([x, q]) => path(`M${x}${q > 0 ? " " : ""}${q - 8}l8 8-8 8-8-8Z`, c[3])).join("");
  for (let x = 0; x <= 408; x += 68) p.add(p.stamp("stitch", one, x, y));
}
/** A dhol, about 300 long, with the big skin towards us on the left. */
function dhol(c) {
  // The rope goes to and fro between the two rings.
  const left = (k) => [-96 + 26 * (1 - Math.abs(k)) , k * 84], right = (k) => [118 + 16 * (1 - k * k), k * 66];
  let rope = ""; for (let i = 0; i < 6; i++) { const a = left(-0.95 + i * 0.38), b = right(-0.8 + i * 0.36); rope += `${i ? "L" : "M"}${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`; }
  return [
    line("M116-62C210-110 262-20 236 60S150 150 176 176", c.strap, 15), line("M116-62C210-110 262-20 236 60S150 150 176 176", c.tassel[1], 4, 'stroke-dasharray="1 14"'),
    path("M-96-88C-20-112 60-104 118-70 144-34 144 34 118 70 60 104-20 112-96 88Z", c.wood), path("M-96 34C-10 62 70 54 139 14 138 36 130 56 118 70 60 104-20 112-96 88Z", c.woodDark, 'opacity=".5"'), path("M-60-88C0-100 60-94 104-68 60-80 0-84-60-76Z", "#fff", 'opacity=".14"'),
    line(rope, c.rope, 6.5), path("M104-76C146-44 146 44 104 76L118 74C156 40 156-40 118-74Z", c.ring),
    oval(-96, 0, 50, 98, c.ring), oval(-102, 0, 43, 87, c.skin), oval(-102, 0, 43, 87, "none", `stroke="${c.woodDark}" stroke-width="3" opacity=".4"`), oval(-104, 4, 20, 40, c.patch),
    ...[[-22, 100], [28, 101], [76, 90]].map(([x, y], i) => line(`M${x} ${y - 6}v16`, c.strap, 5) + dot(x, y + 16, 10, c.tassel[i]) + [-8, 0, 8].map((k) => line(`M${x + k * 0.5} ${y + 24}l${k} 24`, c.tassel[i], 5)).join("")),
  ].join("");
}
const vaisakhiInk = (night) => (night
  ? { grain: "#d9a13d", straw: "#a87a2e", beard: "#e6bd66", kites: [["#d9486b", "#f2b13f", "#fff0cf", "#2a1a2a"], ["#2fa59a", "#f2e3b8", "#e8742f", "#12302f"], ["#e8742f", "#8f4fa8", "#ffe08a", "#2a1a2a"], ["#5a7fd6", "#e6bd66", "#d9486b", "#1a2440"]], garland: ["#e8842a", "#f6a93a", "#c9601c"], yellow: ["#e6b52f", "#f7d25a", "#c48f1c"], leaf: "#2f6e4e", string: "#f3dba6" }
  : { grain: "#eda51f", straw: "#d1932a", beard: "#f7c95a", kites: [["#e0315f", "#ffffff", "#ffb71f", "#5b2140"], ["#0f9f94", "#fff1c2", "#ff7a1f", "#0e4a48"], ["#7a3fa8", "#ff9fb8", "#ffd84a", "#3a1a58"], ["#1f7fd1", "#fff", "#e0315f", "#123a66"]], garland: ["#ff7a14", "#ff9d2e", "#e05a06"], yellow: ["#ffc21f", "#ffd95a", "#eda008"], leaf: "#2f8a4c", string: "#8a5a2a" });

export function vaisakhi(night) {
  const p = new Picture(), r = dice(1469), c = vaisakhiInk(night);
  const g = night ? { far: "#1d5a5e", trees: "#123f47", mid: "#7d6a34", near: "#8f6d2a", front: "#6b4d1e", sun: "#ffe9b0" } : { far: "#b9c25a", trees: "#6f9a45", mid: "#f0c24a", near: "#e9ae2e", front: "#cf8a1c", sun: "#fffbe0" };
  if (night) p.add(stars(r, 60, "#fff6dc", { bottom: 900 }), p.glow(795, 940, 340, g.sun, 0.55), dot(795, 940, 74, g.sun), dot(770, 922, 12, "#f0d08c"), dot(816, 962, 17, "#f0d08c"));
  else p.add(p.glow(800, 1080, 640, "#fffbe0", 1), dot(800, 1080, 150, "#fffdf0", 'opacity=".9"'));
  p.add(path(hill(1150, 24, 6).d, g.far));
  // Trees around the fields, and a well house.
  for (let i = 0; i < 60; i++) { const x = i * 27 + r.in(-10, 10); p.add(dot(x, 1166 + r.in(-6, 6), r.in(14, 34) * (abs(x - 800) < 170 ? 0.5 : 1), g.trees)); }
  for (const [x, t] of [[330, 150], [368, 120], [1240, 165], [1500, 140], [110, 160]]) p.add(box(x - 5, 1180 - t * 0.7, 10, t * 0.7, night ? "#0d2c33" : "#6b4a24"), oval(x, 1180 - t * 0.85, t * 0.3, t * 0.42, g.trees), oval(x + t * 0.17, 1180 - t * 0.7, t * 0.22, t * 0.28, g.trees));
  const mid = hill(1200, 16, 9), near = hill(1310, 18, 27);
  p.add(path(mid.d, g.mid));
  for (let i = 1; i < 6; i++) p.add(at(0, i * 17, line(mid.line, g.near, 7, `opacity=".6" stroke-dasharray="3 ${8 + i}"`)));
  const wheat = (y, s, count, more) => Array.from({ length: count }, (_, i) => p.stamp("stalk", stalk(c), (i + r.in(-0.4, 0.4)) * (1640 / count), y(i * (1640 / count)) + r.in(-12, 12), { scale: s * r.in(0.88, 1.1), turn: r.in(-9, 13), more }));
  p.add(path(near.d, g.near), wheat((x) => near.y(x) + 70, 0.46, 74, night ? 'opacity=".75"' : 'opacity=".9"'));
  p.add(path(hill(1430, 16, 71).d, g.front), wheat((x) => hill(1430, 16, 71).y(x) + 100, 0.68, 58));
  // The dhol, with its two sticks.
  const wood = night ? { wood: "#8f3f2a", woodDark: "#3d1510", rope: "#f0dcae", ring: "#c98a2e", skin: "#f0dfbc", patch: "#6b4030", strap: "#d9486b", tassel: ["#e8742f", "#2fa59a", "#d9486b"] } : { wood: "#c4472b", woodDark: "#6d1e14", rope: "#fff3d1", ring: "#ffb71f", skin: "#fff6e0", patch: "#7a4a34", strap: "#e0315f", tassel: ["#0f9f94", "#ffc21f", "#7a3fa8"] };
  p.add(oval(800, 1510, 250, 26, night ? "#3d2a10" : "#a86a10", 'opacity=".5"'), at(785, 1400, dhol(wood), { scale: 1.12, turn: -9 }));
  const cane = night ? "#e0bd88" : "#7d4a1f";
  p.add(line("M905 1532L1110 1452", cane, 9), line("M930 1462C990 1500 1050 1520 1112 1520q30-2 26-24", cane, 11));
  p.add(Array.from({ length: 46 }, (_, i) => i * 36).filter((x) => abs(x - 800) > 250).map((x) => p.stamp("stalk", stalk(c), x + r.in(-14, 14), 1625 + r.in(-10, 10), { scale: 0.8 * r.in(0.88, 1.1), turn: r.in(-9, 13) })));
  p.add(Array.from({ length: 12 }, (_, i) => p.stamp("stalk", stalk(c), 560 + i * 43 + r.in(-10, 10), 1660, { scale: 0.42 * r.in(0.88, 1.1), turn: r.in(-9, 13) })));
  // Kites, each with a long string down to someone in the fields.
  for (const [x, y, s, turn, k, tx] of [[545, 925, 1.1, -16, 0, 330], [1040, 905, 0.85, 14, 1, 1210], [1130, 470, 1.1, 18, 2, 1330], [520, 380, 0.95, -20, 3, 210], [830, 640, 0.7, 8, 3, 1100], [800, 180, 0.8, -8, 1, 560], [250, 910, 0.95, 16, 2, 60], [1390, 935, 1.05, -14, 0, 1540], [1450, 480, 0.8, 12, 3, 1580], [130, 500, 0.8, -12, 0, 30]]) {
    p.add(line(`M${x} ${y}Q${(x + tx) / 2 + (x < 800 ? 90 : -90)} ${n(y + (1290 - y) * 0.62)} ${tx} 1290`, c.string, 2.2, 'opacity=".55"'), at(x, y, kite(...c.kites[k]), { scale: s, turn }));
  }
  return p;
}
/** A garland of marigolds and mango leaves, as over a door. It repeats along the top. */
export function garland(night) {
  const p = new Picture(408, 280, ""), c = vaisakhiInk(night);
  const orange = marigold(...c.garland), yellow = marigold(...c.yellow), leaf = path("M0 0C-20 30-18 74 0 104 18 74 20 30 0 0Z", c.leaf) + line("M0 6V92", night ? "#1f4e38" : "#23703c", 3);
  phulkari(p, 30, night ? ["#d9486b", "#f2b13f", "#7a2a58", "#e8742f"] : ["#e0315f", "#ffc21f", "#fff6e0", "#ff7a14"]);
  for (let x = 0; x <= 408; x += 204) {
    for (let i = 0; i <= 10; i++) { const k = i / 10; p.add(p.stamp(i % 2 ? "yellow" : "orange", i % 2 ? yellow : orange, x + k * 204, 84 + sin(k * PI) * 92, { scale: 0.78, turn: i * 23 })); }
    p.add([-13, 13, 0].map((a) => p.stamp("leaf", leaf, x, 92, { turn: a, scale: 0.85 })));
    for (let i = 0; i < 4; i++) p.add(p.stamp(i % 2 ? "yellow" : "orange", i % 2 ? yellow : orange, x, 100 + i * 34 + 70, { scale: 0.72 }));
    p.add(p.stamp("orange", orange, x, 84, { scale: 1 }));
  }
  return p;
}

// ------------------------------------------------------------------------------------------------- Canada Day: maple leaves and mountains

export function canadaDay(night) {
  const p = new Picture(), r = dice(1867);
  const c = night
    ? { rocks: [["#3a4577", "#2c3664"], ["#28315c", "#1e264b"]], snow: ["#c9d3ee", "#9fadd6"], woods: ["#1a2145", "#121835", "#0b0f26"], water: ["#2b3567", "#141a3a"], glint: "#c9d3ee", leaf: ["#d8293a", "#f0f2fb", "#a61f30"], boat: "#d8293a", boatDark: "#8f1624" }
    : { rocks: [["#e58d8a", "#d66f70"], ["#cf4f53", "#b43a42"]], snow: ["#ffffff", "#f7dcd9"], woods: ["#b3323b", "#94202c", "#741420"], water: ["#fbe3df", "#eeb0ab"], glint: "#ffffff", leaf: ["#d8202f", "#e8505a", "#b81526"], boat: "#c8102e", boatDark: "#7d0f1c" };
  if (night) p.add(stars(r, 80, "#fff", { bottom: 900 }));
  if (night) for (const [x, y, size, k] of [[565, 850, 170, 0], [1075, 800, 190, 1], [690, 430, 210, 1], [1130, 330, 190, 0], [240, 820, 180, 1], [1420, 860, 170, 0]]) p.add(p.glow(x, y, size * 1.3, k ? "#fff" : "#ff4a55", 0.22), at(x, y, burst(r, size, 24, k ? "#eef1ff" : "#ff5964", k ? "#fff" : "#ffd3d3")));
  // Mountains: a lit side, a side in the shade, and snow on top that follows the rock.
  const peak = (x, base, w, t, [lit, dark]) => {
    const top = base - t, k = 0.3, snow = (side) => { const e = side * w * k; return `L${n(x + e)} ${n(top + t * k)}L${n(x + e * 0.72)} ${n(top + t * k * 0.82)}L${n(x + e * 0.5)} ${n(top + t * k * 1.18)}L${n(x + e * 0.26)} ${n(top + t * k * 0.86)}`; };
    return path(`M${x} ${n(top)}L${x - w} ${base}H${n(x + w * 0.12)}L${n(x + w * 0.05)} ${n(top + t * 0.4)}Z`, lit) + path(`M${x} ${n(top)}L${x + w} ${base}H${n(x + w * 0.12)}L${n(x + w * 0.05)} ${n(top + t * 0.4)}Z`, dark)
      + path(`M${x} ${n(top)}${snow(-1)}L${n(x + w * 0.02)} ${n(top + t * k)}Z`, c.snow[0]) + path(`M${x} ${n(top)}${snow(1)}L${n(x + w * 0.02)} ${n(top + t * k)}Z`, c.snow[1]);
  };
  for (const [x, w, t] of [[120, 300, 340], [420, 270, 280], [700, 330, 400], [1010, 280, 300], [1300, 340, 390], [1590, 260, 300]]) p.add(peak(x, 1300, w, t, c.rocks[0]));
  for (const [x, w, t] of [[260, 260, 220], [560, 240, 200], [900, 250, 215], [1160, 250, 230], [1470, 260, 210], [0, 220, 210]]) p.add(peak(x, 1320, w, t, c.rocks[1]));
  // Trees by the water, thin and tall as they grow there.
  const spruce = (x, base, t, fill) => { const w = t * 0.17, left = [], right = []; for (let i = 1; i < 9; i++) { const y = base - t + (t * i) / 8.4, out = (w * i) / 8; right.push(`L${n(x + out)} ${n(y)}L${n(x + out * 0.45)} ${n(y - t * 0.015)}`); left.unshift(`L${n(x - out * 0.45)} ${n(y - t * 0.015)}L${n(x - out)} ${n(y)}`); } return path(`M${n(x)} ${n(base - t)}${right.join("")}L${n(x + t * 0.02)} ${n(base)}H${n(x - t * 0.02)}${left.join("")}Z`, fill); };
  for (let i = 0; i < 90; i++) p.add(spruce(i * 18 + r.in(-8, 8), 1335, r.in(50, 110), c.woods[0]));
  p.add(box(-20, 1328, 1640, 300, p.slope([[0, c.water[0]], [1, c.water[1]]])));
  for (let i = 0; i < 70; i++) { const y = r.in(1346, 1590); p.add(box(r() * 1600, y, r.in(24, 120) * (0.5 + (y - 1330) / 300), 3.6, c.glint, `rx="2" opacity="${n(r.in(0.2, 0.75))}"`)); }
  // A canoe with nobody in a hurry.
  p.add(at(790, 1450, [path("M-150-30C-120 4-60 14 0 14S120 4 150-30C134-24 120-18 104-16H-104C-120-18-134-24-150-30Z", c.boat), path("M-104-16H104C70-8-70-8-104-16Z", c.boatDark), line("M-60-14V-4M0-13V-2M60-14V-4", c.boatDark, 5), line("M-20-10L70-62", night ? "#e2c79a" : "#8a4a2a", 7), path("M66-66L104-92C112-84 108-74 100-68L74-54Z", night ? "#e2c79a" : "#8a4a2a"), path("M-120 20H120C70 34-70 34-120 20Z", c.boatDark, 'opacity=".25"')].join(""), { scale: 1.1 }));
  for (const [x, t, k] of [[40, 420, 2], [130, 330, 1], [215, 260, 1], [300, 300, 2], [385, 190, 1], [1220, 210, 1], [1300, 310, 2], [1390, 280, 1], [1480, 400, 2], [1575, 340, 1]]) p.add(spruce(x, 1610, t * 1.1, c.woods[k]));
  // Leaves on the wind, from small to large.
  const leaves = [[640, 700, 1.7, 14, 0], [1000, 560, 2.3, -22, 0], [470, 620, 1.2, 40, 1], [780, 340, 1.5, -38, 2], [1150, 700, 1.1, 62, 1], [560, 180, 2, 24, 0], [1090, 170, 1.4, 12, 1], [850, 850, 0.9, 80, 1], [420, 950, 1.3, -16, 2], [1200, 960, 1.4, -34, 0], [180, 700, 1.9, 20, 0], [1420, 640, 2.1, 30, 0], [90, 300, 1.6, -30, 2], [1520, 260, 1.6, 44, 1], [300, 1090, 1, 70, 1], [1500, 1010, 1.2, -60, 2]];
  for (const [x, y, s, t, k] of leaves) p.add(p.stamp(`leaf${k}`, path(MAPLE, c.leaf[k]), x, y, { scale: s * (night ? 0.8 : 1), turn: t }));
  return p;
}

// ------------------------------------------------------------------------------------------------- Halloween: a friendly haunted hill

const bat = (x, y, s, fill, turn = 0) => at(x, y, path("M0-8L-7-22-9-9C-26-26-50-28-74-16-64-10-58 0-58 12-46 2-34 4-26 16-18 8-8 10 0 22 8 10 18 8 26 16 34 4 46 2 58 12 58 0 64-10 74-16 50-28 26-26 9-9L7-22Z", fill), { scale: s, turn });
function pumpkin(c, face, lit) {
  const eye = lit ? "#ffe27a" : "#4a1a0c";
  const faces = [
    path("M-40-34L-24-60-8-34ZM40-34L24-60 8-34Z", eye) + path("M-52-14C-30 0 30 0 52-14 44 22 18 30 12 28V16H-2V30C-30 30-48 14-52-14Z", eye),
    dot(-26, -40, 12, eye) + dot(26, -40, 12, eye) + path("M-40-12Q0 14 40-12 30 24 0 24T-40-12Z", eye),
    path("M-46-36Q-28-62-10-36-28-42-46-36ZM46-36Q28-62 10-36 28-42 46-36Z", eye) + path("M-30-8Q0 10 30-8 20 16 0 16T-30-8Z", eye) + path("M0-32L8-18H-8Z", eye),
  ];
  return [path("M-8-86C-10-108-2-122 14-128L24-116C12-112 10-100 10-86Z", c.stem), oval(-56, -28, 42, 56, c.dark), oval(56, -28, 42, 56, c.dark), oval(-30, -30, 42, 62, c.skin), oval(30, -30, 42, 62, c.skin), oval(0, -30, 34, 65, c.light), face === null ? "" : faces[face]].join("");
}
const ghost = (c) => path("M-46 60C-52-10-50-84 0-86S52-10 46 60C38 50 30 50 22 62 14 74 6 50-2 62-10 74-20 50-26 62-34 70-40 52-46 60Z", c.sheet) + path("M-44 6C-70-4-74-24-66-34-58-26-48-24-42-22ZM44 6C70-4 74-24 66-34 58-26 48-24 42-22Z", c.sheet) + oval(-15, -40, 7, 11, c.eye) + oval(15, -40, 7, 11, c.eye) + oval(0, -14, 8, 10, c.eye) + oval(-28, -22, 8, 5, c.cheek) + oval(28, -22, 8, 5, c.cheek);
/** A bare tree that grows twigs until they're thin. */
function bare(r, x, y, long, wide, color) {
  const out = [];
  const grow = (x, y, a, l, w, left) => {
    const bend = r.in(-0.35, 0.35), x2 = x + sin(a) * l, y2 = y - cos(a) * l, mx = x + sin(a + bend) * l * 0.55, my = y - cos(a + bend) * l * 0.55;
    out.push(line(`M${n(x)} ${n(y)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}`, color, w));
    if (left) for (const turn of left > 3 ? [-0.62, 0.1, 0.66] : [-0.55, 0.5]) grow(x2, y2, a + turn + r.in(-0.2, 0.2), l * r.in(0.6, 0.82), w * 0.62, left - 1);
  };
  grow(x, y, r.in(-0.08, 0.08), long, wide, 5);
  return out.join("");
}

export function halloween(night) {
  const p = new Picture(), r = dice(31), more = dice(77);
  const c = night
    ? { hills: ["#3b2563", "#2a1849", "#1b0f33", "#0f0820"], house: "#150b28", roof: "#0e0620", window: "#ffc94a", tree: "#0f0820", skin: "#e8722a", dark: "#b34d1c", light: "#f58c3a", stem: "#4e6b35", bat: "#0f0820", sheet: "#e9e6fb", eye: "#2a1849", cheek: "#f3b3cf", web: "#8d78bd", grass: "#0f0820" }
    : { hills: ["#e9843a", "#b95a4a", "#7c3b63", "#4c2456"], house: "#4c2456", roof: "#371840", window: "#ffd766", tree: "#371840", skin: "#ff7f1f", dark: "#e05c0e", light: "#ff9b3d", stem: "#4f7a35", bat: "#371840", sheet: "#fffaf2", eye: "#4c2456", cheek: "#ffb7a8", web: "#fff1d6", grass: "#4c2456" };
  const mx = 930, my = 930;
  if (night) p.add(stars(r, 60, "#fff", { bottom: 900 }), p.glow(mx, my, 520, "#e6dcff", 0.5), dot(mx, my, 205, "#f4ecd2"), dot(mx - 90, my - 70, 30, "#e2d6b4"), dot(mx + 70, my - 110, 20, "#e2d6b4"), dot(mx + 110, my + 10, 36, "#e2d6b4"));
  else p.add(p.glow(mx, my, 520, "#fff3c4", 0.95), dot(mx, my, 195, "#fff0bd"));
  const hills = [hill(1190, 60, 15), hill(1290, 60, 44), hill(1390, 36, 63), hill(1510, 20, 90)];
  p.add(path(hills[0].d, c.hills[0]));
  // The house on its hill.
  const hy = 1206;
  p.add(path(`M620 1340C760 1310 800 ${hy} 940 ${hy}S1120 1310 1280 1340V1600H620Z`, c.hills[1]));
  const win = (x, y, w, t) => box(x - w / 2, y, w, t, c.window, `rx="${w / 2}"`) + line(`M${x} ${y}V${y + t}M${x - w / 2} ${n(y + t * 0.55)}H${x + w / 2}`, c.house, 3.5);
  p.add(at(935, hy + 8, [
    path("M-92 6L-100-150H60L66 6Z", c.house), path("M-122-146L-30-238 80-146Z", c.roof), path("M34 6L28-250H104L112 6Z", c.house), path("M12-246L66-366 122-246Z", c.roof), line("M66-360V-392M46-392H86", c.roof, 5) + path("M78-392L92-399V-385ZM52-394C52-408 58-414 66-413L70-421 73-414 78-420 80-412C82-406 78-402 74-402L76-394Z", c.roof), path("M-84-200H-60V-240H-84Z", c.house),
    win(-62, -118, 26, 44), win(-8, -118, 26, 44), win(68, -214, 28, 50), win(68, -122, 28, 46), dot(-24, -178, 13, c.window), path("M-52 6V-44A22 22 0 0 1-8-44V6Z", c.roof), path("M-46 6V-42A16 16 0 0 1-14-42V6Z", night ? "#6b3a1c" : "#a3421f"),
  ].join(""), { turn: -2, scale: 1.06 }));
  if (night) p.add(p.glow(912, hy - 100, 150, "#ffc94a", 0.3), p.glow(1006, hy - 180, 130, "#ffc94a", 0.3));
  p.add(path(hills[1].d, c.hills[1]));
  const fence = (h, from, to, tall, color) => { for (let x = from; x < to; x += 34) { const y = h.y(x), t = tall * more.in(0.85, 1.1), a = more.in(-5, 5); p.add(at(x, y, path(`M-6 8V${n(-t)}L0 ${n(-t - 12)} 6 ${n(-t)}V8Z`, color), { turn: a })); } p.add(line(flow(Array.from({ length: 8 }, (_, i) => { const x = from - 10 + ((to - from + 10) * i) / 7; return [x, h.y(x) - tall * 0.62]; })), color, 7)); };
  fence(hills[2], 960, 1640, 62, c.hills[3]);
  p.add(bare(r, 470, hills[2].y(470) + 30, 190, 38, c.tree), bare(r, 1420, hills[2].y(1420) + 30, 170, 34, c.tree), bare(r, 90, hills[2].y(90) + 30, 150, 30, c.tree));
  p.add(path(hills[2].d, c.hills[2]), at(1130, 1262, ghost(c), { scale: 1.02, turn: 6 }), at(255, 1190, ghost(c), { scale: 0.85, turn: -8 }));
  if (night) p.add(p.glow(1130, 1262, 150, "#e9e6fb", 0.22));
  const pump = (x, y, s, face, turn = 0) => p.add(night && face !== null ? p.glow(x, y - 20 * s, 190 * s, "#ff9a2e", 0.5) : "", at(x, y, pumpkin(c, face, night), { scale: s, turn }));
  pump(1335, hills[2].y(1335) + 40, 0.62, 1, 5); pump(640, hills[2].y(640) + 34, 0.55, null, -5); pump(60, hills[2].y(60) + 40, 0.6, null, 5); pump(1540, hills[2].y(1540) + 40, 0.6, null, 5);
  p.add(path(hills[3].d, c.hills[3]));
  pump(545, 1526, 1.05, 0, -4); pump(712, 1544, 0.72, 2, 5); pump(905, 1530, 0.95, 1, 3); pump(1078, 1548, 0.62, null, -6); pump(1230, 1534, 1.05, 2, 4); pump(350, 1546, 0.7, null, 6); pump(170, 1534, 1, 1, -4); pump(1450, 1542, 0.9, 0, 3);
  for (let i = 0; i < 90; i++) { const x = r() * 1600; p.add(line(`M${n(x)} 1670v-66q${n(r.in(-6, 6))}-24 ${n(r.in(-20, 20))} ${n(-r.in(26, 60))}`, c.grass, 6)); }
  for (const [x, y, s, t] of [[640, 860, 1.1, -10], [770, 750, 0.75, 8], [1130, 800, 0.9, 12], [560, 1010, 0.65, 6], [1240, 640, 1.2, -12], [900, 520, 1, 10], [480, 560, 1.3, 14], [700, 300, 0.9, -8], [1090, 260, 1.2, 6], [440, 200, 0.7, 10], [1420, 900, 1, 8], [200, 820, 1.1, -12], [1500, 420, 0.9, 10], [160, 420, 0.9, 12]]) p.add(bat(x, y, s, c.bat, t));
  return p.lift(58);
}
/** Cobwebs in the top corners. */
export function cobwebs(night) {
  const p = new Picture(400, 400, ""), color = night ? "#8d78bd" : "#fff1d6";
  const rays = [0, 0.13, 0.28, 0.42, 0.5].map((k) => k * PI);
  const reach = [390, 330, 360, 310, 380];
  p.add(line(rays.map((a, i) => `M0 0L${n(cos(a) * reach[i])} ${n(sin(a) * reach[i])}`).join(""), color, 3.4));
  for (let d = 60; d < 330; d += 54) p.add(line(rays.map((a, i) => { const x = cos(a) * d, y = sin(a) * d; if (!i) return `M${n(x)} ${n(y)}`; const m = (a + rays[i - 1]) / 2; return `Q${n(cos(m) * d * 0.84)} ${n(sin(m) * d * 0.84)} ${n(x)} ${n(y)}`; }).join(""), color, 3));
  p.add(line("M262 118V236", color, 3), dot(262, 256, 17, night ? "#0f0820" : "#371840"), dot(262, 236, 10, night ? "#0f0820" : "#371840"), line("M250 246l-20-14-6 14M250 256l-24 0-6 12M252 266l-18 12-2 14M274 246l20-14 6 14M274 256l24 0 6 12M272 266l18 12 2 14", night ? "#0f0820" : "#371840", 4), dot(258, 234, 2.6, "#fff"), dot(267, 234, 2.6, "#fff"));
  return p;
}

// ------------------------------------------------------------------------------------------------- Diwali: lamps and rangoli

const flame = (y, s, lit) => at(0, y, path("M0 0C-15-8-16-28-4-44-2-50 0-56 1-62 7-50 18-34 15-18 13-6 7 0 0 0Z", lit ? "#ff9a2e" : "#ff8a1f") + path("M0-2C-8-8-8-20-1-32 7-22 10-10 6-4Z", "#ffe27a"), { scale: s });
/** A clay lamp, about 130 wide, that stands on 0. */
const diya = (c) => flame(-40, 1, true) + path("M-66-46C-40-34 40-34 66-46 74-50 76-42 70-34 56-10 30 0 0 0S-56-10-70-34C-76-42-74-50-66-46Z", c.clay) + path("M-66-46C-40-34 40-34 66-46 40-26-40-26-66-46Z", c.oil) + path("M-40-14C-20-2 20-2 40-14 26-4 14 0 0 0S-26-4-40-14Z", c.clayDark) + [-42, -21, 0, 21, 42].map((x) => dot(x, -21 + abs(x) * -0.12, 4.2, c.dots)).join("");
/** Rings of petals around 0. `rings` go from the outside in: how many, where, how long, how wide, the colour. */
function rangoli(rings) {
  return rings.map(([count, from, long, wide, fill, kind = 0], i) => Array.from({ length: count }, (_, k) => {
    const a = ((k + (i % 2) * 0.5) / count) * 360;
    const shape = kind === "dot" ? dot(0, -from, wide, fill) : kind === "leaf" ? path(`M0 ${n(-from)}Q${n(-wide)} ${n(-from - long * 0.5)} 0 ${n(-from - long)}Q${n(wide)} ${n(-from - long * 0.5)} 0 ${n(-from)}Z`, fill) : path(`M0 ${n(-from)}C${n(-wide)} ${n(-from - long * 0.3)} ${n(-wide)} ${n(-from - long * 0.9)} 0 ${n(-from - long)}C${n(wide)} ${n(-from - long * 0.9)} ${n(wide)} ${n(-from - long * 0.3)} 0 ${n(-from)}Z`, fill);
    return at(0, 0, shape, { turn: a });
  }).join("")).join("");
}

export function diwali(night) {
  const p = new Picture(), r = dice(108);
  const c = night
    ? { rows: [["#4a2470", "#3a1a5e"], ["#32144f", "#280f42"]], floor: ["#2a1148", "#170828"], window: "#ffb84a", dome: "#5a2d80", clay: "#c4632e", clayDark: "#8a3d1c", oil: "#6b2c14", dots: "#ffe27a", tones: ["#e0377f", "#ff9a2e", "#ffd34d", "#1fb5a8", "#fff1d6", "#8a4fd6"], base: "#3d1a60" }
    : { rows: [["#ef8a6b", "#e07358"], ["#c23a6a", "#a92b5e"]], floor: ["#8f1f58", "#6f1449"], window: "#ffd766", dome: "#f6a27c", clay: "#e07a34", clayDark: "#b0521c", oil: "#8a3a18", dots: "#fff1c2", tones: ["#ff4f93", "#ff9a2e", "#ffd34d", "#19b7aa", "#fff6e6", "#a35be0"], base: "#7d184f" };
  if (night) p.add(stars(r, 80, "#ffe9c9", { bottom: 1000 }), p.glow(800, 1240, 760, "#ff8a3c", 0.32));
  else p.add(p.glow(800, 1130, 620, "#ffe9b8", 0.9));
  const small = path("M-13-9C-8-6 8-6 13-9 13-2 7 0 0 0S-13-2-13-9Z", c.clay) + path("M0-9C-6-13-5-22 1-30 7-22 7-13 0-9Z", "#ffc247");
  const lamp = (x, y, s = 1) => [night ? p.glow(x, y - 16 * s, 46 * s, "#ffb84a", 0.65) : "", p.stamp("small", small, x, y, { scale: s })];
  // Houses with flat roofs, a wall around each roof, and lamps all along it.
  const houses = (row, base, list, s) => {
    for (const [x, w, t, kind] of list) {
      const [wall, side] = c.rows[row], y = base - t;
      p.add(box(x, y, w, t + 200, wall), box(x + w * 0.8, y, w * 0.2, t + 200, side), box(x - 7, y - 4, w + 14, 14, side), box(x, y - 26, w, 26, wall));
      for (let k = x + 9; k < x + w - 8; k += 20) p.add(box(k, y - 20, 9, 14, side, 'rx="4"'));
      if (kind) { const cx = x + w * (kind === 1 ? 0.3 : 0.64), dw = 74 * s; p.add(box(cx - dw / 2, y - 92 * s, dw, 68 * s, side), path(`M${n(cx - dw * 0.3)} ${n(y - 24)}V${n(y - 66 * s)}q${n(dw * 0.3)} ${n(-22 * s)} ${n(dw * 0.6)} 0V${n(y - 24)}Z`, c.window, night ? "" : 'opacity=".8"'), path(`M${n(cx - dw * 0.66)} ${n(y - 90 * s)}C${n(cx - dw * 0.58)} ${n(y - 142 * s)} ${n(cx + dw * 0.58)} ${n(y - 142 * s)} ${n(cx + dw * 0.66)} ${n(y - 90 * s)}Z`, c.dome) + line(`M${n(cx)} ${n(y - 126 * s)}v${n(-22 * s)}`, c.dome, 5 * s)); }
      for (let wx = x + 34; wx < x + w - 34; wx += 62) for (let wy = y + 34; wy < y + t - 20; wy += 84) { const arch = `M${wx - 14} ${n(wy + 46)}V${n(wy + 12)}Q${wx - 13} ${n(wy + 2)} ${wx} ${n(wy - 8)}Q${wx + 13} ${n(wy + 2)} ${wx + 14} ${n(wy + 12)}V${n(wy + 46)}Z`; p.add(path(arch, c.window, night ? `opacity="${r() < 0.75 ? 1 : 0.35}"` : 'opacity=".85"')); }
      for (let k = x + 16; k < x + w; k += 40) p.add(lamp(k, y - 26, 0.95 * s));
    }
  };
  houses(0, 1330, [[-30, 190, 220, 1], [160, 170, 300, 0], [330, 210, 240, 2], [540, 180, 320, 1], [720, 220, 260, 0], [940, 180, 350, 2], [1120, 210, 250, 1], [1330, 170, 310, 0], [1500, 180, 230, 2]], 0.8);
  houses(1, 1390, [[-60, 230, 130, 0], [250, 240, 170, 1], [560, 200, 110, 0], [860, 230, 150, 0], [1150, 250, 180, 2], [1450, 230, 130, 0]], 1);
  // The floor in front, with a rangoli lying on it.
  p.add(box(-20, 1362, 1640, 320, p.slope([[0, c.floor[0]], [1, c.floor[1]]])));
  const [pink, orange, yellow, teal, cream, purple] = c.tones;
  const big = dot(0, 0, 262, c.base) + rangoli([[32, 250, 0, 7, cream, "dot"], [16, 176, 72, 34, pink], [16, 186, 52, 18, yellow], [16, 150, 62, 26, teal, "leaf"], [16, 128, 0, 8, cream, "dot"], [8, 62, 74, 40, orange], [8, 70, 52, 20, cream], [8, 50, 56, 24, purple, "leaf"], [8, 14, 46, 22, yellow]]) + dot(0, 0, 15, pink) + dot(0, 0, 7, cream);
  const little = dot(0, 0, 128, c.base) + rangoli([[20, 118, 0, 5, cream, "dot"], [10, 62, 50, 26, orange], [10, 70, 34, 13, yellow], [10, 44, 40, 16, teal, "leaf"], [6, 8, 44, 22, pink]]) + dot(0, 0, 12, yellow);
  p.add(`<g transform="translate(800 1482) scale(1.12 .36)">${big}</g>`, `<g transform="translate(330 1476) scale(1 .34)">${little}</g>`, `<g transform="translate(1270 1476) scale(1 .34)">${little}</g>`);
  const shown = diya(c), lamps = [[470, 1436, 0.62], [1130, 1436, 0.62], [800, 1410, 0.5], [640, 1412, 0.5], [960, 1412, 0.5], [230, 1420, 0.5], [1370, 1420, 0.5], [430, 1552, 1], [1170, 1552, 1], [610, 1586, 1.1], [990, 1586, 1.1], [800, 1596, 1.2], [120, 1560, 1], [1480, 1560, 1]];
  for (const [x, y, s] of lamps) p.add(p.glow(x, y - 62 * s, 170 * s, "#ffb84a", night ? 0.8 : 0.45), p.stamp("diya", shown, x, y, { scale: s }));
  // Paper lanterns and quiet sparks in the sky.
  for (const [x, y, size, k] of [[520, 760, 150, 2], [1090, 690, 170, 0], [800, 430, 190, 1], [430, 330, 130, 3], [1200, 300, 150, 2], [200, 760, 150, 0], [1430, 800, 140, 1], [760, 130, 120, 0]]) p.add(at(x, y, burst(r, size, 18, night ? c.tones[k] : "#fff1c2", night ? "#fff1d6" : "#fffaf0", { rings: [1, 0.55] }), { more: `opacity="${night ? 0.75 : 0.6}"` }));
  return p.lift(46);
}
/** Strings of marigolds and lights. They repeat along the top. */
export function diwaliStrings(night) {
  const p = new Picture(1520, 430, ""), orange = marigold("#f07a1c", "#ff9d2e", "#d95c0c"), yellow = marigold("#f5b41c", "#ffd34d", "#d9920c");
  const lit = night ? ["#ffd34d", "#ff6fa8", "#5fe0d2", "#ffb04a"] : ["#ffe27a", "#ff9ac0", "#8ff0e4", "#ffd0a0"];
  for (let x = 48, i = 0; x < 1520; x += 95, i++) {
    const long = [330, 200, 420, 260, 150, 380, 240, 300][i % 8];
    if (i % 2) for (let y = 14, k = 0; y < long; y += 31, k++) p.add(p.stamp(k % 3 === 2 ? "yellow" : "orange", k % 3 === 2 ? yellow : orange, x, y, { scale: 0.62, turn: k * 31 }));
    else { p.add(line(`M${x}-5V${long * 0.86}`, night ? "#8a5a9a" : "#7d184f", 2.4)); for (let y = 30, k = 0; y < long * 0.86; y += 44, k++) p.add(night ? p.glow(x, y, 30, lit[(i + k) % 4], 0.8) : "", dot(x, y, 8, lit[(i + k) % 4])); }
  }
  return p;
}

export const FILES = {
  "new-year": { scene: newYear },
  "lunar-new-year": { scene: lunarNewYear, top: lanterns },
  easter: { scene: easter, top: eggLine },
  vaisakhi: { scene: vaisakhi, top: garland },
  "canada-day": { scene: canadaDay },
  halloween: { scene: halloween, web: cobwebs },
  diwali: { scene: diwali, top: diwaliStrings },
};
