/** The top banner: five services, a "Talk to me" button, and clicking. (Timing is in carousels.spec.ts.) */
import { test, expect } from '../support/site';
import { testEach } from '../support/test-each';
import { HERO_SERVICES, HERO_SERVICE_COUNT, HERO_TOOLBOXES, HERO_TOPICS, OWNER, PHONE, SCREEN_WIDTHS } from '../data/site-facts';

const [first, second] = HERO_SERVICES;

test.beforeEach(async ({ home }) => { await home.open(); });

test('starts on the first service', async ({ home }) => {
  await expect(home.hero.frontCardTitle).toHaveText(first.card);
  await expect(home.hero.headline).toHaveText(first.headline);
});

test('has five services, five dots, and exactly one front card', async ({ home }) => {
  await expect(home.hero.cards).toHaveCount(HERO_SERVICE_COUNT);
  await expect(home.hero.dots).toHaveCount(HERO_SERVICE_COUNT);
  await expect(home.hero.frontCard).toHaveCount(1);
  await expect(home.hero.activeDot).toHaveCount(1);
});

/** These are the words a client searches for. */
test('mentions the topics the owner asked for', async ({ heroActions }) => {
  await test.step('Every topic is in the banner', async () => {
    await heroActions.checkTopics(HERO_TOPICS);
  });
});

/** The owner chose the tools on these cards. */
testEach(HERO_TOOLBOXES, ({ card, tools }) => {
  test(`the "${card.title}" card lists its whole toolbox`, async ({ heroActions }) => {
    await test.step('Bring the card to the front', async () => {
      await heroActions.showCard(card.number);
      await heroActions.checkFrontCard(card.title);
    });

    await test.step('Every tool is on it', async () => {
      await heroActions.checkFrontCardLists(tools);
    });
  });
});

test.describe('no card cuts off its text, and the page below does not jump', () => {
  testEach(SCREEN_WIDTHS, (width) => {
    /** Each width breaks the text into lines in another way. */
    test(`at ${width}px wide`, async ({ siteActions, heroActions }) => {
      await test.step('Make the window this wide', async () => {
        await siteActions.resizeWindow(width, PHONE.height);
      });

      await test.step('Every card fits', async () => {
        await heroActions.checkEveryCardFits(HERO_SERVICE_COUNT);
      });
    });
  });
});

test('"Talk to me" is one button that opens LinkedIn in a new tab', async ({ home }) => {
  await expect(home.hero.talkToMe).toHaveCount(1);
  await expect(home.hero.talkToMe).toHaveAttribute('href', OWNER.linkedIn);
  await expect(home.hero.talkToMe).toHaveAttribute('target', '_blank');
  await expect(home.hero.talkToMe).toHaveAttribute('rel', /noopener/);
});

test.describe('clicking', () => {
  test('a dot shows that service', async ({ home }) => {
    await home.hero.showService(1);
    await expect(home.hero.frontCardTitle).toHaveText(second.card);
    await expect(home.hero.headline).toHaveText(second.headline);
  });

  test('a card behind the front one brings it forward', async ({ home }) => {
    await home.hero.bringForward(1);
    await expect(home.hero.frontCardTitle).toHaveText(second.card);
  });

  /** Going backwards never follows the order of the automatic rotation. */
  test('every dot works, going backwards, and the first dot returns to the start', async ({ heroActions }) => {
    await test.step('Click every dot, from the last to the first', async () => {
      await heroActions.clickEveryDotBackwards(HERO_SERVICE_COUNT);
    });

    await test.step('The first card is back in front', async () => {
      await heroActions.checkFrontCard(first.card);
    });
  });

  test('clicking the dot that is already shown changes nothing', async ({ home }) => {
    await home.hero.showService(0);
    await expect(home.hero.frontCardTitle).toHaveText(first.card);
    await expect(home.hero.frontCard).toHaveCount(1);
  });
});
