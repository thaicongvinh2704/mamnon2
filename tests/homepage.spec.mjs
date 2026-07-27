import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('?disablePopup=1');
});

test('renders every required homepage section without horizontal overflow', async ({ page }) => {
  await expect(page.locator('.site-header')).toBeVisible();
  await expect(page.locator('.hero')).toBeVisible();
  await expect(page.locator('.welcome')).toBeVisible();
  await expect(page.locator('.benefits')).toBeVisible();
  await expect(page.locator('.about')).toBeVisible();
  await expect(page.locator('.videos')).toBeVisible();
  await expect(page.locator('.facilities')).toBeVisible();
  await expect(page.locator('.classes')).toBeVisible();
  await expect(page.locator('.testimonials')).toBeVisible();
  await expect(page.locator('.gallery')).toBeVisible();
  await expect(page.locator('.news')).toBeVisible();
  await expect(page.locator('.site-footer')).toBeVisible();
  const widths = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
});

test('mobile menu opens and closes by button, outside click, and Escape', async ({ page }) => {
  const toggle = page.locator('.menu-toggle');
  const menu = page.locator('#mobile-menu');
  await toggle.click();
  await expect(menu).toHaveClass(/is-open/);
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveClass(/is-open/);
  await toggle.click();
  await page.locator('.mobile-menu-backdrop').click({ position: { x: 300, y: 300 } });
  await expect(menu).not.toHaveClass(/is-open/);
});

test('all facility tabs update ARIA and panels', async ({ page }) => {
  const tabs = page.locator('[data-facility-tab]');
  await expect(tabs).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    await tabs.nth(index).click();
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator(`#facility-panel-${index}`)).toBeVisible();
  }
});

test('gallery lightbox opens and closes with Escape', async ({ page }) => {
  const trigger = page.locator('[data-lightbox-src]').first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.locator('#gallery-lightbox')).toHaveClass(/is-open/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#gallery-lightbox')).not.toHaveClass(/is-open/);
});

test('sticky header and scroll-top work on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect(page.locator('.site-header')).toHaveClass(/is-sticky/);
  await expect(page.locator('.scroll-top')).toHaveClass(/is-visible/);
  await page.locator('.scroll-top').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
});

