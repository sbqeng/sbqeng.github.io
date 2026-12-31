import { expect } from '@playwright/test';
import type { HomePage } from '../pages/HomePage';
import { carouselsOf, type Carousel } from '../pages/carousels';
import { step } from '../support/step';

/** What every auto-rotating part of the page must do as time passes. Time is a fake clock, so nothing here really waits. */
export class CarouselActions {
  private readonly carousels: Record<string, Carousel>;
  /** What the carousel showed when the test began. Every test has its own copy of this class. */
  private itemAtStart = '';

  constructor(private readonly home: HomePage) {
    this.carousels = carouselsOf(home);
  }

  @step('Open the home page with a stopped clock, and bring on screen')
  async openOnScreen(name: string): Promise<void> {
    await this.home.openWithStoppedClock();
    await this.carousels[name].bringOnScreen();
    this.itemAtStart = await this.carousels[name].current();
  }

  @step('Let time pass until just before the delay. Delay and margin')
  async waitUntilJustBefore(delay: number, margin: number): Promise<void> {
    await this.home.page.clock.runFor(delay - margin);
  }

  /** Continues where `waitUntilJustBefore` stopped: one margin to reach the delay, one more to pass it. */
  @step('Let the delay pass. Margin')
  async waitUntilJustAfter(margin: number): Promise<void> {
    await this.home.page.clock.runFor(2 * margin);
  }

  @step('Let time pass until every item was shown once. Carousel, delay and margin')
  async waitForWholeRound(name: string, delay: number, margin: number): Promise<void> {
    await this.home.page.clock.runFor(delay * (await this.carousels[name].itemCount()) + margin);
  }

  @step('Move the mouse over')
  async moveMouseOver(name: string): Promise<void> {
    await this.carousels[name].hover();
  }

  @step('Scroll far away from')
  async scrollAwayFrom(name: string): Promise<void> {
    await this.carousels[name].leaveScreen();
  }

  @step('Check that it shows the same item as at the start')
  async checkItemFromStart(name: string): Promise<void> {
    expect(await this.carousels[name].current()).toBe(this.itemAtStart);
  }

  /** Looks after every turn: a single look at the end would miss a carousel that has just come full circle. */
  @step('Let time pass for several turns, and check after each that it did not move. Carousel, delay and turns')
  async checkStaysStill(name: string, delay: number, turns: number): Promise<void> {
    for (let turn = 1; turn <= turns; turn++) {
      await this.home.page.clock.runFor(delay);
      expect(await this.carousels[name].current(), `after turn ${turn}`).toBe(this.itemAtStart);
    }
  }

  @step('Check that it shows another item than at the start')
  async checkAnotherItem(name: string): Promise<void> {
    expect(await this.carousels[name].current()).not.toBe(this.itemAtStart);
  }
}
