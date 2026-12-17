/** The Mission section: the rotating headline, its achievements, and the paragraph that must stay as written. */
import { test, expect, openHome, bringIntoView, waitForVisibility } from '../support/site';

const PHRASES = ['boringly reliable', 'predictable', 'release-day calm', 'unbreakable', 'quietly thorough'];

/** The paragraph exactly as the owner wrote it. Do not change it without being asked. */
const MISSION_PARAGRAPH =
  "My mission? To ensure no bug survives the gauntlet of automation! From taming flaky tests to wrestling rogue APIs, " +
  "I bring harmony to chaotic codebases. Think of me as the software whisperer, armed with scripts and caffeine, " +
  "ensuring your app shines like a fresh latte macchiato. Quality isn't just a goal. It's my relentless pursuit!";

test('the mission paragraph is unchanged', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#mission .container > p')).toHaveText(MISSION_PARAGRAPH);
});

test('the old "Coding Smarter ... Connect with me" line is gone', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#mission')).not.toContainText('Coding Smarter');
  await expect(page.locator('#mission')).not.toContainText('Connect with me');
});

test('starts with "boringly reliable" and has the five phrases in order', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('.mission-line em')).toHaveText('boringly reliable.');
  expect(await page.locator('.mission-opts button').allTextContents()).toEqual(PHRASES);
});

test('no phrase carries a star or other small-print mark', async ({ page }) => {
  await openHome(page);
  expect((await page.locator('.mission-opts button').allTextContents()).join('')).not.toContain('*');
  await expect(page.locator('#mission')).not.toContainText('Terms and conditions');
});

test('each phrase has four different achievements', async ({ page }) => {
  await openHome(page);
  const all: string[] = [];
  for (const phrase of PHRASES) {
    await page.getByRole('tab', { name: phrase }).click();
    const panel = page.locator('.mission-ach > div.on .ach b');
    await expect(panel).toHaveCount(4);
    all.push(...(await panel.allTextContents()));
  }
  expect(new Set(all).size).toBe(20);
});

test('clicking a phrase changes the headline and marks it selected', async ({ page }) => {
  await openHome(page);
  await page.getByRole('tab', { name: 'release-day calm' }).click();
  await expect(page.locator('.mission-line em')).toHaveText('release-day calm.');
  await expect(page.getByRole('tab', { name: 'release-day calm' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.mission-opts button[aria-selected="true"]')).toHaveCount(1);
  await expect(page.locator('.mission-ach > div.on')).toContainText('Friday Deploy Survivor');
});

test('only the visible achievements can be reached by screen readers', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('.mission-ach > div[aria-hidden="false"]')).toHaveCount(1);
  await expect(page.locator('.mission-ach > div[aria-hidden="true"]')).toHaveCount(4);
});

test('the bug-report line links to LinkedIn', async ({ page }) => {
  await openHome(page);
  const link = page.locator('.mission-tip a');
  await expect(link).toHaveAttribute('href', /linkedin\.com\/in\/sviatoslavbordovskyi/);
  await expect(link).toHaveAttribute('rel', /noopener/);
});

test.describe('auto-rotation (with a fake clock)', () => {
  test.beforeEach(async ({ page }) => { await page.clock.install(); });

  test('moves on after 8 seconds and wraps around after five phrases', async ({ page }) => {
    await openHome(page);
    await bringIntoView(page.locator('#mission-rot'));
    await waitForVisibility(page, '#mission-rot', true);
    await page.clock.runFor(8500);
    await expect(page.locator('.mission-line em')).toHaveText('predictable.');
    await page.clock.runFor(8000 * 4);
    await expect(page.locator('.mission-line em')).toHaveText('boringly reliable.');
  });

  test('stops while the mouse is over it', async ({ page }) => {
    await openHome(page);
    await bringIntoView(page.locator('#mission-rot'));
    await waitForVisibility(page, '#mission-rot', true);
    await page.locator('.mission-ach').hover();
    await page.clock.runFor(60_000);
    await expect(page.locator('.mission-line em')).toHaveText('boringly reliable.');
  });
});

test('keyboard users can pick a phrase with Tab and Enter', async ({ page }) => {
  await openHome(page);
  await page.getByRole('tab', { name: 'predictable' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.mission-line em')).toHaveText('predictable.');
});
