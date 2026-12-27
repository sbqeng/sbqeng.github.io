/**
 * Section addresses such as /resume.
 * The site is one page on GitHub Pages, so these addresses only work through 404.html (a redirect).
 * Bug fixed earlier: opening /mission in a new tab showed GitHub's 404 page.
 */
import { test, expect, SECTION_IDS } from '../support/site';
import { NOT_SECTION_ADDRESSES, BROKEN_SECTION_QUERIES } from '../data/addresses';

const SECTION_TOP_LIMIT = 120;

test.describe('opening a section address directly', () => {
  for (const id of SECTION_IDS) {
    test(`/${id} shows that section`, async ({ home, page }) => {
      await home.open(`/${id}`);
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect(home.menu.link(id)).toHaveClass(/active/);
      await expect.poll(() => home.contentTop(id)).toBeLessThan(SECTION_TOP_LIMIT);
      expect(await home.contentTop(id)).toBeGreaterThanOrEqual(0);
    });
  }

  // Different ways of writing the same address. Each one must still land on the Resume section.
  const spellings = [
    { name: 'a trailing slash', address: '/resume/' },
    { name: 'capital letters', address: '/RESUME' },
    { name: 'mixed case', address: '/ReSuMe' },
    { name: 'tracking parameters', address: '/resume?utm_source=mail' },
    { name: 'an old #hash', address: '/#resume' },
  ];
  for (const { name, address } of spellings) {
    test(`${name} (${address}) still works and shows a clean /resume`, async ({ home, page }) => {
      await home.open(address);
      await expect(page).toHaveURL(/\/resume$/);
      await expect(home.menu.link('resume')).toHaveClass(/active/);
    });
  }

  test('the old address /things opens the Blog section, which replaced it', async ({ home, page }) => {
    await home.open('/things');
    await expect(page).toHaveURL(/\/blog$/);
    await expect(home.menu.link('blog')).toHaveClass(/active/);
  });

  test('the Resume buttons are visible after opening /resume', async ({ home }) => {
    await home.open('/resume');
    await expect(home.resume.primaryButton).toBeInViewport();
    await expect(home.resume.downloadButton).toBeInViewport();
  });
});

test.describe('addresses that are not sections', () => {
  for (const address of NOT_SECTION_ADDRESSES) {
    test(`${address} shows the 404 page with a way home`, async ({ home, page }) => {
      const response = await page.goto(address);
      expect(response?.status()).toBe(404);
      await expect(home.notFound.heading).toBeVisible();
      await expect(home.notFound.wayHome).toHaveAttribute('href', '/');
    });
  }

  test('the way home from the 404 page works', async ({ home, page }) => {
    await home.open('/does-not-exist');
    await home.notFound.wayHome.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(home.mission.root).toBeVisible();
  });
});

test.describe('broken or hostile parameters', () => {
  for (const query of BROKEN_SECTION_QUERIES) {
    test(`/${query} stays at the top of the home page without errors`, async ({ home }) => {
      await home.open('/' + query);
      await expect(home.mission.root).toBeVisible();
      expect(await home.scrolledDown()).toBe(0);
    });
  }

  test('two section values: the first one wins', async ({ home, page }) => {
    await home.open('/?s=resume&s=blog');
    await expect(page).toHaveURL(/\/resume$/);
  });
});

test('an unknown #hash is left alone', async ({ home, page }) => {
  await home.open('/#nope');
  await expect(page).toHaveURL(/\/#nope$/);
});
