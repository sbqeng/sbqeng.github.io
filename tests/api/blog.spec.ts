/** What the server answers for the blog: the list of posts, the RSS feed and the link preview tags. */
import { expect } from '@playwright/test';
import { test } from '../support/api';
import { readable } from '../support/html';
import { newestPosts, picturesOf, readPosts, type Post } from '../support/posts';
import { readTestData } from '../support/test-data';
import { BLOG_ADDRESS, FEED_ADDRESS } from '../data/addresses';
import { OWNER } from '../data/site-facts';
import type { BlogData } from '../data/types';
import { testEachFound } from '../support/test-each';

const { postsOnHomePage, samplePost } = readTestData<BlogData>('blog');

test('the list of posts answers 200 as HTML', async ({ request }) => {
  const response = await request.get(BLOG_ADDRESS);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
});

test('the RSS feed exists and names the owner', async ({ request }) => {
  const response = await request.get(FEED_ADDRESS);
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain(`<title type="html">${OWNER.displayName}</title>`);
});

test('a post has its own page title and description for search engines and link previews', async ({ request }) => {
  test.skip(!!process.env.BASE_URL, 'the sample post is a draft, so the live site does not have it');
  const html = await (await request.get(samplePost.address)).text();
  expect(html).toContain(`<title>${samplePost.title} | ${OWNER.displayName}</title>`);
  expect(html).toContain(`<meta property="og:description" content="${samplePost.summary}`);
});

const homePageAddresses = newestPosts(postsOnHomePage).map((post) => post.address);
/** Every page that must link to the post. */
const placesFor = (post: Post) => (homePageAddresses.includes(post.address) ? [BLOG_ADDRESS, FEED_ADDRESS, '/'] : [BLOG_ADDRESS, FEED_ADDRESS]);

/** Runs for every file in _posts, so a new post is covered as soon as it is added. */
testEachFound(readPosts(), (post) => {
  test.describe(`the post "${post.title}"`, () => {
    test('answers 200 with its title and description for link previews', async ({ request }) => {
      const response = await request.get(post.address);
      expect(response.status()).toBe(200);
      const html = readable(await response.text());
      expect(html).toContain(`<title>${readable(post.title)} | ${OWNER.displayName}</title>`);
      expect(html).toContain(`<meta property="og:description" content="${readable(post.description)}`);
      if (post.image) expect(html).toMatch(new RegExp(`<meta property="og:image" content="[^"]*${post.image}"`));
    });

    /** A post that nothing links to is never read. */
    test('is linked from every place that should show it', async ({ siteApiActions }) => {
      await test.step('Each page and the feed have the link', async () => {
        await siteApiActions.checkLinkedFrom(post.address, placesFor(post));
      });
    });

    /** A missing picture leaves a hole in the story. */
    test('has pictures that answer as pictures', async ({ siteApiActions }) => {
      await test.step('The server sends each of them', async () => {
        await siteApiActions.checkPictures(picturesOf(post));
      });
    });
  });
});
