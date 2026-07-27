import { chromium } from '@playwright/test';

const width = Number(process.argv[2] || 768);
const height = Number(process.argv[3] || 1024);
const focus = process.argv[4] || '';
const kind = process.argv[5] || 'reference';
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({ headless: true, executablePath: chrome });
const page = await browser.newPage({ viewport: { width, height } });

const targetUrl = kind === 'local'
  ? 'http://localhost/mamnon2/?disablePopup=1&visualTest=1'
  : 'https://www.anhduonggec.com.vn/';

await page.goto(targetUrl, {
  waitUntil: 'domcontentloaded',
  timeout: 30_000,
});
await page.evaluate(async () => {
  document.querySelectorAll('img').forEach((image) => {
    image.loading = 'eager';
  });
  await document.fonts.ready;
  window.scrollTo(0, document.documentElement.scrollHeight);
  await new Promise((resolve) => setTimeout(resolve, 800));
  window.scrollTo(0, 0);
});

const result = await page.evaluate(() => {
  const describe = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      tag: element.tagName.toLowerCase(),
      id: element.id,
      className: typeof element.className === 'string' ? element.className : '',
      text: element.matches('img') ? element.alt : element.textContent.trim().replace(/\s+/g, ' ').slice(0, 100),
      src: element.matches('img') ? element.currentSrc || element.src : undefined,
      naturalWidth: element.matches('img') ? element.naturalWidth : undefined,
      naturalHeight: element.matches('img') ? element.naturalHeight : undefined,
      x: Math.round(rect.x),
      y: Math.round(rect.y + window.scrollY),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      precise: {
        x: Number(rect.x.toFixed(3)),
        y: Number((rect.y + window.scrollY).toFixed(3)),
        width: Number(rect.width.toFixed(3)),
        height: Number(rect.height.toFixed(3)),
      },
      display: style.display,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      lineHeight: style.lineHeight,
      marginTop: style.marginTop,
      marginBottom: style.marginBottom,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      objectFit: style.objectFit,
      objectPosition: style.objectPosition,
      backgroundImage: style.backgroundImage,
      backgroundColor: style.backgroundColor,
      backgroundSize: style.backgroundSize,
      backgroundPosition: style.backgroundPosition,
      border: style.border,
      gridTemplateColumns: style.gridTemplateColumns,
    };
  };

  const output = {
    stylesheets: Array.from(document.styleSheets).map((sheet) => sheet.href).filter(Boolean),
    sections: Array.from(document.querySelectorAll('header, main > *, section, footer'))
      .filter((element) => element.getBoundingClientRect().height > 20)
      .map(describe),
    headings: Array.from(document.querySelectorAll('h1,h2,h3')).map((heading) => ({
      ...describe(heading),
      ancestors: [heading.parentElement, heading.parentElement?.parentElement, heading.parentElement?.parentElement?.parentElement]
        .filter(Boolean)
        .map(describe),
    })),
    paragraphs: Array.from(document.querySelectorAll('p')).map((paragraph) => ({
      ...describe(paragraph),
      ancestors: [paragraph.parentElement, paragraph.parentElement?.parentElement, paragraph.parentElement?.parentElement?.parentElement]
        .filter(Boolean)
        .map(describe),
    })),
    buttons: Array.from(document.querySelectorAll('button, [role="tab"]')).map(describe),
    facilityShell: Array.from(document.querySelectorAll('.tab-content, .tab-pane, .facility-panels')).map(describe),
    facilityTabs: Array.from(document.querySelectorAll('.nav-tabs .nav-link, .facility-tabs button')).map(describe),
    galleryItems: Array.from(document.querySelectorAll('.gallery-ms img, .gallery-item > img')).map(describe),
    videoItems: Array.from(document.querySelectorAll('iframe'))
      .filter((frame) => frame.src.includes('youtube'))
      .map((frame) => ({
        ...describe(frame),
        ancestors: [frame.parentElement, frame.parentElement?.parentElement]
          .filter(Boolean)
          .map(describe),
      })),
    heroCaptions: Array.from(document.querySelectorAll('.tp-caption, .hero-copy > *'))
      .filter((item) => item.getBoundingClientRect().width > 0)
      .map(describe),
    heroSlides: Array.from(document.querySelectorAll('.tp-bgimg, .hero-slide'))
      .filter((item) => item.getBoundingClientRect().width > 0)
      .map(describe),
    images: Array.from(document.querySelectorAll('img'))
      .filter((image) => image.getBoundingClientRect().width > 250)
      .map((image) => ({
        ...describe(image),
        ancestors: [image.parentElement, image.parentElement?.parentElement, image.parentElement?.parentElement?.parentElement]
          .filter(Boolean)
          .map(describe),
      })),
  };
  return output;
});

const focusedResult = focus === 'styles'
  ? { stylesheets: result.stylesheets }
  : focus === 'gallery-layout'
    ? { galleryItems: result.galleryItems }
  : focus === 'video-layout'
    ? { videoItems: result.videoItems }
  : focus === 'hero-layout'
    ? { heroCaptions: result.heroCaptions, heroSlides: result.heroSlides }
  : focus === 'facility-shell'
    ? { facilityShell: result.facilityShell, facilityTabs: result.facilityTabs }
  : focus
  ? {
      headings: result.headings.filter((item) => item.text.toLocaleLowerCase('vi').includes(focus.toLocaleLowerCase('vi'))),
      paragraphs: result.paragraphs.filter((item) => item.text.toLocaleLowerCase('vi').includes(focus.toLocaleLowerCase('vi'))),
      buttons: result.buttons.filter((item) => item.text.toLocaleLowerCase('vi').includes(focus.toLocaleLowerCase('vi'))),
      images: result.images.filter((item) => item.text.toLocaleLowerCase('vi').includes(focus.toLocaleLowerCase('vi'))),
    }
  : result;

console.log(JSON.stringify(focusedResult, null, 2));
await browser.close();
