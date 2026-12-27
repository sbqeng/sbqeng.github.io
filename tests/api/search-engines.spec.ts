/** What search engines read: the texts of the home page, the sitemap with every page, and robots.txt that tells them where it is. */
import { test, expect } from '@playwright/test';
import { draftAddresses, readPosts } from '../support/posts';
import { BLOG_ADDRESS, ROBOTS_ADDRESS, SITEMAP_ADDRESS } from '../data/addresses';
import { HOME_PAGE_FOR_GOOGLE, SITE_URL } from '../data/site-facts';

test('the sitemap lists the home page, the list of posts and every post, and nothing else', async ({ request }) => {
  const response = await request.get(SITEMAP_ADDRESS);
  expect(response.status()).toBe(200);
  const listed = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = ['/', BLOG_ADDRESS, ...readPosts().map((post) => post.address)].map((address) => SITE_URL + address);
  // The local build also has the sample drafts, the live site does not.
  const drafts = draftAddresses().map((address) => SITE_URL + address);
  expect(listed.filter((address) => !drafts.includes(address)).sort()).toEqual(expected.sort());
});

test('robots.txt leads search engines to the sitemap and blocks nothing', async ({ request }) => {
  const response = await request.get(ROBOTS_ADDRESS);
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain(`Sitemap: ${SITE_URL}${SITEMAP_ADDRESS}`);
  expect(text).not.toMatch(/^Disallow:\s*\/\s*$/m);
});

test('the home page has a title, a description and the owner code for Google', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain(`<title>${HOME_PAGE_FOR_GOOGLE.title}</title>`);
  expect(html).toContain(`<meta name="description" content="${HOME_PAGE_FOR_GOOGLE.description}"`);
  expect(html).toContain(`<meta name="google-site-verification" content="${HOME_PAGE_FOR_GOOGLE.ownerCode}"`);
});
