import fs from 'node:fs';
import { PNG } from 'pngjs';

const file = process.argv[2];
const targets = {
  cyan: [59, 188, 214],
  pink: [215, 88, 148],
  green: [126, 178, 71],
  purple: [116, 75, 151],
};
const png = PNG.sync.read(fs.readFileSync(file));

for (const [name, target] of Object.entries(targets)) {
  const matches = [];
  for (let y = 0; y < png.height; y += 1) {
    let hit = 0;
    for (let x = 0; x < png.width; x += 4) {
      const index = (y * png.width + x) * 4;
      const distance =
        Math.abs(png.data[index] - target[0]) +
        Math.abs(png.data[index + 1] - target[1]) +
        Math.abs(png.data[index + 2] - target[2]);
      if (distance < 70) hit += 1;
    }
    if (hit / Math.ceil(png.width / 4) > 0.55) matches.push(y);
  }

  const runs = [];
  for (const value of matches) {
    const last = runs.at(-1);
    if (!last || value > last[1] + 1) runs.push([value, value]);
    else last[1] = value;
  }
  console.log(name, runs.filter(([start, end]) => end - start > 20));
}

