import type { Locator, Page } from '@playwright/test';

/** The side menu (desktop) and its toggle button in the top bar (phone and tablet). */
export class MenuComponent {
  constructor(private readonly page: Page) {}

  /** The menu link of one section. */
  link(sectionId: string): Locator {
    return this.page.locator(`#nav a[href="#${sectionId}"]`);
  }

  /** The menu link of one section on a blog page, where it leads back to the home page. */
  linkFromBlog(sectionId: string): Locator {
    return this.page.locator(`#nav a[href="/#${sectionId}"]`);
  }

  get highlightedLinks(): Locator {
    return this.page.locator('#nav a.active');
  }

  get phoneToggle(): Locator {
    return this.page.locator('#titleBar .toggle');
  }

  get topBar(): Locator {
    return this.page.locator('#titleBar');
  }

  get sidebar(): Locator {
    return this.page.locator('#header');
  }

  /** How far the left side of the sidebar is from the left side of the window, in pixels. */
  async sidebarLeftEdge(): Promise<number> {
    return this.sidebar.evaluate((sidebar) => sidebar.getBoundingClientRect().left);
  }

  /** The name of the owner above the menu. */
  get ownerName(): Locator {
    return this.page.locator('#logo');
  }

  /** Where the contact icons below the menu point, in order. */
  async contactTargets(): Promise<Array<string | null>> {
    return this.sidebar.locator('.icons a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  }

  /** Where every menu link points, in order. */
  async linkTargets(): Promise<Array<string | null>> {
    return this.page.locator('#nav a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  }

  /** Opens the phone menu, then clicks the section. */
  async chooseOnPhone(sectionId: string): Promise<void> {
    await this.phoneToggle.click();
    await this.link(sectionId).click();
  }
}
