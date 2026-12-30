import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import type { ProjectsComponent } from '../pages/ProjectsComponent';
import { step } from '../support/step';

/** What a visitor does with the project posters, and what they must see there. */
export class ProjectsActions {
  private readonly projects: ProjectsComponent;

  constructor(private readonly home: HomePage) {
    this.projects = home.projects;
  }

  @step('Click the arrow to the next project')
  async clickNext(): Promise<void> {
    await this.projects.nextArrow.click();
  }

  @step('Click the arrow to the previous project')
  async clickPrevious(): Promise<void> {
    await this.projects.previousArrow.click();
  }

  @step('Click the dot of the project')
  async clickDot(name: string): Promise<void> {
    await this.projects.dot(name).click();
  }

  @step('Press on the keyboard, with the arrow button selected')
  async pressKey(key: string): Promise<void> {
    await this.projects.nextArrow.press(key);
  }

  /** The posters must be on screen, because the mouse clicks a place and not an element. */
  @step('Press on the keyboard, with the button of the project selected')
  async pressKeyOnButton(key: string): Promise<void> {
    await this.projects.button.press(key);
  }

  @step('Turn the posters while the dots are out of sight, and check that the page does not jump')
  async checkTurnKeepsPagePlace(key: string, nextName: string): Promise<void> {
    await this.projects.scrollButtonToBottomEdge();
    const place = await this.home.scrolledDown();
    await this.pressKeyOnButton(key);
    await this.checkFrontPoster(nextName);
    expect(await this.home.scrolledDown()).toBe(place);
  }

  @step('Check that the keyboard is on the dot of')
  async checkSelectedDot(name: string): Promise<void> {
    await expect(this.projects.dot(name)).toBeFocused();
  }

  @step('Click the poster to the right of the front one, which must not open its link')
  async clickNextPosterWithoutLeaving(): Promise<void> {
    await this.projects.frontPoster.scrollIntoViewIfNeeded();
    expect(await this.projects.clickEdgeOfNextPoster(), 'the click opens the link').toBe(false);
  }

  @step('Swipe over the posters, a minus means to the left')
  async swipe(distance: number): Promise<void> {
    await this.projects.swipe(distance);
  }

  @step('Click the front poster and check that a new tab opens')
  async openProject(address: string): Promise<void> {
    expect(await this.projects.openFrontPoster(address)).toBe(address);
  }

  @step('Check that the posters are, in this order')
  async checkPosters(names: string[]): Promise<void> {
    await expect(this.projects.titles).toHaveText(names);
  }

  @step('Check that the front poster is')
  async checkFrontPoster(name: string): Promise<void> {
    await expect(this.projects.frontTitle).toHaveText(name);
  }

  /** In this order: the old text is still there for a moment while it fades out. */
  @step('Check that the only text under the posters is about')
  async checkText(name: string): Promise<void> {
    await expect(this.projects.textOf(name)).toBeVisible();
    await expect(this.projects.visibleText).toHaveCount(1);
  }

  /** `noopener` stops the new tab from controlling the page it came from. */
  @step('Check that the poster and the button open in a new tab')
  async checkLinks(address: string): Promise<void> {
    for (const link of [this.projects.frontPoster, this.projects.button]) {
      await expect(link).toHaveAttribute('href', address);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  }

  @step('Check that there is no button, only the note')
  async checkNoteWithoutButton(note: string): Promise<void> {
    await expect(this.projects.visibleText.filter({ hasText: note })).toBeVisible();
    await expect(this.projects.button).toHaveCount(0);
  }
}
