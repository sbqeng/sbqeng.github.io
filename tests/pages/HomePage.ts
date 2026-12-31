import type { Locator, Page } from '@playwright/test';
import type { Screen } from '../data/types';
import { MenuComponent } from './MenuComponent';
import { ThemeComponent } from './ThemeComponent';
import { HeroComponent } from './HeroComponent';
import { MissionComponent } from './MissionComponent';
import { ProjectsComponent } from './ProjectsComponent';
import { RecommendationsComponent } from './RecommendationsComponent';
import { ResumeComponent } from './ResumeComponent';
import { BlogComponent } from './BlogComponent';
import { TopButtonComponent } from './TopButtonComponent';
import { NotFoundPage } from './NotFoundPage';
import { AccessibilityComponent } from './AccessibilityComponent';

/**
 * The whole website, as a visitor sees it.
 * Tests talk to this object instead of repeating selectors; each part of the page has its own small component.
 */
export class HomePage {
  readonly menu: MenuComponent;
  readonly theme: ThemeComponent;
  readonly hero: HeroComponent;
  readonly mission: MissionComponent;
  readonly projects: ProjectsComponent;
  readonly recommendations: RecommendationsComponent;
  readonly resume: ResumeComponent;
  readonly blog: BlogComponent;
  readonly topButton: TopButtonComponent;
  readonly notFound: NotFoundPage;
  readonly accessibility: AccessibilityComponent;

  constructor(readonly page: Page) {
    this.menu = new MenuComponent(page);
    this.theme = new ThemeComponent(page);
    this.hero = new HeroComponent(page);
    this.mission = new MissionComponent(page);
    this.projects = new ProjectsComponent(page);
    this.recommendations = new RecommendationsComponent(page);
    this.resume = new ResumeComponent(page);
    this.blog = new BlogComponent(page);
    this.topButton = new TopButtonComponent(page);
    this.notFound = new NotFoundPage(page);
    this.accessibility = new AccessibilityComponent(page);
  }

  /** Opens an address (the home page by default) and waits until the page scripts have started. */
  async open(address = '/'): Promise<void> {
    await this.page.goto(address);
    await this.page.waitForLoadState('load');
  }

  /** Everything in the address bar after the name of the website. */
  address(): string {
    const { pathname, search, hash } = new URL(this.page.url());
    return pathname + search + hash;
  }

  section(sectionId: string): Locator {
    return this.page.locator(`#${sectionId}`);
  }

  heading(sectionId: string): Locator {
    return this.section(sectionId).locator('h2');
  }

  /** The names of all sections, from the top of the page to the bottom. */
  async sectionOrder(): Promise<string[]> {
    return this.page.locator('#main > section[id]').evaluateAll((sections) => sections.map((section) => section.id));
  }

  /** The stock photo that was at the top of the page before the banner with the service cards. */
  get oldBanner(): Locator {
    return this.page.locator('img[src$="banner.png"], #mission .image.main');
  }

  /** How far the first thing in a section (its heading) is from the top of the window, in pixels. */
  async contentTop(sectionId: string): Promise<number> {
    return this.page.locator(`#${sectionId} .container > :first-child`)
      .evaluate((el) => Math.round(el.getBoundingClientRect().top));
  }

  /** Empty space between the last thing in a section and the end of that section, in pixels. */
  async spaceBelowContent(sectionId: string): Promise<number> {
    return this.section(sectionId).evaluate((section) => {
      const lastThing = section.querySelector('.container > :last-child')!;
      return Math.round(section.getBoundingClientRect().bottom - lastThing.getBoundingClientRect().bottom);
    });
  }

  /** The width of everything beside the sidebar, in pixels. */
  async contentWidth(): Promise<number> {
    return (await this.page.locator('#main').boundingBox())!.width;
  }

  /**
   * How much wider the content is than the window, in pixels.
   * Phones and tablets cut off what is too wide instead of scrolling, and only the width of the body shows that.
   */
  async sidewaysOverflow(): Promise<number> {
    return this.page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth);
  }

  /** Opens an address the way a visitor with this screen sees it, and waits until everything is drawn. */
  async openOn(screen: Screen, address = '/'): Promise<void> {
    await this.page.setViewportSize({ width: screen.width, height: screen.height });
    // Carousels and the typed terminal text stand still for visitors who ask for less motion.
    await this.page.emulateMedia({ reducedMotion: 'reduce' });
    await this.page.addInitScript((theme) => localStorage.setItem('theme', theme), screen.theme);
    await this.open(address);
    await this.waitUntilDrawn();
  }

  /** Waits until the fonts and every picture are loaded, so a screenshot never shows a half-loaded page. */
  async waitUntilDrawn(): Promise<void> {
    await this.page.evaluate(async () => {
      const pictures = [...document.querySelectorAll('img')];
      pictures.forEach((picture) => { picture.loading = 'eager'; });
      await Promise.all(pictures.map((picture) => picture.decode()));
      await document.fonts.ready;
    });
  }

  /** How far the page is scrolled down, in pixels. */
  async scrolledDown(): Promise<number> {
    return this.page.evaluate(() => Math.round(window.scrollY));
  }

  async scrollTo(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /** Puts a fake clock on the page that stands still from the first moment. Only works before the page is opened. */
  async openWithStoppedClock(): Promise<void> {
    const now = Date.now();
    await this.page.clock.install({ time: now });
    await this.page.clock.pauseAt(now + 1);
    await this.open();
  }

  /**
   * Stops the fake clock, so from here on only `page.clock.runFor` moves time.
   * Needed for exact timing checks: otherwise real seconds pass too (slow on a live site) and add to the fake ones.
   */
  async freezeClock(): Promise<void> {
    await this.page.clock.pauseAt(await this.page.evaluate(() => Date.now() + 50));
  }

  /** Everything a visitor can read on the page. */
  async visibleText(): Promise<string> {
    return this.page.locator('body').innerText();
  }

  /**
   * Waits until the browser has reported that an element is on screen (or off screen).
   * Carousels pause when off-screen; the browser tells them asynchronously, so tests must wait for that report.
   */
  async waitForVisibility(selector: string, visible: boolean): Promise<void> {
    await this.page.evaluate(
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
}
