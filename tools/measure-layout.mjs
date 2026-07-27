import { chromium } from '@playwright/test';

const kind = process.argv[2] || 'local';
const isReference = kind === 'reference';
const width = Number(process.argv[3] || 1440);
const height = Number(process.argv[4] || 900);
const url = isReference
  ? 'https://www.anhduonggec.com.vn/'
  : 'http://localhost/mamnon2/?disablePopup=1&visualTest=1';
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({ headless: true, executablePath: chrome });
const page = await browser.newPage({ viewport: { width, height } });

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 });
await page.evaluate(async () => {
  document.querySelectorAll('img').forEach((image) => {
    image.loading = 'eager';
  });
  await document.fonts.ready;
  window.scrollTo(0, document.documentElement.scrollHeight);
  await new Promise((resolve) => setTimeout(resolve, 2000));
  window.scrollTo(0, 0);
});

const metrics = await page.evaluate(({ isReference }) => {
  const byHeading = (text) => {
    const heading = Array.from(document.querySelectorAll('h1,h2,h3')).find((node) =>
      node.textContent.trim().toLocaleLowerCase('vi').includes(text.toLocaleLowerCase('vi')));
    return heading?.closest('section') || null;
  };
  const elementMap = isReference
    ? {
        header: document.querySelector('header.pb'),
        hero: document.querySelector('.main-slider'),
        welcome: byHeading('Chào mừng đến với'),
        benefits: byHeading('Giáo Dục Toàn Diện'),
        about: byHeading('TRƯỜNG MẦM NON MẸ YÊU'),
        videos: byHeading('Video Khoảnh Khắc'),
        facilities: byHeading('Góc vui chơi và vận động'),
        classes: byHeading('Lớp Học Của Bé'),
        testimonials: byHeading('Phụ huynh nói gì'),
        gallery: byHeading('Thư viện ảnh'),
        news: byHeading('Tin tức & Sự kiện'),
        footer: document.querySelector('footer'),
      }
    : {
        header: document.querySelector('.site-header'),
        hero: document.querySelector('.hero'),
        welcome: document.querySelector('.welcome'),
        benefits: document.querySelector('.benefits'),
        about: document.querySelector('.about'),
        videos: document.querySelector('.videos'),
        facilities: document.querySelector('.facilities'),
        classes: document.querySelector('.classes'),
        testimonials: document.querySelector('.testimonials'),
        gallery: document.querySelector('.gallery'),
        news: document.querySelector('.news'),
        footer: document.querySelector('.site-footer'),
      };

  const output = {};
  for (const [name, element] of Object.entries(elementMap)) {
    if (!element) {
      output[name] = null;
      continue;
    }
    const rect = element.getBoundingClientRect();
    output[name] = {
      top: Math.round(rect.top + window.scrollY),
      height: Math.round(rect.height),
      bottom: Math.round(rect.bottom + window.scrollY),
    };
  }
  output.document = {
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
  };
  const heroMedia = isReference
    ? document.querySelector('.tp-bgimg, .rev-slidebg')
    : document.querySelector('.hero-slide.is-active > img');
  if (heroMedia) {
    const style = getComputedStyle(heroMedia);
    const rect = heroMedia.getBoundingClientRect();
    output.heroMedia = {
      tag: heroMedia.tagName,
      naturalWidth: heroMedia.naturalWidth || null,
      naturalHeight: heroMedia.naturalHeight || null,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      top: Math.round(rect.top + window.scrollY),
      backgroundSize: style.backgroundSize,
      backgroundPosition: style.backgroundPosition,
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
      transform: style.transform,
    };
  }
  return output;
}, { isReference });

console.log(JSON.stringify(metrics, null, 2));
await browser.close();
