/** Light and dark theme: light by default, the choice is remembered, both switches work. */
import { test, expect, openHome } from '../support/site';

const isDark = (page: import('@playwright/test').Page) => page.locator('html').getAttribute('data-theme').then((v) => v === 'dark');

test('light is the default', async ({ page }) => {
  await openHome(page);
  expect(await isDark(page)).toBe(false);
  await expect(page.locator('[data-theme-set="light"]')).toHaveAttribute('aria-pressed', 'true');
});

test.describe('a visitor whose computer is set to dark mode', () => {
  test.use({ colorScheme: 'dark' });
  test('still gets light first (the site does not follow the computer setting)', async ({ page }) => {
    await openHome(page);
    expect(await isDark(page)).toBe(false);
  });
});

test('dark is remembered after reload, and switching back is remembered too', async ({ page }) => {
  await openHome(page);
  await page.locator('[data-theme-set="dark"]').click();
  expect(await isDark(page)).toBe(true);
  await page.reload();
  expect(await isDark(page)).toBe(true);
  await page.locator('[data-theme-set="light"]').click();
  await page.reload();
  expect(await isDark(page)).toBe(false);
});

test('the right switch button shows as pressed', async ({ page }) => {
  await openHome(page);
  await page.locator('[data-theme-set="dark"]').click();
  await expect(page.locator('[data-theme-set="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-theme-set="light"]')).toHaveAttribute('aria-pressed', 'false');
});

test('a broken saved value falls back to light', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', '<script>'));
  await openHome(page);
  expect(await isDark(page)).toBe(false);
});

test('the page colours really change', async ({ page }) => {
  await openHome(page);
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator('[data-theme-set="dark"]').click();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('#wrapper')!).backgroundColor)).not.toBe(light);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } });
  test('the top bar has its own theme button', async ({ page }) => {
    await openHome(page);
    await page.locator('#titleBar .theme-icon').click();
    expect(await isDark(page)).toBe(true);
    await page.locator('#titleBar .theme-icon').click();
    expect(await isDark(page)).toBe(false);
  });
});
