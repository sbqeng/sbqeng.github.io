/** The section list comes from the site's own routes.js, so tests never keep a second copy of it. */
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const routes = require('../../static/assets/js/routes.js') as {
  SECTIONS: string[];
  sectionFromPath(pathname: unknown): string | null;
  sectionFromLocation(search: unknown, hash: unknown): string | null;
  pathFor(id: string): string | null;
};

export const SECTION_IDS: readonly string[] = routes.SECTIONS;
