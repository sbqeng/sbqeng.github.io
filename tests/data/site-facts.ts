/**
 * Everything the tests expect the site to say, kept in one place.
 * When the owner changes the wording, this is the only file to update.
 */

export const OWNER = {
  displayName: 'Sviatoslav Bordovskyi',
  linkedIn: 'https://www.linkedin.com/in/sviatoslavbordovskyi/',
};

/** The paragraph exactly as the owner wrote it. Do not change it without being asked. */
export const MISSION_PARAGRAPH =
  "My mission? To ensure no bug survives the gauntlet of automation! From taming flaky tests to wrestling rogue APIs, " +
  "I bring harmony to chaotic codebases. Think of me as the software whisperer, armed with scripts and caffeine, " +
  "ensuring your app shines like a fresh latte macchiato. Quality isn't just a goal. It's my relentless pursuit!";

export const MISSION_PHRASES = ['boringly reliable', 'predictable', 'release-day calm', 'unbreakable', 'quietly thorough'];
export const ACHIEVEMENTS_PER_PHRASE = 4;

/** The first two banner services (enough to test clicking); the banner has five in total. */
export const HERO_SERVICES = [
  { card: 'Frameworks from scratch', headline: 'Test automation that scales with your product' },
  { card: 'AI & LLM quality', headline: 'Quality gates for AI products' },
];
export const HERO_SERVICE_COUNT = 5;
/** Topics the owner asked to see in the banner. */
export const HERO_TOPICS = ['Appium', 'MongoDB', 'PostgreSQL', 'MySQL', 'Vector DBs', 'FIX API', 'Jenkins'];
/** The tools and checks the owner asked for on the first two cards, by card number. */
export const HERO_TOOLBOXES = [
  ['Playwright', 'Selenium', 'Cypress', 'WebdriverIO', 'Appium', 'Maestro', 'Requests', 'QuickFIX', 'WebSocket client', 'Pytest', 'Mocha', 'Chai', 'unittest', 'Jest', 'Node.js', 'Allure', 'ReportPortal', 'Python', 'TypeScript'],
  ['RAG', 'AI agents', 'Drift', 'Bias', 'Safety', 'DeepEval'],
];

export const RECOMMENDATION_COUNT = 20;
/** People whose LinkedIn profile has no photo at all. Everyone else must show a real photo. */
export const RECOMMENDERS_WITHOUT_PHOTO = ['Felipe Lima'];

export const RESUME = {
  title: 'I build test automation teams can trust',
  roles: ['Senior & Lead SDET', 'Test Automation Architect', 'ML & AI Testing'],
  cardCount: 3,
  pdfPath: 'static/files/Sviatoslav_Bordovskyi_Resume.pdf',
};

/** The name of the blog in the menu and at the top of the list of posts. */
export const BLOG_TITLE = 'Blog';

/** The home page shows only the newest posts; the list at /posts/ shows them all. */
export const HOME_PAGE_POST_LIMIT = 4;
/** A few of the sticky notes on the home page, with the status written on each. */
export const NOTE_COUNT = 8;
export const NOTES = [
  { habit: 'Walk all day with my son and daughter', status: 'Top priority' },
  { habit: 'Turn a 5-minute task into a framework', status: "Won't fix" },
];

/** The draft in _drafts/sample-post.md. Its far-away date keeps it the newest post, so real posts never push it off the home page. Test builds show drafts; the live site never does. */
export const SAMPLE_POST = { title: 'Sample post', icon: 'users', date: '31 December 2099', summary: 'A page that shows how every kind of text looks.' };

/** The public address, which stays the same in the sitemap of a local build. */
export const SITE_URL = 'https://sbqeng.github.io';

/** What Google reads about the home page. Google cuts longer texts, and stops trusting the owner when the code goes missing. */
export const HOME_PAGE_FOR_GOOGLE = {
  title: 'Sviatoslav Bordovskyi | Your bugs already know my name',
  description: 'Leading quality engineering as a hands-on SDET. I build tests that teams can trust. Your bugs have started a support group.',
  ownerCode: 'QdkQHQuk3U5LYS8hKgcpKN3AucAUJxQ_fcKr776s-0I',
};

/** The "Back to top" button: sections far enough down to need it, and one window for every width of the sidebar. */
export const TOP_BUTTON_NAME = 'Back to top';
export const SECTIONS_WITH_TOP_BUTTON = ['accomplishments', 'resume', 'recommendations'];
export const TOP_BUTTON_WINDOWS: Array<[number, number]> = [[1100, 700], [1440, 780], [1920, 1000]];

export const CONTACT_LINKS = [
  'https://linkedin.com/in/sviatoslavbordovskyi',
  'mailto:sbordovski@gmail.com',
  'https://github.com/sbqeng',
];

/** How long each carousel waits before moving on, in milliseconds. */
export const ROTATION_DELAY = { hero: 10_000, mission: 8_000, recommendations: 8_000 };

/** Window sizes used by the layout tests. */
export const SIDEBAR_WINDOW_HEIGHTS = [600, 720, 780, 900];
export const BANNER_WINDOWS: Array<[number, number]> = [[1440, 900], [1512, 860], [1728, 1000]];
export const SCREEN_WIDTHS = [360, 390, 768, 820, 1024, 1025, 1280, 1440, 1920];
/** The narrowest phone, a common one, and the widest window that still gets the phone layout. */
export const PHONE_WIDTHS = [320, 390, 736];
export const PHONE = { width: 390, height: 800 };
export const TABLET = { width: 820, height: 900 };

/** The screens that the visual tests take pictures of. Dark only on a phone: the theme changes colours, not the layout. */
export const PICTURE_SCREENS: Array<{ name: string; width: number; height: number; theme: 'light' | 'dark' }> = [
  { name: 'phone', ...PHONE, theme: 'light' },
  { name: 'phone-dark', ...PHONE, theme: 'dark' },
  { name: 'tablet', ...TABLET, theme: 'light' },
  { name: 'desktop', width: 1440, height: 780, theme: 'light' },
];
