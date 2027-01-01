/** The shared `test` for HTTP tests that are written with actions. It opens no browser. */
import { test as base } from '@playwright/test';
import { AssetsApiActions } from '../actions/AssetsApiActions';
import { BlogApiActions } from '../actions/BlogApiActions';
import { LinksApiActions } from '../actions/LinksApiActions';
import { ProjectsApiActions } from '../actions/ProjectsApiActions';
import { ProjectsEndpointActions } from '../actions/ProjectsEndpointActions';
import { SearchEngineActions } from '../actions/SearchEngineActions';
import { SiteApiActions } from '../actions/SiteApiActions';

interface ApiFixtures {
  assetsApiActions: AssetsApiActions;
  blogApiActions: BlogApiActions;
  linksApiActions: LinksApiActions;
  projectsApiActions: ProjectsApiActions;
  projectsEndpointActions: ProjectsEndpointActions;
  searchEngineActions: SearchEngineActions;
  siteApiActions: SiteApiActions;
}

export const test = base.extend<ApiFixtures>({
  assetsApiActions: async ({ request }, use) => { await use(new AssetsApiActions(request)); },
  blogApiActions: async ({ request }, use) => { await use(new BlogApiActions(request)); },
  linksApiActions: async ({ request }, use) => { await use(new LinksApiActions(request)); },
  projectsApiActions: async ({ request }, use) => { await use(new ProjectsApiActions(request)); },
  projectsEndpointActions: async ({ request }, use) => { await use(new ProjectsEndpointActions(request)); },
  searchEngineActions: async ({ request }, use) => { await use(new SearchEngineActions(request)); },
  siteApiActions: async ({ request }, use) => { await use(new SiteApiActions(request)); },
});
