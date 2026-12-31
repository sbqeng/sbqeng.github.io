/**
 * Everything the tests expect the site to say, kept in one place.
 * When the owner changes the wording, this is the only file to update.
 */

export const OWNER = {
  displayName: 'Sviatoslav Bordovskyi',
};

/** The public address, which stays the same in the sitemap of a local build. */
export const SITE_URL = 'https://sbqeng.github.io';

/** What Google reads about the home page. Google cuts longer texts, and stops trusting the owner when the code goes missing. */
export const HOME_PAGE_FOR_GOOGLE = {
  title: 'Sviatoslav Bordovskyi | Your bugs already know my name',
  description: 'Leading quality engineering as a hands-on SDET. I build tests that teams can trust. Your bugs have started a support group.',
  ownerCode: 'QdkQHQuk3U5LYS8hKgcpKN3AucAUJxQ_fcKr776s-0I',
};

/** Window sizes used by the layout tests. */
export const SIDEBAR_WINDOW_HEIGHTS = [600, 720, 780, 900];
export const SCREEN_WIDTHS = [360, 390, 768, 820, 1024, 1025, 1280, 1440, 1920];
export const PHONE = { width: 390, height: 800 };
