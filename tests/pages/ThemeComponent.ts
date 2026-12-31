import type { Locator, Page } from '@playwright/test';

export type ThemeName = 'light' | 'dark';

/** The light/dark switch: a pill in the sidebar, and an icon in the top bar on phones. */
export class ThemeComponent {
  constructor(private readonly page: Page) {}

  /** The pill button for one theme. */
  button(theme: ThemeName): Locator {
    return this.page.locator(`[data-theme-set="${theme}"]`);
  }

  /** The pill buttons that show as chosen. */
  get pressedButtons(): Locator {
    return this.pill.locator('[aria-pressed="true"]');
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

  async currentTheme(): Promise<ThemeName> {
    return (await this.isDark()) ? 'dark' : 'light';
  }

  /** Saves a value where the page keeps the chosen theme, before the page starts. */
  async saveInStorage(value: string): Promise<void> {
    await this.page.addInitScript((saved) => localStorage.setItem('theme', saved), value);
  }

  /** The background colour of the page, used to prove that the colours really change. */
  async backgroundColour(): Promise<string> {
    return this.page.evaluate(() => getComputedStyle(document.querySelector('#wrapper')!).backgroundColor);
  }

  /** Empty space between the pill and the photo below it, in pixels. */
  async gapAbovePhoto(): Promise<number> {
    return this.page.evaluate(() => {
      const pill = document.querySelector('#header .theme-switch')!.getBoundingClientRect();
      const photo = document.querySelector('#header .avatar img')!.getBoundingClientRect();
      return photo.top - pill.bottom;
    });
  }
}
