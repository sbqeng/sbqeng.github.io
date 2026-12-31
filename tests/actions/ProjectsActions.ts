import { expect, type Locator } from '@playwright/test';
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

  @step('Check that the poster and the button open in a new tab')
  async checkLinks(address: string): Promise<void> {
    await this.expectNewTabLink(this.projects.frontPoster, address);
    await this.expectNewTabLink(this.projects.button, address);
  }

  @step('Check that the button "See the code" opens in a new tab')
  async checkCodeButton(address: string): Promise<void> {
    await this.expectNewTabLink(this.projects.codeButton, address);
  }

  @step('Check that the words of both buttons keep their colour under the mouse')
  async checkHoverKeepsColour(): Promise<void> {
    await this.expectSameColourUnderMouse(this.projects.button);
    await this.expectSameColourUnderMouse(this.projects.codeButton);
  }

  @step('Check that both buttons stand in one line, have the same size and this much space between them')
  async checkButtonsMatch(space: number): Promise<void> {
    const left = await this.projects.placeOf(this.projects.button);
    const right = await this.projects.placeOf(this.projects.codeButton);
    expect({ top: right.y, width: right.width, height: right.height }).toEqual({ top: left.y, width: left.width, height: left.height });
    expect(right.x - (left.x + left.width)).toBeGreaterThanOrEqual(space);
  }

  @step('Check that the button has the GitHub logo')
  async checkGithubLogo(): Promise<void> {
    await expect(this.projects.buttonLogo).toBeVisible();
  }

  @step('Check that the ribbon on the front poster says')
  async checkRibbon(words: string): Promise<void> {
    await expect(this.projects.frontRibbon).toHaveText(words);
  }

  @step('Check that the front poster has no ribbon')
  async checkNoRibbon(): Promise<void> {
    await expect(this.projects.frontRibbon).toHaveCount(0);
  }

  @step('Check how many legs of the spider are moving')
  async checkMovingLegs(count: number): Promise<void> {
    await expect.poll(() => this.projects.movingLegs()).toBe(count);
  }

  @step('Check that the drawn picture moves')
  async checkStoryMoves(picture: string): Promise<void> {
    await this.projects.storyCanvas(picture).scrollIntoViewIfNeeded();
    const before = await this.projects.storyPicture(picture);
    await expect.poll(() => this.projects.storyPicture(picture)).not.toBe(before);
  }

  @step('Check that the drawn picture stands still for this many frames')
  async checkStoryStandsStill(picture: string, frames: number): Promise<void> {
    await this.projects.storyCanvas(picture).scrollIntoViewIfNeeded();
    await this.projects.waitForFrames(frames); // time to come to rest
    const before = await this.projects.storyPicture(picture);
    await this.projects.waitForFrames(frames);
    expect(await this.projects.storyPicture(picture)).toBe(before);
  }

  @step('Check that there is no button, only the note')
  async checkNoteWithoutButton(note: string): Promise<void> {
    await expect(this.projects.visibleText.filter({ hasText: note })).toBeVisible();
    await expect(this.projects.buttons).toHaveCount(0);
  }

  /** The template turns links pale green under the mouse, which nobody can read on a button. It fades in, so wait for it to end. */
  private async expectSameColourUnderMouse(button: Locator): Promise<void> {
    const colour = await button.evaluate((element) => getComputedStyle(element).color);
    await button.hover();
    await button.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    await expect(button).toHaveCSS('color', colour);
  }

  /** `noopener` stops the new tab from controlling the page it came from. */
  private async expectNewTabLink(link: Locator, address: string): Promise<void> {
    await expect(link).toHaveAttribute('href', address);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
}
