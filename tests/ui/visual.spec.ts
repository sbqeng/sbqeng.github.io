/**
 * Visual tests: each part of the site must look like its saved picture in tests/ui/pictures.
 * Changed the look on purpose? Run `npm run test:visual:update`, look at the new pictures and commit them.
 */
import { test, expect, SECTION_IDS } from '../support/site';
import { PICTURE_SCREENS } from '../data/site-facts';
import { SAMPLE_POST_ADDRESS } from '../data/addresses';

/** Two computers never smooth the edges of letters in exactly the same way, so a few pixels may differ. */
const MAX_DIFFERENT_PIXELS = 100;
const HIDE_WHAT_MOVES = 'tests/ui/visual.css';

// Without this, every computer adjusts the shapes of letters to its own settings and no two pictures match.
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
          maxDiffPixels: MAX_DIFFERENT_PIXELS, stylePath: HIDE_WHAT_MOVES,
        });
      });
    }

    test('a blog post, with the menu and the footer', async ({ home, page }) => {
      await home.open(SAMPLE_POST_ADDRESS);
      await home.waitUntilDrawn();
      await expect(page).toHaveScreenshot(`${name}-post.png`, { fullPage: true, maxDiffPixels: MAX_DIFFERENT_PIXELS });
    });
  });
}
