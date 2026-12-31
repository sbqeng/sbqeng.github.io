import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** Steps that belong to the whole website, not to one part of a page. */
export class SiteActions {
  constructor(private readonly home: HomePage) {}

  @step('Open the home page')
  async openHomePage(): Promise<void> {
    await this.home.open();
  }

  @step('Open the address')
  async openAddress(address: string): Promise<void> {
    await this.home.open(address);
  }

  /** The page reads its address a moment after it opens. A check before that moment would always pass. */
  @step('Open the address, and give the page time to react. Address and milliseconds')
  async openAddressAndLetItReact(address: string, milliseconds: number): Promise<void> {
    await this.home.page.clock.install();
    await this.home.open(address);
    await this.home.page.clock.runFor(milliseconds);
  }

  @step('Check that this is the home page')
  async checkHomePage(): Promise<void> {
    await expect(this.home.mission.root).toBeVisible();
  }

  @step('Open the address of the section')
  async openSection(sectionId: string): Promise<void> {
    await this.home.open(`/${sectionId}`);
  }

  @step('Follow a link on the open page to')
  async followHash(name: string): Promise<void> {
    await this.home.page.evaluate((hash) => { location.hash = hash; }, name);
  }

  @step('Check that the visitor sees the section')
  async checkSectionOnScreen(sectionId: string): Promise<void> {
    await expect(this.home.section(sectionId)).toBeInViewport({ ratio: 0.5 });
  }

  @step('Make the window this wide and this tall')
  async resizeWindow(width: number, height: number): Promise<void> {
    await this.home.page.setViewportSize({ width, height });
  }

  @step('Move the mouse to the corner of the window')
  async moveMouseAway(): Promise<void> {
    await this.home.page.mouse.move(0, 0);
  }

  @step('Reload the page')
  async reloadPage(): Promise<void> {
    await this.home.page.reload();
  }

  @step('Check that the menu highlights')
  async checkHighlightedSection(sectionId: string): Promise<void> {
    await expect(this.home.menu.link(sectionId)).toHaveClass(/active/);
  }

  @step('Check that the page is scrolled to the very top')
  async checkAtTop(): Promise<void> {
    await expect.poll(() => this.home.scrolledDown()).toBe(0);
  }

  /** Compares everything after the website's name, so a leftover "?s=resume" or "#resume" fails too. */
  @step('Check that the address is')
  async checkAddress(address: string): Promise<void> {
    await expect.poll(() => this.home.address()).toBe(address);
  }

  @step('Check that the content of the section starts near the top of the window. Section and most pixels allowed')
  async checkStartsNearTop(sectionId: string, mostPixels: number): Promise<void> {
    await expect.poll(() => this.home.contentTop(sectionId)).toBeLessThan(mostPixels);
    await expect.poll(() => this.home.contentTop(sectionId)).toBeGreaterThanOrEqual(0);
  }

  @step('Check that the page is scrolled down by more than this many pixels')
  async checkScrolledPast(pixels: number): Promise<void> {
    await expect.poll(() => this.home.scrolledDown()).toBeGreaterThan(pixels);
  }

  @step('Check that the visitor sees the heading of')
  async checkHeadingOnScreen(sectionId: string): Promise<void> {
    await expect(this.home.heading(sectionId)).toBeInViewport();
  }

  @step('Check that the sections of the page come in this order')
  async checkSectionOrder(sectionIds: readonly string[]): Promise<void> {
    expect(await this.home.sectionOrder()).toEqual(sectionIds);
  }

  @step('Check that nothing sticks out of the window sideways')
  async checkNoSidewaysScrolling(): Promise<void> {
    expect(await this.home.sidewaysOverflow()).toBeLessThanOrEqual(0);
  }

  @step('Check the empty space below the content of the section. Section and least pixels')
  async checkSpaceBelow(sectionId: string, leastPixels: number): Promise<void> {
    expect(await this.home.spaceBelowContent(sectionId)).toBeGreaterThanOrEqual(leastPixels);
  }
}
