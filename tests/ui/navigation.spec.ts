/** The side menu: where it scrolls to, the address it shows, and how it behaves on a phone. */
import { test, expect, SECTION_IDS, openHome, menuLink, contentTop, scrolledDown } from '../support/site';

test.describe('desktop menu', () => {
  for (const id of SECTION_IDS) {
    test(`"${id}" scrolls to the section content and shows /${id}`, async ({ page }) => {
      await openHome(page);
      await menuLink(page, id).click();
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect.poll(() => contentTop(page, id), { timeout: 5000 }).toBeLessThan(120);
      await expect.poll(() => contentTop(page, id), { timeout: 5000 }).toBeGreaterThanOrEqual(0);
      await expect(menuLink(page, id)).toHaveClass(/active/);
    });
  }

  test('only one menu item is highlighted at a time', async ({ page }) => {
    await openHome(page);
    await menuLink(page, 'things').click();
    await expect(page).toHaveURL(/\/things$/);
    await expect(page.locator('#nav a.active')).toHaveCount(1);
  });

  test('going to Mission lands on the Mission heading, not on the banner', async ({ page }) => {
    await openHome(page);
    await menuLink(page, 'resume').click();
    await expect(page.locator('#resume .res-btn.primary')).toBeInViewport(); // wait until the first scroll has finished
    await menuLink(page, 'mission').click();
    await expect.poll(() => scrolledDown(page)).toBeGreaterThan(200); // below the banner, not at the very top
    await expect(page.locator('#mission h2')).toBeInViewport();
  });

  test('reloading keeps the section', async ({ page }) => {
    await openHome(page);
    await menuLink(page, 'recommendations').click();
    await expect(page).toHaveURL(/\/recommendations$/);
    await page.reload();
    await expect(page).toHaveURL(/\/recommendations$/);
    await expect(menuLink(page, 'recommendations')).toHaveClass(/active/);
  });

  test('clicking the same item twice does not break anything', async ({ page }) => {
    await openHome(page);
    await menuLink(page, 'resume').click();
    await menuLink(page, 'resume').click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(page.locator('#resume .res-btn.primary')).toBeInViewport();
  });

  test('the Resume buttons are visible after choosing Online Resume', async ({ page }) => {
    await openHome(page);
    await menuLink(page, 'resume').click();
    await expect(page.locator('#resume .res-btn.primary')).toBeInViewport();
  });

  test('the menu lists exactly the five sections, in page order', async ({ page }) => {
    await openHome(page);
    const hrefs = await page.locator('#nav a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(SECTION_IDS.map((id) => `#${id}`));
    const order = await page.locator('#main > section[id]').evaluateAll((s) => s.map((e) => e.id));
    expect(order).toEqual([...SECTION_IDS]);
  });
});

test.describe('phone menu', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test('opens, closes after choosing a section, and shows the address', async ({ page }) => {
    await openHome(page);
    await page.locator('#titleBar .toggle').click();
    await expect(page.locator('body')).toHaveClass(/header-visible/);
    await menuLink(page, 'resume').click();
    await expect(page.locator('body')).not.toHaveClass(/header-visible/);
    await expect(page).toHaveURL(/\/resume$/);
  });

  test('the section heading is not hidden under the top bar', async ({ page }) => {
    await openHome(page);
    await page.locator('#titleBar .toggle').click();
    await menuLink(page, 'things').click();
    await expect(page).toHaveURL(/\/things$/);
    const barBottom = await page.locator('#titleBar').evaluate((el) => el.getBoundingClientRect().bottom);
    await expect.poll(() => contentTop(page, 'things')).toBeGreaterThanOrEqual(barBottom);
  });
});
