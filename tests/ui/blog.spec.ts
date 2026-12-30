/** The blog: the section on the home page, the list of posts, a post page, and the way between them. */
import { test, expect, SECTION_IDS } from '../support/site';
import { testEach, testEachFound } from '../support/test-each';
import { newestPosts, readPosts, type Post } from '../support/posts';
import { BLOG_ADDRESS, SAMPLE_POST_ADDRESS } from '../data/addresses';
import { BLOG_TITLE, HOME_PAGE_POST_LIMIT, NOTE_COUNT, NOTES, PHONE, SAMPLE_POST, SIDEBAR_WINDOW_HEIGHTS } from '../data/site-facts';

test.describe('getting to the blog and back', () => {
  test('"All posts" on the home page opens the list, where Blog is highlighted in the menu', async ({ home, page }) => {
    await home.open();
    await home.blog.allPostsLink.click();
    await expect(page).toHaveURL(new RegExp(`${BLOG_ADDRESS}$`));
    await expect(home.blog.title).toHaveText(BLOG_TITLE);
    await expect(home.menu.highlightedLinks).toHaveText([BLOG_TITLE]);
  });

  testEach(SECTION_IDS.filter((section) => section !== 'blog'), (id) => {
    test(`"${id}" in the blog menu opens that section of the home page`, async ({ home, page }) => {
      await home.open(BLOG_ADDRESS);
      await home.menu.linkFromBlog(id).click();
      await expect(page).toHaveURL(new RegExp(`/${id}$`));
      await expect(home.menu.link(id)).toHaveClass(/active/);
    });
  });

  test('the chosen theme stays the same on the blog', async ({ home }) => {
    await home.open();
    await home.theme.choose('dark');
    await home.open(BLOG_ADDRESS);
    expect(await home.theme.isDark()).toBe(true);
  });

  testEach(SIDEBAR_WINDOW_HEIGHTS, (height) => {
    test(`the blog sidebar has no scrollbar when the window is ${height}px tall`, async ({ home, page }) => {
      await page.setViewportSize({ width: 1440, height });
      await home.open(BLOG_ADDRESS);
      const { scroll, client } = await home.menu.sidebar.evaluate((el) => ({ scroll: el.scrollHeight, client: el.clientHeight }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  });
});

test.describe('the Blog section on the home page', () => {
  test('shows the newest posts in the same order as the full list', async ({ home }) => {
    await home.open(BLOG_ADDRESS);
    const newest = (await home.blog.listTitles.allTextContents()).slice(0, HOME_PAGE_POST_LIMIT);
    await home.open();
    await expect(home.blog.cardTitles).toHaveText(newest);
  });

  /** The joke is in the status, so a note without it makes no sense. */
  test('every sticky note has a habit and a status', async ({ siteActions, blogActions }) => {
    await test.step('Open the home page', async () => {
      await siteActions.openHomePage();
    });

    await test.step('All the notes are there, with the right status', async () => {
      await blogActions.checkNoteCount(NOTE_COUNT);
      await blogActions.checkNotes(NOTES);
    });
  });
});

const homePageAddresses = newestPosts(HOME_PAGE_POST_LIMIT).map((post) => post.address);
const isOnHomePage = (post: Post) => homePageAddresses.includes(post.address);

/** Runs for every file in _posts, so a new post is covered as soon as it is added. */
testEachFound(readPosts(), (post) => {
  test.describe(`the post "${post.title}"`, () => {
    test('is in the list with its picture, date and description, and opens from there', async ({ home, page }) => {
      await home.open(BLOG_ADDRESS);
      const item = home.blog.listItem(post.title);
      await expect(item).toContainText(post.shownDate);
      await expect(item).toContainText(post.description);
      await expect(home.blog.listCover(post.title)).toBeVisible();
      if (post.image) await expect(home.blog.listCover(post.title)).toHaveAttribute('src', post.image);
      await home.blog.openFromListCover(post.title);
      await expect(page).toHaveURL(new RegExp(`${post.address}$`));
    });

    test('shows its title, date and loaded pictures on its own page', async ({ home }) => {
      await home.open(post.address);
      await expect(home.blog.title).toHaveText(post.title);
      await expect(home.blog.date).toHaveText(post.shownDate);
      await expect(home.blog.pictures).toHaveCount(post.pictures.length);
      const broken = await home.blog.pictures.evaluateAll((all) => all.filter((img) => !(img as HTMLImageElement).naturalWidth).length);
      expect(broken).toBe(0);
    });

    if (isOnHomePage(post)) {
      test('is among the newest posts at /blog on the home page and opens from there', async ({ home, page }) => {
        await home.open('/blog');
        await expect(home.blog.cardFor(post.address)).toContainText(post.title);
        await home.blog.cardFor(post.address).click();
        await expect(page).toHaveURL(new RegExp(`${post.address}$`));
      });
    }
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

  test('a post without its own image shows its icon in the list', async ({ home }) => {
    await home.open(BLOG_ADDRESS);
    await expect(home.blog.listCover(SAMPLE_POST.title)).toHaveClass(new RegExp(`fa-${SAMPLE_POST.icon}`));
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

  test('a card on the home page opens its post', async ({ home, page }) => {
    await home.open();
    await home.blog.cards.filter({ hasText: SAMPLE_POST.summary }).click();
    await expect(page).toHaveURL(new RegExp(`${SAMPLE_POST_ADDRESS}$`));
  });

  /** A post is written as plain text, and must not look like it. */
  test('Markdown becomes real headings, lists, code, tables and pictures', async ({ blogActions }) => {
    await test.step('Open the sample post, which has all of them', async () => {
      await blogActions.openPage(SAMPLE_POST_ADDRESS);
    });

    await test.step('Each one is shown', async () => {
      await blogActions.checkFormattedParts();
    });
  });

  test('a post does not scroll sideways on a phone', async ({ home, page }) => {
    await page.setViewportSize(PHONE);
    await home.open(SAMPLE_POST_ADDRESS);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });
});
