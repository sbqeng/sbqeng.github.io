/** The shared `test` for HTTP tests that are written with actions. It opens no browser. */
import { test as base } from '@playwright/test';
import { ProjectsApiActions } from '../actions/ProjectsApiActions';

interface ApiFixtures {
  projectsApiActions: ProjectsApiActions;
}

export const test = base.extend<ApiFixtures>({
  projectsApiActions: async ({ request }, use) => { await use(new ProjectsApiActions(request)); },
});
