/** Light and dark theme: light by default, the choice is remembered, both switches work. */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { ThemeData, SharedData } from '../data/types';

const { phone } = readTestData<SharedData>('shared');
const { brokenSavedValues } = readTestData<ThemeData>('theme');

/** The owner wants every visitor to meet the light version first. */
test('light is the default', async ({ siteActions, themeActions }) => {
  await test.step('A visitor comes for the first time', async () => {
    await siteActions.openHomePage();
  });

  await test.step('The page is light and the switch says so', async () => {
    await themeActions.checkTheme('light');
    await themeActions.checkPressedButton('light');
  });
});

test.describe('a visitor whose computer is set to dark mode', () => {
  test.use({ colorScheme: 'dark' });

  /** The computer setting must not win over the owner's choice. */
  test('still gets light first (the site does not follow the computer setting)', async ({ siteActions, themeActions }) => {
    await test.step('A visitor comes for the first time', async () => {
      await siteActions.openHomePage();
    });

    await test.step('The page is light', async () => {
      await themeActions.checkTheme('light');
    });
  });
});

/** Choosing again on every visit would be annoying. */
test('dark is remembered after reload, and switching back is remembered too', async ({ siteActions, themeActions }) => {
  await test.step('A visitor chooses dark', async () => {
    await siteActions.openHomePage();
    await themeActions.choose('dark');
    await themeActions.checkTheme('dark');
  });

  await test.step('Dark is still there after a reload', async () => {
    await siteActions.reloadPage();
    await themeActions.checkTheme('dark');
  });

  await test.step('The visitor goes back to light', async () => {
    await themeActions.choose('light');
  });

  await test.step('Light is still there after a reload', async () => {
    await siteActions.reloadPage();
    await themeActions.checkTheme('light');
  });
});

/** The switch must show the truth, also to screen readers. */
test('the right switch button shows as pressed', async ({ siteActions, themeActions }) => {
  await test.step('A visitor chooses dark', async () => {
    await siteActions.openHomePage();
    await themeActions.choose('dark');
  });

  await test.step('Only the dark button is pressed', async () => {
    await themeActions.checkPressedButton('dark');
  });
});

/** Other programs and old versions can leave anything in the storage. */
testEach(brokenSavedValues, (saved) => {
  test(`a broken saved value ("${saved}") falls back to light`, async ({ siteActions, themeActions }) => {
    await test.step('The browser has a broken saved theme', async () => {
      await themeActions.saveInStorage(saved);
    });

    await test.step('The visitor opens the website', async () => {
      await siteActions.openHomePage();
    });

    await test.step('The page is light', async () => {
      await themeActions.checkTheme('light');
    });
  });
});

/** A switch that changes only its own look would be useless. */
test('the page colours really change', async ({ siteActions, themeActions }) => {
  await test.step('A visitor comes for the first time', async () => {
    await siteActions.openHomePage();
  });

  await test.step('The background gets another colour with dark', async () => {
    await themeActions.chooseAndCheckNewBackground('dark');
  });
});

/** A second click is not a wish for the opposite. */
test('choosing the theme that is already active changes nothing', async ({ siteActions, themeActions }) => {
  await test.step('A visitor comes for the first time', async () => {
    await siteActions.openHomePage();
  });

  await test.step('The visitor chooses light, which is already on', async () => {
    await themeActions.choose('light');
  });

  await test.step('The page is still light', async () => {
    await themeActions.checkTheme('light');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: phone });

  /** The side menu with the usual switch is hidden on a phone. */
  test('the top bar has its own theme button that switches both ways', async ({ siteActions, themeActions }) => {
    await test.step('A visitor comes for the first time', async () => {
      await siteActions.openHomePage();
    });

    await test.step('The first press makes the page dark', async () => {
      await themeActions.pressTopBarButton();
      await themeActions.checkTheme('dark');
    });

    await test.step('The second press makes it light again', async () => {
      await themeActions.pressTopBarButton();
      await themeActions.checkTheme('light');
    });
  });
});
