/** The Online Resume section: expandable cards, and the two buttons at the bottom. */
import { test, expect, openHome } from '../support/site';

test('has three cards and exactly one is open at the start', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#resume .res-panel')).toHaveCount(3);
  await expect(page.locator('#resume .res-panel.is-active')).toHaveCount(1);
  await expect(page.locator('#resume .res-panel[aria-expanded="true"]')).toHaveCount(1);
});

test('opening another card closes the first (never two open)', async ({ page }) => {
  await openHome(page);
  await page.locator('#resume .res-panel').nth(1).click();
  await expect(page.locator('#resume .res-panel.is-active')).toHaveCount(1);
  await expect(page.locator('#resume .res-panel').nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#resume .res-panel').nth(0)).toHaveAttribute('aria-expanded', 'false');
});

test('cards can be opened with the keyboard', async ({ page }) => {
  await openHome(page);
  await page.locator('#resume .res-panel').nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#resume .res-panel').nth(2)).toHaveAttribute('aria-expanded', 'true');
});

test('the title and role badges are the agreed ones', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#resume h3')).toContainText('I build test automation teams can trust');
  expect(await page.locator('#resume .res-roles li').allTextContents()).toEqual(['Senior & Lead SDET', 'Test Automation Architect', 'ML & AI Testing']);
});

test('has no "11+ years" claim and no number repeated from Accomplishments', async ({ page }) => {
  await openHome(page);
  const text = (await page.locator('#resume').textContent()) ?? '';
  expect(text).not.toMatch(/11\+/);
  expect(text).not.toContain('6000');
});

test('"Download PDF" points to the resume file and "View full resume" opens safely in a new tab', async ({ page }) => {
  await openHome(page);
  await expect(page.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', 'static/files/Sviatoslav_Bordovskyi_Resume.pdf');
  const view = page.getByRole('link', { name: /View full resume/ });
  await expect(view).toHaveAttribute('target', '_blank');
  await expect(view).toHaveAttribute('rel', /noopener/);
});
