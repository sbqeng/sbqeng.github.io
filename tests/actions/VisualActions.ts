import { expect } from '@playwright/test';
import type { VisualData } from '../data/types';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';
import { readTestData } from '../support/test-data';

const { screens, samplePost, tolerance } = readTestData<VisualData>('visual');
const HIDE_WHAT_DIFFERS = 'tests/visual/hide.css';

/** Compares parts of the website with their saved pictures. `soft` lets the other screens be compared too after a difference. */
export class VisualActions {
  constructor(private readonly home: HomePage) {}

  @step('Compare with the saved picture of the section')
  async compareSection(sectionId: string, screen: string): Promise<void> {
    await this.home.openOn(screens[screen]);
    await expect.soft(this.home.section(sectionId))
      .toHaveScreenshot(`${screen}-${sectionId}.png`, { ...tolerance, stylePath: HIDE_WHAT_DIFFERS });
  }

  @step('Compare with the saved picture of a blog post')
  async compareBlogPost(screen: string): Promise<void> {
    await this.home.openOn(screens[screen], samplePost);
    await expect.soft(this.home.page)
      .toHaveScreenshot(`${screen}-post.png`, { ...tolerance, stylePath: HIDE_WHAT_DIFFERS, fullPage: true });
  }
}
