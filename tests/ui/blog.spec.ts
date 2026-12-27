/** The blog: getting there from the menu, the list of posts, a post page, and the way back to the home page. */
import { test, expect, SECTION_IDS } from '../support/site';
import { BLOG_ADDRESS, SAMPLE_POST_ADDRESS } from '../data/addresses';
import { PHONE, SAMPLE_POST, SIDEBAR_WINDOW_HEIGHTS } from '../data/site-facts';

test.describe('getting to the blog and back', () => {
  test('the Blog menu item opens the list of posts and is highlighted there', async ({ home, page }) => {
    await home.open();
    await home.menu.blogLink.click();
    await expect(page).toHaveURL(new RegExp(`${BLOG_ADDRESS}$`));
    await expect(home.blog.title).toHaveText('Blog');
    await expect(home.menu.highlightedLinks).toHaveText(['Blog']);
  });

  for (const id of SECTION_IDS) {
    test(`"${id}" in the blog menu opens that section of the home page`, async ({ home, page }) => {
      await home.open(BLOG_ADDRESS);
      await home.menu.linkFromBlog(id).click();
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect(home.menu.link(id)).toHaveClass(/active/);
    });
  }

  test('the chosen theme stays the same on the blog', async ({ home }) => {
    await home.open();
    await home.theme.choose('dark');
    await home.open(BLOG_ADDRESS);
    expect(await home.theme.isDark()).toBe(true);
  });

  for (const height of SIDEBAR_WINDOW_HEIGHTS) {
    test(`the blog sidebar has no scrollbar when the window is ${height}px tall`, async ({ home, page }) => {
      await page.setViewportSize({ width: 1440, height });
      await home.open(BLOG_ADDRESS);
      const { scroll, client } = await home.menu.sidebar.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  }

  test.describe('on a phone', () => {
    test.use({ viewport: PHONE });
    test('the phone menu opens the blog', async ({ home, page }) => {
      await home.open();
      await home.menu.phoneToggle.click();
      await home.menu.blogLink.click();
      await expect(page).toHaveURL(new RegExp(`${BLOG_ADDRESS}$`));
    });
  });
});

test.describe('posts', () => {
  test.skip(!!process.env.BASE_URL, 'the sample post is a draft, so the live site does not have it');

  test('the list shows the title, date and summary of a post', async ({ home }) => {
    await home.open(BLOG_ADDRESS);
    const item = home.blog.listItem(SAMPLE_POST.title);
    await expect(item).toContainText(SAMPLE_POST.date);
    await expect(item).toContainText(SAMPLE_POST.summary);
  });

  test('a post opens from the list at its own address, and "All posts" leads back', async ({ home, page }) => {
    await home.open(BLOG_ADDRESS);
    await home.blog.openFromList(SAMPLE_POST.title);
    await expect(page).toHaveURL(new RegExp(`${SAMPLE_POST_ADDRESS}$`));
    await expect(home.blog.title).toHaveText(SAMPLE_POST.title);
    await expect(home.blog.date).toHaveText(SAMPLE_POST.date);
    await home.blog.backToList.click();
    await expect(page).toHaveURL(new RegExp(`${BLOG_ADDRESS}$`));
  });

  test('Markdown becomes real headings, lists, code, tables and pictures', async ({ home }) => {
    await home.open(SAMPLE_POST_ADDRESS);
    for (const element of ['h2', 'ul li', 'blockquote', 'pre code', 'table td', 'img']) {
      await expect(home.blog.text.locator(element).first(), element).toBeVisible();
    }
  });

  test('a post does not scroll sideways on a phone', async ({ home, page }) => {
    await page.setViewportSize(PHONE);
    await home.open(SAMPLE_POST_ADDRESS);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });
});
