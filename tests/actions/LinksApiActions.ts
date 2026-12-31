import { expect, type APIRequestContext } from '@playwright/test';
import { anchorTags, attributeOf, homeHtml, outsideAnchors } from '../support/html';
import { step } from '../support/step';

const OUTSIDE_TIMEOUT_MS = 15_000;
/** LinkedIn answers 999 to automated visitors; that still means the address is alive. */
const LINKEDIN_REFUSAL = 999;

/** What must be true for the links of the home page, as the server sends them. */
export class LinksApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that every link to a place on the home page finds that place')
  async checkPlacesExist(): Promise<void> {
    const html = await homeHtml(this.request);
    const places = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => `#${match[1]}`);
    const links = anchorTags(html).map((tag) => attributeOf(tag, 'href') ?? '');
    const broken = links.filter((link) => /^#./.test(link) && !places.includes(link));
    expect(broken).toEqual([]);
  }

  @step('Check that the menu links to these sections, in this order')
  async checkMenu(sectionIds: readonly string[]): Promise<void> {
    const [menu] = (await homeHtml(this.request)).match(/<nav id="nav">[\s\S]*?<\/nav>/) ?? [''];
    expect(anchorTags(menu).map((tag) => attributeOf(tag, 'href'))).toEqual(sectionIds.map((id) => `#${id}`));
  }

  @step('Check that every outside link uses https')
  async checkOutsideLinksAreSecure(): Promise<void> {
    const tags = await this.outsideLinks();
    expect(tags.filter((tag) => /href="http:\/\//.test(tag))).toEqual([]);
  }

  /** Without "noopener", older browsers let the opened website change the page it came from. */
  @step('Check that every outside link in a new tab says "noopener"')
  async checkNewTabsAreSafe(): Promise<void> {
    const newTabs = (await this.outsideLinks()).filter((tag) => attributeOf(tag, 'target') === '_blank');
    expect(newTabs.filter((tag) => !attributeOf(tag, 'rel')?.includes('noopener'))).toEqual([]);
  }

  @step('Check that the home page does not mention')
  async checkNotMentioned(address: string): Promise<void> {
    const wholeAddress = new RegExp(`${address.replaceAll('.', '\\.')}(?![\\w-])`, 'gi');
    expect((await homeHtml(this.request)).match(wholeAddress) ?? []).toEqual([]);
  }

  @step('Check that every outside link of the home page answers')
  async checkOutsideLinksAnswer(): Promise<void> {
    const links = (await this.outsideLinks()).map((tag) => attributeOf(tag, 'href')!);
    const addresses = [...new Set(links.filter((link) => link.startsWith('http')))];
    for (const address of addresses) expect.soft(await this.answers(address), address).toBe(true);
  }

  private async outsideLinks(): Promise<string[]> {
    return outsideAnchors(await homeHtml(this.request));
  }

  /** Whether another website answers. One that cannot be reached counts as "no", so the rest are still checked. */
  private async answers(address: string): Promise<boolean> {
    const response = await this.request.get(address, { failOnStatusCode: false, timeout: OUTSIDE_TIMEOUT_MS }).catch(() => null);
    return !!response && (response.status() < 400 || response.status() === LINKEDIN_REFUSAL);
  }
}
