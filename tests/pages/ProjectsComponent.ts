import type { Locator, Page } from '@playwright/test';

/** The Projects section: film posters in a half circle, the text of the front one, arrows, dots and the short record. */
export class ProjectsComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#projects'); }
  get titles(): Locator { return this.root.locator('.proj-poster strong'); }
  get frontPoster(): Locator { return this.root.locator('.proj-poster.is-front'); }
  get frontTitle(): Locator { return this.frontPoster.locator('strong'); }
  get visibleText(): Locator { return this.root.locator('.proj-text').filter({ visible: true }); }
  get button(): Locator { return this.visibleText.getByRole('link'); }
  get dotRow(): Locator { return this.root.locator('.proj-dots'); }
  get nextArrow(): Locator { return this.page.getByRole('button', { name: 'Next project' }); }
  get previousArrow(): Locator { return this.page.getByRole('button', { name: 'Previous project' }); }
  get record(): Locator { return this.root.locator('.proj-record dt'); }

  textOf(name: string): Locator {
    return this.root.getByRole('group', { name, exact: true });
  }

  dot(name: string): Locator {
    return this.page.getByRole('button', { name: `Show ${name}`, exact: true });
  }

  /**
   * Clicks the part of a side poster that sticks out from behind the front one.
   * Tells if the browser then follows the link. (Counting open tabs is not reliable: a new tab appears a moment later.)
   */
  async clickEdgeOfNextPoster(): Promise<boolean> {
    const front = (await this.frontPoster.boundingBox())!;
    const click = await this.page.evaluateHandle(() => {
      const seen = { followsLink: false };
      window.addEventListener('click', (event) => { seen.followsLink = !event.defaultPrevented; }, { once: true });
      return seen;
    });
    await this.page.mouse.click(front.x + front.width + 20, front.y + front.height / 2);
    return click.evaluate((seen) => seen.followsLink);
  }
}
