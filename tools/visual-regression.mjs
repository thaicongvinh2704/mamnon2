import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const ROOT = process.cwd();
const QA_DIR = path.join(ROOT, 'qa');
const REFERENCE_DIR = path.join(QA_DIR, 'reference');
const LOCAL_DIR = path.join(QA_DIR, 'local');
const DIFF_DIR = path.join(QA_DIR, 'diff');
const REFERENCE_URL = process.env.MAMNON_REFERENCE_URL || 'https://www.anhduonggec.com.vn/';
const LOCAL_URL = process.env.MAMNON_BASE_URL || 'http://localhost/mamnon2/';
const CHROME_PATH = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const allViewports = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 },
];
const viewportFilter = process.env.MAMNON_VIEWPORT;
const viewports = viewportFilter
  ? allViewports.filter((viewport) => viewport.name === viewportFilter)
  : allViewports;
if (!viewports.length) {
  throw new Error(`Unknown MAMNON_VIEWPORT: ${viewportFilter}`);
}

const mode = process.argv[2];
if (!['reference', 'local', 'diff'].includes(mode)) {
  throw new Error('Usage: node tools/visual-regression.mjs <reference|local|diff>');
}

async function ensureDirs() {
  await Promise.all([REFERENCE_DIR, LOCAL_DIR, DIFF_DIR].map((dir) => fs.mkdir(dir, { recursive: true })));
}

async function settlePage(page, isReference) {
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelectorAll('img').forEach((image) => {
      image.loading = 'eager';
    });
    await document.fonts.ready;
  });

  await page.evaluate(async () => {
    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const step = Math.max(400, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await delay(45);
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await delay(250);
    window.scrollTo({ top: 0, behavior: 'instant' });
    await delay(250);
  });

  await page.evaluate(async () => {
    const images = Array.from(document.images);
    await Promise.all(images.map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
        setTimeout(resolve, 10000);
      });
    }));
  });

  if (isReference) {
    await page.evaluate(() => {
      const popup = document.getElementById('zingPopupOverlay');
      if (popup) popup.style.setProperty('display', 'none', 'important');
      if (window.jQuery) {
        try {
          window.jQuery('.testimonial-carousel').slick('slickGoTo', 0, true);
        } catch (_) {}
        try {
          window.jQuery('#rev_slider_476_1').revshowslide(1);
        } catch (_) {}
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
      if (window.jQuery) {
        window.jQuery(window).trigger('scroll');
      }
    });
    await page.waitForTimeout(350);
  }

  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-delay: 0s !important;
        animation-duration: 0s !important;
        transition: none !important;
        caret-color: transparent !important;
      }
      .zing-popup-overlay, #zingPopupOverlay { display: none !important; }
      iframe { visibility: hidden !important; }
      .video-card, .video-item, .video-box, .video-grid > div { background: #000 !important; }
      .facebook-panel, .fb-page-container { background: #fff !important; }
    `,
  });
  if (isReference) {
    await page.addStyleTag({
      content: `
        .testimonial-carousel .testi-comment,
        .testimonial-carousel .slick-slide { display: none !important; }
        .testimonial-carousel .testi-comment:first-child,
        .testimonial-carousel .slick-slide:first-child {
          display: block !important;
          float: none !important;
          width: 100% !important;
        }
        .testimonial-carousel .slick-track {
          width: auto !important;
          height: auto !important;
          transform: none !important;
        }
        .testimonial-carousel .slick-list {
          height: auto !important;
          overflow: visible !important;
        }
      `,
    });
  }
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.dispatchEvent(new Event('scroll'));
  });
  await page.waitForTimeout(100);
}

async function capture(kind) {
  const isReference = kind === 'reference';
  const output = isReference ? REFERENCE_DIR : LOCAL_DIR;
  const baseUrl = isReference ? REFERENCE_URL : LOCAL_URL;
  const browser = await chromium.launch({ headless: true, executablePath: CHROME_PATH });

  try {
    for (const viewport of viewports) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
      });
      const page = await context.newPage();
      const url = new URL(baseUrl);
      if (!isReference) {
        url.searchParams.set('disablePopup', '1');
        url.searchParams.set('visualTest', '1');
      }
      await page.goto(url.toString(), { waitUntil: 'domcontentloaded', timeout: 30_000 });
      await settlePage(page, isReference);
      await page.screenshot({
        path: path.join(output, `${viewport.name}.png`),
        fullPage: true,
        animations: 'disabled',
      });
      const metrics = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
        height: document.documentElement.scrollHeight,
      }));
      if (metrics.width > metrics.viewport) {
        throw new Error(`${kind} ${viewport.name} has horizontal overflow: ${metrics.width}px > ${metrics.viewport}px`);
      }
      console.log(`${kind}: ${viewport.name} (${metrics.height}px tall)`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

async function readPng(file) {
  return PNG.sync.read(await fs.readFile(file));
}

async function diffAll() {
  const report = {
    generatedAt: new Date().toISOString(),
    threshold: 0.1,
    viewports: {},
  };

  for (const viewport of viewports) {
    const reference = await readPng(path.join(REFERENCE_DIR, `${viewport.name}.png`));
    const local = await readPng(path.join(LOCAL_DIR, `${viewport.name}.png`));
    const width = Math.max(reference.width, local.width);
    const height = Math.max(reference.height, local.height);
    const refCanvas = new PNG({ width, height, fill: true });
    const localCanvas = new PNG({ width, height, fill: true });
    const diff = new PNG({ width, height });
    PNG.bitblt(reference, refCanvas, 0, 0, reference.width, reference.height, 0, 0);
    PNG.bitblt(local, localCanvas, 0, 0, local.width, local.height, 0, 0);
    const mismatched = pixelmatch(refCanvas.data, localCanvas.data, diff.data, width, height, {
      threshold: 0.1,
      includeAA: false,
    });
    const ratio = mismatched / (width * height);
    await fs.writeFile(path.join(DIFF_DIR, `${viewport.name}.png`), PNG.sync.write(diff));
    report.viewports[viewport.name] = {
      reference: { width: reference.width, height: reference.height },
      local: { width: local.width, height: local.height },
      mismatchedPixels: mismatched,
      ratio,
    };
    console.log(`diff: ${viewport.name} ${(ratio * 100).toFixed(2)}%`);
  }

  await fs.writeFile(path.join(DIFF_DIR, 'report.json'), JSON.stringify(report, null, 2));
}

await ensureDirs();
if (mode === 'diff') {
  await diffAll();
} else {
  await capture(mode);
}
