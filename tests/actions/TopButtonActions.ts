import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** What a visitor does with the "Back to top" button, and what they must see. */
export class TopButtonActions {
  constructor(private readonly home: HomePage) {}

  @step('Press the "Back to top" button')
  async press(): Promise<void> {
    await this.home.topButton.button.click();
  }

  @step('Press the "Back to top" button with the Enter key')
  async pressWithKeyboard(): Promise<void> {
    await this.home.topButton.button.press('Enter');
  }

  @step('Check that the "Back to top" button is hidden')
  async checkHidden(): Promise<void> {
    await expect(this.home.topButton.button).toBeHidden();
  }

  @step('Check that a screen reader calls the button')
  async checkName(name: string): Promise<void> {
    await expect(this.home.topButton.button).toHaveAccessibleName(name);
  }

  @step('Check that the button is on screen, left of the sidebar')
  async checkBesideSidebar(): Promise<void> {
    await expect(this.home.topButton.button).toBeVisible();
    expect(await this.home.topButton.rightEdge()).toBeLessThan(await this.home.menu.sidebarLeftEdge());
  }
}
