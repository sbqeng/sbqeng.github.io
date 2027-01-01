/** Links in the page: anchors point somewhere, outside links are safe, and old names are gone. */
import { test } from '../support/api';
import { SECTION_IDS } from '../support/sections';
import { readTestData } from '../support/test-data';
import { testEach } from '../support/test-each';
import type { LinksData } from '../data/types';

const { oldAddresses } = readTestData<LinksData>('links');

/** A link to a place that is gone does nothing when a visitor clicks it. */
test('every #anchor link points to an element that exists', async ({ linksApiActions }) => {
  await test.step('Each link finds its place', async () => {
    await linksApiActions.checkPlacesExist();
  });
});

/** The menu is the only way to see at once what the page has. */
test('the menu links match the five section addresses', async ({ linksApiActions }) => {
  await test.step('Every section is in the menu, in page order', async () => {
    await linksApiActions.checkMenu(SECTION_IDS);
  });
});

test.describe('outside links', () => {
  /** An address without https can be read and changed on the way. */
  test('all use https', async ({ linksApiActions }) => {
    await test.step('No link starts with http://', async () => {
      await linksApiActions.checkOutsideLinksAreSecure();
    });
  });

  /** The opened website must not be able to change this page. */
  test('all links that open a new tab also say rel="noopener"', async ({ linksApiActions }) => {
    await test.step('Each of them is protected', async () => {
      await linksApiActions.checkNewTabsAreSafe();
    });
  });

  /** An old address can stop working, or belong to somebody else one day. */
  testEach(oldAddresses, (address) => {
    test(`none uses the old address ${address}`, async ({ linksApiActions }) => {
      await test.step('The old address is gone', async () => {
        await linksApiActions.checkNotMentioned(address);
      });
    });
  });

  /** Other websites are slow and can fail for reasons we do not control, so it runs only when asked: CHECK_EXTERNAL=1 npm run test:api */
  test('every outside link answers (only with CHECK_EXTERNAL=1)', async ({ linksApiActions }) => {
    test.skip(!process.env.CHECK_EXTERNAL, 'set CHECK_EXTERNAL=1 to check outside websites');

    await test.step('Ask each website', async () => {
      await linksApiActions.checkOutsideLinksAnswer();
    });
  });
});
