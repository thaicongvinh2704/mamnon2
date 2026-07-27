import fs from 'node:fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const viewport = process.argv[2] || '768x1024';
const reference = PNG.sync.read(fs.readFileSync(`qa/reference/${viewport}.png`));
const local = PNG.sync.read(fs.readFileSync(`qa/local/${viewport}.png`));
const regionsByViewport = {
  '1440x900': [
    ['header', 0, 173],
    ['hero', 173, 1093],
    ['welcome', 1093, 1247],
    ['benefits', 1247, 1708],
    ['about', 1708, 2133],
    ['videos', 2133, 3699],
    ['facilities', 3699, 4268],
    ['classes', 4268, 5265],
    ['testimonials', 5265, 5833],
    ['gallery', 5833, 6455],
    ['news', 6455, 7467],
    ['footer', 7467, 8248],
  ],
  '768x1024': [
    ['header', 0, 91],
    ['hero', 91, 695],
    ['welcome', 695, 841],
    ['benefits', 841, 1374],
    ['about', 1374, 2191],
    ['videos', 2191, 4322],
    ['facilities', 4322, 5224],
    ['classes', 5224, 6790],
    ['testimonials', 6790, 7344],
    ['gallery', 7344, 7952],
    ['news', 7952, 9545],
    ['footer', 9545, 10865],
  ],
};
const regions = regionsByViewport[viewport];
if (!regions) throw new Error(`No regions configured for ${viewport}`);

for (const [name, start, end] of regions) {
  const height = Math.min(end, reference.height, local.height) - start;
  const refRegion = new PNG({ width: reference.width, height });
  const localRegion = new PNG({ width: local.width, height });
  PNG.bitblt(reference, refRegion, 0, start, reference.width, height, 0, 0);
  PNG.bitblt(local, localRegion, 0, start, local.width, height, 0, 0);
  const mismatched = pixelmatch(
    refRegion.data,
    localRegion.data,
    null,
    reference.width,
    height,
    { threshold: 0.1 },
  );
  console.log(`${name.padEnd(13)} ${(mismatched / (reference.width * height) * 100).toFixed(2)}% (${mismatched} px)`);
}
