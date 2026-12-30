// The four seasons.
import { BEECH, bird, cloud, dice, dot, flow, GINKGO, group, at, hill, blossom, line, MAPLE, n, OAK, oval, path, box, Picture, stars } from "./lib.mjs";

// ------------------------------------------------------------------------------------------------------------ Winter: birches

function birch(r, x, base, wide, c, { branches = 5, faint = false } = {}) {
  const lean = r.in(-26, 26), out = [];
  const side = (y) => x + lean * ((base - y) / 1600) + Math.sin(y / 260 + x) * wide * 0.12;
  const half = (y) => wide * (0.5 - 0.2 * ((base - y) / 1700));
  const ys = Array.from({ length: 13 }, (_, i) => base + 20 - i * ((base + 60) / 12));
  for (let i = 0; i < branches; i++) {
    const y = r.in(120, base - 330), dir = i % 2 ? 1 : -1, long = r.in(90, 210) * (faint ? 0.6 : 1);
    const twig = (k, l) => { const px = side(y) + dir * long * k, py = y - long * k * 0.85; return `M${n(px)} ${n(py)}q${n(dir * l * 0.3)} ${n(-l * 0.65)} ${n(dir * l * 0.25)} ${n(-l)}`; };
    out.push(line(`M${n(side(y))} ${n(y)}q${n(dir * long * 0.5)} ${n(-long * 0.3)} ${n(dir * long)} ${n(-long * 0.9)}${twig(0.42, long * 0.45)}${twig(0.66, long * 0.36)}`, c.twig, wide * 0.1));
  }
  out.push(path(`${flow(ys.map((y) => [side(y) - half(y), y]))}L${flow([...ys].reverse().map((y) => [side(y) + half(y), y])).slice(1)}Z`, c.bark));
  out.push(path(`${flow(ys.map((y) => [side(y) + half(y) * 0.25, y]))}L${flow([...ys].reverse().map((y) => [side(y) + half(y), y])).slice(1)}Z`, c.shade));
  for (let y = base - 40; y > 0; y -= r.in(26, 80) * (faint ? 1.5 : 1)) {
    const left = r() < 0.55, long = half(y) * r.in(0.5, 1.25), thick = r.in(2.5, 6.5) * (wide / 40), from = left ? side(y) - half(y) : side(y) + half(y), dir = left ? 1 : -1;
    out.push(path(`M${n(from)} ${n(y - thick)}Q${n(from + dir * long)} ${n(y - thick * 0.6)} ${n(from + dir * long)} ${n(y)}Q${n(from + dir * long * 0.6)} ${n(y + thick)} ${n(from)} ${n(y + thick)}Z`, c.mark));
  }
  return { drawn: out.join(""), side, half };
}

const cardinal = (x, y, s, flip) => at(x, y, [
  path("M-4 10L-34 48-22 52 6 22Z", "#a31524"), path("M-22-8C-20-30 12-36 24-16 32 0 22 26 4 26-12 26-22 12-22-8Z", "#cf2030"),
  path("M8-26L10-50 24-24Z", "#cf2030"), path("M12-22C24-26 32-18 30-8L12-6Z", "#3a1417"), path("M28-18L44-11 28-6Z", "#f3a536"), dot(17, -20, 3, "#fff"), path("M-18 2C-8-4 6 0 8 10-2 22-14 24-24 30Z", "#a31524"),
].join(""), { scale: s, flip });

const owl = (x, y, s) => at(x, y, [
  path("M-30 40C-40-6-34-44-28-56L-14-44H14L28-56C34-44 40-6 30 40 16 54-16 54-30 40Z", "#8fa3bd"), path("M-18 40C-24 8-10-6 0-6S24 8 18 40Z", "#c9d6e6"),
  dot(-13, -24, 13, "#eef4fb"), dot(13, -24, 13, "#eef4fb"), dot(-12, -23, 6.5, "#ffc65c"), dot(12, -23, 6.5, "#ffc65c"), dot(-12, -23, 3.4, "#0c1730"), dot(12, -23, 3.4, "#0c1730"), path("M-4-17H4L0-6Z", "#e8a23d"),
  ...[[-6, 10], [6, 10], [0, 20], [-8, 28], [8, 28]].map(([a, b]) => line(`M${a - 4} ${b}q4 5 8 0`, "#8fa3bd", 2.5)),
].join(""), { scale: s });

