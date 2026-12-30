import type { Locator, Page } from '@playwright/test';

/** What a screen reader finds on the page: the language, and the names of images, buttons and links. */
export class AccessibilityComponent {
  constructor(private readonly page: Page) {}

  /** The whole document, which carries the language of the page. */
  get document(): Locator { return this.page.locator('html'); }

  /** The files of the images that say nothing about themselves, not even that they are decoration. */
  async imagesWithoutAlt(): Promise<Array<string | null>> {
    return this.page.locator('img:not([alt])').evaluateAll((images) => images.map((image) => image.getAttribute('src')));
  }

  /** The start of the HTML of every button without a label, a text or a title. */
  async buttonsWithoutName(): Promise<string[]> {
    return this.page.locator('button').evaluateAll((buttons) =>
      buttons.filter((button) => !(button.getAttribute('aria-label') || button.textContent?.trim() || button.getAttribute('title')))
        .map((button) => button.outerHTML.slice(0, 80)));
  }

  /** The start of the HTML of every link without a label, a text or a described picture. */
  async linksWithoutName(): Promise<string[]> {
    return this.page.locator('a[href]').evaluateAll((links) =>
      links.filter((link) => !(link.getAttribute('aria-label') || link.textContent?.trim() || link.querySelector('img[alt]:not([alt=""])')))
        .map((link) => link.outerHTML.slice(0, 80)));
  }
}
