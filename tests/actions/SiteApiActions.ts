import { expect, type APIRequestContext } from '@playwright/test';
import { homeHtml } from '../support/html';
import { step } from '../support/step';

/** What the server must answer for the whole website. */
export class SiteApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that the home page contains the sections')
  async checkSections(sectionIds: readonly string[]): Promise<void> {
    const html = await homeHtml(this.request);
    for (const id of sectionIds) expect(html, id).toContain(`<section id="${id}"`);
  }

  @step('Check that this address is linked from each of these pages')
  async checkLinkedFrom(address: string, pages: string[]): Promise<void> {
    for (const page of pages) {
      expect(await (await this.request.get(page)).text(), page).toContain(`${address}"`);
    }
  }

  @step('Check that these answer as pictures')
  async checkPictures(pictures: string[]): Promise<void> {
    for (const picture of pictures) {
      const response = await this.request.get(picture);
      expect(response.status(), picture).toBe(200);
      expect(response.headers()['content-type'], picture).toContain('image/');
    }
  }
}