export function winter(night) {
  const p = new Picture(), r = dice(11);
  const c = night
    ? { far: "#1c3560", mid: "#27457a", near: "#3d6296", front: "#6d92c0", twig: "#1a2b4d", bark: "#a9bfda", shade: "#7c96ba", mark: "#17274a", farBark: "#3f5f92", farShade: "#36548a", farMark: "#2a4576", fir: "#173055" }
    : { far: "#c3daea", mid: "#d8e7f2", near: "#e9f2f9", front: "#f6fafd", twig: "#66788c", bark: "#ffffff", shade: "#dbe6ef", mark: "#3b4653", farBark: "#e6f0f7", farShade: "#d6e4ef", farMark: "#a9bfd1", fir: "#a5c3d6" };
  if (night) {
    p.add(stars(r, 90, "#fff", { bottom: 1050 }));
    // Northern lights: curtains of light that hang from a wavy line, each made of many thin beams.
    const curtain = (y, seed, color, tall, seen, from, to) => {
      const h = hill(y, 130, seed, 1.3), beam = box(0, -1, 14, 1, p.slope([[0, color, 0], [0.5, color, 0.28], [0.9, color, 0.9], [1, color, 0]]));
      for (let x = from; x < to; x += 9) {
        const edge = Math.min(1, (x - from) / 260, (to - x) / 260), rays = 0.62 + 0.24 * Math.sin(x / 31 + seed) + 0.14 * Math.sin(x / 11.3 + seed * 3);
        const id = p.define(`beam${color}`, (id) => `<g id="${id}">${beam}</g>`);
        p.add(`<use href="#${id}" transform="matrix(1 0 0 ${n(tall * (0.55 + rays * 0.6))} ${n(x)} ${n(h.y(x))})" opacity="${Math.round(seen * edge * rays * 100) / 100}"/>`);
      }
    };
    curtain(640, 1, "#8d7bff", 420, 0.5, 150, 1640);
    curtain(890, 6, "#41e0ae", 430, 0.75, -40, 1500);
  } else {
    p.add(p.glow(1060, 860, 420, "#fff6e0", 0.95), dot(1060, 860, 62, "#fffaf0"));
    for (let i = 0; i < 120; i++) p.add(dot(r() * 1600, r() * 1250, r.of([3, 4, 5, 7, 9]), "#fff", `opacity="${n(r.in(0.5, 1))}"`));
  }
  const far = hill(1130, 60, 21), mid = hill(1220, 46, 5), near = hill(1335, 40, 9), front = hill(1470, 34, 14);
  p.add(path(far.d, c.far));
  // A small wood far away.
  for (let i = 0; i < 46; i++) { const x = r() * 1600, y = far.y(x) + r.in(0, 26), t = r.in(28, 66); if (Math.abs(x - 700) > 90) p.add(path(`M${n(x)} ${n(y - t)}L${n(x + t * 0.24)} ${n(y + 4)}H${n(x - t * 0.24)}Z`, c.fir)); }
  p.add(path(mid.d, c.mid));
  // The cabin.
  const cy = mid.y(700) + 14;
  p.add(at(700, cy, [
    line("M34-92C30-120 54-130 46-160S74-196 62-226", night ? "#8fa9cf" : "#ffffff", 11, `opacity="${night ? 0.35 : 0.85}"`),
    box(24, -104, 20, 40, night ? "#22304f" : "#8d6552"), box(-52, -52, 104, 54, night ? "#2b2438" : "#a4725a"),
    ...[-40, -28, -16].map((y) => line(`M-52 ${y}H52`, night ? "#211b2e" : "#8a5c47", 2)),
    path("M-70-46L0-104 70-46 60-38H-60Z", night ? "#9db8da" : "#ffffff"), path("M-60-44L0-92 60-44Z", night ? "#33293f" : "#8a5c47"), path("M-72-46L0-106 72-46 62-42 0-92-62-42Z", night ? "#b9cfe9" : "#ffffff"),
    box(-34, -36, 26, 22, "#ffc65c"), box(-22.5, -36, 3, 22, night ? "#2b2438" : "#8a5c47"), box(12, -38, 22, 40, night ? "#4a3038" : "#6f4334"),
  ].join("")));
  if (night) p.add(p.glow(680, cy - 24, 130, "#ffc65c", 0.55));
  const trees = [];
  for (const x of [90, 262, 455, 585, 830, 985, 1120, 1290, 1480]) trees.push(birch(r, x, near.y(x) + 10, r.in(15, 21), { bark: c.farBark, shade: c.farShade, mark: c.farMark, twig: c.farMark }, { branches: 4, faint: true }).drawn);
  p.add(trees, path(near.d, c.near));
  const big = [[185, 46], [392, 54], [520, 34], [1000, 40], [1160, 58], [1385, 44], [1540, 52]].map(([x, w]) => ({ x, ...birch(r, x, front.y(x) + 8, w, c) }));
  p.add(big.map((b) => b.drawn));
  const perch = (x1, y1, x2, y2) => line(`M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 - 14} ${x2} ${y2}`, c.twig, 9);
  p.add(perch(1160, 1190, 990, 1150), perch(1160, 700, 1010, 640));
  p.add(night ? [owl(1060, 1112, 1), owl(1075, 610, 0.9)] : [cardinal(1070, 1140, 1), cardinal(1060, 632, 0.9, true), perch(392, 1000, 540, 960), cardinal(490, 936, 0.85, true)]);
  if (night) p.add(perch(392, 1000, 520, 962));
  p.add(path(front.d, c.front), big.map((b) => oval(b.x, front.y(b.x) + 12, 60, 11, c.shade, `opacity="${night ? 0.5 : 0.55}"`)));
  // A hare has been here.
  for (let i = 0; i < 11; i++) { const x = 470 + i * 52, y = front.y(x) + 44 + Math.sin(i / 1.7) * 12; p.add(oval(x, y, 7, 3.6, night ? "#4b6f9f" : "#c6d9e8"), oval(x + 13, y + 7, 7, 3.6, night ? "#4b6f9f" : "#c6d9e8")); }
  return p;
}

