import type { Locator, Page } from '@playwright/test';

/** The Projects section: film posters in a half circle, the text of the front one, arrows and dots. */
export class ProjectsComponent {
  constructor(private readonly page: Page) {}

  get root(): Locator { return this.page.locator('#projects'); }
  get titles(): Locator { return this.root.locator('.proj-poster strong'); }
  get frontPoster(): Locator { return this.root.locator('.proj-poster.is-front'); }
  get frontTitle(): Locator { return this.frontPoster.locator('strong'); }
  get visibleText(): Locator { return this.root.locator('.proj-text').filter({ visible: true }); }
  get buttons(): Locator { return this.visibleText.getByRole('link'); }
  /** The button that leads to the same place as the poster. */
  get button(): Locator { return this.buttons.first(); }
  get buttonLogo(): Locator { return this.button.locator('.proj-github'); }
  get codeButton(): Locator { return this.visibleText.getByRole('link', { name: 'See the code' }); }
  get frontRibbon(): Locator { return this.frontPoster.locator('.proj-ribbon'); }
  get dotRow(): Locator { return this.root.locator('.proj-dots'); }
  get dots(): Locator { return this.dotRow.locator('button'); }
  get nextArrow(): Locator { return this.page.getByRole('button', { name: 'Next project' }); }
  get previousArrow(): Locator { return this.page.getByRole('button', { name: 'Previous project' }); }

  get spiderLegs(): Locator { return this.frontPoster.locator('.proj-leg'); }

  /** How many legs of the spider on the front poster are moving now. */
  async movingLegs(): Promise<number> {
    return this.spiderLegs.evaluateAll((legs) => legs.filter((leg) => leg.getAnimations().length > 0).length);
  }

  storyCanvas(picture: string): Locator { return this.root.locator(`.proj-${picture}`); }

  /** What a drawn picture shows now. */
  async storyPicture(picture: string): Promise<string> {
    return this.storyCanvas(picture).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  }

  /** Lets the screen draw this many times. */
  async waitForFrames(count: number): Promise<void> {
    await this.page.evaluate((frames) => new Promise<void>((done) => {
      const next = (left: number): number => requestAnimationFrame(() => (left > 1 ? next(left - 1) : done()));
      next(frames);
    }), count);
  }

  textOf(name: string): Locator {
    return this.root.getByRole('group', { name, exact: true });
  }

  dot(name: string): Locator {
    return this.page.getByRole('button', { name: `Show ${name}`, exact: true });
  }

  /** Where a button stands on the page and how big it is. */
  async placeOf(button: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
    return (await button.boundingBox())!;
  }

  /** Scrolls until the button is the last thing in the window, so the dots under it are out of sight. */
  async scrollButtonToBottomEdge(): Promise<void> {
    await this.button.evaluate((button) => button.scrollIntoView({ block: 'end', behavior: 'instant' }));
  }

  /** Moves one finger sideways over the front poster. A minus means to the left. */
  async swipe(distance: number): Promise<void> {
    await this.frontPoster.scrollIntoViewIfNeeded();
    const front = (await this.frontPoster.boundingBox())!;
    const start = { x: front.x + front.width / 2, y: front.y + front.height / 2 };
    const finger = await this.page.context().newCDPSession(this.page);
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    await finger.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + distance, y: start.y }] });
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  /** Clicks the front poster and gives the address of the tab that opens. The real website is not visited. */
  async openFrontPoster(address: string): Promise<string> {
    await this.page.context().route(address, (route) => route.fulfill({ body: 'The project' }));
    const newTab = this.page.context().waitForEvent('page');
    await this.frontPoster.click();
    const tab = await newTab;
    await tab.waitForURL(address);
    return tab.url();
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
