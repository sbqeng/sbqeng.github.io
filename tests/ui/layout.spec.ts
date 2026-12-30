/** Page layout: sidebar (fits windows 600px tall and up), banner shape, and no sideways scrolling at common sizes. */
import { test, expect } from '../support/site';
import { testEach } from '../support/test-each';
import { SECTION_IDS } from '../support/sections';
import { SIDEBAR_WINDOW_HEIGHTS, BANNER_WINDOWS, SCREEN_WIDTHS, PHONE, TABLET } from '../data/site-facts';

const MIN_BANNER_HEIGHT = 430;
const MAX_BANNER_WIDTH_TO_HEIGHT = 2.6; // wider than this looks flat
const MIN_GAP_BETWEEN_SWITCH_AND_PHOTO = 8;
const MIN_SPACE_BELOW_SECTION = 24;

test.describe('sidebar', () => {
  testEach(SIDEBAR_WINDOW_HEIGHTS, (height) => {
    test(`has no scrollbar of its own when the window is ${height}px tall`, async ({ home, page }) => {
      await page.setViewportSize({ width: 1440, height });
      await home.open();
      const { scroll, client } = await home.menu.sidebar.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  });

  test('keeps the theme switch clear of the photo', async ({ home, page }) => {
    await home.open();
    const gap = await page.evaluate(() => {
      const pill = document.querySelector('#header .theme-switch')!.getBoundingClientRect();
      const photo = document.querySelector('#header .avatar img')!.getBoundingClientRect();
      return photo.top - pill.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(MIN_GAP_BETWEEN_SWITCH_AND_PHOTO);
  });
});

test.describe('top banner shape', () => {
  test('has square corners', async ({ home }) => {
    await home.open();
    const corners = await home.hero.root.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius];
    });
    expect(corners).toEqual(['0px', '0px', '0px', '0px']);
  });

  testEach(BANNER_WINDOWS, ([width, height]) => {
    test(`is tall enough, and not flat, in a ${width}x${height} window`, async ({ home, page }) => {
      await page.setViewportSize({ width, height });
      await home.open();
      const box = await home.hero.root.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(MIN_BANNER_HEIGHT);
      expect(box!.width / box!.height).toBeLessThan(MAX_BANNER_WIDTH_TO_HEIGHT);
    });
  });

  test('fills the full width of the content area', async ({ home, page }) => {
    await home.open();
    const [hero, main] = await Promise.all([home.hero.root.boundingBox(), page.locator('#main').boundingBox()]);
    expect(Math.round(hero!.width)).toBe(Math.round(main!.width));
  });
});

test.describe('no sideways scrolling', () => {
  testEach(SCREEN_WIDTHS, (width) => {
    test(`at ${width}px wide`, async ({ home, page }) => {
      await page.setViewportSize({ width, height: 800 });
      await home.open();
      const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflows).toBe(false);
    });
  });
});

test.describe('space under each section on a phone', () => {
  testEach(SECTION_IDS, (sectionId) => {
    test(`${sectionId} does not touch what comes after it`, async ({ home, page }) => {
      await page.setViewportSize(PHONE);
      await home.open();
      expect(await home.spaceBelowContent(sectionId)).toBeGreaterThanOrEqual(MIN_SPACE_BELOW_SECTION);
    });
  });
});

test.describe('side menu or top bar', () => {
  test('desktop shows the sidebar and hides the top bar', async ({ home }) => {
    await home.open();
    await expect(home.menu.sidebar).toBeInViewport();
    await expect(home.menu.topBar).toBeHidden();
  });

  test('tablet shows the top bar and hides the sidebar', async ({ home, page }) => {
    await page.setViewportSize(TABLET);
    await home.open();
    await expect(home.menu.topBar).toBeVisible();
    await expect(home.menu.sidebar).not.toBeInViewport();
  });
});
