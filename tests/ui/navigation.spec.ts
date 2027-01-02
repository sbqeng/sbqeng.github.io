/** The side menu: where it scrolls to, the address it shows, and how it behaves on a phone. */
import { test, SECTION_IDS } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { MenuData, SharedData } from '../data/types';

const { phone } = readTestData<SharedData>('shared');
const { furthestHeading, pastTheBanner } = readTestData<MenuData>('menu');
const LAST_SECTION = SECTION_IDS[SECTION_IDS.length - 1];

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

test.describe('desktop menu', () => {
  /** The address can be copied and shared, so it must name the section on screen. */
  testEach(SECTION_IDS, (id) => {
    test(`"${id}" scrolls to the section content and shows /${id}`, async ({ menuActions, siteActions }) => {
      await test.step(`Choose "${id}" in the menu`, async () => {
        await menuActions.chooseItem(id);
      });

      await test.step('The address names the section', async () => {
        await siteActions.checkAddress(`/${id}`);
      });

      await test.step('The section starts at the top of the window', async () => {
        await siteActions.checkStartsNearTop(id, furthestHeading);
      });

      await test.step('The menu highlights it', async () => {
        await siteActions.checkHighlightedSection(id);
      });
    });
  });

  /** The highlight tells a visitor where they are, and nobody is in two places. */
  test('only one menu item is highlighted at a time', async ({ menuActions, siteActions }) => {
    await test.step('Choose Blog in the menu', async () => {
      await menuActions.chooseItem('blog');
      await siteActions.checkAddress('/blog');
    });

    await test.step('Blog is the only highlighted item', async () => {
      await menuActions.checkOnlyHighlightedItem('blog');
    });
  });

  /** The banner and Mission share one section, so the start of the section is the wrong place. */
  test('going to Mission lands on the Mission heading, not on the banner', async ({ menuActions, siteActions, resumeActions }) => {
    await test.step('Go down to Online Resume first', async () => {
      await menuActions.chooseItem('resume');
      await resumeActions.checkMainButtonOnScreen();
    });

    await test.step('Choose Mission in the menu', async () => {
      await menuActions.chooseItem('mission');
    });

    await test.step('The heading is on screen, and the page is not at the banner', async () => {
      await siteActions.checkScrolledPast(pastTheBanner);
      await siteActions.checkHeadingOnScreen('mission');
    });
  });

  /** A visitor who reloads wants to go on reading in the same place. */
  test('reloading keeps the section', async ({ menuActions, siteActions }) => {
    await test.step('Choose Recommendations in the menu', async () => {
      await menuActions.chooseItem('recommendations');
      await siteActions.checkAddress('/recommendations');
    });

    await test.step('Reload the page', async () => {
      await siteActions.reloadPage();
    });

    await test.step('It is still Recommendations', async () => {
      await siteActions.checkAddress('/recommendations');
      await siteActions.checkHighlightedSection('recommendations');
    });
  });

  /** Many people double-click everything. */
  test('clicking the same item twice does not break anything', async ({ menuActions, siteActions, resumeActions }) => {
    await test.step('Choose Online Resume twice', async () => {
      await menuActions.clickItems(['resume', 'resume']);
    });

    await test.step('Online Resume is open', async () => {
      await siteActions.checkAddress('/resume');
      await resumeActions.checkMainButtonOnScreen();
    });
  });

  /** An impatient visitor clicks again before the page has stopped scrolling. */
  test('clicking every item one after another always ends on the last one', async ({ menuActions, siteActions }) => {
    await test.step('Click every menu item', async () => {
      await menuActions.clickItems(SECTION_IDS);
    });

    await test.step('The last one is highlighted, and the address is its own', async () => {
      await menuActions.checkOnlyHighlightedItem(LAST_SECTION);
      await siteActions.checkAddress(`/${LAST_SECTION}`);
    });
  });

  /** A recruiter who opens the resume should see how to download it without scrolling. */
  test('the Resume buttons are visible after choosing Online Resume', async ({ menuActions, resumeActions }) => {
    await test.step('Choose Online Resume in the menu', async () => {
      await menuActions.chooseItem('resume');
    });

    await test.step('The main button is on screen', async () => {
      await resumeActions.checkMainButtonOnScreen();
    });
  });

  /** A section that is missing from the menu is hard to find. */
  test('the menu lists exactly the sections, in page order', async ({ menuActions, siteActions }) => {
    await test.step('The menu has every section and nothing else', async () => {
      await menuActions.checkItems(SECTION_IDS);
    });

    await test.step('The page has them in the same order', async () => {
      await siteActions.checkSectionOrder(SECTION_IDS);
    });
  });
});

test.describe('phone menu', () => {
  test.use({ viewport: phone });

  /** The open menu covers the page, so it must get out of the way by itself. */
  test('opens, closes after choosing a section, and shows the address', async ({ menuActions, siteActions }) => {
    await test.step('Open the menu', async () => {
      await menuActions.openOnPhone();
      await menuActions.checkOpenOnPhone();
    });

    await test.step('Choose Online Resume', async () => {
      await menuActions.chooseItem('resume');
    });

    await test.step('The menu is closed, and the address names the section', async () => {
      await menuActions.checkClosedOnPhone();
      await siteActions.checkAddress('/resume');
    });
  });

  /** The top bar stays on screen and could cover the start of a section. */
  testEach(SECTION_IDS, (id) => {
    test(`the "${id}" heading is not hidden under the top bar`, async ({ menuActions, siteActions }) => {
      await test.step(`Choose "${id}" in the phone menu`, async () => {
        await menuActions.openOnPhone();
        await menuActions.chooseItem(id);
        await siteActions.checkAddress(`/${id}`);
      });

      await test.step('The heading is below the top bar', async () => {
        await menuActions.checkHeadingBelowTopBar(id);
      });
    });
  });
});
