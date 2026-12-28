/**
 * The shared `test` for every browser test.
 *
 * It adds these to Playwright's own `test`:
 *  - `home`: the page object for the whole website (see tests/pages).
 *  - `siteActions`, `resumeActions`, `visualActions`: the steps a test is written with (see tests/actions). One line per actions class.
 *  - a rule that fails any test where the page logs a JavaScript error.
 */
import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ResumeActions } from '../actions/ResumeActions';
import { SiteActions } from '../actions/SiteActions';
import { VisualActions } from '../actions/VisualActions';

export { expect };
export { SECTION_IDS } from './sections';

export const test = base.extend<{ pageErrors: string[]; home: HomePage; siteActions: SiteActions; resumeActions: ResumeActions; visualActions: VisualActions }>({
  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  siteActions: async ({ home }, use) => { await use(new SiteActions(home)); },
  resumeActions: async ({ home }, use) => { await use(new ResumeActions(home)); },
  visualActions: async ({ home }, use) => { await use(new VisualActions(home)); },

  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        // A 404 answer for the page itself is expected in the "unknown address" tests.
        const isExpected404 = message.text().includes('status of 404') && message.location().url === page.url();
        if (message.type() === 'error' && !isExpected404) errors.push(message.text());
      });
      await use(errors);
      expect(errors, 'the page logged JavaScript errors').toEqual([]);
    },
    { auto: true },
  ],
});
