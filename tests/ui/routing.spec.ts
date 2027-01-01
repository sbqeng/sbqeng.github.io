/**
 * Section addresses such as /resume.
 * The site is one page on GitHub Pages, so these addresses only work through 404.html (a redirect).
 * Bug fixed earlier: opening /mission in a new tab showed GitHub's 404 page.
 */
import { test, SECTION_IDS } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { AddressesData, MenuData, RoutingData } from '../data/types';

const { notSections } = readTestData<AddressesData>('addresses');
const { furthestHeading } = readTestData<MenuData>('menu');
const { spellings, brokenQueries, twoSections, unknownAddress, unknownHash, timeToReact } = readTestData<RoutingData>('routing');

test.describe('opening a section address directly', () => {
  /** People share these addresses, and nobody should have to look for the section again. */
  testEach(SECTION_IDS, (id) => {
    test(`/${id} shows that section`, async ({ siteActions }) => {
      await test.step(`Open /${id}`, async () => {
        await siteActions.openSection(id);
      });

      await test.step('The address stays, and the menu highlights the section', async () => {
        await siteActions.checkAddress(`/${id}`);
        await siteActions.checkHighlightedSection(id);
      });

      await test.step('The section starts at the top of the window', async () => {
        await siteActions.checkStartsNearTop(id, furthestHeading);
      });
    });
  });

  /** People type addresses by hand, and mail programs add things to them. */
  testEach(spellings, ({ name, address }) => {
    test(`${name} (${address}) still works and shows a clean /resume`, async ({ siteActions }) => {
      await test.step(`Open ${address}`, async () => {
        await siteActions.openAddress(address);
      });

      await test.step('It is Online Resume, with its clean address', async () => {
        await siteActions.checkAddress('/resume');
        await siteActions.checkHighlightedSection('resume');
      });
    });
  });

  /** A recruiter who gets this link should see how to download the resume without scrolling. */
  test('the Resume buttons are visible after opening /resume', async ({ siteActions, resumeActions }) => {
    await test.step('Open /resume', async () => {
      await siteActions.openSection('resume');
    });

    await test.step('Both buttons are on screen', async () => {
      await resumeActions.checkMainButtonOnScreen();
      await resumeActions.checkDownloadButtonOnScreen();
    });
  });
});

test.describe('addresses that are not sections', () => {
  /** A visitor with a wrong link must not get stuck. */
  testEach(notSections, (address) => {
    test(`${address} shows the 404 page with a way home`, async ({ notFoundActions }) => {
      await test.step(`Open ${address}`, async () => {
        await notFoundActions.openUnknownAddress(address);
      });

      await test.step('The page says 404 and offers a way home', async () => {
        await notFoundActions.checkHeading();
        await notFoundActions.checkWayHome();
      });
    });
  });

  /** A way out that leads nowhere is worse than none. */
  test('the way home from the 404 page works', async ({ notFoundActions, siteActions }) => {
    await test.step('Open an address that does not exist', async () => {
      await notFoundActions.openUnknownAddress(unknownAddress);
    });

    await test.step('Click the link back', async () => {
      await notFoundActions.goHome();
    });

    await test.step('It is the home page', async () => {
      await siteActions.checkAddress('/');
      await siteActions.checkHomePage();
    });
  });
});

test.describe('broken or hostile parameters', () => {
  /** Anyone can put anything into a link, and the page must not care. */
  testEach(brokenQueries, (query) => {
    test(`/${query} stays at the top of the home page without errors`, async ({ siteActions }) => {
      await test.step('Open the home page with this in the address', async () => {
        await siteActions.openAddressAndLetItReact(`/${query}`, timeToReact);
      });

      await test.step('It is the top of the home page', async () => {
        await siteActions.checkHomePage();
        await siteActions.checkAtTop();
      });
    });
  });

  /** One clear rule is better than a page that jumps twice. */
  test('two section values: the first one wins', async ({ siteActions }) => {
    await test.step('Open an address that names two sections', async () => {
      await siteActions.openAddress(twoSections);
    });

    await test.step('It is the first of them', async () => {
      await siteActions.checkAddress('/resume');
    });
  });
});

/** Other tools use the hash too, so the website only touches the names it knows. */
test('an unknown #hash is left alone', async ({ siteActions }) => {
  await test.step('Open the home page with an unknown hash', async () => {
    await siteActions.openAddressAndLetItReact(unknownHash, timeToReact);
  });

  await test.step('The address is still the same', async () => {
    await siteActions.checkAddress(unknownHash);
  });
});
