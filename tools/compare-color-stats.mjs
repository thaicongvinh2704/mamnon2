import fs from 'node:fs';
import { PNG } from 'pngjs';

const [referenceFile, localFile, xArg, yArg, widthArg, heightArg] = process.argv.slice(2);
const reference = PNG.sync.read(fs.readFileSync(referenceFile));
const local = PNG.sync.read(fs.readFileSync(localFile));
const region = {
  x: Number(xArg),
  y: Number(yArg),
  width: Number(widthArg),
  height: Number(heightArg),
};

function stats(png) {
  const sums = [0, 0, 0];
  let count = 0;
  for (let y = region.y; y < region.y + region.height; y += 1) {
    for (let x = region.x; x < region.x + region.width; x += 1) {
      const index = (y * png.width + x) * 4;
      sums[0] += png.data[index];
      sums[1] += png.data[index + 1];
      sums[2] += png.data[index + 2];
      count += 1;
    }
  }
  return sums.map((sum) => Number((sum / count).toFixed(2)));
}

console.log({ reference: stats(reference), local: stats(local) });
