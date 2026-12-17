import { test, expect } from '@playwright/test';

test('mission phrases switch on click and show their own achievements', async ({ page }) => {
  await page.goto('/');
  const phrase = page.locator('.mission-line em');
  await expect(phrase).toHaveText('boringly reliable.');
  await page.getByRole('tab', { name: 'release-day calm' }).click();
  await expect(phrase).toHaveText('release-day calm.');
  await expect(page.locator('.mission-ach > div.on')).toContainText('Friday Deploy Survivor');
});

test('hero banner dot click changes the front card and headline', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero-dots button').nth(1).click();
  await expect(page.locator('.hero-card[data-pos="0"] b')).toHaveText('AI & LLM quality');
  await expect(page.locator('.hero-heads h1.on')).toHaveText('Quality gates for AI products');
});

test('"Talk to me" opens LinkedIn', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.hero-btn')).toHaveAttribute('href', /linkedin\.com\/in\/sviatoslavbordovskyi/);
});

test('recommendations next arrow moves to the next quote', async ({ page }) => {
  await page.goto('/');
  const count = page.locator('#recommendations .rec-count');
  const before = await count.textContent();
  await page.locator('#recommendations .rec-btn.next').click();
  await expect(count).not.toHaveText(before ?? '');
});
