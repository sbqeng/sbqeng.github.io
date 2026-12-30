import { expect, type APIRequestContext } from '@playwright/test';
import { attributeOf, homeHtml, outsideAnchors } from '../support/html';
import { step } from '../support/step';

const OUTSIDE_TIMEOUT_MS = 15_000;
/** LinkedIn answers 999 to automated visitors; that still means the address is alive. */
const LINKEDIN_REFUSAL = 999;

/** What the server must answer for the whole website. */
export class SiteApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that the home page contains the sections')
  async checkSections(sectionIds: readonly string[]): Promise<void> {
    const html = await homeHtml(this.request);
    for (const id of sectionIds) expect(html, id).toContain(`<section id="${id}"`);
  }

  /** The least number of files guards against a search that suddenly finds nothing. */
  @step('Check that every local file of the home page is served, and that there are more files than')
  async checkLocalFiles(leastFiles: number): Promise<void> {
    const html = await homeHtml(this.request);
    const files = [...new Set([...html.matchAll(/(?:src|href)="\/?(static\/[^"#?]+)"/g)].map((match) => match[1]))];
    expect(files.length).toBeGreaterThan(leastFiles);
    for (const file of files) await expect.soft(await this.request.get(`/${file}`), file).toBeOK();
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

  @step('Check that every outside link of the home page answers')
  async checkOutsideLinksAnswer(): Promise<void> {
    const links = outsideAnchors(await homeHtml(this.request)).map((tag) => attributeOf(tag, 'href')!);
    const addresses = [...new Set(links.filter((link) => link.startsWith('http')))];
    for (const address of addresses) expect.soft(await this.answers(address), address).toBe(true);
  }

  /** Whether another website answers. One that cannot be reached counts as "no", so the rest are still checked. */
  private async answers(address: string): Promise<boolean> {
    const response = await this.request.get(address, { failOnStatusCode: false, timeout: OUTSIDE_TIMEOUT_MS }).catch(() => null);
    return !!response && (response.status() < 400 || response.status() === LINKEDIN_REFUSAL);
  }
}