// ------------------------------------------------------------------------------------------------------------ Spring: orchard

function blossomTree(r, x, base, s, c) {
  const crown = [], light = [], specks = [];
  for (let i = 0; i < 22; i++) { const a = r() * 7, d = Math.sqrt(r()); crown.push(dot(x + Math.cos(a) * d * 120 * s, base - 235 * s + Math.sin(a) * d * 78 * s, r.in(34, 56) * s, r.of(c.crown))); }
  for (let i = 0; i < 12; i++) { const a = r() * 7, d = Math.sqrt(r()); light.push(dot(x - 18 * s + Math.cos(a) * d * 105 * s, base - 262 * s + Math.sin(a) * d * 52 * s, r.in(14, 26) * s, r.of(c.light))); }
  for (let i = 0; i < 34; i++) { const a = r() * 7, d = Math.sqrt(r()); specks.push(dot(x + Math.cos(a) * d * 140 * s, base - 240 * s + Math.sin(a) * d * 95 * s, r.in(4, 8) * s, r.of(c.speck))); }
  const w = 15 * s;
  return [
    path(`M${n(x - w)} ${n(base + 8)}C${n(x - w * 0.5)} ${n(base - 60 * s)} ${n(x - w * 0.9)} ${n(base - 90 * s)} ${n(x - 70 * s)} ${n(base - 200 * s)}L${n(x - 58 * s)} ${n(base - 204 * s)}L${n(x - 4 * s)} ${n(base - 128 * s)}L${n(x + 4 * s)} ${n(base - 230 * s)}H${n(x + 16 * s)}L${n(x + 14 * s)} ${n(base - 132 * s)}L${n(x + 66 * s)} ${n(base - 196 * s)}L${n(x + 78 * s)} ${n(base - 190 * s)}C${n(x + 24 * s)} ${n(base - 90 * s)} ${n(x + w * 0.6)} ${n(base - 60 * s)} ${n(x + w * 1.2)} ${n(base + 8)}Z`, c.trunk),
    ...crown, ...light, ...specks,
  ].join("");
}
const PETAL = "M0 0C-9-6-10-18-3-22L0-19 3-22C10-18 9-6 0 0Z";
const tulip = (color, dark, leaf) => line("M0 0C2-22-2-40 0-62", leaf, 5) + path("M0 0C-6-20-24-26-26-46-10-40-2-24 0 0ZM0 0C5-16 20-22 24-38 10-34 2-20 0 0Z", leaf) + path("M-17-92L-8-80 0-96 8-80 17-92C22-72 16-58 0-58S-22-72-17-92Z", color) + path("M0-96C8-84 9-68 0-58-9-68-8-84 0-96Z", dark);
const butterfly = (a, b) => path("M0 0C-10-22-34-26-34-10-34 2-14 6 0 2-14 6-24 14-18 22-10 28-2 14 0 4Z", a) + path("M0 0C10-22 34-26 34-10 34 2 14 6 0 2 14 6 24 14 18 22 10 28 2 14 0 4Z", b) + line("M0-8V14", "#4a3340", 4);

