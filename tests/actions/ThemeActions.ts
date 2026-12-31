import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { ThemeComponent, ThemeName } from '../pages/ThemeComponent';
import { step } from '../support/step';

/** What a visitor does with the light and dark theme, and what they must see. */
export class ThemeActions {
  private readonly theme: ThemeComponent;

  constructor(home: HomePage) {
    this.theme = home.theme;
  }

  /** Works only before the page is opened: the page reads the value when it starts. */
  @step('Put into the browser storage, as the saved theme')
  async saveInStorage(value: string): Promise<void> {
    await this.theme.saveInStorage(value);
  }

  @step('Choose the theme')
  async choose(theme: ThemeName): Promise<void> {
    await this.theme.choose(theme);
  }

  @step('Press the theme button in the top bar')
  async pressTopBarButton(): Promise<void> {
    await this.theme.topBarIcon.click();
  }

  @step('Check that the page theme is')
  async checkTheme(theme: ThemeName): Promise<void> {
    expect(await this.theme.currentTheme()).toBe(theme);
  }

  @step('Check that the only pressed button is')
  async checkPressedButton(theme: ThemeName): Promise<void> {
    await expect(this.theme.pressedButtons).toHaveCount(1);
    await expect(this.theme.button(theme)).toHaveAttribute('aria-pressed', 'true');
  }

  /** One action, because the check needs the colour from before the choice. */
  @step('Choose the theme and check that the background colour changes')
  async chooseAndCheckNewBackground(theme: ThemeName): Promise<void> {
    const colourBefore = await this.theme.backgroundColour();
    await this.theme.choose(theme);
    await expect.poll(() => this.theme.backgroundColour()).not.toBe(colourBefore);
  }

  @step('Check that the space between the switch and the photo is at least')
  async checkGapAbovePhoto(pixels: number): Promise<void> {
    expect(await this.theme.gapAbovePhoto()).toBeGreaterThanOrEqual(pixels);
  }
}
