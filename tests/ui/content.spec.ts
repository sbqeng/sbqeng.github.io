/** Content rules the owner asked for: name spelling, no phone number, no leftovers, no stock banner. */
import { test } from '../support/site';
import { readTestData } from '../support/test-data';
import { OWNER } from '../data/site-facts';
import type { ContentData } from '../data/types';

const { misspelledName, phoneNumber, shortestPageTitle, accomplishmentPictures, contactLinks } = readTestData<ContentData>('content');

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** The owner changed the spelling, and the old one must not come back. */
test('the name is spelled "Bordovskyi" in all visible text', async ({ contentActions }) => {
  await test.step('The old spelling is nowhere', async () => {
    await contentActions.checkTextNeverMatches(misspelledName);
  });

  await test.step('The sidebar shows the right name', async () => {
    await contentActions.checkName(OWNER.displayName);
  });
});

/** The page is public, and the owner does not want calls from strangers. */
test('no phone number is shown anywhere', async ({ contentActions }) => {
  await test.step('Nothing on the page looks like a phone number', async () => {
    await contentActions.checkTextNeverMatches(phoneNumber);
  });
});

/** The service cards took its place. */
test('the old stock-photo banner is gone', async ({ contentActions }) => {
  await test.step('The old picture is nowhere', async () => {
    await contentActions.checkNoOldBanner();
  });
});

/** Browser tabs and search results show it. */
test('the page has a title', async ({ contentActions }) => {
  await test.step('The title is not empty or cut off', async () => {
    await contentActions.checkPageTitleLength(shortestPageTitle);
  });
});

/** Each accomplishment has one picture. */
test('Accomplishments shows its three pictures', async ({ contentActions }) => {
  await test.step('Every picture is there', async () => {
    await contentActions.checkAccomplishmentPictures(accomplishmentPictures);
  });
});

/** This is how recruiters reach the owner. */
test('the contact icons link to LinkedIn, e-mail and GitHub, in that order', async ({ contentActions }) => {
  await test.step('Every icon leads to the right place', async () => {
    await contentActions.checkContactLinks(contactLinks);
  });
});
