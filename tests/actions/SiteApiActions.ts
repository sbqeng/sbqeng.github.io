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
}
