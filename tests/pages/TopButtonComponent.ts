import type { Locator, Page } from '@playwright/test';

/** The round "Back to top" button of the home page. */
export class TopButtonComponent {
  constructor(private readonly page: Page) {}

  get button(): Locator { return this.page.locator('#top-button'); }
}
