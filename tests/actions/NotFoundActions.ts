import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { NotFoundPage } from '../pages/NotFoundPage';
import { step } from '../support/step';

/** What a visitor sees at an address that does not exist, and how they get back. */
export class NotFoundActions {
  private readonly notFound: NotFoundPage;

  constructor(home: HomePage) {
    this.notFound = home.notFound;
  }

  /** Search engines read the 404 code, not the text, to know that there is no page. */
  @step('Open the address, and check that the server answers 404')
  async openUnknownAddress(address: string): Promise<void> {
    expect(await this.notFound.open(address)).toBe(404);
  }

  @step('Check that the page says 404')
  async checkHeading(): Promise<void> {
    await expect(this.notFound.heading).toBeVisible();
  }

  @step('Check that the link back leads to the home page')
  async checkWayHome(): Promise<void> {
    await expect(this.notFound.wayHome).toHaveAttribute('href', '/');
  }

  @step('Click the link back to the website')
  async goHome(): Promise<void> {
    await this.notFound.wayHome.click();
  }
}
