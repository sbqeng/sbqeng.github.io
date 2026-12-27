/** What the server answers for the blog: the list of posts, the RSS feed and the link preview tags. */
import { test, expect } from '@playwright/test';
import { BLOG_ADDRESS, FEED_ADDRESS, SAMPLE_POST_ADDRESS } from '../data/addresses';
import { OWNER, SAMPLE_POST } from '../data/site-facts';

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
