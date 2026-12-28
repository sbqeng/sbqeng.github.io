/**
 * Visual tests: each part of the site must look like its saved picture in tests/visual/pictures.
 * GitHub takes and compares the pictures, because every computer draws letters a little differently.
 * Changed the look on purpose? Add the label "new pictures" to the pull request.
 */
import { test, expect, SECTION_IDS } from '../support/site';
import { PICTURE_SCREENS } from '../data/site-facts';
import { SAMPLE_POST_ADDRESS } from '../data/addresses';

/** An arrow button that moves changes 60 pixels or more. The same page drawn twice can differ by about 40, in the edges of big letters. */
const TOLERANCE = { threshold: 0.1, maxDiffPixels: 20 };
const HIDE_WHAT_DIFFERS = 'tests/visual/hide.css';

// Letters keep their own shapes, instead of being adjusted to the settings of the computer.
test.use({ launchOptions: { args: ['--font-render-hinting=none'] } });

for (const { name, width, height, theme } of PICTURE_SCREENS) {
  test.describe(`looks the same as before: ${name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height });
      // Carousels and the typed terminal text stand still for visitors who ask for less motion.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
    });

    for (const sectionId of SECTION_IDS) {
      test(`${sectionId} section`, async ({ home }) => {
        await home.open();
        await home.waitUntilDrawn();
        await expect(home.section(sectionId)).toHaveScreenshot(`${name}-${sectionId}.png`, {
          ...TOLERANCE, stylePath: HIDE_WHAT_DIFFERS,
        });
      });
    }

    test('a blog post, with the menu and the footer', async ({ home, page }) => {
      await home.open(SAMPLE_POST_ADDRESS);
      await home.waitUntilDrawn();
      await expect(page).toHaveScreenshot(`${name}-post.png`, { fullPage: true, ...TOLERANCE });
    });
  });
}