export function spring(night) {
  const p = new Picture(), r = dice(5);
  const c = night
    ? { far: "#4a3f6f", mid: "#3c4a68", near: "#2f4a58", front: "#1f3a45", crown: ["#a8638f", "#b8739c", "#9a5a8a"], light: ["#d796b6", "#e3a8c1"], speck: ["#f3cbd9", "#8f4f80"], trunk: "#2b1d33", leaf: "#2f6a5c", petal: ["#e6a9c4", "#c887ac"], tulips: [["#c9566f", "#a83f5c"], ["#d99a4f", "#b97b38"], ["#b56aa0", "#955084"]] }
    : { far: "#c5e3c4", mid: "#a5d3a0", near: "#83c17f", front: "#5fa862", crown: ["#f7a8c4", "#f9b8cf", "#f39aba"], light: ["#fdd3e0", "#fee3ea"], speck: ["#fff3f6", "#ec82a8"], trunk: "#6b4a4a", leaf: "#3d8a4c", petal: ["#f7a8c4", "#fbc5d6"], tulips: [["#e8435f", "#c92f4d"], ["#ffc23e", "#f0a421"], ["#f58fb4", "#e06b98"]] };
  if (night) p.add(stars(r, 60, "#fff4f8", { bottom: 900 }), p.glow(1010, 800, 300, "#ffe7d6", 0.5), path("M1040 726A78 78 0 1 0 1078 846 62 62 0 0 1 1040 726Z", "#fff0df"));
  else p.add(p.glow(1010, 790, 360, "#fffbe6", 1), dot(1010, 790, 66, "#fff6cf"), cloud(560, 700, 150, "#fff", 'opacity=".85"'), cloud(1210, 1010, 110, "#fff", 'opacity=".8"'), cloud(210, 930, 130, "#fff", 'opacity=".8"'), cloud(980, 330, 140, "#fff", 'opacity=".8"'));
  const far = hill(1110, 50, 3), mid = hill(1210, 56, 8), near = hill(1330, 44, 12), front = hill(1480, 26, 6);
  p.add(path(far.d, c.far));
  for (const x of [60, 200, 330, 470, 690, 880, 1010, 1190, 1330, 1500]) p.add(blossomTree(r, x + r.in(-20, 20), far.y(x) + 22, r.in(0.3, 0.42), c));
  p.add(path(mid.d, c.mid));
  for (const [x, s] of [[130, 0.7], [410, 0.78], [745, 0.62], [1240, 0.72], [1530, 0.8]]) p.add(blossomTree(r, x, mid.y(x) + 26, s, c));
  p.add(path(near.d, c.near));
  for (const [x, s] of [[300, 1.15], [1000, 1.3], [1450, 1.05]]) {
    p.add(blossomTree(r, x, near.y(x) + 40, s, c));
    // What has already come down lies around the trunk.
    for (let i = 0; i < 46; i++) { const a = r() * 7, d = Math.sqrt(r()); p.add(oval(x + Math.cos(a) * d * 190 * s, near.y(x) + 54 + Math.sin(a) * d * 30 * s, r.in(5, 9), r.in(3, 5), r.of(c.petal))); }
  }
  p.add(path(front.d, c.front));
  const beds = [];
  for (let i = 0; i < 64; i++) { const x = i * 26 + r.in(-9, 9), y = front.y(x) + r.in(26, 108), t = r.of([0, 1, 2]); beds.push([y, p.stamp(`tulip${t}`, tulip(...c.tulips[t], c.leaf), x, y, { scale: r.in(0.85, 1.15), turn: r.in(-6, 6) })]); }
  p.add(beds.sort((a, b) => a[0] - b[0]).map((b) => b[1]));
  for (let i = 0; i < 70; i++) { const y = r.in(60, 1400), t = r.of([0, 1]); p.add(p.stamp(`petal${t}`, path(PETAL, c.petal[t]), r() * 1600, y, { scale: r.in(0.6, 1.25), turn: r() * 360, more: `opacity="${n(r.in(0.55, 1))}"` })); }
  if (!night) p.add(at(640, 1100, butterfly("#ffb238", "#ffc862"), { turn: 24 }), at(860, 560, butterfly("#7cb8ea", "#9fd0f5"), { turn: -20 }), at(1180, 1290, butterfly("#ffb238", "#ffc862"), { turn: -28, scale: 0.8 }));
  return p;
}
/** A branch from the top corner. It sticks to the top of the wall. */
export function springBranch(night) {
  const p = new Picture(1600, 1600, "xMidYMin slice"), r = dice(9);
  const wood = night ? "#2b1d33" : "#6b4a4a", flower = night ? blossom("#d48fb3", "#a5507f", "#ffe0b0") : blossom("#fbb6cd", "#ee7fa6", "#fff2c4"), bud = night ? "#b0628f" : "#ee7fa6";
  for (const [flip, dx, dy] of [[1, 0, 0], [-1, 1600, 40]]) {
    const spots = [[330, 78], [395, 125], [440, 60], [500, 128], [560, 170], [612, 118], [655, 200], [250, 40], [470, 190], [700, 236]];
    p.add(group([
      line("M-20 20C140 60 300 60 420 100S600 150 700 240", wood, 20), line("M420 100C480 90 540 100 610 120", wood, 9), line("M330 74C380 130 440 170 480 200", wood, 9), line("M420 100C430 80 436 66 442 40", wood, 7),
      ...spots.map(([x, y], i) => p.stamp("bloom", flower, x + r.in(-8, 8), y + r.in(-8, 8), { scale: r.in(21, 32), turn: r() * 72 })),
      ...[[380, 60], [590, 96], [676, 180], [520, 210], [724, 262], [300, 100]].map(([x, y]) => dot(x, y, 8, bud)),
    ].join(""), `transform="translate(${dx} ${dy}) scale(${flip} 1)"`));
  }
  return p;
}

