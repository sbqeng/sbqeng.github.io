import type { Locator, Page } from '@playwright/test';

/** The round "Back to top" button of the home page. */
export class TopButtonComponent {
  constructor(private readonly page: Page) {}

  get button(): Locator { return this.page.locator('#top-button'); }

  /** How far the right side of the button is from the left side of the window, in pixels. */
  async rightEdge(): Promise<number> {
    return this.button.evaluate((button) => button.getBoundingClientRect().right);
  }
}
