import type { Locator, Page } from '@playwright/test';

export type ThemeName = 'light' | 'dark';

/** The light/dark switch: a pill in the sidebar, and an icon in the top bar on phones. */
export class ThemeComponent {
  constructor(private readonly page: Page) {}

  /** The pill button for one theme. */
  button(theme: ThemeName): Locator {
    return this.page.locator(`[data-theme-set="${theme}"]`);
  }

  get topBarIcon(): Locator {
    return this.page.locator('#titleBar .theme-icon');
  }

  get pill(): Locator {
    return this.page.locator('#header .theme-switch');
  }

  async choose(theme: ThemeName): Promise<void> {
    await this.button(theme).click();
  }

  async isDark(): Promise<boolean> {
    return (await this.page.locator('html').getAttribute('data-theme')) === 'dark';
  }

  /** The background colour of the page, used to prove that the colours really change. */
  async backgroundColour(): Promise<string> {
    return this.page.evaluate(() => getComputedStyle(document.querySelector('#wrapper')!).backgroundColor);
  }
}
