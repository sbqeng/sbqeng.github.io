/** The top banner: five services, a "Talk to me" button, and clicking. (Timing is in carousels.spec.ts.) */
import { test, expect } from '../support/site';
import { testEach } from '../support/test-each';
import { HERO_SERVICES, HERO_SERVICE_COUNT, HERO_TOOLBOXES, HERO_TOPICS, OWNER, SCREEN_WIDTHS } from '../data/site-facts';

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

test('mentions the topics the owner asked for', async ({ home }) => {
  const text = await home.hero.text();
  for (const topic of HERO_TOPICS) expect(text, topic).toContain(topic);
});

testEach(HERO_TOOLBOXES.entries(), ([index, tools]) => {
  test(`the "${HERO_SERVICES[index].card}" card lists its whole toolbox`, async ({ home }) => {
    await home.hero.showService(index);
    for (const tool of tools) await expect(home.hero.frontCard, tool).toContainText(tool);
  });
});

test.describe('no card cuts off its text, and the page below does not jump', () => {
  testEach(SCREEN_WIDTHS, (width) => {
    test(`at ${width}px wide`, async ({ home, page }) => {
      await page.setViewportSize({ width, height: 800 });
      const heightAtStart = (await home.hero.root.boundingBox())!.height;
      for (let index = 0; index < HERO_SERVICE_COUNT; index++) {
        await home.hero.showService(index);
        await expect.poll(() => home.hero.frontCardFits(), `card ${index + 1}`).toBe(true);
        expect((await home.hero.root.boundingBox())!.height, `card ${index + 1}`).toBe(heightAtStart);
      }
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

  test('every dot works, going backwards, and the first dot returns to the start', async ({ home }) => {
    for (let index = HERO_SERVICE_COUNT - 1; index >= 0; index--) {
      await home.hero.showService(index);
      await expect(home.hero.dots.nth(index)).toHaveAttribute('aria-current', 'true');
    }
    await expect(home.hero.frontCardTitle).toHaveText(first.card);
  });

  test('clicking the dot that is already shown changes nothing', async ({ home }) => {
    await home.hero.showService(0);
    await expect(home.hero.frontCardTitle).toHaveText(first.card);
    await expect(home.hero.frontCard).toHaveCount(1);
  });
});
