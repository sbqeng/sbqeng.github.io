/** Content rules the owner asked for: name spelling, no phone number, no leftovers, no stock banner. */
import { test, expect } from '../support/site';
import { OWNER, CONTACT_LINKS } from '../data/site-facts';

test.beforeEach(async ({ home }) => { await home.open(); });

test('the name is spelled "Bordovskyi" in all visible text', async ({ home, page }) => {
  expect(await home.visibleText()).not.toMatch(/Bordovski(?!y)/);
  await expect(page.locator('#logo')).toHaveText(OWNER.displayName);
});

test('no phone number is shown anywhere', async ({ home }) => {
  expect(await home.visibleText()).not.toMatch(/\+\d{1,3}[\s-]?\(?\d{2,}/);
});

test('the old stock-photo banner is gone', async ({ page }) => {
  await expect(page.locator('img[src$="banner.png"]')).toHaveCount(0);
  await expect(page.locator('#mission .image.main')).toHaveCount(0);
});

test('the page has a title', async ({ page }) => {
  expect((await page.title()).length).toBeGreaterThan(3);
});

test('Accomplishments shows its three pictures', async ({ page }) => {
  await expect(page.locator('#accomplishments img')).toHaveCount(3);
});

test('the contact icons link to LinkedIn, e-mail and GitHub, in that order', async ({ page }) => {
  const targets = await page.locator('#header .icons a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(targets).toEqual(CONTACT_LINKS);
});
