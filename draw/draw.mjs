// Draws the pictures of every theme but Christmas again: node draw/draw.mjs [ids]
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as holidays from "./holidays.mjs";
import * as seasons from "./seasons.mjs";

/** Which drawing makes which file. Each is made twice: for the day and for the evening. */
const FILES = {
  winter: { scene: seasons.winter },
  spring: { scene: seasons.spring, top: seasons.springBranch },
  summer: { scene: seasons.summer },
  autumn: { scene: seasons.autumn },
  ...holidays.FILES,
};
const only = process.argv.slice(2);
for (const [id, files] of Object.entries(FILES)) {
  if (only.length && !only.includes(id)) continue;
  const folder = fileURLToPath(new URL(`../${id}`, import.meta.url));
  await mkdir(folder, { recursive: true });
  for (const [name, draw] of Object.entries(files)) for (const night of [false, true]) {
    const svg = String(draw(night));
    await writeFile(`${folder}/${name}-${night ? "night" : "day"}.svg`, svg);
    console.log(`${id}/${name}-${night ? "night" : "day"}.svg`, `${Math.round(svg.length / 1024)} KB`);
  }
}
