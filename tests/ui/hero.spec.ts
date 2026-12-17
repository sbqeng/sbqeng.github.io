/** The top banner: five services, a "Talk to me" button, and an auto-rotation that behaves politely. */
import { test, expect, openHome, waitForVisibility } from '../support/site';

const FIRST = { card: 'Frameworks from scratch', headline: 'Test automation that scales with your product' };
const SECOND = { card: 'AI & LLM quality', headline: 'Quality gates for AI products' };

test('starts on the first service', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  await expect(page.locator('.hero-heads h1.on')).toHaveText(FIRST.headline);
});

test('has five services, five dots, and exactly one front card', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('.hero-card')).toHaveCount(5);
  await expect(page.locator('.hero-dots button')).toHaveCount(5);
  await expect(page.locator('.hero-card[data-pos="0"]')).toHaveCount(1);
  await expect(page.locator('.hero-dots button.on')).toHaveCount(1);
});

test('mentions mobile testing, databases and vector databases (things we agreed to include)', async ({ page }) => {
  await openHome(page);
  const text = await page.locator('#hero').evaluate((el) => el.textContent ?? '');
  for (const word of ['Appium', 'MongoDB', 'PostgreSQL', 'MySQL', 'Vector DBs', 'FIX API', 'Jenkins']) {
    expect(text).toContain(word);
  }
});

test('"Talk to me" is one button that opens LinkedIn in a new tab', async ({ page }) => {
  await openHome(page);
  const button = page.getByRole('link', { name: /Talk to me/ });
  await expect(button).toHaveCount(1);
  await expect(button).toHaveAttribute('href', 'https://www.linkedin.com/in/sviatoslavbordovskyi/');
  await expect(button).toHaveAttribute('target', '_blank');
  await expect(button).toHaveAttribute('rel', /noopener/);
});

test.describe('clicking', () => {
  test('a dot shows that service', async ({ page }) => {
    await openHome(page);
    await page.locator('.hero-dots button').nth(1).click();
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(SECOND.card);
    await expect(page.locator('.hero-heads h1.on')).toHaveText(SECOND.headline);
  });

  test('a card behind the front one brings it forward', async ({ page }) => {
    await openHome(page);
    await page.locator('.hero-card[data-pos="1"]').click();
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(SECOND.card);
  });

  test('every dot works, and the first dot goes back', async ({ page }) => {
    await openHome(page);
    for (let i = 4; i >= 0; i--) {
      await page.locator('.hero-dots button').nth(i).click();
      await expect(page.locator('.hero-dots button').nth(i)).toHaveAttribute('aria-current', 'true');
    }
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  });
});

test.describe('auto-rotation (with a fake clock)', () => {
  test.beforeEach(async ({ page }) => { await page.clock.install(); });

  test('moves on after 10 seconds, not before', async ({ page }) => {
    await openHome(page);
    await page.clock.runFor(9000);
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
    await page.clock.runFor(1500);
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(SECOND.card);
  });

  test('comes back to the first service after all five', async ({ page }) => {
    await openHome(page);
    await page.clock.runFor(50_500);
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  });

  test('stops while the mouse is over the banner', async ({ page }) => {
    await openHome(page);
    await page.locator('#hero').hover();
    await page.clock.runFor(60_000);
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  });

  test('stops while the banner is off-screen', async ({ page }) => {
    await openHome(page);
    await page.evaluate(() => window.scrollTo(0, 2500));
    await waitForVisibility(page, '#hero', false);
    await page.clock.runFor(60_000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  });
});

test.describe('for visitors who prefer reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('never rotates on its own', async ({ page }) => {
    await page.clock.install();
    await openHome(page);
    await page.clock.runFor(60_000);
    await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText(FIRST.card);
  });
});
