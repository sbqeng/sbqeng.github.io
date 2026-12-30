import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { MenuComponent } from '../pages/MenuComponent';
import { step } from '../support/step';

/** What a visitor does with the side menu, and what they must see there. */
export class MenuActions {
  private readonly menu: MenuComponent;

  constructor(home: HomePage) {
    this.menu = home.menu;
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
}
