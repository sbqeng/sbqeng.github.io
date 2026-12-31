/** The Recommendations section: quotes with photos, arrows, dots and the keyboard. (Timing is in carousels.spec.ts.) */
import { test, expect } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { CarouselsData } from '../data/types';
import { RecommendationsComponent } from '../pages/RecommendationsComponent';
import { RECOMMENDATION_COUNT as TOTAL, RECOMMENDERS_WITHOUT_PHOTO, PHONE, PHONE_WIDTHS } from '../data/site-facts';

const DELAY = readTestData<CarouselsData>('carousels').delays.recommendations;
const MAX_GAP_BETWEEN_ARROWS = 24;

const at = (position: number) => RecommendationsComponent.counterText(position, TOTAL);

test.beforeEach(async ({ home }) => { await home.open(); });

test('shows every recommendation, starting at the first', async ({ home }) => {
  await expect(home.recommendations.slides).toHaveCount(TOTAL);
  await expect(home.recommendations.dots).toHaveCount(TOTAL);
  await expect(home.recommendations.counter).toHaveText(at(1));
});

test('every recommender has a photo, except the ones LinkedIn has none for', async ({ home }) => {
  expect(await home.recommendations.recommendersWithoutPhoto()).toEqual(RECOMMENDERS_WITHOUT_PHOTO);
});

test('every photo file loads (not a broken image)', async ({ home }) => {
  expect(await home.recommendations.brokenImages()).toEqual([]);
});

test('every quote has a name, a role line and text', async ({ home }) => {
  expect(await home.recommendations.incompleteSlideCount()).toBe(0);
});

test('quotes use no quote-mark decoration (the accent bar is enough)', async ({ home }) => {
  await expect(home.recommendations.quotesWithDecoration).toHaveCount(0);
});

test.describe('arrows', () => {
  test('next moves one quote forward and previous moves one back', async ({ home }) => {
    await home.recommendations.nextArrow.click();
    await expect(home.recommendations.counter).toHaveText(at(2));
    await home.recommendations.previousArrow.click();
    await expect(home.recommendations.counter).toHaveText(at(1));
  });

  test('previous on the first quote wraps to the last', async ({ home }) => {
    await home.recommendations.previousArrow.click();
    await expect(home.recommendations.counter).toHaveText(at(TOTAL));
  });

  test('next on the last quote wraps to the first', async ({ home }) => {
    await home.recommendations.dots.nth(TOTAL - 1).click();
    await home.recommendations.nextArrow.click();
    await expect(home.recommendations.counter).toHaveText(at(1));
  });

  /** A skipped quote would only show up after a whole round. */
  test('clicking next once for every quote comes back to the start', async ({ recommendationsActions }) => {
    await test.step('Go through all the quotes', async () => {
      await recommendationsActions.clickNext(TOTAL);
    });

    await test.step('The first quote is shown again', async () => {
      await recommendationsActions.checkCounter(1, TOTAL);
    });
  });

  testEach(['previousArrow', 'nextArrow'] as const, (side) => {
    test(`the ${side} icon sits exactly in the middle of its circle`, async ({ home }) => {
      const [x, y] = await home.recommendations.arrowOffset(home.recommendations[side]);
      expect(Math.abs(x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(y)).toBeLessThanOrEqual(0.5);
    });
  });

  testEach(PHONE_WIDTHS, (width) => {
    test(`the arrows stay side by side at ${width}px wide`, async ({ home, page }) => {
      await page.setViewportSize({ width, height: PHONE.height });
      expect(await home.recommendations.gapBetweenArrows()).toBeLessThanOrEqual(MAX_GAP_BETWEEN_ARROWS);
    });
  });

  test('both arrows have a name for screen readers', async ({ home, page }) => {
    await expect(page.getByRole('button', { name: 'Previous recommendation' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next recommendation' })).toBeVisible();
  });
});

// A dot must work from the first, a middle, and the last position.
testEach([1, 10, TOTAL], (position) => {
  test(`dot number ${position} jumps to that quote`, async ({ home }) => {
    await home.recommendations.dots.nth(position - 1).click();
    await expect(home.recommendations.counter).toHaveText(at(position));
  });
});

test('the keyboard arrows move between quotes', async ({ home, page }) => {
  await home.recommendations.nextArrow.focus();
  await page.keyboard.press('ArrowRight');
  await expect(home.recommendations.counter).toHaveText(at(2));
  await page.keyboard.press('ArrowLeft');
  await expect(home.recommendations.counter).toHaveText(at(1));
});

test('only one quote is visible to screen readers at a time', async ({ home }) => {
  await expect(home.recommendations.slidesVisibleToScreenReaders).toHaveCount(1);
});

test('a manual click restarts the waiting time before the next automatic move', async ({ home, page }) => {
  // This test needs its own fake clock, installed before the page starts.
  await page.clock.install();
  await home.open();
  await home.scrollTo(home.recommendations.card);
  await home.waitForVisibility('#recommendations', true);
  await home.freezeClock();
  await page.clock.runFor(DELAY - 1000);
  await home.recommendations.nextArrow.click();
  await page.mouse.move(0, 0);
  await page.clock.runFor(DELAY - 1000);
  await expect(home.recommendations.counter).toHaveText(at(2)); // not yet 3: the click restarted the wait
});
