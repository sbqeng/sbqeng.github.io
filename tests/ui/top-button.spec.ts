/** The "Back to top" button: when it is there, what it does and that it stays clear of the sidebar. */
import { test, expect } from '../support/site';
import { PHONE, SECTIONS_WITH_TOP_BUTTON, TOP_BUTTON_NAME, TOP_BUTTON_WINDOWS } from '../data/site-facts';

test('is hidden at the top of the page', async ({ home }) => {
  await home.open();
  await expect(home.topButton.button).toBeHidden();
});

for (const id of SECTIONS_WITH_TOP_BUTTON) {
  test(`takes the visitor from "${id}" back to the top and the plain address`, async ({ home, page }) => {
    await home.open(`/${id}`);
    await expect(home.menu.link(id)).toHaveClass(/active/);
    await home.topButton.button.click();
    await expect.poll(() => home.scrolledDown()).toBe(0);
    await expect(home.topButton.button).toBeHidden();
    await expect(home.menu.link('mission')).toHaveClass(/active/);
    expect(new URL(page.url()).pathname).toBe('/');
  });
}

test('works with the keyboard and has a name for screen readers', async ({ home }) => {
  await home.open('/resume');
  await expect(home.topButton.button).toHaveAccessibleName(TOP_BUTTON_NAME);
  await home.topButton.button.press('Enter');
  await expect.poll(() => home.scrolledDown()).toBe(0);
});

test('works on a phone', async ({ home, page }) => {
  await page.setViewportSize(PHONE);
  await home.open('/recommendations');
  await home.topButton.button.click();
  await expect.poll(() => home.scrolledDown()).toBe(0);
});

for (const [width, height] of TOP_BUTTON_WINDOWS) {
  test(`stays beside the sidebar, not on it, in a ${width}px wide window`, async ({ home, page }) => {
    await page.setViewportSize({ width, height });
    await home.open('/resume');
    await expect(home.topButton.button).toBeVisible();
    const button = (await home.topButton.button.boundingBox())!;
    const sidebar = (await home.menu.sidebar.boundingBox())!;
    expect(button.x + button.width).toBeLessThan(sidebar.x);
  });
}
