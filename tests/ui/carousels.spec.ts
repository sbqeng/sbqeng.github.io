/**
 * Timing rules shared by every auto-rotating part of the page (top banner, Mission, Projects, Recommendations).
 * The same checks run for each one, so a new carousel only needs a delay in carousels.yaml and an entry in tests/pages/carousels.ts.
 */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { CarouselsData } from '../data/types';

const { delays, margin, turnsWithoutMoving } = readTestData<CarouselsData>('carousels');

testEach(Object.entries(delays), ([name, delay]) => {
  test.describe(`${name}`, () => {
    test.beforeEach(async ({ carouselActions }) => {
      await carouselActions.openOnScreen(name);
    });

    /** Too fast, and nobody can finish reading. Too slow, and nobody sees that there is more. */
    test('does not move before its delay, and moves right after it', async ({ carouselActions }) => {
      await test.step('Just before the delay it has not moved', async () => {
        await carouselActions.waitUntilJustBefore(delay, margin);
        await carouselActions.checkItemFromStart(name);
      });

      await test.step('Right after the delay it shows something else', async () => {
        await carouselActions.waitUntilJustAfter(margin);
        await carouselActions.checkAnotherItem(name);
      });
    });

    /** After the last item there must not be an empty one. */
    test('comes back to the first item after showing all of them', async ({ carouselActions }) => {
      await test.step('Wait until every item was shown', async () => {
        await carouselActions.waitForWholeRound(name, delay, margin);
      });

      await test.step('The first item is back', async () => {
        await carouselActions.checkItemFromStart(name);
      });
    });

    /** A visitor who points at something is reading it. */
    test('stops while the mouse is over it', async ({ carouselActions }) => {
      await test.step('Point at it', async () => {
        await carouselActions.moveMouseOver(name);
      });

      await test.step('It does not move for a long time', async () => {
        await carouselActions.checkStaysStill(name, delay, turnsWithoutMoving);
      });
    });

    /** A visitor who scrolls back finds what they were reading. */
    test('stops while it is off-screen', async ({ carouselActions }) => {
      await test.step('Scroll away', async () => {
        await carouselActions.scrollAwayFrom(name);
      });

      await test.step('It does not move for a long time', async () => {
        await carouselActions.checkStaysStill(name, delay, turnsWithoutMoving);
      });
    });

    test.describe('for visitors who prefer reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });

      /** Movement makes some people feel sick, so they switch it off in their computer. */
      test('never moves on its own', async ({ carouselActions }) => {
        await test.step('It does not move for a long time', async () => {
          await carouselActions.checkStaysStill(name, delay, turnsWithoutMoving);
        });
      });
    });
  });
});
