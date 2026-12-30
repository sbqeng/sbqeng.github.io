/** The top banner: five services, a "Talk to me" button, and clicking. (Timing is in carousels.spec.ts.) */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import { PHONE, SCREEN_WIDTHS } from '../data/site-facts';
import type { HeroData } from '../data/types';

const { services, topics, toolboxes, talkToMeLink } = readTestData<HeroData>('hero');
const [first, second] = services;
const cards = services.map((service) => service.card);
const headlines = services.map((service) => service.headline);

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** The first service is the one the owner most wants to be hired for. */
test('starts on the first service', async ({ heroActions }) => {
  await test.step('The first card is in front, with its headline', async () => {
    await heroActions.checkFrontCard(first.card);
    await heroActions.checkHeadline(first.headline);
  });
});

/** A missing card or dot would hide a service from the visitor. */
test('has five services, five dots, and exactly one front card', async ({ heroActions }) => {
  await test.step('Every service has its card, dot and headline', async () => {
    await heroActions.checkCards(cards);
    await heroActions.checkAllHeadlines(headlines);
  });

  await test.step('Only one card is in front', async () => {
    await heroActions.checkOneCardInFront();
  });
});

/** These are the words a client searches for. */
test('mentions the topics the owner asked for', async ({ heroActions }) => {
  await test.step('Every topic is in the banner', async () => {
    await heroActions.checkTopics(topics);
  });
});

/** The owner chose the tools on these cards. */
testEach(toolboxes, ({ card, tools }) => {
  test(`the "${card}" card lists its whole toolbox`, async ({ heroActions }) => {
    await test.step('Bring the card to the front', async () => {
      await heroActions.showCard(card);
      await heroActions.checkFrontCard(card);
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
        await heroActions.checkEveryCardFits(cards);
      });
    });
  });
});

/** This is how a client gets in touch, and the website stays open behind it. */
test('"Talk to me" is one button that opens LinkedIn in a new tab', async ({ heroActions }) => {
  await test.step('The button leads to LinkedIn', async () => {
    await heroActions.checkTalkToMe(talkToMeLink);
  });

  await test.step('It opens in a new tab', async () => {
    await heroActions.checkTalkToMeOpensNewTab();
  });
});

test.describe('clicking', () => {
  /** A visitor can go straight to a service without waiting for it. */
  test('a dot shows that service', async ({ heroActions }) => {
    await test.step('Click the dot of the second service', async () => {
      await heroActions.showCard(second.card);
    });

    await test.step('Its card and headline are shown', async () => {
      await heroActions.checkFrontCard(second.card);
      await heroActions.checkHeadline(second.headline);
    });
  });

  /** The cards look like a pile, so people click the one they want to read. */
  test('a card behind the front one brings it forward', async ({ heroActions }) => {
    await test.step('Click the next card in the pile', async () => {
      await heroActions.clickNextCard();
    });

    await test.step('It is in front now', async () => {
      await heroActions.checkFrontCard(second.card);
    });
  });

  /** Going backwards never follows the order of the automatic rotation. */
  test('every dot works, going backwards, and the first dot returns to the start', async ({ heroActions }) => {
    await test.step('Click every dot, from the last to the first', async () => {
      await heroActions.clickEveryDotBackwards(cards);
    });

    await test.step('The first card is back in front', async () => {
      await heroActions.checkFrontCard(first.card);
    });
  });

  /** An extra click must not move the cards or leave none in front. */
  test('clicking the dot that is already shown changes nothing', async ({ heroActions }) => {
    await test.step('Click the dot of the first service', async () => {
      await heroActions.showCard(first.card);
    });

    await test.step('The first card is still the only one in front', async () => {
      await heroActions.checkFrontCard(first.card);
      await heroActions.checkOneCardInFront();
    });
  });
});
