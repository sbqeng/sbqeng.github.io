/** The "Back to top" button: when it is there, what it does and that it stays clear of the sidebar. */
import { test } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { TopButtonData, SharedData } from '../data/types';

const { phone } = readTestData<SharedData>('shared');
const { name, sections, windows } = readTestData<TopButtonData>('top-button');

/** There is nowhere to go up to, so the button would only be in the way. */
test('is hidden at the top of the page', async ({ siteActions, topButtonActions }) => {
  await test.step('Open the website', async () => {
    await siteActions.openHomePage();
  });

  await test.step('There is no button', async () => {
    await topButtonActions.checkHidden();
  });
});

/** The address must change too, or a reload would jump back down to the section. */
testEach(sections, (section) => {
  test(`takes the visitor from "${section}" back to the top and the plain address`, async ({ siteActions, topButtonActions }) => {
    await test.step('Open a section far down the page', async () => {
      await siteActions.openSection(section);
      await siteActions.checkHighlightedSection(section);
    });

    await test.step('Press the button', async () => {
      await topButtonActions.press();
    });

    await test.step('The visitor is at the top, where the button is gone', async () => {
      await siteActions.checkAtTop();
      await topButtonActions.checkHidden();
    });

    await test.step('The menu and the address show the start of the page', async () => {
      await siteActions.checkHighlightedSection('mission');
      await siteActions.checkAddress('/');
    });
  });
});

/** Some visitors do not see the arrow or do not use a mouse. */
test('works with the keyboard and has a name for screen readers', async ({ siteActions, topButtonActions }) => {
  await test.step('Open a section far down the page', async () => {
    await siteActions.openSection('resume');
  });

  await test.step('The button has a name', async () => {
    await topButtonActions.checkName(name);
  });

  await test.step('Pressing Enter on it leads to the top', async () => {
    await topButtonActions.pressWithKeyboard();
    await siteActions.checkAtTop();
  });
});

/** A phone has the longest way back to the top. */
test('works on a phone', async ({ siteActions, topButtonActions }) => {
  await test.step('Open the last section on a phone', async () => {
    await siteActions.resizeWindow(phone.width, phone.height);
    await siteActions.openSection('recommendations');
  });

  await test.step('The button leads to the top', async () => {
    await topButtonActions.press();
    await siteActions.checkAtTop();
  });
});

/** The sidebar gets wider with the window, and the button must never cover it. */
testEach(windows, ({ width, height }) => {
  test(`stays beside the sidebar, not on it, in a ${width}px wide window`, async ({ siteActions, topButtonActions }) => {
    await test.step('Open a section in a window of this size', async () => {
      await siteActions.resizeWindow(width, height);
      await siteActions.openSection('resume');
    });

    await test.step('The button is beside the sidebar', async () => {
      await topButtonActions.checkBesideSidebar();
    });
  });
});
