import { expect, type APIRequestContext } from '@playwright/test';
import { differencesFromSpec, readApiSpec, readApiSpecText } from '../support/api-spec';
import type { Project } from '../support/projects';
import { step } from '../support/step';

/** What another program gets when it asks for the projects. */
export class ProjectsEndpointActions {
  constructor(private readonly request: APIRequestContext) {}

  @step('Check that this answers 200 with JSON')
  async checkAnswersJson(address: string): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
  }

  @step('Check that the answer is what the specification promises')
  async checkFollowsSpec(address: string): Promise<void> {
    const answer = await (await this.request.get(address)).json();
    expect(differencesFromSpec(readApiSpec(), address, answer)).toEqual([]);
  }

  @step('Check that the answer has the projects of the website, in the same order')
  async checkProjects(address: string, projects: Project[]): Promise<void> {
    const answer = await (await this.request.get(address)).json();
    expect(answer.projects).toEqual(projects.map(({ name, tagline, text, link }) => ({ name, tagline, description: text, link: link ?? null })));
  }

  @step('Check that the specification is published at')
  async checkSpecIsPublished(address: string): Promise<void> {
    const response = await this.request.get(address);
    expect(response.status()).toBe(200);
    expect(await response.text()).toBe(readApiSpecText());
  }

  @step('Check that there is nothing at')
  async checkNotFound(address: string): Promise<void> {
    expect((await this.request.get(address)).status()).toBe(404);
  }

  @step('Check that this address refuses the method')
  async checkMethodIsRefused(address: string, method: string): Promise<void> {
    expect((await this.request.fetch(address, { method })).status()).toBe(405);
  }
}
