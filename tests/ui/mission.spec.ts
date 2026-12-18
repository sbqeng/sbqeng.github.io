/** The Mission section: the headline phrases, their achievements, and the paragraph that must stay as written. */
import { test, expect } from '../support/site';
import { MISSION_PARAGRAPH, MISSION_PHRASES, ACHIEVEMENTS_PER_PHRASE } from '../data/site-facts';

test.beforeEach(async ({ home }) => { await home.open(); });

test('the mission paragraph is unchanged', async ({ home }) => {
  await expect(home.mission.paragraph).toHaveText(MISSION_PARAGRAPH);
});

test('the old "Coding Smarter ... Connect with me" line is gone', async ({ home }) => {
  await expect(home.mission.root).not.toContainText('Coding Smarter');
  await expect(home.mission.root).not.toContainText('Connect with me');
});

test('starts with the first phrase and lists all phrases in order', async ({ home }) => {
  await expect(home.mission.headingLine).toHaveText(`${MISSION_PHRASES[0]}.`);
  expect(await home.mission.phraseNames()).toEqual(MISSION_PHRASES);
});

test('no phrase carries a star or other small-print mark', async ({ home }) => {
  expect((await home.mission.phraseNames()).join('')).not.toContain('*');
  await expect(home.mission.root).not.toContainText('Terms and conditions');
});

test('each phrase has its own four achievements, and no achievement is used twice', async ({ home }) => {
  const everyTitle: string[] = [];
  for (const phrase of MISSION_PHRASES) {
    await home.mission.phrase(phrase).click();
    await expect(home.mission.visibleAchievements).toHaveCount(ACHIEVEMENTS_PER_PHRASE);
    everyTitle.push(...(await home.mission.visibleAchievements.allTextContents()));
  }
  expect(new Set(everyTitle).size).toBe(MISSION_PHRASES.length * ACHIEVEMENTS_PER_PHRASE);
});

// Choosing a phrase must work from any starting point, including the last one and going back to the first.
for (const phrase of MISSION_PHRASES) {
  test(`choosing "${phrase}" changes the headline and marks only it as selected`, async ({ home }) => {
    await home.mission.phrase(phrase).click();
    await expect(home.mission.headingLine).toHaveText(`${phrase}.`);
    await expect(home.mission.phrase(phrase)).toHaveAttribute('aria-selected', 'true');
    await expect(home.page.locator('.mission-opts button[aria-selected="true"]')).toHaveCount(1);
  });
}

test('the achievements change together with the phrase', async ({ home }) => {
  await home.mission.phrase('release-day calm').click();
  await expect(home.page.locator('.mission-ach > div.on')).toContainText('Friday Deploy Survivor');
});

test('only the visible achievements can be reached by screen readers', async ({ home }) => {
  await expect(home.page.locator('.mission-ach > div[aria-hidden="false"]')).toHaveCount(1);
  await expect(home.page.locator('.mission-ach > div[aria-hidden="true"]')).toHaveCount(MISSION_PHRASES.length - 1);
});

test('the bug-report line links to LinkedIn and opens safely', async ({ home }) => {
  await expect(home.mission.bugReportLink).toHaveAttribute('href', /linkedin\.com\/in\/sviatoslavbordovskyi/);
  await expect(home.mission.bugReportLink).toHaveAttribute('rel', /noopener/);
});

test('keyboard users can pick a phrase with Tab and Enter', async ({ home, page }) => {
  await home.mission.phrase('predictable').focus();
  await page.keyboard.press('Enter');
  await expect(home.mission.headingLine).toHaveText('predictable.');
});