// ------------------------------------------------------------------------------------------------------------ Summer: at the lake

const sail = (x, y, s, a, b, hull) => at(x, y, [path("M-6-150C40-110 62-60 66-22H-6Z", a), path("M-16-128C-44-86-58-52-62-22H-16Z", b), line("M-11-158V-6", hull, 5), path("M-78-12H80C70 14 54 24 40 24H-44C-60 22-72 8-78-12Z", hull)].join(""), { scale: s });
const pine = (x, base, t, fill) => { let d = `M${n(x)} ${n(base - t)}`; const k = 6; for (let i = 1; i <= k; i++) d += `L${n(x + (t * 0.24 * i) / k)} ${n(base - t + (t * 0.94 * i) / k)}L${n(x + (t * 0.24 * i) / k * 0.5)} ${n(base - t + (t * 0.94 * i) / k - 2)}`; d += `V${n(base + 6)}H${n(x - t * 0.03)}`; for (let i = k; i >= 1; i--) d += `L${n(x - (t * 0.24 * i) / k * 0.5)} ${n(base - t + (t * 0.94 * i) / k - 2)}L${n(x - (t * 0.24 * i) / k)} ${n(base - t + (t * 0.94 * i) / k)}`; return path(`${d}Z`, fill); };

export function summer(night) {
  const p = new Picture(), r = dice(17);
  const c = night
    ? { far: "#5b3564", shore: "#3d2752", trees: "#2a1c42", water: ["#b8506a", "#7f3d69", "#54305f", "#392552"], glint: "#ffc07a", sand: "#241a3a", sand2: "#1a1330", plank: "#4a3050", plank2: "#38243f" }
    : { far: "#9fd3dc", shore: "#6cb7a5", trees: "#3b8f83", water: ["#5cc3dc", "#36a9d0", "#2292c0", "#1a7cab"], glint: "#e8fbff", sand: "#f6dca4", sand2: "#efcb87", plank: "#c08a58", plank2: "#9d6b40" };
  const sunX = night ? 800 : 1060, sunY = night ? 1120 : 830;
  if (night) p.add(stars(r, 40, "#fff", { bottom: 620 }), p.glow(sunX, sunY, 620, "#ffd08a", 0.75), dot(sunX, sunY - 34, 104, "#ffe2a8"));
  else {
    p.add(p.glow(sunX, sunY, 520, "#fff7c9", 0.95));
    for (let i = 0; i < 16; i++) p.add(at(sunX, sunY, path(i % 2 ? "M-9-118L0-166 9-118Z" : "M-10-118L0-190 10-118Z", "#ffd84f"), { turn: i * 22.5 }));
    p.add(dot(sunX, sunY, 100, "#ffd23c"), dot(sunX, sunY, 82, "#ffdf66"));
    p.add(cloud(440, 780, 170, "#fff", 'opacity=".95"'), cloud(1360, 1010, 130, "#fff", 'opacity=".9"'), cloud(700, 420, 150, "#fff", 'opacity=".9"'), cloud(1010, 180, 120, "#fff", 'opacity=".85"'), cloud(150, 540, 140, "#fff", 'opacity=".85"'));
    p.add(bird(660, 900, 36, "#3a6f86"), bird(745, 860, 26, "#3a6f86"), bird(580, 610, 30, "#3a6f86"));
  }
  const back = hill(1090, 38, 44, 1.3);
  p.add(path(back.d, c.far));
  const shore = hill(1140, 16, 31, 1.4);
  for (let i = 0; i < 70; i++) { const side = i % 2, x = side ? r.in(1090, 1640) : r.in(-40, 510), edge = side ? (x - 1090) / 550 : (510 - x) / 550; p.add(pine(x, shore.y(x) + 22, r.in(40, 80) + 130 * edge * r.in(0.5, 1), r() < 0.5 ? c.trees : c.shore)); }
  p.add(box(-20, 1160, 1640, 460, p.slope([[0, c.water[0]], [0.35, c.water[1]], [0.7, c.water[2]], [1, c.water[3]]])));
  p.add(path(`M-20 1164C200 1148 380 1152 520 1166H-20ZM1620 1164C1400 1146 1220 1150 1080 1166H1620Z`, c.trees));
  // The light on the water.
  for (let i = 0; i < 26; i++) { const y = 1172 + i * 12.5, wide = (night ? 150 : 46) * r.in(0.35, 1) * (1 + i / 26), x = (night ? sunX : 1060) + r.in(-50, 50) * (1 + i / 16); p.add(box(x - wide, y, wide * 2, 4.5, c.glint, `rx="2" opacity="${n(night ? 0.8 - i * 0.02 : 0.5)}"`)); }
  for (let i = 0; i < 60; i++) { const y = r.in(1180, 1500), x = r() * 1600, w = r.in(16, 52) * (0.6 + (y - 1180) / 300); p.add(line(`M${n(x)} ${n(y)}q${n(w / 4)} ${n(-w / 9)} ${n(w / 2)} 0t${n(w / 2)} 0`, c.glint, 3.4, `opacity="${night ? 0.28 : 0.55}"`)); }
  p.add(night ? [sail(560, 1226, 0.8, "#2a1c42", "#34234c", "#1a1330"), sail(1130, 1200, 0.5, "#34234c", "#2a1c42", "#1a1330")] : [sail(560, 1232, 0.95, "#ff6b57", "#ffffff", "#24506a"), sail(1160, 1206, 0.55, "#ffffff", "#ffc83d", "#24506a"), sail(1430, 1262, 0.8, "#ffc83d", "#fff", "#24506a")]);
  // A jetty with two chairs to sit in.
  const planks = [];
  for (let i = 0; i < 9; i++) { const y = 1376 + i * 20, w = 96 + i * 11; planks.push(path(`M${800 - w} ${y}H${800 + w}L${800 + w + 9} ${y + 16}H${800 - w - 9}Z`, i % 2 ? c.plank : c.plank2)); }
  p.add(box(690, 1420, 14, 110, c.plank2), box(896, 1420, 14, 110, c.plank2), planks);
  const chair = (color, dark) => path("M-34-6L-46-104C-30-116 4-118 18-108L30-6Z", color) + [-22, -6, 9].map((x) => line(`M${x - 7}-104L${x}-10`, dark, 3)).join("") + path("M-52-52H-34L-30-40H-54ZM22-52H40L44-40H20Z", color) + line("M-46-40L-54 34M36-40L46 34M-30 0L-36 30M26 0L30 30", dark, 8) + path("M-40-10H34L44 10H-50Z", color);
  p.add(at(742, 1400, chair(night ? "#8f3f5c" : "#ff6b57", night ? "#5f2a4a" : "#d94c3d"), { scale: 0.95 }), at(858, 1400, chair(night ? "#8f6a4c" : "#ffc83d", night ? "#6a4a42" : "#e0a31f"), { scale: 0.95, flip: true }));
  const sand = hill(1552, 20, 23, 1.2);
  p.add(path(sand.d, c.sand), path(hill(1580, 12, 26, 1.4).d, c.sand2));
  for (let i = 0; i < 60; i++) { const side = i % 2, x = side ? r.in(1040, 1620) : r.in(-20, 560), y = sand.y(x) + r.in(4, 40), t = r.in(60, 150); p.add(line(`M${n(x)} ${n(y)}q${n(r.in(-10, 10))} ${n(-t * 0.6)} ${n(r.in(-34, 34))} ${n(-t)}`, night ? r.of(["#120d24", "#1d1533"]) : r.of(["#5aa36b", "#7dbb6d", "#3f8a63"]), 6)); }
  if (night) for (let i = 0; i < 26; i++) { const x = r() * 1600, y = r.in(1000, 1540); p.add(p.glow(x, y, 20, "#ffe98a", 0.9), dot(x, y, 3.4, "#fffbd0")); }
  else for (let i = 0; i < 12; i++) { const side = i % 2, x = side ? r.in(1080, 1580) : r.in(20, 520), y = sand.y(x) + 14; p.add(line(`M${n(x)} ${n(y)}v-96`, "#5aa36b", 5), at(x, y - 100, [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cy="-15" rx="6" ry="12" fill="#fff" transform="rotate(${a})"/>`).join("") + dot(0, 0, 9, "#ffc83d"), { scale: r.in(0.9, 1.3) })); }
  return p;
}

// ------------------------------------------------------------------------------------------------------------ Autumn: the woods

const crownTree = (r, x, base, t, color, dark, trunk) => {
  const w = t * r.in(0.32, 0.4), lean = x + r.in(-0.04, 0.04) * t, wobble = r() * 7, count = 12;
  const lobes = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2, out = 1 + 0.05 * Math.sin(i * 2.1 + wobble), low = 0.5 - 0.5 * Math.cos(a); // a little wider below
    return [lean + Math.sin(a) * w * out * (0.86 + 0.2 * low), base - t * 0.6 - Math.cos(a) * t * 0.4 * out];
  });
  // The side away from the light: the right edge, and a curve back up.
  const shade = [...lobes.slice(0, 7), [lean + w * 0.3, base - t * 0.42], [lean + w * 0.42, base - t * 0.66], lobes[0]];
  const branch = (up, dir, long) => `M${n(x)} ${n(base - t * up)}l${n(dir * w * long)} ${n(-t * 0.13)}`;
  return box(x - t * 0.024, base - t * 0.4, t * 0.048, t * 0.42, trunk) + path(`${flow([lobes.at(-1), ...lobes, lobes[0]].slice(1))}Z`, color) + path(`${flow(shade)}Z`, dark)
    + line(`M${n(x)} ${n(base - t * 0.2)}V${n(base - t * 0.72)}${branch(0.4, -1, 0.5)}${branch(0.48, 1, 0.42)}${branch(0.58, -1, 0.3)}`, trunk, t * 0.016);
};
const fox = (night) => {
  const a = night ? "#a3532f" : "#e0702c", b = night ? "#d9c3ac" : "#fff3e2", d = night ? "#6d3524" : "#b5521d";
  return [path("M-96 30C-110-22-58-58 4-52 66-46 92-8 84 30Z", a), path("M84 30C96-10 44-36-6-16-40-2-66 18-92 26-78 40 60 44 84 30Z", d, 'opacity=".55"'), path("M-92 30C-60 8-20-4 12 4 40 12 38 34 14 36H-70Z", a), path("M-4 6C24 6 42 20 14 36H-14C2 26 6 16-4 6Z", b),
    path("M-88-2L-92-44-66-24-44-46-36-2C-38 20-52 34-64 36-78 32-88 16-88-2Z", a), path("M-86 6C-74 8-66 20-64 36-78 32-86 18-86 6ZM-38 6C-52 8-60 20-64 36-48 32-40 18-38 6Z", b), line("M-82 4q5 5 10 1M-56 5q5 4 10-1", "#3a1d14", 3.4), dot(-64, 32, 4.4, "#3a1d14")].join("");
};
export const LEAVES = { maple: MAPLE, oak: OAK, beech: BEECH, ginkgo: GINKGO };

export function autumn(night) {
  const p = new Picture(), r = dice(29);
  const c = night
    ? { trees: [["#5b2c3c", "#4d2436", "#6a3440"], ["#7c3a34", "#6b2f33", "#8d4a35", "#5a2a3a"], ["#a4522e", "#8a3a30", "#b56b35", "#753030"]], darks: "#1d1020", ground: ["#4a2738", "#3a1f30", "#2b1727", "#1f111d"], trunk: ["#2b1727", "#241320", "#190d18"], leaf: ["#c2632f", "#d08a3a", "#963a33", "#8a6a3a"], geese: "#2a1626" }
    : { trees: [["#dfb27a", "#d69a62", "#c9b57a"], ["#e39a3c", "#d9772f", "#c9a53f", "#c85a35"], ["#ec8b26", "#cf4a26", "#f0b13a", "#a93426"]], darks: "#7a2416", ground: ["#cfbd84", "#c4a25c", "#b5823f", "#94602c"], trunk: ["#a07d58", "#7c5335", "#54331f"], leaf: ["#e0701f", "#f0a92c", "#c03a24", "#c9a53f"], geese: "#4a5a58" };
  if (night) p.add(stars(r, 60, "#ffe9cf", { bottom: 800 }), p.glow(960, 945, 430, "#ffb95c", 0.55), dot(960, 945, 146, "#f7c777"), oval(910, 905, 34, 26, "#eab45f", 'opacity=".7"'), oval(1010, 985, 46, 32, "#eab45f", 'opacity=".7"'), oval(985, 875, 18, 14, "#eab45f", 'opacity=".7"'));
  else p.add(p.glow(960, 850, 460, "#fff6dc", 1), cloud(420, 640, 170, "#fff", 'opacity=".6"'), cloud(1150, 380, 150, "#fff", 'opacity=".6"'), cloud(1370, 930, 120, "#fff", 'opacity=".6"'));
  // Geese on their way.
  for (const [x, y, s, arm] of [[790, 790, 21, 6], [1010, 330, 17, 5]]) for (let i = -arm; i <= arm; i++) { const back = Math.abs(i); p.add(bird(x - back * s * 1.9, y + i * s * 0.95 - back * s * 0.5, s, c.geese)); }
  const hills = [hill(1120, 56, 4), hill(1230, 50, 13), hill(1360, 40, 22), hill(1500, 26, 37)];
  p.add(path(hills[0].d, c.ground[0]));
  for (let i = 0; i < 44; i++) { const x = i * 38 + r.in(-14, 14); p.add(crownTree(r, x, hills[0].y(x) + 30, r.in(80, 130), r.of(c.trees[0]), c.trees[0][1], c.trunk[0])); }
  p.add(path(hills[1].d, c.ground[1]));
  for (let i = 0; i < 24; i++) { const x = i * 70 + r.in(-26, 26), color = r.of(c.trees[1]); p.add(crownTree(r, x, hills[1].y(x) + 36, r.in(150, 215), color, `${c.darks}2e`, c.trunk[1])); }
  p.add(path(hills[2].d, c.ground[2]));
  for (const [x, t, k] of [[80, 400, 0], [262, 330, 2], [440, 430, 1], [1105, 380, 2], [1262, 470, 0], [1452, 360, 3], [1570, 420, 1]]) p.add(crownTree(r, x, hills[2].y(x) + 52, t, c.trees[2][k], `${c.darks}33`, c.trunk[2]));
  p.add(path(hills[3].d, c.ground[3]));
  const kinds = Object.keys(LEAVES);
  const leaf = (x, y, s, more = "") => { const k = r.of(kinds), i = r.of([0, 1, 2, 3]); return p.stamp(`${k}${i}`, path(LEAVES[k], c.leaf[i]) + line("M0-34V44", c.darks, 2.4, 'opacity=".35"'), x, y, { scale: s, turn: r() * 360, more }); };
  for (let i = 0; i < 90; i++) { const x = r() * 1600; p.add(leaf(x, hills[3].y(x) + r.in(4, 150), r.in(0.28, 0.5))); }
  p.add(at(760, 1512, fox(night), { scale: 1.15 }));
  for (let i = 0; i < 26; i++) { const x = 600 + r() * 330; p.add(leaf(x, 1550 + r.in(-6, 16), r.in(0.28, 0.42))); }
  for (let i = 0; i < 40; i++) p.add(leaf(r() * 1600, r.in(40, 1330), r.in(0.3, 0.78), `opacity="${night ? 0.8 : 0.95}"`));
  return p.lift(62);
}
