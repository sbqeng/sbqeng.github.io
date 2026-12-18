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

  async showService(index: number): Promise<void> {
    await this.dots.nth(index).click();
  }

  async text(): Promise<string> {
    return this.root.evaluate((el) => el.textContent ?? '');
  }
}
