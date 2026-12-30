import { expect, type APIRequestContext } from '@playwright/test';
import { anchorTags, attributeOf, homeHtml, readable } from '../support/html';
import type { Project } from '../support/projects';
import { step } from '../support/step';

/** What the server must answer for the Projects section, before any script runs. */
export class ProjectsApiActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that the home page has a poster for each project, in this order')
  async checkPosters(projects: Project[]): Promise<void> {
    const html = readable(await homeHtml(this.request));
    const titles = [...html.matchAll(/<strong[^>]*>([^<]*)<\/strong><span class="proj-credit">/g)].map((match) => match[1]);
    expect(titles).toEqual(projects.map(({ name }) => readable(name)));
  }

  @step('Check that the home page has all the words of the project')
  async checkWords({ tagline, credit, text, button, note, ribbon }: Project): Promise<void> {
    const html = readable(await homeHtml(this.request));
    for (const words of [tagline, credit, text, button, note, ribbon]) {
      if (words) expect(html).toContain(`>${readable(words)}<`);
    }
  }

  /** Two links lead to a project: its poster and its button. */
  @step('Check how many links lead to')
  async checkLinkCount(address: string, count: number): Promise<void> {
    const links = anchorTags(await homeHtml(this.request)).filter((tag) => /class="proj-/.test(tag));
    expect(links.filter((tag) => attributeOf(tag, 'href') === address)).toHaveLength(count);
  }

  @step('Check that this answers as a picture')
  async checkPicture(address: string, maxBytes: number): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/');
    expect((await response.body()).length).toBeLessThan(maxBytes);
  }

  /** GitHub Pages has no page there, so the "not found" page takes the visitor to the section. */
  @step('Check that the "not found" page, which redirects, answers at')
  async checkRedirectPage(address: string): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('routes.js');
  }
}
