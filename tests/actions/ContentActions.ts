import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** Checks of the words, links and pictures that the owner has rules for. */
export class ContentActions {
  constructor(private readonly home: HomePage) {}

  @step('Check that the name in the sidebar is')
  async checkName(name: string): Promise<void> {
    await expect(this.home.menu.ownerName).toHaveText(name);
  }

  @step('Check that nothing in the visible text matches')
  async checkTextNeverMatches(pattern: string): Promise<void> {
    expect(await this.home.visibleText()).not.toMatch(new RegExp(pattern));
  }

  @step('Check that the old banner is gone')
  async checkNoOldBanner(): Promise<void> {
    await expect(this.home.oldBanner).toHaveCount(0);
  }

  @step('Check that the number of letters in the page title is at least')
  async checkPageTitleLength(shortest: number): Promise<void> {
    expect((await this.home.page.title()).length).toBeGreaterThanOrEqual(shortest);
  }

  @step('Check that the contact icons lead, in this order, to')
  async checkContactLinks(addresses: string[]): Promise<void> {
    expect(await this.home.menu.contactTargets()).toEqual(addresses);
  }

  /** An icon has no words to see, so a screen reader needs the name. */
  @step('Check that there is a contact icon with the name')
  async checkContactNames(names: string[]): Promise<void> {
    for (const name of names) await expect(this.home.menu.contactIcon(name)).toHaveCount(1);
  }

  /** The template paints sidebar links white on hover, which once washed out the neon. */
  @step('Check that this icon keeps its colour when pointed at')
  async checkColourKeptOnHover(name: string, colour: string): Promise<void> {
    await this.home.menu.contactIcon(name).hover();
    await expect.poll(() => this.home.menu.contactIconColour(name)).toBe(colour);
  }
}
