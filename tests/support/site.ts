/**
 * The shared `test` for every browser test.
 *
 * It adds these to Playwright's own `test`:
 *  - `home`: the page object for the whole website (see tests/pages).
 *  - `siteActions`, `resumeActions` and the other actions: the steps a test is written with (see tests/actions). One line per actions class.
 *  - a rule that fails any test where the page logs a JavaScript error.
 */
import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { AccessibilityActions } from '../actions/AccessibilityActions';
import { BlogActions } from '../actions/BlogActions';
import { CarouselActions } from '../actions/CarouselActions';
import { HeroActions } from '../actions/HeroActions';
import { MenuActions } from '../actions/MenuActions';
import { RecommendationsActions } from '../actions/RecommendationsActions';
import { ContentActions } from '../actions/ContentActions';
import { MissionActions } from '../actions/MissionActions';
import { NotFoundActions } from '../actions/NotFoundActions';
import { ProjectsActions } from '../actions/ProjectsActions';
import { ResumeActions } from '../actions/ResumeActions';
import { SiteActions } from '../actions/SiteActions';
import { ThemeActions } from '../actions/ThemeActions';
import { TopButtonActions } from '../actions/TopButtonActions';
import { VisualActions } from '../actions/VisualActions';

export { expect };
export { SECTION_IDS } from './sections';

interface SiteFixtures {
  pageErrors: string[];
  home: HomePage;
  siteActions: SiteActions;
  accessibilityActions: AccessibilityActions;
  blogActions: BlogActions;
  carouselActions: CarouselActions;
  heroActions: HeroActions;
  menuActions: MenuActions;
  recommendationsActions: RecommendationsActions;
  contentActions: ContentActions;
  missionActions: MissionActions;
  notFoundActions: NotFoundActions;
  projectsActions: ProjectsActions;
  resumeActions: ResumeActions;
  themeActions: ThemeActions;
  topButtonActions: TopButtonActions;
  visualActions: VisualActions;
}

export const test = base.extend<SiteFixtures>({
  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  siteActions: async ({ home }, use) => { await use(new SiteActions(home)); },
  accessibilityActions: async ({ home }, use) => { await use(new AccessibilityActions(home)); },
  blogActions: async ({ home }, use) => { await use(new BlogActions(home)); },
  carouselActions: async ({ home }, use) => { await use(new CarouselActions(home)); },
  heroActions: async ({ home }, use) => { await use(new HeroActions(home)); },
  menuActions: async ({ home }, use) => { await use(new MenuActions(home)); },
  recommendationsActions: async ({ home }, use) => { await use(new RecommendationsActions(home)); },
  contentActions: async ({ home }, use) => { await use(new ContentActions(home)); },
  missionActions: async ({ home }, use) => { await use(new MissionActions(home)); },
  notFoundActions: async ({ home }, use) => { await use(new NotFoundActions(home)); },
  projectsActions: async ({ home }, use) => { await use(new ProjectsActions(home)); },
  resumeActions: async ({ home }, use) => { await use(new ResumeActions(home)); },
  themeActions: async ({ home }, use) => { await use(new ThemeActions(home)); },
  topButtonActions: async ({ home }, use) => { await use(new TopButtonActions(home)); },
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
