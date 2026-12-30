// Which day is on when. Run it with: node --test
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const here = (path) => new URL(`../${path}`, import.meta.url);
const { days, screensaver, name, version } = JSON.parse(await readFile(here("seasons.json"), "utf8"));
const YEARS = [2027, 2028, 2029, 2030, 2031, 2032];
const DAY = 86_400_000;

/** The first and last day of a day's time, in the year it starts in, or null when it isn't on that year. */
function span(day, year) {
  const when = typeof day.when === "string" ? day.when : day.when[year];
  if (!when) return null;
  const [from, to = from] = when.split(" to ").map((d) => d.split("-").map(Number));
  const at = (y, [m, d]) => Math.min(Date.UTC(y, m - 1, d), Date.UTC(y, m, 0)); // 02-29 is the last of February
  const first = at(year, from), over = to[0] < from[0] || (to[0] === from[0] && to[1] < from[1]);
  return { first, last: at(over ? year + 1 : year, to) };
}
/** Everything that's on, shortest first: the first one is what the wall wears. */
function on(date) {
  const at = Date.parse(date), year = Number(date.slice(0, 4));
  return days.flatMap((d) => [year - 1, year].flatMap((y) => { const s = span(d, y); return s && at >= s.first && at <= s.last ? [{ id: d.id, long: (s.last - s.first) / DAY + 1 }] : []; })).sort((a, b) => a.long - b.long);
}
const all = [];
for (let at = Date.UTC(YEARS[0], 0, 1); at <= Date.UTC(YEARS.at(-1), 11, 31); at += DAY) all.push(new Date(at).toISOString().slice(0, 10));

test("something is on every day from 2027 to 2032", () => {
  assert.equal(all.length, 2192);
  for (const date of all) assert.ok(on(date).length, `nothing on ${date}`);
});

test("one of them is always the shortest, so it's never left to chance which one wins", () => {
  for (const date of all) { const [a, b] = on(date); assert.ok(!b || a.long < b.long, `${a.id} and ${b?.id} are as long as each other on ${date}`); }
});

// The days themselves, from the sources in the README.
const MOVING = {
  "lunar-new-year": ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11"],
  easter: ["2027-03-28", "2028-04-16", "2029-04-01", "2030-04-21", "2031-04-13", "2032-03-28"],
  diwali: ["2027-10-28", "2028-10-17", "2029-11-05", "2030-10-25", "2031-11-13", "2032-11-02"],
  vaisakhi: ["2027-04-14", "2028-04-13", "2029-04-13", "2029-04-14", "2030-04-13", "2030-04-14", "2031-04-14", "2032-04-13"],
};
test("the days that move win on the day itself", () => {
  for (const [id, dates] of Object.entries(MOVING)) for (const date of dates) assert.equal(on(date)[0].id, id, date);
});

test("Diwali is also on where it's a day later", () => {
  for (const date of ["2027-10-29", "2030-10-26", "2031-11-14"]) assert.equal(on(date)[0].id, "diwali", date);
});

test("the days that don't move win every year", () => {
  const same = { "01-01": "new-year", "12-31": "new-year", "07-01": "canada-day", "10-31": "halloween", "12-24": "christmas", "12-25": "christmas", "01-10": "winter", "02-28": "winter", "05-10": "spring", "08-01": "summer", "09-15": "autumn", "11-25": "autumn" };
  for (const year of YEARS) for (const [day, id] of Object.entries(same)) assert.equal(on(`${year}-${day}`)[0].id, id, `${year}-${day}`);
});

test("the season is back after a holiday", () => {
  for (const [date, id] of [["2027-02-13", "winter"], ["2027-03-30", "spring"], ["2028-02-29", "winter"], ["2027-07-02", "summer"], ["2027-11-01", "autumn"], ["2028-01-02", "winter"]]) assert.equal(on(date)[0].id, id, date);
});

test("moving days have dates for every year up to 2032, in the year they start in", () => {
  for (const d of days) if (typeof d.when !== "string") assert.deepEqual(Object.keys(d.when).map(Number), YEARS, d.id);
});

test("every day has a theme of its own, light by day and dark in the evening, and every file is there", async () => {
  assert.equal(name, "Seasons");
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(new Set(days.map((d) => d.theme)).size, days.length);
  await readFile(here(screensaver));
  for (const { theme } of days) {
    const about = JSON.parse(await readFile(here(`${theme}/theme.json`), "utf8"));
    assert.deepEqual(about.looks.map((l) => l.dark), [false, true], theme);
    const used = new Set(about.looks.flatMap((l) => [...l.vars["--backdrop"].matchAll(/url\(([^)]+)\)/g)].map((m) => m[1])));
    assert.deepEqual((await readdir(here(theme))).filter((f) => f.endsWith(".svg")).sort(), [...used].sort(), theme);
  }
});
