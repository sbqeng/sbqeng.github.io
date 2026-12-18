/** Basic accessibility rules that are cheap to check: names for images, buttons and links, and keyboard use. */
import { test, expect } from '../support/site';

test.beforeEach(async ({ home }) => { await home.open(); });

test('every image has an alt attribute', async ({ page }) => {
  const missing = await page.locator('img:not([alt])').evaluateAll((images) => images.map((i) => i.getAttribute('src')));
  expect(missing).toEqual([]);
});

test('every button has a name a screen reader can read', async ({ page }) => {
  const nameless = await page.locator('button').evaluateAll((buttons) =>
    buttons.filter((b) => !(b.getAttribute('aria-label') || b.textContent?.trim() || b.getAttribute('title')))
      .map((b) => b.outerHTML.slice(0, 80)));
  expect(nameless).toEqual([]);
});

test('every link has a name a screen reader can read', async ({ page }) => {
  const nameless = await page.locator('a[href]').evaluateAll((links) =>
    links.filter((a) => !(a.getAttribute('aria-label') || a.textContent?.trim() || a.querySelector('img[alt]:not([alt=""])')))
      .map((a) => a.outerHTML.slice(0, 80)));
  expect(nameless).toEqual([]);
});

test('the menu can be reached and used with the keyboard only', async ({ home, page }) => {
  await home.menu.link('resume').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/resume$/);
});

test('the page language is set', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', /.+/);
});
