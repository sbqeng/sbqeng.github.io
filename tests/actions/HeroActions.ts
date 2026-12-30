import { expect } from '@playwright/test';
import type { HeroComponent } from '../pages/HeroComponent';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** What a visitor does with the top banner, and what they must see there. */
export class HeroActions {
  private readonly hero: HeroComponent;

  constructor(home: HomePage) {
    this.hero = home.hero;
  }

  @step('Click the dot of card number')
  async showCard(number: number): Promise<void> {
    await this.hero.showService(number - 1);
  }

  @step('Check that the banner mentions')
  async checkTopics(topics: string[]): Promise<void> {
    const text = await this.hero.text();
    for (const topic of topics) expect(text, topic).toContain(topic);
  }

  @step('Check that the front card is')
  async checkFrontCard(title: string): Promise<void> {
    await expect(this.hero.frontCardTitle).toHaveText(title);
  }

  @step('Check that the front card lists')
  async checkFrontCardLists(tools: string[]): Promise<void> {
    for (const tool of tools) await expect(this.hero.frontCard, tool).toContainText(tool);
  }

  /** A banner that grows or shrinks would push the whole page below it. */
  @step('Show each card, and check that its text fits and the banner keeps its height. Number of cards')
  async checkEveryCardFits(count: number): Promise<void> {
    const heightAtStart = await this.hero.height();
    for (let number = 1; number <= count; number++) {
      await this.showCard(number);
      await expect.poll(() => this.hero.frontCardFits(), `card ${number}`).toBe(true);
      expect(await this.hero.height(), `card ${number}`).toBe(heightAtStart);
    }
  }

  @step('Click every dot, from the last to the first, and check that it is marked. Number of dots')
  async clickEveryDotBackwards(count: number): Promise<void> {
    for (let number = count; number >= 1; number--) {
      await this.showCard(number);
      await expect(this.hero.dots.nth(number - 1)).toHaveAttribute('aria-current', 'true');
    }
  }
}
