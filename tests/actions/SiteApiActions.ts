import { expect, type APIRequestContext } from '@playwright/test';
import { homeHtml } from '../support/html';
import { step } from '../support/step';

/** What the server must answer for the whole website. */
export class SiteApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that this address answers with the home page')
  async checkHomePageAt(address: string, contentType: string, text: string): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(contentType);
    expect(await response.text()).toContain(text);
  }

  @step('Check that the home page contains the sections')
  async checkSections(sectionIds: readonly string[]): Promise<void> {
    const html = await homeHtml(this.request);
    for (const id of sectionIds) expect(html, id).toContain(`<section id="${id}"`);
  }

  @step('Check that this address is not found, and the answer contains this text')
  async checkNotFound(address: string, text: string): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain(text);
  }

  @step('Check that this address is not found')
  async checkStatusNotFound(address: string): Promise<void> {
    expect((await this.request.get(address)).status()).toBe(404);
  }

  @step('Check that this address is refused, without showing a page')
  async checkRefused(address: string, statuses: number[], pageText: string): Promise<void> {
    const response = await this.request.get(address);
    expect(statuses).toContain(response.status());
    expect(await response.text()).not.toContain(pageText);
  }

  @step('Check that the answer for this address holds nothing private')
  async checkNothingPrivate(address: string, secrets: string[]): Promise<void> {
    const body = await (await this.request.get(address)).text();
    for (const secret of secrets) expect(body).not.toContain(secret);
  }

  @step('Check that asking only for the headers of this address gives an empty answer')
  async checkHeadersOnly(address: string): Promise<void> {
    const response = await this.request.head(address);
    expect(response.status()).toBe(200);
    expect((await response.body()).length).toBe(0);
  }
}
