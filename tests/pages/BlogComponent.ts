import type { Locator, Page } from '@playwright/test';

/** The blog: the section on the home page, the list of posts and a single post page. */
export class BlogComponent {
  constructor(private readonly page: Page) {}

  get title(): Locator { return this.page.locator('.blog-title'); }
  get text(): Locator { return this.page.locator('.blog-text'); }
  get date(): Locator { return this.page.locator('.blog-post .blog-date'); }
  get backToList(): Locator { return this.page.locator('.blog-back'); }

  /** The first element of each kind that Markdown can make inside a post. */
  get formattedParts(): Record<string, Locator> {
    const first = (selector: string) => this.text.locator(selector).first();
    return {
      heading: first('h2'), list: first('ul li'), quote: first('blockquote'),
      code: first('pre code'), table: first('table td'), picture: first('img'),
    };
  }

  /** Every picture inside a post. */
  get pictures(): Locator { return this.text.locator('img'); }

  /** How many pictures inside a post did not load. */
  async brokenPictureCount(): Promise<number> {
    return this.pictures.evaluateAll((all) => all.filter((picture) => !(picture as HTMLImageElement).naturalWidth).length);
  }

  /** The post cards in the home page section, newest first. */
  get cards(): Locator { return this.page.locator('#blog .blog-card'); }
  get cardTitles(): Locator { return this.page.locator('#blog .blog-card strong'); }
  get allPostsLink(): Locator { return this.page.locator('#blog .blog-all'); }
  get notes(): Locator { return this.page.locator('#blog .note'); }

  /** The titles in the list of posts, newest first. */
  get listTitles(): Locator { return this.page.locator('.blog-list h2'); }

  /** One post in the list, found by its title. */
  listItem(title: string): Locator {
    return this.page.locator('.blog-list li').filter({ has: this.page.getByRole('link', { name: title, exact: true }) });
  }

  /** The picture beside a post in the list: the post's own image, or its icon on colour. */
  listCover(title: string): Locator { return this.listItem(title).locator('.blog-list-cover'); }

  /** One card in the home page section, found by the address it opens. */
  cardFor(address: string): Locator { return this.page.locator(`#blog .blog-card[href="${address}"]`); }

  /** Clicks the picture. `force` is needed because the title link lies over the whole row and takes the click, as intended. */
  async openFromListCover(title: string): Promise<void> {
    await this.listCover(title).click({ force: true });
  }

  async openFromList(title: string): Promise<void> {
    await this.listItem(title).getByRole('link').click();
  }
}
