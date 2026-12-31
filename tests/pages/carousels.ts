import type { HomePage } from './HomePage';

/**
 * What every auto-rotating part of the page has in common.
 * One shared list lets a single test file check the timing rules for all of them (DRY).
 */
export interface Carousel {
  /** Text that changes whenever the carousel moves on. */
  current(): Promise<string>;
  /** How many items it shows before it starts again. */
  itemCount(): Promise<number>;
  /** Puts the carousel on screen and waits until the page has noticed. */
  bringOnScreen(): Promise<void>;
  /** Scrolls far away from the carousel and waits until the page has noticed. */
  leaveScreen(): Promise<void>;
  /** Moves the mouse over the carousel. */
  hover(): Promise<void>;
}

/** Every carousel of the page. The names are the ones in tests/data/carousels.yaml. */
export function carouselsOf(home: HomePage): Record<string, Carousel> {
  const { hero, mission, projects, recommendations } = home;
  return {
    'top banner': {
      current: async () => (await hero.frontCardTitle.textContent()) ?? '',
      itemCount: () => hero.dots.count(),
      bringOnScreen: async () => { await home.page.evaluate(() => window.scrollTo(0, 0)); await home.waitForVisibility('#hero', true); },
      leaveScreen: async () => { await home.scrollTo(home.resume.root); await home.waitForVisibility('#hero', false); },
      hover: () => hero.root.hover(),
    },
    'mission headline': {
      current: async () => (await mission.headingLine.textContent()) ?? '',
      itemCount: () => mission.phraseButtons.count(),
      bringOnScreen: async () => { await home.scrollTo(home.page.locator('#mission-rot')); await home.waitForVisibility('#mission-rot', true); },
      leaveScreen: async () => { await home.scrollTo(home.resume.root); await home.waitForVisibility('#mission-rot', false); },
      hover: () => mission.achievementGroup.hover(),
    },
    projects: {
      current: async () => (await projects.frontTitle.textContent()) ?? '',
      itemCount: () => projects.dots.count(),
      bringOnScreen: async () => { await home.scrollTo(projects.dotRow); await home.waitForVisibility('.proj-show', true); },
      leaveScreen: async () => { await home.page.evaluate(() => window.scrollTo(0, 0)); await home.waitForVisibility('.proj-show', false); },
      hover: () => projects.dotRow.hover(),
    },
    recommendations: {
      current: async () => (await recommendations.counter.textContent()) ?? '',
      itemCount: () => recommendations.dots.count(),
      bringOnScreen: async () => { await home.scrollTo(recommendations.card); await home.waitForVisibility('#recommendations', true); },
      leaveScreen: async () => { await home.scrollTo(home.mission.root); await home.waitForVisibility('#recommendations', false); },
      hover: () => recommendations.card.hover(),
    },
  };
}
