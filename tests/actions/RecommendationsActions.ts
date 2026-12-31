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

  @step('Click the arrow to the next quote')
  async goToNext(): Promise<void> {
    await this.recommendations.nextArrow.click();
  }

  @step('Click the arrow to the previous quote')
  async goToPrevious(): Promise<void> {
    await this.recommendations.previousArrow.click();
  }

  @step('Click the arrow to the next quote, this many times')
  async clickNext(times: number): Promise<void> {
    for (let click = 0; click < times; click++) await this.recommendations.nextArrow.click();
  }

  @step('Click the dot of quote number')
  async openQuote(position: number): Promise<void> {
    await this.recommendations.dots.nth(position - 1).click();
  }

  @step('Press the key')
  async pressKey(key: 'ArrowLeft' | 'ArrowRight'): Promise<void> {
    await this.recommendations.nextArrow.press(key);
  }

  @step('Check that the counter shows this quote, of this many')
  async checkCounter(position: number, total: number): Promise<void> {
    await expect(this.recommendations.counter).toHaveText(RecommendationsComponent.counterText(position, total));
  }

  @step('Check the number of quotes and dots')
  async checkQuotesAndDots(total: number): Promise<void> {
    await expect(this.recommendations.slides).toHaveCount(total);
    await expect(this.recommendations.dots).toHaveCount(total);
  }

  @step('Check that the only people without a photo are')
  async checkPeopleWithoutPhoto(names: string[]): Promise<void> {
    expect(await this.recommendations.recommendersWithoutPhoto()).toEqual(names);
  }

  @step('Check that no photo is broken')
  async checkPhotosLoad(): Promise<void> {
    expect(await this.recommendations.brokenImages()).toEqual([]);
  }

  @step('Check that every quote has a name, a role line and text')
  async checkQuotesAreComplete(): Promise<void> {
    expect(await this.recommendations.incompleteSlideCount()).toBe(0);
  }

  @step('Check that no quote has a decoration')
  async checkNoDecoration(): Promise<void> {
    await expect(this.recommendations.quotesWithDecoration).toHaveCount(0);
  }

  @step('Check that screen readers find exactly one quote')
  async checkOneQuoteForScreenReaders(): Promise<void> {
    await expect(this.recommendations.slidesVisibleToScreenReaders).toHaveCount(1);
  }

  @step('Check that screen readers find the arrows')
  async checkArrowNames(names: string[]): Promise<void> {
    for (const name of names) await expect(this.recommendations.arrow(name), name).toBeVisible();
  }

  @step('Check that the icon is in the middle of its circle. Arrow and most pixels allowed')
  async checkIconIsCentred(arrowName: string, mostPixels: number): Promise<void> {
    const [sideways, upOrDown] = await this.recommendations.arrowOffset(this.recommendations.arrow(arrowName));
    expect(Math.abs(sideways)).toBeLessThanOrEqual(mostPixels);
    expect(Math.abs(upOrDown)).toBeLessThanOrEqual(mostPixels);
  }

  @step('Check that the space between the arrows is at most')
  async checkArrowsSideBySide(mostPixels: number): Promise<void> {
    expect(await this.recommendations.gapBetweenArrows()).toBeLessThanOrEqual(mostPixels);
  }
}
