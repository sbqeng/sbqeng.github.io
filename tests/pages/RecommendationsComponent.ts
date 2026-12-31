import type { Locator, Page } from '@playwright/test';

/** The Recommendations section: quote cards with photos, arrows, dots and a counter such as "01 / 20". */
export class RecommendationsComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#recommendations'); }
  get slides(): Locator { return this.root.locator('.rec-slide'); }
  get dots(): Locator { return this.root.locator('.rec-dots button'); }
  get counter(): Locator { return this.root.locator('.rec-count'); }
  get card(): Locator { return this.root.locator('.rec-card'); }
  get nextArrow(): Locator { return this.root.locator('.rec-btn.next'); }
  get previousArrow(): Locator { return this.root.locator('.rec-btn.prev'); }
  get quotesWithDecoration(): Locator { return this.root.locator('.rec-quote .q'); }
  get slidesVisibleToScreenReaders(): Locator { return this.root.locator('.rec-slide[aria-hidden="false"]'); }

  /** An arrow, found by the name a screen reader says. */
  arrow(name: string): Locator {
    return this.root.getByRole('button', { name, exact: true });
  }

  /** The counter text for a position, for example `counterText(2, 20)` is "02 / 20". */
  static counterText(position: number, total: number): string {
    return `${String(position).padStart(2, '0')} / ${total}`;
  }

  /** Names of the people whose slide has no photo. */
  async recommendersWithoutPhoto(): Promise<Array<string | null | undefined>> {
    return this.slides.evaluateAll((slides) =>
      slides.filter((s) => !s.querySelector('img.rec-av')).map((s) => s.querySelector('.rec-name')?.textContent));
  }

  /** How many slides lack a name, a role line or a quote text. */
  async incompleteSlideCount(): Promise<number> {
    return this.slides.evaluateAll((slides) => slides.filter((s) =>
      !s.querySelector('.rec-name')?.textContent?.trim() ||
      !s.querySelector('.rec-meta')?.textContent?.trim() ||
      !s.querySelector('.rec-quote')?.textContent?.trim()).length);
  }

  /** Source files of pictures that did not load. Lazy images are told to load first. */
  async brokenImages(): Promise<Array<string | null>> {
    await this.page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => i.removeAttribute('loading')));
    await this.page.waitForLoadState('networkidle');
    return this.root.locator('img').evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
  }

  /** Empty space between the two arrows, in pixels. */
  async gapBetweenArrows(): Promise<number> {
    const [previous, next] = await Promise.all([this.previousArrow.boundingBox(), this.nextArrow.boundingBox()]);
    return next!.x - (previous!.x + previous!.width);
  }

  /** How far an arrow icon is from the centre of its circle, in pixels (x, y). */
  async arrowOffset(arrow: Locator): Promise<[number, number]> {
    return arrow.evaluate((button) => {
      const circle = button.getBoundingClientRect();
      const icon = button.querySelector('svg')!.getBoundingClientRect();
      return [icon.x + icon.width / 2 - (circle.x + circle.width / 2), icon.y + icon.height / 2 - (circle.y + circle.height / 2)] as [number, number];
    });
  }
}
