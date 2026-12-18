import type { Locator, Page } from '@playwright/test';

/** The "404 Not found" page that GitHub Pages shows for unknown addresses. */
export class NotFoundPage {
  constructor(private readonly page: Page) {}

  get heading(): Locator { return this.page.getByRole('heading', { name: '404' }); }
  get wayHome(): Locator { return this.page.getByRole('link', { name: 'Back to the website' }); }
}
