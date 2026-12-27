import type { Locator, Page } from '@playwright/test';

/** The blog: the list of posts and a single post page. */
export class BlogComponent {
  constructor(private readonly page: Page) {}

  get title(): Locator { return this.page.locator('.blog-title'); }
  get text(): Locator { return this.page.locator('.blog-text'); }
  get date(): Locator { return this.page.locator('.blog-post .blog-date'); }
  get backToList(): Locator { return this.page.locator('.blog-back'); }

  /** One post in the list, found by its title. */
  listItem(title: string): Locator {
    return this.page.locator('.blog-list li').filter({ has: this.page.getByRole('link', { name: title, exact: true }) });
  }

  async openFromList(title: string): Promise<void> {
    await this.listItem(title).getByRole('link').click();
  }
}
