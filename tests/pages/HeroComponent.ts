import type { Locator, Page } from '@playwright/test';

/** The top banner: stacked service cards, a headline, dots and the "Talk to me" button. */
export class HeroComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#hero'); }
  get cards(): Locator { return this.page.locator('.hero-card'); }
  get cardTitles(): Locator { return this.cards.locator('b'); }
  get dots(): Locator { return this.page.locator('.hero-dots button'); }
  get activeDot(): Locator { return this.page.locator('.hero-dots button.on'); }
  /** The headlines of all cards. Only one is shown at a time. */
  get allHeadlines(): Locator { return this.page.locator('.hero-heads h1'); }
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

  /** The dot that shows this card, found by the name a screen reader says. */
  dot(cardTitle: string): Locator {
    return this.root.getByRole('button', { name: `Show: ${cardTitle}`, exact: true });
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

  async width(): Promise<number> {
    return (await this.root.boundingBox())!.width;
  }

  /** How round each corner is. "0px" is a square corner. */
  async corners(): Promise<string[]> {
    return this.root.evaluate((banner) => {
      const style = getComputedStyle(banner);
      return [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius];
    });
  }
}
