import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { MenuComponent } from '../pages/MenuComponent';
import { step } from '../support/step';

/** What a visitor does with the side menu, and what they must see there. */
export class MenuActions {
  private readonly menu: MenuComponent;

  constructor(private readonly home: HomePage) {
    this.menu = home.menu;
  }

  @step('Choose the menu item')
  async chooseItem(sectionId: string): Promise<void> {
    await this.menu.link(sectionId).click();
  }

  @step('Choose the menu item on a blog page')
  async chooseItemOnBlog(sectionId: string): Promise<void> {
    await this.menu.linkFromBlog(sectionId).click();
  }

  @step('Check that the only highlighted menu item is called')
  async checkHighlightedName(name: string): Promise<void> {
    await expect(this.menu.highlightedLinks).toHaveText([name]);
  }

  @step('Open the menu on the phone')
  async openOnPhone(): Promise<void> {
    await this.menu.phoneToggle.click();
  }

  @step('Check that the phone menu is open')
  async checkOpenOnPhone(): Promise<void> {
    await expect(this.menu.pageWithOpenMenu).toHaveCount(1);
  }

  @step('Check that the phone menu is closed')
  async checkClosedOnPhone(): Promise<void> {
    await expect(this.menu.pageWithOpenMenu).toHaveCount(0);
  }

  @step('Check that the menu lists only these sections, in this order')
  async checkItems(sectionIds: readonly string[]): Promise<void> {
    expect(await this.menu.linkTargets()).toEqual(sectionIds.map((id) => `#${id}`));
  }

  @step('Check that the top bar of the phone does not cover the heading of')
  async checkHeadingBelowTopBar(sectionId: string): Promise<void> {
    const barBottom = await this.menu.topBarBottom();
    await expect.poll(() => this.home.contentTop(sectionId)).toBeGreaterThanOrEqual(barBottom);
  }

  @step('Click these menu items one after another')
  async clickItems(sectionIds: readonly string[]): Promise<void> {
    for (const id of sectionIds) await this.menu.link(id).click();
  }

  @step('Choose the menu item with the Enter key')
  async chooseWithKeyboard(sectionId: string): Promise<void> {
    await this.menu.link(sectionId).press('Enter');
  }

  @step('Check that the only highlighted menu item is')
  async checkOnlyHighlightedItem(sectionId: string): Promise<void> {
    await expect(this.menu.link(sectionId)).toHaveClass(/active/);
    await expect(this.menu.highlightedLinks).toHaveCount(1);
  }

  @step('Check that the whole sidebar fits, without a scrollbar of its own')
  async checkSidebarFits(): Promise<void> {
    expect(await this.menu.sidebarOverflow()).toBeLessThanOrEqual(0);
  }

  @step('Check that the sidebar is on screen, and the top bar is not')
  async checkSidebarInsteadOfTopBar(): Promise<void> {
    await expect(this.menu.sidebar).toBeInViewport();
    await expect(this.menu.topBar).toBeHidden();
  }

  @step('Check that the top bar is on screen, and the sidebar is not')
  async checkTopBarInsteadOfSidebar(): Promise<void> {
    await expect(this.menu.topBar).toBeVisible();
    await expect(this.menu.sidebar).not.toBeInViewport();
  }
}
