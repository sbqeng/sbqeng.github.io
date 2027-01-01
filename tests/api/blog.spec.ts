/** What the server answers for the blog: the list of posts, the RSS feed and the link preview tags. */
import { test } from '../support/api';
import { newestPosts, picturesOf, readPosts, type Post } from '../support/posts';
import { readTestData } from '../support/test-data';
import { testEachFound } from '../support/test-each';
import { BLOG_ADDRESS } from '../data/addresses';
import { OWNER } from '../data/site-facts';
import type { BlogData } from '../data/types';

const { postsOnHomePage, samplePost, feedAddress } = readTestData<BlogData>('blog');
const posts = readPosts();
const postsWithPicture = posts.filter((post): post is Post & { image: string } => !!post.image);

const homePageAddresses = newestPosts(postsOnHomePage).map((post) => post.address);
/** Every page that must link to the post. */
const placesFor = (post: Post) => (homePageAddresses.includes(post.address) ? [BLOG_ADDRESS, feedAddress, '/'] : [BLOG_ADDRESS, feedAddress]);
const titleOf = (title: string) => `${title} | ${OWNER.displayName}`;

/** The menu and shared links lead here. */
test('the list of posts answers 200 as HTML', async ({ blogApiActions }) => {
  await test.step('The server sends a web page', async () => {
    await blogApiActions.checkIsPage(BLOG_ADDRESS);
  });
});

/** Readers follow new posts with the feed. */
test('the RSS feed exists and names the owner', async ({ blogApiActions }) => {
  await test.step('The feed says whose it is', async () => {
    await blogApiActions.checkFeedName(feedAddress, OWNER.displayName);
  });
});

/** The sample shows that the post layout adds these texts, even before there is a real post. */
test('a post has its own page title and description for search engines and link previews', async ({ blogApiActions }) => {
  test.skip(!!process.env.BASE_URL, 'the sample post is a draft, so the live site does not have it');

  await test.step('The page has its own texts', async () => {
    await blogApiActions.checkPageTitle(samplePost.address, titleOf(samplePost.title));
    await blogApiActions.checkPreviewDescription(samplePost.address, samplePost.summary);
  });
});

/** Runs for every file in _posts, so a new post is covered as soon as it is added. */
testEachFound(posts, (post) => {
  test.describe(`the post "${post.title}"`, () => {
    /** These texts are what people see when the post is shared. */
    test('answers 200 with its title and description for link previews', async ({ blogApiActions }) => {
      await test.step('The page has its own texts', async () => {
        await blogApiActions.checkPageTitle(post.address, titleOf(post.title));
        await blogApiActions.checkPreviewDescription(post.address, post.description);
      });
    });

    /** A post that nothing links to is never read. */
    test('is linked from every place that should show it', async ({ blogApiActions }) => {
      await test.step('Each page and the feed have the link', async () => {
        await blogApiActions.checkLinkedFrom(post.address, placesFor(post));
      });
    });

    /** A missing picture leaves a hole in the story. */
    test('has pictures that answer as pictures', async ({ blogApiActions }) => {
      await test.step('The server sends each of them', async () => {
        await blogApiActions.checkPictures(picturesOf(post));
      });
    });
  });
});

/** A shared link with a picture gets more readers. */
testEachFound(postsWithPicture, (post) => {
  test(`a shared link to "${post.title}" shows the picture of the post`, async ({ blogApiActions }) => {
    await test.step('The preview has the picture', async () => {
      await blogApiActions.checkPreviewPicture(post.address, post.image);
    });
  });
});
