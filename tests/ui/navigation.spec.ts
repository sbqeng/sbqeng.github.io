/** The side menu: where it scrolls to, the address it shows, and how it behaves on a phone. */
import { test, expect, SECTION_IDS } from '../support/site';
import { testEach } from '../support/test-each';
import { PHONE } from '../data/site-facts';

const SECTION_TOP_LIMIT = 120; // a section heading must land within this many pixels of the window top
const LAST_SECTION = SECTION_IDS[SECTION_IDS.length - 1];

test.describe('desktop menu', () => {
  test.beforeEach(async ({ home }) => { await home.open(); });

  testEach(SECTION_IDS, (id) => {
    test(`"${id}" scrolls to the section content and shows /${id}`, async ({ home, page }) => {
      await home.menu.link(id).click();
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect.poll(() => home.contentTop(id)).toBeLessThan(SECTION_TOP_LIMIT);
      await expect.poll(() => home.contentTop(id)).toBeGreaterThanOrEqual(0);
      await expect(home.menu.link(id)).toHaveClass(/active/);
    });
  });

  test('only one menu item is highlighted at a time', async ({ home, page }) => {
    await home.menu.link('blog').click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(home.menu.highlightedLinks).toHaveCount(1);
  });

  test('going to Mission lands on the Mission heading, not on the banner', async ({ home }) => {
    await home.menu.link('resume').click();
    await expect(home.resume.primaryButton).toBeInViewport(); // wait until the first scroll has finished
    await home.menu.link('mission').click();
    await expect.poll(() => home.scrolledDown()).toBeGreaterThan(200); // below the banner, not at the very top
    await expect(home.section('mission').locator('h2')).toBeInViewport();
  });

  test('reloading keeps the section', async ({ home, page }) => {
    await home.menu.link('recommendations').click();
    await expect(page).toHaveURL(/\/recommendations$/);
    await page.reload();
    await expect(page).toHaveURL(/\/recommendations$/);
    await expect(home.menu.link('recommendations')).toHaveClass(/active/);
  });

  test('clicking the same item twice does not break anything', async ({ home, page }) => {
    await home.menu.link('resume').click();
    await home.menu.link('resume').click();
    await expect(page).toHaveURL(/\/resume$/);
    await expect(home.resume.primaryButton).toBeInViewport();
  });

  /** An impatient visitor clicks again before the page has stopped scrolling. */
  test('clicking every item one after another always ends on the last one', async ({ menuActions, siteActions }) => {
    await test.step('Click every menu item', async () => {
      await menuActions.clickItems(SECTION_IDS);
    });

    await test.step('The last one is highlighted, and the address is its own', async () => {
      await menuActions.checkOnlyHighlightedItem(LAST_SECTION);
      await siteActions.checkAddress(`/${LAST_SECTION}`);
    });
  });

  test('the Resume buttons are visible after choosing Online Resume', async ({ home }) => {
    await home.menu.link('resume').click();
    await expect(home.resume.primaryButton).toBeInViewport();
  });

  test('the menu lists exactly the sections, in page order', async ({ home }) => {
    expect(await home.menu.linkTargets()).toEqual(SECTION_IDS.map((id) => `#${id}`));
    const pageOrder = await home.page.locator('#main > section[id]').evaluateAll((sections) => sections.map((s) => s.id));
    expect(pageOrder).toEqual([...SECTION_IDS]);
  });
});

test.describe('phone menu', () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ home }) => { await home.open(); });

  test('opens, closes after choosing a section, and shows the address', async ({ home, page }) => {
    await home.menu.phoneToggle.click();
    await expect(page.locator('body')).toHaveClass(/header-visible/);
    await home.menu.link('resume').click();
    await expect(page.locator('body')).not.toHaveClass(/header-visible/);
    await expect(page).toHaveURL(/\/resume$/);
  });

  testEach(SECTION_IDS, (id) => {
    test(`the "${id}" heading is not hidden under the top bar`, async ({ home, page }) => {
      await home.menu.chooseOnPhone(id);
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      const barBottom = await home.menu.topBar.evaluate((el) => el.getBoundingClientRect().bottom);
      await expect.poll(() => home.contentTop(id)).toBeGreaterThanOrEqual(barBottom);
    });
  });
});
