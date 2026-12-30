// Runs the screensaver without a screen. Run it with: node --test
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { brightness, Clock, isColor, Paint, sceneFor, SCENES, sway, timeText } from "../screensaver.js";

const { days } = JSON.parse(await readFile(new URL("../seasons.json", import.meta.url), "utf8"));
const TALL = { w: 1000, h: 1778 }, WIDE = { w: 1778, h: 1000 };

/** The same "random" numbers every time, so a test that fails keeps failing. */
function dice(seed = 7) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A canvas that only counts, and complains about a number that isn't one. */
let drawn = 0;
function pretend() {
  const known = {
    drawImage() { drawn++; }, stroke() { drawn++; }, fill() { drawn++; }, fillRect() { drawn++; },
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
  };
  return new Proxy(known, {
    get: (t, key) => (...args) => { for (const a of args) if (typeof a === "number") assert.ok(Number.isFinite(a), `${String(key)} got ${a}`); return t[key]?.(...args); },
    set: (t, key, v) => { if (typeof v === "number") assert.ok(Number.isFinite(v), `${String(key)} is ${v}`); if (key === "globalAlpha") assert.ok(v >= 0 && v <= 1.0001, `globalAlpha is ${v}`); return true; },
  });
}
const canvases = [];
globalThis.document = { createElement: () => { const c = { width: 0, height: 0, getContext: () => pretend() }; canvases.push(c); return c; } };
globalThis.Path2D = class { constructor(d) { assert.match(d, /^[MmLlHhVvCcSsQqTtAaZz0-9\s.,+-]+$/); } };

/** How many numbers, texts and lists there are in all, to see whether it grows. */
function weight(value, seen = new Set()) {
  if (typeof value === "string") return value.length;
  if (!value || typeof value !== "object" || seen.has(value)) return 1;
  seen.add(value);
  return Object.values(value).reduce((sum, v) => sum + weight(v, seen), 1);
}

const shows = [...days.map((d) => ({ ...d.show, id: d.id, name: d.name })), null, { id: "from-later", name: "From later", scene: "volcano" }, { id: "no-show", name: "No show" }, { id: "odd", scene: 7, colors: "red" }, { id: "own-colours", scene: "petals", colors: ["#ff0000", "nonsense", "#00ff00"] }];

test("every day asks for a scene there is, and no two for the same one", () => {
  for (const d of days) assert.ok(Object.hasOwn(SCENES, d.show.scene), d.id);
  assert.equal(new Set(days.map((d) => d.show.scene)).size, days.length);
});

for (const day of shows) test(`draws ${day ? day.id : "no day at all"}, for hours, with fingers on it, without growing`, () => {
  for (const [size, calm] of [[TALL, false], [WIDE, true]]) {
    const random = dice(), g = pretend(), paint = new Paint(1), scene = sceneFor(day, { ...size, random, calm }), clock = new Clock({ ...size, random });
    clock.tell("10:08", paint);
    const draw = () => { drawn = 0; scene.draw(g, paint); clock.draw(g, paint, "#ffffff"); assert.ok(drawn > 10, "hardly anything drawn"); };
    draw();
    const run = (hours) => { for (let i = 0; i < hours * 3600 * 4; i++) { scene.step(0.25); clock.step(0.25); if (i % 40 === 0) scene.poke(random() * size.w, random() * size.h); if (i % 200 === 0) { draw(); clock.tell(`${1 + (i % 12)}:${10 + (i % 50)}`, paint); } } };
    run(1);
    const [before, kept] = [weight(scene), paint.kept.size];
    run(4);
    assert.ok(weight(scene) <= before + 40, `grew from ${before} to ${weight(scene)}`);
    assert.ok(paint.kept.size <= kept + 12 && paint.kept.size < 60, `keeps ${paint.kept.size} pictures, was ${kept}`);
    paint.clear();
    assert.equal(paint.kept.size, 0);
  }
  assert.ok(canvases.every((c) => c.width === 0), "a picture wasn't given back");
});

test("takes the colours of a day, and leaves out what isn't one", () => {
  assert.deepEqual(sceneFor({ scene: "petals", colors: ["#ff0000", "nonsense"] }, { ...TALL, random: dice() }).colors, ["#ff0000"]);
  assert.ok(sceneFor({ scene: "petals" }, { ...TALL, random: dice() }).colors.every(isColor));
  assert.ok(Object.values(SCENES).every((S) => [...S.colors, ...S.sky, S.ink].every(isColor)));
});

test("a scene can't be something that every object has", () => {
  assert.equal(sceneFor({ scene: "constructor" }, { ...TALL, random: dice() }).constructor, SCENES.drift);
});

test("the time is written as this screen does, with digits we can draw", () => {
  const at = new Date(2027, 0, 12, 15, 4);
  assert.equal(timeText(at, "en-US"), "3:04");
  assert.equal(timeText(at, "en-GB"), "15:04");
  assert.match(timeText(at, "ar-EG"), /^\d{1,2}:\d\d$/);
});

test("the time stays on the screen, and never waits anywhere", () => {
  for (const size of [TALL, WIDE]) {
    const clock = new Clock({ ...size, random: dice() });
    clock.tell("12:48");
    clock.step(0);
    let still = 0, last = [clock.x, clock.y];
    for (let i = 0; i < 7200; i++) {
      clock.step(5);
      assert.ok(clock.x > 200 && clock.x < size.w - 200 && clock.y > 90 && clock.y < size.h - 90);
      still = Math.hypot(clock.x - last[0], clock.y - last[1]) < 1 ? still + 5 : 0;
      last = [clock.x, clock.y];
      assert.ok(still < 60, "waited for a minute");
    }
  }
  assert.ok(Math.abs(sway(0.25) - 1) < 1e-9);
});

test("it's darker at night, and gets there slowly", () => {
  const at = (h, m = 0) => brightness(new Date(2027, 0, 12, h, m));
  assert.equal(at(12), 1);
  assert.ok(Math.abs(at(23) - 0.6) < 1e-9 && Math.abs(at(3) - 0.6) < 1e-9);
  for (let m = 1; m < 1440; m++) assert.ok(Math.abs(at(0, m) - at(0, m - 1)) < 0.008);
});
