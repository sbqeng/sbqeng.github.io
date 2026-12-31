import { expect } from '@playwright/test';
import type { HeroComponent } from '../pages/HeroComponent';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** What a visitor does with the top banner, and what they must see there. */
export class HeroActions {
  private readonly hero: HeroComponent;

  constructor(private readonly home: HomePage) {
    this.hero = home.hero;
  }

  @step('Click the dot of the card')
  async showCard(title: string): Promise<void> {
    await this.hero.dot(title).click();
  }

  @step('Click the card right behind the front one')
  async clickNextCard(): Promise<void> {
    await this.hero.bringForward(1);
  }

  @step('Check that the cards are')
  async checkCards(titles: string[]): Promise<void> {
    await expect(this.hero.cardTitles).toHaveText(titles);
    await expect(this.hero.dots).toHaveCount(titles.length);
  }

  @step('Check that the headlines of the cards are')
  async checkAllHeadlines(headlines: string[]): Promise<void> {
    await expect(this.hero.allHeadlines).toHaveText(headlines);
  }

  @step('Check that one card is in front and one dot is marked')
  async checkOneCardInFront(): Promise<void> {
    await expect(this.hero.frontCard).toHaveCount(1);
    await expect(this.hero.activeDot).toHaveCount(1);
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

  @step('Check that the headline says')
  async checkHeadline(headline: string): Promise<void> {
    await expect(this.hero.headline).toHaveText(headline);
  }

  @step('Check that the front card lists')
  async checkFrontCardLists(tools: string[]): Promise<void> {
    for (const tool of tools) await expect(this.hero.frontCard, tool).toContainText(tool);
  }

  /** A banner that grows or shrinks would push the whole page below it. */
  @step('Show each card, and check that its text fits and the banner keeps its height')
  async checkEveryCardFits(titles: string[]): Promise<void> {
    const heightAtStart = await this.hero.height();
    for (const title of titles) {
      await this.showCard(title);
      await this.checkFrontCard(title);
      await expect.poll(() => this.hero.frontCardFits(), title).toBe(true);
      expect(await this.hero.height(), title).toBe(heightAtStart);
    }
  }

  @step('Click every dot, from the last to the first, and check that it is marked')
  async clickEveryDotBackwards(titles: string[]): Promise<void> {
    for (const title of [...titles].reverse()) {
      await this.showCard(title);
      await expect(this.hero.dot(title)).toHaveAttribute('aria-current', 'true');
    }
  }

  @step('Check that there is one "Talk to me" button, and it leads to')
  async checkTalkToMe(address: string): Promise<void> {
    await expect(this.hero.talkToMe).toHaveCount(1);
    await expect(this.hero.talkToMe).toHaveAttribute('href', address);
  }

  /** Without "noopener" the opened website could control this one. */
  @step('Check that the "Talk to me" button opens a new tab')
  async checkTalkToMeOpensNewTab(): Promise<void> {
    await expect(this.hero.talkToMe).toHaveAttribute('target', '_blank');
    await expect(this.hero.talkToMe).toHaveAttribute('rel', /noopener/);
  }

  @step('Check that all four corners are square')
  async checkSquareCorners(): Promise<void> {
    expect(await this.hero.corners()).toEqual(['0px', '0px', '0px', '0px']);
  }

  @step('Check that the height is at least')
  async checkHeight(pixels: number): Promise<void> {
    expect(await this.hero.height()).toBeGreaterThanOrEqual(pixels);
  }

  @step('Check that the width divided by the height is less than')
  async checkNotFlat(widthToHeight: number): Promise<void> {
    expect((await this.hero.width()) / (await this.hero.height())).toBeLessThan(widthToHeight);
  }

  @step('Check that the banner is as wide as the content area')
  async checkFullWidth(): Promise<void> {
    expect(Math.round(await this.hero.width())).toBe(Math.round(await this.home.contentWidth()));
  }
}
