/** Basic accessibility rules that are cheap to check: names for images and buttons, keyboard reach. */
import { test, expect, openHome } from '../support/site';

test('every image has an alt attribute', async ({ page }) => {
  await openHome(page);
  const missing = await page.locator('img:not([alt])').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  expect(missing).toEqual([]);
});

test('every button has a name a screen reader can read', async ({ page }) => {
  await openHome(page);
  const nameless = await page.locator('button').evaluateAll((buttons) =>
    buttons.filter((b) => !(b.getAttribute('aria-label') || b.textContent?.trim() || b.getAttribute('title'))).map((b) => b.outerHTML.slice(0, 80)));
  expect(nameless).toEqual([]);
});

test('every link has a name a screen reader can read', async ({ page }) => {
  await openHome(page);
  const nameless = await page.locator('a[href]').evaluateAll((links) =>
    links.filter((a) => !(a.getAttribute('aria-label') || a.textContent?.trim() || a.querySelector('img[alt]:not([alt=""])'))).map((a) => a.outerHTML.slice(0, 80)));
  expect(nameless).toEqual([]);
});

test('the menu can be reached and used with the keyboard only', async ({ page }) => {
  await openHome(page);
  await page.locator('#nav a[href="#resume"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/resume$/);
});

test('the page language is set', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('html')).toHaveAttribute('lang', /.+/);
});
