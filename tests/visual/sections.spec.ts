/**
 * Visual tests: each part of the website must look like its saved picture in tests/visual/pictures.
 * GitHub takes and compares the pictures, because every computer draws letters a little differently.
 * Changed the look on purpose? Add the label "new pictures" to the pull request.
 */
import { test, SECTION_IDS } from '../support/site';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';
import type { VisualData } from '../data/types';

const { screens } = readTestData<VisualData>('visual');
const [phone, phoneInDark, tablet, desktop] = Object.keys(screens);

/** A change in one place can move or recolour something in another place, and nobody looks at every screen by hand. */
testEach(SECTION_IDS, (sectionId) => {
  test(`the ${sectionId} section looks the same as before`, async ({ visualActions }) => {
    await test.step('On a phone', async () => {
      await visualActions.compareSection(sectionId, phone);
    });

    await test.step('On a phone in the dark theme', async () => {
      await visualActions.compareSection(sectionId, phoneInDark);
    });

    await test.step('On a tablet', async () => {
      await visualActions.compareSection(sectionId, tablet);
    });

    await test.step('On a desktop', async () => {
      await visualActions.compareSection(sectionId, desktop);
    });
  });
});

/** Every post uses this page, with the side menu and the footer around it. */
test('a blog post looks the same as before', async ({ visualActions }) => {
  await test.step('On a phone', async () => {
    await visualActions.compareBlogPost(phone);
  });

  await test.step('On a phone in the dark theme', async () => {
    await visualActions.compareBlogPost(phoneInDark);
  });

  await test.step('On a tablet', async () => {
    await visualActions.compareBlogPost(tablet);
  });

  await test.step('On a desktop', async () => {
    await visualActions.compareBlogPost(desktop);
  });
});
