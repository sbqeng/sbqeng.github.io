/**
 * Section addresses such as /resume.
 * The site is one page on GitHub Pages, so these addresses only work through 404.html (a redirect).
 * Bug fixed earlier: opening /mission in a new tab showed GitHub's 404 page.
 */
import { test, expect, SECTION_IDS, menuLink, contentTop, scrolledDown } from '../support/site';

test.describe('opening a section address directly', () => {
  for (const id of SECTION_IDS) {
    test(`/${id} shows that section`, async ({ page }) => {
      await page.goto(`/${id}`);
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect(menuLink(page, id)).toHaveClass(/active/);
      await expect.poll(() => contentTop(page, id), { timeout: 5000 }).toBeLessThan(120);
      expect(await contentTop(page, id)).toBeGreaterThanOrEqual(0);
    });
  }

  test('a trailing slash works', async ({ page }) => {
    await page.goto('/resume/');
    await expect(page).toHaveURL(/\/resume$/);
    await expect(menuLink(page, 'resume')).toHaveClass(/active/);
  });

  test('capital letters work', async ({ page }) => {
    await page.goto('/RESUME');
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('extra tracking parameters are fine (/resume?utm_source=mail)', async ({ page }) => {
    await page.goto('/resume?utm_source=mail');
    await expect(menuLink(page, 'resume')).toHaveClass(/active/);
  });

  test('the Resume buttons are visible after opening /resume', async ({ page }) => {
    await page.goto('/resume');
    await expect(page.locator('#resume .res-btn.primary')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Download PDF' })).toBeInViewport();
  });
});

test.describe('addresses that are not sections', () => {
  for (const path of ['/does-not-exist', '/resume/extra', '/resume.html', '/static/nothing.png', '/mission/mission']) {
    test(`${path} shows the 404 page with a way home`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Back to the website' })).toHaveAttribute('href', '/');
    });
  }

  test('the way home from the 404 page works', async ({ page }) => {
    await page.goto('/does-not-exist');
    await page.getByRole('link', { name: 'Back to the website' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('#mission')).toBeVisible();
  });
});

test.describe('broken or hostile parameters', () => {
  for (const query of ['?s=%', '?s=%E0%A4%A', '?s=evil', '?s=', '?s=<script>alert(1)</script>', '?s=resume&s=things']) {
    test(`/${query} stays on the home page without errors`, async ({ page }) => {
      await page.goto('/' + query);
      await page.waitForLoadState('load');
      await expect(page.locator('#mission')).toBeVisible();
      // "?s=resume&s=things" is allowed to pick the first one; every other case must stay at the top.
      if (!query.includes('resume')) expect(await scrolledDown(page)).toBe(0);
    });
  }
});

test.describe('old #hash links', () => {
  for (const id of SECTION_IDS) {
    test(`/#${id} still works and gets a clean address`, async ({ page }) => {
      await page.goto(`/#${id}`);
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
    });
  }

  test('an unknown #hash is left alone', async ({ page }) => {
    await page.goto('/#nope');
    await expect(page).toHaveURL(/\/#nope$/);
  });
});
