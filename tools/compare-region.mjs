import fs from 'node:fs';
import { PNG } from 'pngjs';

const reference = PNG.sync.read(fs.readFileSync(process.argv[2]));
const local = PNG.sync.read(fs.readFileSync(process.argv[3]));
const region = {
  x: Number(process.argv[4]),
  y: Number(process.argv[5]),
  width: Number(process.argv[6]),
  height: Number(process.argv[7]),
};
let best = { score: Number.POSITIVE_INFINITY, dx: 0, dy: 0 };
let baseline = null;

for (let dy = -100; dy <= 100; dy += 2) {
  for (let dx = -100; dx <= 100; dx += 2) {
    let score = 0;
    let count = 0;
    for (let y = region.y + 20; y < region.y + region.height - 20; y += 8) {
      for (let x = region.x + 20; x < region.x + region.width - 20; x += 8) {
        const lx = x + dx;
        const ly = y + dy;
        if (lx < 0 || ly < 0 || lx >= local.width || ly >= local.height) continue;
        const a = (y * reference.width + x) * 4;
        const b = (ly * local.width + lx) * 4;
        score +=
          Math.abs(reference.data[a] - local.data[b]) +
          Math.abs(reference.data[a + 1] - local.data[b + 1]) +
          Math.abs(reference.data[a + 2] - local.data[b + 2]);
        count += 3;
      }
    }
    score /= count;
    if (dx === 0 && dy === 0) baseline = score;
    if (score < best.score) best = { score, dx, dy };
  }
}

console.log({ baseline, best });
