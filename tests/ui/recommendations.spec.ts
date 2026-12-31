/** The Recommendations section: quotes with photos, arrows, dots and the keyboard. (Timing is in carousels.spec.ts.) */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import { PHONE } from '../data/site-facts';
import type { CarouselsData, RecommendationsData } from '../data/types';

const {
  total, withoutPhoto, arrows, quotesToOpen, phoneWidths, largestGapBetweenArrows, largestIconOffset,
} = readTestData<RecommendationsData>('recommendations');
const { delays, margin } = readTestData<CarouselsData>('carousels');

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** Every colleague who wrote something must be there. */
test('shows every recommendation, starting at the first', async ({ recommendationsActions }) => {
  await test.step('Every recommendation has a quote and a dot', async () => {
    await recommendationsActions.checkQuotesAndDots(total);
  });

  await test.step('The first one is shown', async () => {
    await recommendationsActions.checkCounter(1, total);
  });
});

/** A face makes a quote believable. */
test('every recommender has a photo, except the ones LinkedIn has none for', async ({ recommendationsActions }) => {
  await test.step('Nobody else is without a photo', async () => {
    await recommendationsActions.checkPeopleWithoutPhoto(withoutPhoto);
  });
});

/** A wrong file name shows an empty frame instead of a face. */
test('every photo file loads (not a broken image)', async ({ recommendationsActions }) => {
  await test.step('Every photo is there', async () => {
    await recommendationsActions.checkPhotosLoad();
  });
});

/** Praise from nobody in particular convinces nobody. */
test('every quote has a name, a role line and text', async ({ recommendationsActions }) => {
  await test.step('Nothing is missing', async () => {
    await recommendationsActions.checkQuotesAreComplete();
  });
});

/** The owner chose the calmer look. */
test('quotes use no quote-mark decoration (the accent bar is enough)', async ({ recommendationsActions }) => {
  await test.step('There are no big quote marks', async () => {
    await recommendationsActions.checkNoDecoration();
  });
});

test.describe('arrows', () => {
  /** A visitor goes back to read a quote again. */
  test('next moves one quote forward and previous moves one back', async ({ recommendationsActions }) => {
    await test.step('Next shows the second quote', async () => {
      await recommendationsActions.goToNext();
      await recommendationsActions.checkCounter(2, total);
    });

    await test.step('Previous shows the first one again', async () => {
      await recommendationsActions.goToPrevious();
      await recommendationsActions.checkCounter(1, total);
    });
  });

  /** The quotes form a circle, so no arrow ever stops working. */
  test('previous on the first quote wraps to the last', async ({ recommendationsActions }) => {
    await test.step('Go back from the first quote', async () => {
      await recommendationsActions.goToPrevious();
    });

    await test.step('The last quote is shown', async () => {
      await recommendationsActions.checkCounter(total, total);
    });
  });

  /** The same circle in the other direction. */
  test('next on the last quote wraps to the first', async ({ recommendationsActions }) => {
    await test.step('Go forward from the last quote', async () => {
      await recommendationsActions.openQuote(total);
      await recommendationsActions.goToNext();
    });

    await test.step('The first quote is shown', async () => {
      await recommendationsActions.checkCounter(1, total);
    });
  });

  /** A skipped quote would only show up after a whole round. */
  test('clicking next once for every quote comes back to the start', async ({ recommendationsActions }) => {
    await test.step('Go through all the quotes', async () => {
      await recommendationsActions.clickNext(total);
    });

    await test.step('The first quote is shown again', async () => {
      await recommendationsActions.checkCounter(1, total);
    });
  });

  /** An icon that is a little off looks careless. */
  testEach(arrows, (arrow) => {
    test(`the "${arrow}" icon sits exactly in the middle of its circle`, async ({ recommendationsActions }) => {
      await test.step('The icon is in the middle', async () => {
        await recommendationsActions.checkIconIsCentred(arrow, largestIconOffset);
      });
    });
  });

  /** On a narrow screen the arrows once moved to the two far ends. */
  testEach(phoneWidths, (width) => {
    test(`the arrows stay side by side at ${width}px wide`, async ({ siteActions, recommendationsActions }) => {
      await test.step('Make the window this wide', async () => {
        await siteActions.resizeWindow(width, PHONE.height);
      });

      await test.step('The arrows are next to each other', async () => {
        await recommendationsActions.checkArrowsSideBySide(largestGapBetweenArrows);
      });
    });
  });

  /** The arrows are pictures, so without a name a blind visitor hears only "button". */
  test('both arrows have a name for screen readers', async ({ recommendationsActions }) => {
    await test.step('Each arrow can be found by its name', async () => {
      await recommendationsActions.checkArrowNames(arrows);
    });
  });
});

/** A dot must work from the first, a middle, and the last position. */
testEach(quotesToOpen, (position) => {
  test(`dot number ${position} jumps to that quote`, async ({ recommendationsActions }) => {
    await test.step('Click the dot', async () => {
      await recommendationsActions.openQuote(position);
    });

    await test.step('Its quote is shown', async () => {
      await recommendationsActions.checkCounter(position, total);
    });
  });
});

/** Some people cannot use a mouse. */
test('the keyboard arrows move between quotes', async ({ recommendationsActions }) => {
  await test.step('The right arrow key shows the second quote', async () => {
    await recommendationsActions.pressKey('ArrowRight');
    await recommendationsActions.checkCounter(2, total);
  });

  await test.step('The left arrow key goes back to the first', async () => {
    await recommendationsActions.pressKey('ArrowLeft');
    await recommendationsActions.checkCounter(1, total);
  });
});

/** Otherwise a blind visitor hears all the quotes in a row. */
test('only one quote is visible to screen readers at a time', async ({ recommendationsActions }) => {
  await test.step('The other quotes are hidden from them', async () => {
    await recommendationsActions.checkOneQuoteForScreenReaders();
  });
});

/** A visitor who has just clicked needs the full time to read the new quote. */
test('a manual click restarts the waiting time before the next automatic move', async ({ siteActions, carouselActions, recommendationsActions }) => {
  await test.step('Wait until the quote is about to change by itself', async () => {
    await carouselActions.openOnScreen('recommendations');
    await carouselActions.waitUntilJustBefore(delays.recommendations, margin);
  });

  await test.step('Click to the second quote and move the mouse away', async () => {
    await recommendationsActions.goToNext();
    await siteActions.moveMouseAway();
  });

  await test.step('It stays for almost the full time', async () => {
    await carouselActions.waitUntilJustBefore(delays.recommendations, margin);
    await recommendationsActions.checkCounter(2, total);
  });

  await test.step('Then the third quote comes by itself', async () => {
    await carouselActions.waitUntilJustAfter(margin);
    await recommendationsActions.checkCounter(3, total);
  });
});
