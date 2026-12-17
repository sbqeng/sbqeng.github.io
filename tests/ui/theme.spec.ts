import { test, expect } from '@playwright/test';

test('light is the default and dark is remembered after reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-theme-set="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('[data-theme-set="light"]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');
});
