/** The Recommendations section: 20 quotes with photos, arrows, dots, keyboard, and an auto-advance that pauses. */
import { test, expect, openHome, bringIntoView, waitForVisibility } from '../support/site';

const TOTAL = 20;
/** People whose LinkedIn profile has no photo at all. Everyone else must show a real photo. */
const WITHOUT_PHOTO = ['Felipe Lima'];

const counter = (page: import('@playwright/test').Page) => page.locator('#recommendations .rec-count');

test('shows 20 recommendations, starting at 01', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#recommendations .rec-slide')).toHaveCount(TOTAL);
  await expect(page.locator('#recommendations .rec-dots button')).toHaveCount(TOTAL);
  await expect(counter(page)).toHaveText('01 / 20');
});

test('every recommender has a photo, except the ones LinkedIn has none for', async ({ page }) => {
  await openHome(page);
  const withoutPhoto = await page.locator('#recommendations .rec-slide').evaluateAll((slides) =>
    slides.filter((s) => !s.querySelector('img.rec-av')).map((s) => s.querySelector('.rec-name')?.textContent));
  expect(withoutPhoto).toEqual(WITHOUT_PHOTO);
});

test('every photo file loads (not a broken image)', async ({ page }) => {
  await openHome(page);
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => i.removeAttribute('loading')));
  await page.waitForLoadState('networkidle');
  const broken = await page.locator('#recommendations img').evaluateAll((imgs) =>
    (imgs as HTMLImageElement[]).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
  expect(broken).toEqual([]);
});

test('every quote has a name, a role line and text', async ({ page }) => {
  await openHome(page);
  const incomplete = await page.locator('#recommendations .rec-slide').evaluateAll((slides) =>
    slides.filter((s) => !s.querySelector('.rec-name')?.textContent?.trim() || !s.querySelector('.rec-meta')?.textContent?.trim() || !s.querySelector('.rec-quote')?.textContent?.trim()).length);
  expect(incomplete).toBe(0);
});

test('quotes use no quote-mark decoration (the accent bar is enough)', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#recommendations .rec-quote .q')).toHaveCount(0);
});

test.describe('arrows', () => {
  test('next and previous move one quote and wrap around', async ({ page }) => {
    await openHome(page);
    await page.locator('#recommendations .rec-btn.next').click();
    await expect(counter(page)).toHaveText('02 / 20');
    await page.locator('#recommendations .rec-btn.prev').click();
    await page.locator('#recommendations .rec-btn.prev').click();
    await expect(counter(page)).toHaveText('20 / 20');
    await page.locator('#recommendations .rec-btn.next').click();
    await expect(counter(page)).toHaveText('01 / 20');
  });

  test('the arrow icons sit exactly in the middle of their circles', async ({ page }) => {
    await openHome(page);
    for (const side of ['prev', 'next']) {
      const offset = await page.locator(`#recommendations .rec-btn.${side}`).evaluate((button) => {
        const b = button.getBoundingClientRect();
        const i = button.querySelector('svg')!.getBoundingClientRect();
        return [i.x + i.width / 2 - (b.x + b.width / 2), i.y + i.height / 2 - (b.y + b.height / 2)];
      });
      expect(Math.abs(offset[0])).toBeLessThanOrEqual(0.5);
      expect(Math.abs(offset[1])).toBeLessThanOrEqual(0.5);
    }
  });

  test('both arrows have a name for screen readers', async ({ page }) => {
    await openHome(page);
    await expect(page.getByRole('button', { name: 'Previous recommendation' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next recommendation' })).toBeVisible();
  });
});

test('a dot jumps to that quote', async ({ page }) => {
  await openHome(page);
  await page.locator('#recommendations .rec-dots button').nth(9).click();
  await expect(counter(page)).toHaveText('10 / 20');
});

test('the keyboard arrows move between quotes', async ({ page }) => {
  await openHome(page);
  await page.locator('#recommendations .rec-btn.next').focus();
  await page.keyboard.press('ArrowRight');
  await expect(counter(page)).toHaveText('02 / 20');
  await page.keyboard.press('ArrowLeft');
  await expect(counter(page)).toHaveText('01 / 20');
});

test('only one quote is visible to screen readers at a time', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#recommendations .rec-slide[aria-hidden="false"]')).toHaveCount(1);
});

test.describe('auto-advance (with a fake clock)', () => {
  test.beforeEach(async ({ page }) => { await page.clock.install(); });

  test('moves on after 8 seconds', async ({ page }) => {
    await openHome(page);
    await bringIntoView(page.locator('#recommendations .rec-card'));
    await waitForVisibility(page, '#recommendations', true);
    await page.clock.runFor(8500);
    await expect(counter(page)).toHaveText('02 / 20');
  });

  test('does not move while the section is off-screen', async ({ page }) => {
    await openHome(page);
    await page.clock.runFor(60_000);
    await expect(counter(page)).toHaveText('01 / 20');
  });

  test('stops while the mouse is over the card', async ({ page }) => {
    await openHome(page);
    await bringIntoView(page.locator('#recommendations .rec-card'));
    await waitForVisibility(page, '#recommendations', true);
    await page.locator('#recommendations .rec-card').hover();
    await page.clock.runFor(60_000);
    await expect(counter(page)).toHaveText('01 / 20');
  });

  test('a manual click restarts the 8 second wait', async ({ page }) => {
    await openHome(page);
    await bringIntoView(page.locator('#recommendations .rec-card'));
    await waitForVisibility(page, '#recommendations', true);
    await page.clock.runFor(7000);
    await page.locator('#recommendations .rec-btn.next').click();
    await page.mouse.move(0, 0);
    await page.clock.runFor(7000);
    await expect(counter(page)).toHaveText('02 / 20');
  });
});

test.describe('for visitors who prefer reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('never advances on its own', async ({ page }) => {
    await page.clock.install();
    await openHome(page);
    await bringIntoView(page.locator('#recommendations .rec-card'));
    await waitForVisibility(page, '#recommendations', true);
    await page.clock.runFor(60_000);
    await expect(counter(page)).toHaveText('01 / 20');
  });
});
