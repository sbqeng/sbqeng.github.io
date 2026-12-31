import { expect, type APIRequestContext } from '@playwright/test';
import type { SharedScript } from '../data/types';
import { homeHtml } from '../support/html';
import { step } from '../support/step';

/** What the server must answer for the files that the pages are built from. */
export class AssetsApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that the server sends this file, with this type')
  async checkServedAs(file: string, type: string): Promise<void> {
    const response = await this.request.get(`/${file}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(type);
  }

  @step('Check that this file is larger than this many bytes')
  async checkLargerThan(file: string, bytes: number): Promise<void> {
    expect((await this.contentOf(file)).length).toBeGreaterThan(bytes);
  }

  @step('Check that this file is smaller than this many bytes')
  async checkSmallerThan(file: string, bytes: number): Promise<void> {
    expect((await this.contentOf(file)).length).toBeLessThan(bytes);
  }

  @step('Check that this file starts with')
  async checkStartsWith(file: string, marker: string): Promise<void> {
    expect((await this.contentOf(file)).subarray(0, marker.length).toString()).toBe(marker);
  }

  @step('Check how many files there are')
  async checkCount(files: string[], count: number): Promise<void> {
    expect(files).toHaveLength(count);
  }

  /** The least number of files guards against a search that suddenly finds nothing. */
  @step('Check that every local file of the home page is served, and that there are more files than')
  async checkLocalFiles(leastFiles: number): Promise<void> {
    const html = await homeHtml(this.request);
    const files = [...new Set([...html.matchAll(/(?:src|href)="\/?(static\/[^"#?]+)"/g)].map((match) => match[1]))];
    expect(files.length).toBeGreaterThan(leastFiles);
    for (const file of files) await expect.soft(await this.request.get(`/${file}`), file).toBeOK();
  }

  @step('Check that the home page loads these scripts before the ones that need them')
  async checkLoadedFirst(sharedScripts: SharedScript[]): Promise<void> {
    const html = await homeHtml(this.request);
    const loaded = [...html.matchAll(/<script src="static\/assets\/js\/([^"]+)"/g)].map((match) => match[1]);
    for (const { name, neededBy } of sharedScripts) {
      expect(loaded).toContain(name);
      expect(loaded.slice(loaded.indexOf(name)), `scripts after ${name}`).toEqual(expect.arrayContaining(neededBy));
    }
  }

  private async contentOf(file: string): Promise<Buffer> {
    return (await this.request.get(`/${file}`)).body();
  }
}
