/** Light and dark theme: light by default, the choice is remembered, both switches work. */
import { test, expect } from '../support/site';
import { PHONE } from '../data/site-facts';

/** Values that could end up in the browser's storage and must never break the page. */
const BROKEN_SAVED_VALUES = ['<script>', '', 'DARK', 'null', 'light dark'];

test('light is the default', async ({ home }) => {
  await home.open();
  expect(await home.theme.isDark()).toBe(false);
  await expect(home.theme.button('light')).toHaveAttribute('aria-pressed', 'true');
});

test.describe('a visitor whose computer is set to dark mode', () => {
  test.use({ colorScheme: 'dark' });
  test('still gets light first (the site does not follow the computer setting)', async ({ home }) => {
    await home.open();
    expect(await home.theme.isDark()).toBe(false);
  });
});

test('dark is remembered after reload, and switching back is remembered too', async ({ home, page }) => {
  await home.open();
  await home.theme.choose('dark');
  expect(await home.theme.isDark()).toBe(true);
  await page.reload();
  expect(await home.theme.isDark()).toBe(true);
  await home.theme.choose('light');
  await page.reload();
  expect(await home.theme.isDark()).toBe(false);
});

test('the right switch button shows as pressed', async ({ home }) => {
  await home.open();
  await home.theme.choose('dark');
  await expect(home.theme.button('dark')).toHaveAttribute('aria-pressed', 'true');
  await expect(home.theme.button('light')).toHaveAttribute('aria-pressed', 'false');
});

for (const saved of BROKEN_SAVED_VALUES) {
  test(`a broken saved value (${JSON.stringify(saved)}) falls back to light`, async ({ home, page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), saved);
    await home.open();
    expect(await home.theme.isDark()).toBe(false);
  });
}

test('the page colours really change', async ({ home }) => {
  await home.open();
  const light = await home.theme.backgroundColour();
  await home.theme.choose('dark');
  await expect.poll(() => home.theme.backgroundColour()).not.toBe(light);
});

test('choosing the theme that is already active changes nothing', async ({ home }) => {
  await home.open();
  await home.theme.choose('light');
  expect(await home.theme.isDark()).toBe(false);
});

test.describe('on a phone', () => {
  test.use({ viewport: PHONE });
  test('the top bar has its own theme button that switches both ways', async ({ home }) => {
    await home.open();
    await home.theme.topBarIcon.click();
    expect(await home.theme.isDark()).toBe(true);
    await home.theme.topBarIcon.click();
    expect(await home.theme.isDark()).toBe(false);
  });
});
