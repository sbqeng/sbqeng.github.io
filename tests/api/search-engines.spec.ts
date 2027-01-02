/** What search engines read: the texts of the home page, the sitemap with every page, and robots.txt that tells them where it is. */
import { test } from '../support/api';
import { readPosts } from '../support/posts';
import { readTestData } from '../support/test-data';
import type { SearchEnginesData, SharedData } from '../data/types';

const { blogAddress } = readTestData<SharedData>('shared');
const { website, sitemapAddress, robotsAddress, homePage } = readTestData<SearchEnginesData>('search-engines');
const pages = ['/', blogAddress, ...readPosts().map((post) => post.address)];

/** A page that is not in the sitemap may never show up in a search. */
test('the sitemap lists the home page, the list of posts and every post, and nothing else', async ({ searchEngineActions }) => {
  await test.step('Every page is listed once', async () => {
    await searchEngineActions.checkSitemapPages(sitemapAddress, pages);
  });

  await test.step('The links lead to the public website', async () => {
    await searchEngineActions.checkSitemapWebsite(sitemapAddress, website);
  });
});

/** One wrong line in this file hides the whole website from Google. */
test('robots.txt leads search engines to the sitemap and blocks nothing', async ({ searchEngineActions }) => {
  await test.step('It says where the sitemap is', async () => {
    await searchEngineActions.checkRobotsNamesSitemap(robotsAddress, website, sitemapAddress);
  });

  await test.step('Search engines may read everything', async () => {
    await searchEngineActions.checkRobotsBlocksNothing(robotsAddress);
  });
});

/** The title and the description are what people see in the search results. */
test('the home page has a title, a description and the owner code for Google', async ({ searchEngineActions }) => {
  await test.step('The search result has its texts', async () => {
    await searchEngineActions.checkTitle(homePage.title);
    await searchEngineActions.checkDescription(homePage.description);
  });

  await test.step('Google can see who owns the website', async () => {
    await searchEngineActions.checkOwnerCode(homePage.ownerCode);
  });
});
