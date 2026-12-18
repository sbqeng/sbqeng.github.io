/**
 * Timing rules shared by every auto-rotating part of the page (top banner, Mission, Recommendations).
 * The same checks run for each one, so a new carousel only needs to be added to the list in tests/pages/carousels.ts.
 * Time is controlled with a fake clock, so nothing here really waits.
 */
import type { Page } from '@playwright/test';
import { test, expect } from '../support/site';
import { CAROUSEL_NAMES, carouselOf } from '../pages/carousels';
import { HomePage } from '../pages/HomePage';

// How far from the exact delay the checks look. Wide enough to ignore the few real milliseconds that pass
// before the clock is paused, narrow enough to notice a delay that is a second too long.
const MARGIN = 700;
const A_LONG_TIME = 60_000;

for (const name of CAROUSEL_NAMES) {
  test.describe(`${name}`, () => {
    test.beforeEach(async ({ page }) => { await page.clock.install(); });

    async function prepare(home: HomePage, page: Page) {
      await home.open();
      const carousel = carouselOf(home, name);
      await carousel.bringOnScreen();
      // From here on only `runFor` moves time, so the checks below are exact and never depend on real waiting.
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));
      return carousel;
    }

    test('does not move before its delay, and moves right after it', async ({ home, page }) => {
      const carousel = await prepare(home, page);
      const before = await carousel.current();
      await page.clock.runFor(carousel.delay - MARGIN);
      expect(await carousel.current()).toBe(before);
      await page.clock.runFor(2 * MARGIN);
      expect(await carousel.current()).not.toBe(before);
    });

    test('comes back to the first item after showing all of them', async ({ home, page }) => {
      const carousel = await prepare(home, page);
      const first = await carousel.current();
      await page.clock.runFor(carousel.delay * carousel.itemCount + MARGIN);
      expect(await carousel.current()).toBe(first);
    });

    test('stops while the mouse is over it', async ({ home, page }) => {
      const carousel = await prepare(home, page);
      const before = await carousel.current();
      await carousel.hover();
      await page.clock.runFor(A_LONG_TIME);
      expect(await carousel.current()).toBe(before);
    });

    test('stops while it is off-screen', async ({ home, page }) => {
      const carousel = await prepare(home, page);
      const before = await carousel.current();
      await carousel.leaveScreen();
      await page.clock.runFor(A_LONG_TIME);
      expect(await carousel.current()).toBe(before);
    });

    test.describe('for visitors who prefer reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });

      test('never moves on its own', async ({ home, page }) => {
        const carousel = await prepare(home, page);
        const before = await carousel.current();
        await page.clock.runFor(A_LONG_TIME);
        expect(await carousel.current()).toBe(before);
      });
    });
  });
}
