import fs from 'node:fs';
import { PNG } from 'pngjs';

const [inputPath, outputPath, xValue, yValue, widthValue, heightValue] = process.argv.slice(2);
const source = PNG.sync.read(fs.readFileSync(inputPath));
const x = Number(xValue);
const y = Number(yValue);
const width = Number(widthValue);
const height = Number(heightValue);
const crop = new PNG({ width, height });

PNG.bitblt(source, crop, x, y, width, height, 0, 0);
fs.writeFileSync(outputPath, PNG.sync.write(crop));
