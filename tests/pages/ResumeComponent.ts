import type { Locator, Page } from '@playwright/test';

/** The Online Resume section: expandable cards and two buttons. */
export class ResumeComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#resume'); }
  get cards(): Locator { return this.root.locator('.res-panel'); }
  get cardNames(): Locator { return this.cards.locator('h4'); }
  get openCards(): Locator { return this.root.locator('.res-panel.is-active'); }
  get expandedCards(): Locator { return this.root.locator('.res-panel[aria-expanded="true"]'); }
  get fact(): Locator { return this.root.locator('.res-fact'); }
  get roleBadges(): Locator { return this.root.locator('.res-roles li'); }
  get title(): Locator { return this.root.locator('h3'); }
  get primaryButton(): Locator { return this.root.locator('.res-btn.primary'); }
  get downloadButton(): Locator { return this.page.getByRole('link', { name: 'Download PDF' }); }
  get viewFullButton(): Locator { return this.page.getByRole('link', { name: /View full resume/ }); }

  card(name: string): Locator {
    return this.cards.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }
}
