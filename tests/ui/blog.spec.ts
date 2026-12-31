/** The blog: the section on the home page, the list of posts, a post page, and the way between them. */
import { test, SECTION_IDS } from '../support/site';
import { testEach, testEachFound } from '../support/test-each';
import { readTestData } from '../support/test-data';
import { newestPosts, readPosts } from '../support/posts';
import { BLOG_ADDRESS } from '../data/addresses';
import { PHONE, SIDEBAR_WINDOW_HEIGHTS } from '../data/site-facts';
import type { BlogData, LayoutData } from '../data/types';

const { title: blogTitle, postsOnHomePage, noteCount, notes, samplePost } = readTestData<BlogData>('blog');
const { desktopWidth } = readTestData<LayoutData>('layout');

const otherSections = SECTION_IDS.filter((section) => section !== 'blog');
const postsWithPicture = readPosts().filter((post) => post.image);

test.describe('getting to the blog and back', () => {
  /** The home page shows only the newest posts, so this is the only way to the older ones. */
  test('"All posts" on the home page opens the list, where Blog is highlighted in the menu', async ({ siteActions, blogActions, menuActions }) => {
    await test.step('Click "All posts" on the home page', async () => {
      await siteActions.openHomePage();
      await blogActions.openAllPosts();
    });

    await test.step('It is the list of posts', async () => {
      await siteActions.checkAddress(BLOG_ADDRESS);
      await blogActions.checkTitle(blogTitle);
      await menuActions.checkHighlightedName(blogTitle);
    });
  });

  /** The blog has pages of its own, but the menu must feel like the same website. */
  testEach(otherSections, (id) => {
    test(`"${id}" in the blog menu opens that section of the home page`, async ({ siteActions, blogActions, menuActions }) => {
      await test.step(`Choose "${id}" in the menu of the blog`, async () => {
        await blogActions.openPage(BLOG_ADDRESS);
        await menuActions.chooseItemOnBlog(id);
      });

      await test.step('It is that section of the home page', async () => {
        await siteActions.checkAddress(`/${id}`);
        await siteActions.checkHighlightedSection(id);
      });
    });
  });

  /** A reader who likes it dark must not be blinded by the next page. */
  test('the chosen theme stays the same on the blog', async ({ siteActions, themeActions, blogActions }) => {
    await test.step('Choose the dark theme on the home page', async () => {
      await siteActions.openHomePage();
      await themeActions.choose('dark');
    });

    await test.step('The blog is dark too', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
      await themeActions.checkTheme('dark');
    });
  });

  /** Two scrollbars next to each other look broken. */
  testEach(SIDEBAR_WINDOW_HEIGHTS, (height) => {
    test(`the blog sidebar has no scrollbar when the window is ${height}px tall`, async ({ siteActions, blogActions, menuActions }) => {
      await test.step('Open the blog in a window of this height', async () => {
        await siteActions.resizeWindow(desktopWidth, height);
        await blogActions.openPage(BLOG_ADDRESS);
      });

      await test.step('The whole sidebar fits', async () => {
        await menuActions.checkSidebarFits();
      });
    });
  });
});

test.describe('the Blog section on the home page', () => {
  /** A new post must show up on the home page without anyone adding it there. */
  test('shows the newest posts in the same order as the full list', async ({ siteActions, blogActions }) => {
    await test.step('Look at the newest posts in the list', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
      await blogActions.rememberNewestPosts(postsOnHomePage);
    });

    await test.step('The home page shows the same ones', async () => {
      await siteActions.openHomePage();
      await blogActions.checkCardsAreNewestPosts();
    });
  });

  /** The joke is in the status, so a note without it makes no sense. */
  test('every sticky note has a habit and a status', async ({ siteActions, blogActions }) => {
    await test.step('Open the home page', async () => {
      await siteActions.openHomePage();
    });

    await test.step('All the notes are there, with the right status', async () => {
      await blogActions.checkNoteCount(noteCount);
      await blogActions.checkNotes(notes);
    });
  });
});

