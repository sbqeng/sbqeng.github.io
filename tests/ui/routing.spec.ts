import { test, expect } from '@playwright/test';

const SECTIONS = ['mission', 'things', 'accomplishments', 'resume', 'recommendations'] as const;

// Regression: opening a section URL directly (new tab) used to show GitHub's 404.
test.describe('direct section URLs', () => {
  for (const id of SECTIONS) {
    test(`/${id} opens the site on that section`, async ({ page }) => {
      const response = await page.goto(`/${id}`);
      expect(response?.status()).toBe(404); // GitHub Pages answers 404 and runs 404.html, which redirects
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect(page.locator(`#nav a[href="#${id}"]`)).toHaveClass(/active/);
      await expect(page.locator(`#${id}`)).toBeVisible();
      // The section's heading is near the top of the window (not hidden above or far below).
      await expect.poll(async () => page.locator(`#${id} .container`).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 })
        .toBeLessThan(200);
    });
  }

  test('trailing slash works too', async ({ page }) => {
    await page.goto('/resume/');
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.locator('#nav a[href="#resume"]')).toHaveClass(/active/);
  });

  test('an unknown path shows the 404 page with a way home', async ({ page }) => {
    const response = await page.goto('/does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to the website' })).toHaveAttribute('href', '/');
  });
});

test.describe('menu navigation', () => {
  test('clicking a menu item scrolls to the section and shows a clean URL', async ({ page }) => {
    await page.goto('/');
    await page.locator('#nav a[href="#resume"]').click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
    await expect(page.locator('#resume .res-btn.primary')).toBeInViewport();
  });

  test('reloading a section URL keeps that section', async ({ page }) => {
    await page.goto('/');
    await page.locator('#nav a[href="#recommendations"]').click();
    await expect(page).toHaveURL(/\/recommendations$/);
    await page.reload();
    await expect(page).toHaveURL(/\/recommendations$/);
    await expect(page.locator('#nav a[href="#recommendations"]')).toHaveClass(/active/);
  });

  test('Mission menu item goes to the Mission heading, not the banner', async ({ page }) => {
    await page.goto('/');
    await page.locator('#nav a[href="#resume"]').click();
    await page.locator('#nav a[href="#mission"]').click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
    await expect(page.locator('#mission h2')).toBeInViewport();
  });

  test('old #hash links still work and get a clean URL', async ({ page }) => {
    await page.goto('/#things');
    await expect(page).toHaveURL(/\/things$/);
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 800 } });
  test('the side menu closes after choosing a section', async ({ page }) => {
    await page.goto('/');
    await page.locator('#titleBar .toggle').click();
    await expect(page.locator('body')).toHaveClass(/header-visible/);
    await page.locator('#nav a[href="#resume"]').click();
    await expect(page.locator('body')).not.toHaveClass(/header-visible/);
    await expect(page).toHaveURL(/\/resume$/);
  });
});
