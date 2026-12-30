import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import { RecommendationsComponent } from '../pages/RecommendationsComponent';
import { step } from '../support/step';

/** What a visitor does with the recommendations, and what they must see there. */
export class RecommendationsActions {
  private readonly recommendations: RecommendationsComponent;

  constructor(home: HomePage) {
    this.recommendations = home.recommendations;
  }

  @step('Click the arrow to the next quote, this many times')
  async clickNext(times: number): Promise<void> {
    for (let click = 0; click < times; click++) await this.recommendations.nextArrow.click();
  }

  @step('Check that the counter shows this quote, of this many')
  async checkCounter(position: number, total: number): Promise<void> {
    await expect(this.recommendations.counter).toHaveText(RecommendationsComponent.counterText(position, total));
  }
}
