import { expect, type APIRequestContext } from '@playwright/test';
import { homeHtml } from '../support/html';
import { draftAddresses } from '../support/posts';
import { step } from '../support/step';

/** What search engines must be able to read. */
export class SearchEngineActions {
  constructor(private readonly request: APIRequestContext) {}

  /** A test build also lists the sample drafts, which the live site does not have. */
  @step('Check that this sitemap lists exactly these pages')
  async checkSitemapPages(sitemapAddress: string, pages: string[]): Promise<void> {
    const listed = (await this.sitemapLinks(sitemapAddress)).map((link) => new URL(link).pathname);
    const published = listed.filter((page) => !draftAddresses().includes(page));
    expect(published.sort()).toEqual([...pages].sort());
  }

  @step('Check that every link of this sitemap leads to this website')
  async checkSitemapWebsite(sitemapAddress: string, website: string): Promise<void> {
    const websites = (await this.sitemapLinks(sitemapAddress)).map((link) => new URL(link).origin);
    expect([...new Set(websites)]).toEqual([website]);
  }

  @step('Check that this robots file names the sitemap')
  async checkRobotsNamesSitemap(robotsAddress: string, website: string, sitemapAddress: string): Promise<void> {
    expect(await this.textOf(robotsAddress)).toContain(`Sitemap: ${website}${sitemapAddress}`);
  }

  @step('Check that this robots file does not block the whole website')
  async checkRobotsBlocksNothing(robotsAddress: string): Promise<void> {
    expect(await this.textOf(robotsAddress)).not.toMatch(/^Disallow:\s*\/\s*$/m);
  }

  @step('Check that the home page is sent with the title')
  async checkTitle(title: string): Promise<void> {
    const sent = /<title>([^<]*)<\/title>/.exec(await homeHtml(this.request))?.[1];
    expect(sent).toBe(title);
  }

  @step('Check that the home page is sent with the description')
  async checkDescription(description: string): Promise<void> {
    expect(await this.homePageNote('description')).toBe(description);
  }

  @step('Check that the home page is sent with the owner code for Google')
  async checkOwnerCode(code: string): Promise<void> {
    expect(await this.homePageNote('google-site-verification')).toBe(code);
  }

  /** A `<meta>` text of the home page: a visitor does not see it, search engines do. */
  private async homePageNote(name: string): Promise<string | undefined> {
    return new RegExp(`<meta name="${name}" content="([^"]*)"`).exec(await homeHtml(this.request))?.[1];
  }

  private async sitemapLinks(sitemapAddress: string): Promise<string[]> {
    return [...(await this.textOf(sitemapAddress)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  }

  /** The text of a file that the server must have. */
  private async textOf(address: string): Promise<string> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(200);
    return response.text();
  }
}
