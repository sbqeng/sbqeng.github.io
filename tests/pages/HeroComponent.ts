import type { Locator, Page } from '@playwright/test';

/** The top banner: stacked service cards, a headline, dots and the "Talk to me" button. */
export class HeroComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#hero'); }
  get cards(): Locator { return this.page.locator('.hero-card'); }
  get dots(): Locator { return this.page.locator('.hero-dots button'); }
  get activeDot(): Locator { return this.page.locator('.hero-dots button.on'); }
  get headline(): Locator { return this.page.locator('.hero-heads h1.on'); }
  get frontCard(): Locator { return this.page.locator('.hero-card[data-pos="0"]'); }
  get frontCardTitle(): Locator { return this.frontCard.locator('b'); }
  get talkToMe(): Locator { return this.page.getByRole('link', { name: /Talk to me/ }); }

  /** The card that sits `depth` places behind the front one. */
  cardBehind(depth: number): Locator {
    return this.page.locator(`.hero-card[data-pos="${depth}"]`);
  }

  /** Clicks the title of a card behind the front one: the title is the part a visitor can see. */
  async bringForward(depth: number): Promise<void> {
    await this.cardBehind(depth).locator('b').click();
  }

  async showService(index: number): Promise<void> {
    await this.dots.nth(index).click();
  }

  /** Whether the text of the front card ends inside the card, and the card ends inside the banner. */
  async frontCardFits(): Promise<boolean> {
    return this.frontCard.evaluate((card) => {
      const bottom = (el: Element) => el.getBoundingClientRect().bottom;
      return bottom(card.lastElementChild!) <= bottom(card) && bottom(card) <= bottom(card.closest('#hero')!);
    });
  }

  async height(): Promise<number> {
    return (await this.root.boundingBox())!.height;
  }

  async text(): Promise<string> {
    return this.root.evaluate((el) => el.textContent ?? '');
  }
}
