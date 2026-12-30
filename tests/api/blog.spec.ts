/** What the server answers for the blog: the list of posts, the RSS feed and the link preview tags. */
import { test, expect } from '@playwright/test';
import { readable } from '../support/html';
import { newestPosts, readPosts, type Post } from '../support/posts';
import { BLOG_ADDRESS, FEED_ADDRESS, SAMPLE_POST_ADDRESS } from '../data/addresses';
import { HOME_PAGE_POST_LIMIT, OWNER, SAMPLE_POST } from '../data/site-facts';
import { testEach } from '../support/test-each';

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
  const html = await (await request.get(SAMPLE_POST_ADDRESS)).text();
  expect(html).toContain(`<title>${SAMPLE_POST.title} | ${OWNER.displayName}</title>`);
  expect(html).toContain(`<meta property="og:description" content="${SAMPLE_POST.summary}`);
});

const homePageAddresses = newestPosts(HOME_PAGE_POST_LIMIT).map((post) => post.address);
const isOnHomePage = (post: Post) => homePageAddresses.includes(post.address);

/** Runs for every file in _posts, so a new post is covered as soon as it is added. */
testEach(readPosts(), (post) => {
  test.describe(`the post "${post.title}"`, () => {
    test('answers 200 with its title and description for link previews', async ({ request }) => {
      const response = await request.get(post.address);
      expect(response.status()).toBe(200);
      const html = readable(await response.text());
      expect(html).toContain(`<title>${readable(post.title)} | ${OWNER.displayName}</title>`);
      expect(html).toContain(`<meta property="og:description" content="${readable(post.description)}`);
      if (post.image) expect(html).toMatch(new RegExp(`<meta property="og:image" content="[^"]*${post.image}"`));
    });

    test('is linked from every place that should show it', async ({ request }) => {
      const places = [BLOG_ADDRESS, FEED_ADDRESS, ...(isOnHomePage(post) ? ['/'] : [])];
      for (const place of places) {
        expect(await (await request.get(place)).text(), place).toContain(`${post.address}"`);
      }
    });

    test('has pictures that answer as pictures', async ({ request }) => {
      for (const picture of [...post.pictures, ...(post.image ? [post.image] : [])]) {
        const response = await request.get(picture);
        expect(response.status(), picture).toBe(200);
        expect(response.headers()['content-type'], picture).toContain('image/');
      }
    });
  });
});
