/** The shape of each YAML file in this folder: one interface per file, with the same name. */

/** content.yaml */
export interface ContentData {
  misspelledName: string;
  phoneNumber: string;
  shortestPageTitle: number;
  contactLinks: string[];
  contactNames: string[];
  iconColours: Array<{ name: string; colour: string }>;
}

/** hero.yaml */
export interface HeroData {
  services: Array<{ card: string; headline: string }>;
  topics: string[];
  toolboxes: Array<{ card: string; tools: string[] }>;
  talkToMeLink: string;
}

/** menu.yaml */
export interface MenuData {
  furthestHeading: number;
  pastTheBanner: number;
}

/** routing.yaml */
export interface RoutingData {
  spellings: Array<{ name: string; address: string }>;
  brokenQueries: string[];
  twoSections: string;
  unknownAddress: string;
  unknownHash: string;
  timeToReact: number;
}

/** layout.yaml */
export interface LayoutData {
  wideWindows: Array<{ width: number; height: number }>;
  desktopWidth: number;
  tablet: { width: number; height: number };
  bannerWindows: Array<{ width: number; height: number }>;
  lowestBanner: number;
  flattestBanner: number;
  smallestGapAbovePhoto: number;
  smallestSpaceBelowSection: number;
}

/** carousels.yaml */
export interface CarouselsData {
  delays: Record<string, number>;
  margin: number;
  turnsWithoutMoving: number;
}

/** recommendations.yaml */
export interface RecommendationsData {
  total: number;
  withoutPhoto: string[];
  arrows: string[];
  quotesToOpen: number[];
  phoneWidths: number[];
  largestGapBetweenArrows: number;
  largestIconOffset: number;
}

/** blog.yaml */
export interface BlogData {
  title: string;
  feedAddress: string;
  postsOnHomePage: number;
  noteCount: number;
  notes: Array<{ name: string; status: string }>;
  samplePost: { title: string; address: string; icon: string; date: string; summary: string };
}

/** projects.yaml */
export interface ProjectsData {
  posters: string[];
  links: Array<{ name: string; address: string }>;
  githubButtons: string[];
  withCode: Array<{ name: string; address: string }>;
  buttonSpace: { computer: number; phone: number };
  unfinished: { name: string; note: string };
  ribbons: Array<{ name: string; words: string }>;
  pictures: string[];
  largestPicture: number;
  linksPerProject: number;
  spider: { name: string; legs: number };
  stories: Array<{ name: string; picture: string }>;
  framesToWatch: number;
  swipe: number;
  oldAddress: string;
  newSection: string;
}

/** projects-api.yaml */
export interface ProjectsApiData {
  address: string;
  specAddress: string;
  wrongAddresses: string[];
  refusedMethods: string[];
}

/** assets.yaml */
export interface AssetsData {
  stylesheets: FileKind;
  scripts: FileKind;
  photos: FileKind;
  pdf: { type: string; marker: string };
  emptyFile: number;
  largestPhoto: number;
  photoCount: number;
  leastLocalFiles: number;
  sharedScripts: SharedScript[];
}

/** Files of one kind: the folder they are in, how their names end, and the type the server sends them with. */
export interface FileKind {
  folder: string;
  extension: string;
  type: string;
}

/** A script that other scripts are built on. */
export interface SharedScript {
  name: string;
  neededBy: string[];
}

/** links.yaml */
export interface LinksData {
  oldAddresses: string[];
}

/** search-engines.yaml */
export interface SearchEnginesData {
  website: string;
  sitemapAddress: string;
  robotsAddress: string;
  homePage: { title: string; description: string; ownerCode: string };
}

/** resume.yaml */
export interface ResumeData {
  title: string;
  roles: string[];
  fact: string;
  cards: string[];
  pdfPath: string;
  forbiddenClaims: string[];
}

/** mission.yaml */
export interface MissionData {
  paragraph: string;
  phrases: string[];
  achievementsPerPhrase: number;
  example: { phrase: string; achievement: string };
  oldLine: string[];
  smallPrint: string[];
  bugReportLink: string;
}

/** theme.yaml */
export interface ThemeData {
  brokenSavedValues: string[];
}

/** top-button.yaml */
export interface TopButtonData {
  name: string;
  sections: string[];
  windows: Array<{ width: number; height: number }>;
}

/** visual.yaml */
export interface VisualData {
  screens: Record<string, Screen>;
  samplePost: string;
  tolerance: { threshold: number; maxDiffPixels: number };
}

/** What a visitor looks at the website with. */
export interface Screen {
  width: number;
  height: number;
  theme: 'light' | 'dark';
}

/** shared.yaml */
export interface SharedData {
  ownerName: string;
  blogAddress: string;
  notSections: string[];
  phone: { width: number; height: number };
  sidebarWindowHeights: number[];
  screenWidths: number[];
}

/** pages.yaml */
export interface PagesData {
  homeAddresses: string[];
  homePage: { address: string; contentType: string; text: string };
  redirectScript: string;
  addressWithQuery: string;
  oddAddresses: string[];
  notFoundText: string;
  unknownAddress: string;
  notFoundHeading: string;
  brokenAddresses: string[];
  brokenStatuses: number[];
  privateAddresses: string[];
  secrets: string[];
}
