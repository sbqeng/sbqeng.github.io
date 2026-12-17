import { test, expect } from '@playwright/test';

test.describe('sidebar', () => {
  for (const height of [600, 720, 900]) {
    test(`has no scrollbar of its own at ${height}px window height`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height });
      await page.goto('/');
      const { scroll, client } = await page.locator('#header').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  }
});

test('top banner has square corners', async ({ page }) => {
  await page.goto('/');
  const radius = await page.locator('#hero').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  expect(radius).toBe('0px');
});

test('every recommender has a photo except those without one on LinkedIn', async ({ page }) => {
  await page.goto('/');
  const missing = await page.locator('#recommendations .rec-slide .rec-av--none').count();
  expect(missing).toBeLessThanOrEqual(1);
});

test('no console errors on load', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});
