/** Page layout: sidebar (fits windows 600px tall and up), banner shape, and no sideways scrolling at common sizes. */
import { test, SECTION_IDS } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { LayoutData, SharedData } from '../data/types';

const { phone, screenWidths, sidebarWindowHeights } = readTestData<SharedData>('shared');

const {
  desktopWidth, tablet, bannerWindows, lowestBanner, flattestBanner, smallestGapAbovePhoto, smallestSpaceBelowSection, wideWindows,
} = readTestData<LayoutData>('layout');

test.describe('sidebar', () => {
  /** Two scrollbars next to each other look broken, and hide the contact icons at the bottom. */
  testEach(wideWindows, ({ width, height }) => {
    test(`has no scrollbar of its own in a wide window of ${width} by ${height}`, async ({ siteActions, menuActions }) => {
      await test.step('Open the home page in this window', async () => {
        await siteActions.resizeWindow(width, height);
        await siteActions.openHomePage();
      });

      await test.step('The whole sidebar fits', async () => {
        await menuActions.checkSidebarFits();
      });
    });
  });

  testEach(sidebarWindowHeights, (height) => {
    test(`has no scrollbar of its own when the window is ${height}px tall`, async ({ siteActions, menuActions }) => {
      await test.step('Open the home page in a window of this height', async () => {
        await siteActions.resizeWindow(desktopWidth, height);
        await siteActions.openHomePage();
      });

      await test.step('The whole sidebar fits', async () => {
        await menuActions.checkSidebarFits();
      });
    });
  });

  /** The switch sits right above the photo and once covered part of it. */
  test('keeps the theme switch clear of the photo', async ({ siteActions, themeActions }) => {
    await test.step('Open the home page', async () => {
      await siteActions.openHomePage();
    });

    await test.step('There is space between the switch and the photo', async () => {
      await themeActions.checkGapAbovePhoto(smallestGapAbovePhoto);
    });
  });
});

test.describe('top banner shape', () => {
  /** The banner touches the edges of the page, where round corners would leave gaps. */
  test('has square corners', async ({ siteActions, heroActions }) => {
    await test.step('Open the home page', async () => {
      await siteActions.openHomePage();
    });

    await test.step('No corner is round', async () => {
      await heroActions.checkSquareCorners();
    });
  });

  /** The banner is the first thing a visitor sees, so it needs room for the cards. */
  testEach(bannerWindows, ({ width, height }) => {
    test(`is tall enough, and not flat, in a ${width}x${height} window`, async ({ siteActions, heroActions }) => {
      await test.step('Open the home page in a window of this size', async () => {
        await siteActions.resizeWindow(width, height);
        await siteActions.openHomePage();
      });

      await test.step('The banner has a good shape', async () => {
        await heroActions.checkHeight(lowestBanner);
        await heroActions.checkNotFlat(flattestBanner);
      });
    });
  });

  /** An empty strip beside the banner would look like a mistake. */
  test('fills the full width of the content area', async ({ siteActions, heroActions }) => {
    await test.step('Open the home page', async () => {
      await siteActions.openHomePage();
    });

    await test.step('The banner goes from edge to edge', async () => {
      await heroActions.checkFullWidth();
    });
  });
});

test.describe('no sideways scrolling', () => {
  /** What is too wide makes the page slide left and right on a desktop, and is cut off on a phone. */
  testEach(screenWidths, (width) => {
    test(`at ${width}px wide`, async ({ siteActions }) => {
      await test.step('Open the home page in a window of this width', async () => {
        await siteActions.resizeWindow(width, phone.height);
        await siteActions.openHomePage();
      });

      await test.step('Nothing is wider than the window', async () => {
        await siteActions.checkNoSidewaysScrolling();
      });
    });
  });
});

test.describe('space under each section on a phone', () => {
  /** Without the space, a visitor cannot see where one section ends and the next one starts. */
  testEach(SECTION_IDS, (sectionId) => {
    test(`${sectionId} does not touch what comes after it`, async ({ siteActions }) => {
      await test.step('Open the home page on a phone', async () => {
        await siteActions.resizeWindow(phone.width, phone.height);
        await siteActions.openHomePage();
      });

      await test.step('There is empty space below the section', async () => {
        await siteActions.checkSpaceBelow(sectionId, smallestSpaceBelowSection);
      });
    });
  });
});

test.describe('side menu or top bar', () => {
  /** A visitor always needs one menu, and never two. */
  test('desktop shows the sidebar and hides the top bar', async ({ siteActions, menuActions }) => {
    await test.step('Open the home page on a desktop', async () => {
      await siteActions.openHomePage();
    });

    await test.step('The menu is in the sidebar', async () => {
      await menuActions.checkSidebarInsteadOfTopBar();
    });
  });

  /** The sidebar would take too much of a small screen. */
  test('tablet shows the top bar and hides the sidebar', async ({ siteActions, menuActions }) => {
    await test.step('Open the home page on a tablet', async () => {
      await siteActions.resizeWindow(tablet.width, tablet.height);
      await siteActions.openHomePage();
    });

    await test.step('The menu is in the top bar', async () => {
      await menuActions.checkTopBarInsteadOfSidebar();
    });
  });
});