/** Runs for every file in _posts, so a new post is covered as soon as it is added. */
testEachFound(readPosts(), (post) => {
  test.describe(`the post "${post.title}"`, () => {
    /** The picture is the biggest thing in the row, so people click it. */
    test('is in the list with its picture, date and description, and opens from there', async ({ siteActions, blogActions }) => {
      await test.step('The list shows the post', async () => {
        await blogActions.openPage(BLOG_ADDRESS);
        await blogActions.checkListItem(post.title, post.shownDate, post.description);
        await blogActions.checkListCover(post.title);
      });

      await test.step('A click on its picture opens it', async () => {
        await blogActions.openFromListCover(post.title);
        await siteActions.checkAddress(post.address);
      });
    });

    /** A missing picture leaves a hole in the story. */
    test('shows its title, date and loaded pictures on its own page', async ({ blogActions }) => {
      await test.step('Open the post', async () => {
        await blogActions.openPage(post.address);
      });

      await test.step('The title, the date and all the pictures are there', async () => {
        await blogActions.checkTitle(post.title);
        await blogActions.checkDate(post.shownDate);
        await blogActions.checkPictures(post.pictures.length);
      });
    });
  });
});

/** The author chose the picture for the post, so an icon in its place would be a mistake. */
testEachFound(postsWithPicture, (post) => {
  test(`the list shows the post "${post.title}" with its own picture`, async ({ blogActions }) => {
    await test.step('Open the list', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
    });

    await test.step('The picture is the one of the post', async () => {
      await blogActions.checkListPicture(post.title, post.image!);
    });
  });
});

/** Most visitors never open the list, so these are the posts that get read. */
testEachFound(newestPosts(postsOnHomePage), (post) => {
  test.describe(`the post "${post.title}"`, () => {
    test('is among the newest posts at /blog on the home page and opens from there', async ({ siteActions, blogActions }) => {
      await test.step('The Blog section has a card for the post', async () => {
        await siteActions.openSection('blog');
        await blogActions.checkCard(post.address, post.title);
      });

      await test.step('A click on the card opens it', async () => {
        await blogActions.openCard(post.address);
        await siteActions.checkAddress(post.address);
      });
    });
  });
});

test.describe('posts', () => {
  test.skip(!!process.env.BASE_URL, 'the sample post is a draft, so the live site does not have it');

  /** A reader decides from these three whether to open it. */
  test('the list shows the title, date and summary of a post', async ({ blogActions }) => {
    await test.step('Open the list', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
    });

    await test.step('The sample post is there with all three', async () => {
      await blogActions.checkListItem(samplePost.title, samplePost.date, samplePost.summary);
    });
  });

  /** Without the icon there would be an empty square. */
  test('a post without its own image shows its icon in the list', async ({ blogActions }) => {
    await test.step('Open the list', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
    });

    await test.step('The sample post has its icon', async () => {
      await blogActions.checkListIcon(samplePost.title, samplePost.icon);
    });
  });

  /** After one post a reader should find the next one easily. */
  test('a post opens from the list at its own address, and "All posts" leads back', async ({ siteActions, blogActions }) => {
    await test.step('Open the sample post from the list', async () => {
      await blogActions.openPage(BLOG_ADDRESS);
      await blogActions.openFromList(samplePost.title);
    });

    await test.step('It is the right post', async () => {
      await siteActions.checkAddress(samplePost.address);
      await blogActions.checkTitle(samplePost.title);
      await blogActions.checkDate(samplePost.date);
    });

    await test.step('"All posts" leads back to the list', async () => {
      await blogActions.goBackToList();
      await siteActions.checkAddress(BLOG_ADDRESS);
    });
  });

  /** The newest post has the big card, with its summary on it. */
  test('a card on the home page opens its post', async ({ siteActions, blogActions }) => {
    await test.step('Click the card with the summary of the sample post', async () => {
      await siteActions.openHomePage();
      await blogActions.openCardWithText(samplePost.summary);
    });

    await test.step('The post is open', async () => {
      await siteActions.checkAddress(samplePost.address);
    });
  });

  /** A post is written as plain text, and must not look like it. */
  test('Markdown becomes real headings, lists, code, tables and pictures', async ({ blogActions }) => {
    await test.step('Open the sample post, which has all of them', async () => {
      await blogActions.openPage(samplePost.address);
    });

    await test.step('Each one is shown', async () => {
      await blogActions.checkFormattedParts();
    });
  });

  /** Code and tables are wide, and must scroll inside their own box. */
  test('a post does not scroll sideways on a phone', async ({ siteActions, blogActions }) => {
    await test.step('Open the sample post on a phone', async () => {
      await siteActions.resizeWindow(PHONE.width, PHONE.height);
      await blogActions.openPage(samplePost.address);
    });

    await test.step('Nothing is wider than the window', async () => {
      await siteActions.checkNoSidewaysScrolling();
    });
  });
});
