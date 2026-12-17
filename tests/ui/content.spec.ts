/** Content rules the owner asked for: name spelling, no phone number, no leftovers, no stock banner. */
import { test, expect, openHome } from '../support/site';

test('the name is spelled "Bordovskyi" in all visible text', async ({ page }) => {
  await openHome(page);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/Bordovski(?!y)/);
  await expect(page.locator('#logo')).toHaveText('Sviatoslav Bordovskyi');
});

test('no phone number is shown anywhere', async ({ page }) => {
  await openHome(page);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\+\d{1,3}[\s-]?\(?\d{2,}/);
});

test('the old stock-photo banner is gone', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('img[src$="banner.png"]')).toHaveCount(0);
  await expect(page.locator('#mission .image.main')).toHaveCount(0);
});

test('the page has a title', async ({ page }) => {
  await openHome(page);
  expect((await page.title()).length).toBeGreaterThan(3);
});

test('Accomplishments shows its three pictures', async ({ page }) => {
  await openHome(page);
  await expect(page.locator('#accomplishments img')).toHaveCount(3);
});

test('the contact icons link to LinkedIn, e-mail and GitHub', async ({ page }) => {
  await openHome(page);
  const hrefs = await page.locator('#header .icons a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual([
    'https://linkedin.com/in/sviatoslavbordovskyi',
    'mailto:sbordovski@gmail.com',
    'https://github.com/sbqeng',
  ]);
});
