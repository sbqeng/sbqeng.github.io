import { expect } from '@playwright/test';
import type { AccessibilityComponent } from '../pages/AccessibilityComponent';
import type { HomePage } from '../pages/HomePage';
import { step } from '../support/step';

/** Checks that a visitor who hears the page, instead of seeing it, gets everything. */
export class AccessibilityActions {
  private readonly accessibility: AccessibilityComponent;

  constructor(home: HomePage) {
    this.accessibility = home.accessibility;
  }

  @step('Check that no image lacks an alt attribute')
  async checkImages(): Promise<void> {
    expect(await this.accessibility.imagesWithoutAlt()).toEqual([]);
  }

  @step('Check that no button lacks a name')
  async checkButtons(): Promise<void> {
    expect(await this.accessibility.buttonsWithoutName()).toEqual([]);
  }

  @step('Check that no link lacks a name')
  async checkLinks(): Promise<void> {
    expect(await this.accessibility.linksWithoutName()).toEqual([]);
  }

  @step('Check that the page says its language')
  async checkLanguage(): Promise<void> {
    await expect(this.accessibility.document).toHaveAttribute('lang', /.+/);
  }
}
