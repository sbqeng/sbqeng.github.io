/** Basic accessibility rules that are cheap to check: names for images, buttons and links, and keyboard use. */
import { test } from '../support/site';

test.beforeEach(async ({ siteActions }) => {
  await siteActions.openHomePage();
});

/** Without it, a screen reader reads the name of the file aloud. */
test('every image has an alt attribute', async ({ accessibilityActions }) => {
  await accessibilityActions.checkImages();
});

/** Without a name, a visitor hears only "button". */
test('every button has a name a screen reader can read', async ({ accessibilityActions }) => {
  await accessibilityActions.checkButtons();
});

/** Without a name, a visitor hears only "link" or a long address. */
test('every link has a name a screen reader can read', async ({ accessibilityActions }) => {
  await accessibilityActions.checkLinks();
});

/** Some visitors do not use a mouse. */
test('the menu can be reached and used with the keyboard only', async ({ menuActions, siteActions }) => {
  await test.step('Move to a menu item and press Enter', async () => {
    await menuActions.chooseWithKeyboard('resume');
  });

  await test.step('The page goes to that section', async () => {
    await siteActions.checkAddress('/resume');
  });
});

/** A screen reader needs it to pronounce the words right. */
test('the page language is set', async ({ accessibilityActions }) => {
  await accessibilityActions.checkLanguage();
});
