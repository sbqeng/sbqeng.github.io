import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { readable } from '../support/html';
import { step } from '../support/step';

/** The text as a pattern that finds exactly that text. */
const literally = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What the server must answer for the blog: its pages, the RSS feed and what a shared link shows. */
export class BlogApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that this address answers with a web page')
  async checkIsPage(address: string): Promise<void> {
    expect((await this.found(address)).headers()['content-type']).toContain('text/html');
  }

  @step('Check that the feed at this address carries the name')
  async checkFeedName(feedAddress: string, name: string): Promise<void> {
    expect(await (await this.found(feedAddress)).text()).toContain(`<title type="html">${name}</title>`);
  }

  /** Search engines and social networks show this title. */
  @step('Check that the page has the title')
  async checkPageTitle(address: string, title: string, siteName: string): Promise<void> {
    const sent = await this.firstMatch(address, /<title>([^<]*)<\/title>/);
    expect(sent).toBe(readable(`${title} | ${siteName}`));
  }

  /** The start is enough: Jekyll cuts a very long description. */
  @step('Check that a shared link to the page shows a description that starts with')
  async checkPreviewDescription(address: string, description: string): Promise<void> {
    expect(await this.previewNote(address, 'og:description')).toMatch(new RegExp(`^${literally(readable(description))}`));
  }

  @step('Check that a shared link to the page shows the picture')
  async checkPreviewPicture(address: string, picture: string): Promise<void> {
    expect(await this.previewNote(address, 'og:image')).toMatch(new RegExp(`${literally(picture)}$`));
  }

  @step('Check that this address is linked from each of these pages')
  async checkLinkedFrom(address: string, pages: string[]): Promise<void> {
    for (const page of pages) {
      expect.soft((await this.textOf(page)).includes(`${address}"`), `${page} links to ${address}`).toBe(true);
    }
  }

  @step('Check that these answer as pictures')
  async checkPictures(pictures: string[]): Promise<void> {
    for (const picture of pictures) {
      const response = await this.found(picture);
      expect(response.headers()['content-type'], picture).toContain('image/');
    }
  }

  /** What the server sends for an address it must have. */
  private async found(address: string): Promise<APIResponse> {
    const response = await this.request.get(address);
    expect(response.status(), address).toBe(200);
    return response;
  }

  private async textOf(address: string): Promise<string> {
    return (await this.found(address)).text();
  }

  /** What the first group of the pattern finds. It is decoded only afterwards, so a quote mark in it cannot cut it short. */
  private async firstMatch(address: string, pattern: RegExp): Promise<string> {
    return readable(pattern.exec(await this.textOf(address))?.[1] ?? '');
  }

  /** A `<meta>` text that a shared link is built from, or nothing when the page does not have it. */
  private async previewNote(address: string, name: string): Promise<string> {
    return this.firstMatch(address, new RegExp(`<meta property="${name}" content="([^"]*)"`));
  }
}
