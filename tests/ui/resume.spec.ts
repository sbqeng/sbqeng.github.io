/** The Online Resume section: expandable cards, and the two buttons at the bottom. */
import { test, expect } from '../support/site';
import { RESUME } from '../data/site-facts';

test.beforeEach(async ({ home }) => { await home.open(); });

test('has the agreed cards and exactly one is open at the start', async ({ home }) => {
  await expect(home.resume.cards).toHaveCount(RESUME.cardCount);
  await expect(home.resume.openCards).toHaveCount(1);
  await expect(home.resume.expandedCards).toHaveCount(1);
});

// Opening any card closes the others, whichever one is chosen.
for (let index = 0; index < RESUME.cardCount; index++) {
  test(`opening card ${index + 1} leaves only that card open`, async ({ home }) => {
    await home.resume.card(index).click();
    await expect(home.resume.openCards).toHaveCount(1);
    await expect(home.resume.card(index)).toHaveAttribute('aria-expanded', 'true');
  });
}

test('clicking the open card again keeps one card open (never none, never two)', async ({ home }) => {
  await home.resume.card(1).click();
  await home.resume.card(1).click();
  await expect(home.resume.openCards).toHaveCount(1);
});

test('cards can be opened with the keyboard', async ({ home, page }) => {
  await home.resume.card(2).focus();
  await page.keyboard.press('Enter');
  await expect(home.resume.card(2)).toHaveAttribute('aria-expanded', 'true');
});

test('the title and role badges are the agreed ones', async ({ home }) => {
  await expect(home.resume.title).toContainText(RESUME.title);
  expect(await home.resume.roleBadges.allTextContents()).toEqual(RESUME.roles);
});

test('has no "11+ years" claim and no number repeated from Accomplishments', async ({ home }) => {
  const text = await home.resume.text();
  expect(text).not.toMatch(/11\+/);
  expect(text).not.toContain('6000');
});

test('"Download PDF" points to the resume file and "View full resume" opens safely in a new tab', async ({ home }) => {
  await expect(home.resume.downloadButton).toHaveAttribute('href', RESUME.pdfPath);
  await expect(home.resume.viewFullButton).toHaveAttribute('target', '_blank');
  await expect(home.resume.viewFullButton).toHaveAttribute('rel', /noopener/);
});
