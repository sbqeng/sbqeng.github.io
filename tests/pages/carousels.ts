import type { HomePage } from './HomePage';
import { ROTATION_DELAY, RECOMMENDATION_COUNT } from '../data/site-facts';
import { readTestData } from '../support/test-data';
import type { HeroData, MissionData, ProjectsData } from '../data/types';

/**
 * What every auto-rotating part of the page has in common.
 * One shared list lets a single test file check the timing rules for all of them (DRY).
 */
export interface Carousel {
  name: string;
  /** Milliseconds between two moves. */
  delay: number;
  /** How many items it shows before it starts again. */
  itemCount: number;
  /** The page part that reports "on screen / off screen" to the rotator. */
  watchedSelector: string;
  /** Text that changes whenever the carousel moves on. */
  current(): Promise<string>;
  /** Puts the carousel on screen and waits until the page has noticed. */
  bringOnScreen(): Promise<void>;
  /** Scrolls far away from the carousel and waits until the page has noticed. */
  leaveScreen(): Promise<void>;
  /** Moves the mouse over the carousel. */
  hover(): Promise<void>;
}

/** Builds every carousel of the page, keyed by its name. */
function buildCarousels(home: HomePage): Record<string, Carousel> {
  const { hero, mission, projects, recommendations } = home;
  return {
    'top banner': {
      name: 'top banner',
      delay: ROTATION_DELAY.hero,
      itemCount: readTestData<HeroData>('hero').services.length,
      watchedSelector: '#hero',
      current: async () => (await hero.frontCardTitle.textContent()) ?? '',
      bringOnScreen: async () => { await home.page.evaluate(() => window.scrollTo(0, 0)); await home.waitForVisibility('#hero', true); },
      leaveScreen: async () => { await home.scrollTo(home.resume.root); await home.waitForVisibility('#hero', false); },
      hover: () => hero.root.hover(),
    },
    'mission headline': {
      name: 'mission headline',
      delay: ROTATION_DELAY.mission,
      itemCount: readTestData<MissionData>('mission').phrases.length,
      watchedSelector: '#mission-rot',
      current: async () => (await mission.headingLine.textContent()) ?? '',
      bringOnScreen: async () => { await home.scrollTo(home.page.locator('#mission-rot')); await home.waitForVisibility('#mission-rot', true); },
      leaveScreen: async () => { await home.scrollTo(home.resume.root); await home.waitForVisibility('#mission-rot', false); },
      hover: () => mission.achievementGroup.hover(),
    },
    projects: {
      name: 'projects',
      delay: ROTATION_DELAY.projects,
      itemCount: readTestData<ProjectsData>('projects').posters.length,
      watchedSelector: '.proj-show',
      current: async () => (await projects.frontTitle.textContent()) ?? '',
      bringOnScreen: async () => { await home.scrollTo(projects.dotRow); await home.waitForVisibility('.proj-show', true); },
      leaveScreen: async () => { await home.page.evaluate(() => window.scrollTo(0, 0)); await home.waitForVisibility('.proj-show', false); },
      hover: () => projects.dotRow.hover(),
    },
    recommendations: {
      name: 'recommendations',
      delay: ROTATION_DELAY.recommendations,
      itemCount: RECOMMENDATION_COUNT,
      watchedSelector: '#recommendations',
      current: async () => (await recommendations.counter.textContent()) ?? '',
      bringOnScreen: async () => { await home.scrollTo(recommendations.card); await home.waitForVisibility('#recommendations', true); },
      leaveScreen: async () => { await home.scrollTo(home.mission.root); await home.waitForVisibility('#recommendations', false); },
      hover: () => recommendations.card.hover(),
    },
  };
}

/** The names of all carousels, for tests that run the same checks on each. */
export const CAROUSEL_NAMES = ['top banner', 'mission headline', 'projects', 'recommendations'];

export function carouselOf(home: HomePage, name: string): Carousel {
  return buildCarousels(home)[name];
}
