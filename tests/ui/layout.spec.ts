/** Page layout: sidebar (fits windows 600px tall and up), banner shape, and no sideways scrolling at common screen sizes. */
import { test, expect, openHome } from '../support/site';

test.describe('sidebar', () => {
  for (const height of [600, 720, 780, 900]) {
    test(`has no scrollbar of its own when the window is ${height}px tall`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height });
      await openHome(page);
      const { scroll, client } = await page.locator('#header').evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  }

  test('keeps the theme switch clear of the photo', async ({ page }) => {
    await openHome(page);
    const gap = await page.evaluate(() => {
      const pill = document.querySelector('#header .theme-switch')!.getBoundingClientRect();
      const photo = document.querySelector('#header .avatar img')!.getBoundingClientRect();
      return photo.top - pill.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(8);
  });
});

test.describe('top banner shape', () => {
  test('has square corners', async ({ page }) => {
    await openHome(page);
    const corners = await page.locator('#hero').evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius];
    });
    expect(corners).toEqual(['0px', '0px', '0px', '0px']);
  });

  for (const [width, height] of [[1440, 900], [1512, 860], [1728, 1000]]) {
    test(`is tall enough at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openHome(page);
      const banner = await page.locator('#hero').boundingBox();
      expect(banner!.height).toBeGreaterThanOrEqual(430);
      // Wide screens must not make it look flat: width is at most 2.6 times the height.
      expect(banner!.width / banner!.height).toBeLessThan(2.6);
    });
  }

  test('fills the full width of the content area', async ({ page }) => {
    await openHome(page);
    const [hero, main] = await Promise.all([page.locator('#hero').boundingBox(), page.locator('#main').boundingBox()]);
    expect(Math.round(hero!.width)).toBe(Math.round(main!.width));
  });
});

test.describe('no sideways scrolling', () => {
  for (const width of [360, 390, 768, 820, 1024, 1025, 1280, 1440, 1920]) {
    test(`at ${width}px wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openHome(page);
      const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflows).toBe(false);
    });
  }
});

test.describe('side menu or top bar', () => {
  test('desktop shows the sidebar and hides the top bar', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('#header')).toBeInViewport();
    await expect(page.locator('#titleBar')).toBeHidden();
  });

  test('tablet shows the top bar and hides the sidebar', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 900 });
    await openHome(page);
    await expect(page.locator('#titleBar')).toBeVisible();
    await expect(page.locator('#header')).not.toBeInViewport();
  });
});
