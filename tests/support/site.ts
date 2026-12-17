/**
 * Shared helpers for the browser tests, so each spec reads like a short story.
 *
 * - `test` is Playwright's test with one extra rule: a test fails if the page logs a JavaScript error.
 * - The small functions below answer plain questions such as "where is the Resume section on screen?".
 */
import { test as base, expect, type Page, type Locator } from '@playwright/test';

export { expect };
export { SECTION_IDS } from './sections';

/** Same as Playwright's `test`, but every test also checks that the page did not log an error. */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        // A 404 answer for the page itself is expected in the "unknown address" tests.
        const isExpected404 = message.text().includes('status of 404') && message.location().url === page.url();
        if (message.type() === 'error' && !isExpected404) errors.push(message.text());
      });
      await use(errors);
      expect(errors, 'the page logged JavaScript errors').toEqual([]);
    },
    { auto: true },
  ],
});

/** The side-menu link of a section. */
export function menuLink(page: Page, sectionId: string): Locator {
  return page.locator(`#nav a[href="#${sectionId}"]`);
}

/** How far the first thing in a section (its heading) is from the top of the window, in pixels. */
export async function contentTop(page: Page, sectionId: string): Promise<number> {
  return page.locator(`#${sectionId} .container > :first-child`).evaluate((el) => Math.round(el.getBoundingClientRect().top));
}

/** How far the page is scrolled down. */
export async function scrolledDown(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY));
}

/** Opens the home page and waits until the page scripts have started. */
export async function openHome(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForLoadState('load');
}

/** Scrolls an element into view so carousels (which pause when off-screen) start running. */
export async function bringIntoView(locator: Locator): Promise<void> {
  await locator.scrollIntoViewIfNeeded();
}

/**
 * Waits until the browser has reported that an element is on screen (or off screen).
 * Carousels pause when off-screen; the browser tells them asynchronously, so tests must wait for that report.
 */
export async function waitForVisibility(page: Page, selector: string, visible: boolean): Promise<void> {
  await page.evaluate(
    ([css, wanted]) =>
      new Promise<void>((resolve) => {
        const element = document.querySelector(css as string)!;
        const observer = new IntersectionObserver((entries) => {
          if (entries[0].isIntersecting === wanted) { observer.disconnect(); resolve(); }
        }, { threshold: 0.25 });
        observer.observe(element);
      }),
    [selector, visible] as const,
  );
}
