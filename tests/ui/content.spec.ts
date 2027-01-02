/** Content rules the owner asked for: name spelling, no phone number, no leftovers, no stock banner. */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { ContentData, SharedData } from '../data/types';

const { ownerName } = readTestData<SharedData>('shared');
const { misspelledName, phoneNumber, shortestPageTitle, contactLinks, contactNames, iconColours } = readTestData<ContentData>('content');

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** The owner changed the spelling, and the old one must not come back. */
test('the name is spelled "Bordovskyi" in all visible text', async ({ contentActions }) => {
  await test.step('The old spelling is nowhere', async () => {
    await contentActions.checkTextNeverMatches(misspelledName);
  });

  await test.step('The sidebar shows the right name', async () => {
    await contentActions.checkName(ownerName);
  });
});

/** The page is public, and the owner does not want calls from strangers. */
test('no phone number is shown anywhere', async ({ contentActions }) => {
  await contentActions.checkTextNeverMatches(phoneNumber);
});

/** The service cards took its place. */
test('the old stock-photo banner is gone', async ({ contentActions }) => {
  await contentActions.checkNoOldBanner();
});

/** Browser tabs and search results show it. */
test('the page has a title', async ({ contentActions }) => {
  await contentActions.checkPageTitleLength(shortestPageTitle);
});

/** This is how recruiters reach the owner. */
test('the contact icons link to LinkedIn, GitHub, X, Threads and dev.to, in that order', async ({ contentActions }) => {
  await test.step('Every icon leads to the right place', async () => {
    await contentActions.checkContactLinks(contactLinks);
  });

  await test.step('Every icon says where it leads', async () => {
    await contentActions.checkContactNames(contactNames);
  });
});

/** The neon colour is what tells the icons apart. */
testEach(iconColours, ({ name, colour }) => {
  test(`the ${name} icon keeps its colour when pointed at`, async ({ contentActions }) => {
    await contentActions.checkColourKeptOnHover(name, colour);
  });
});
