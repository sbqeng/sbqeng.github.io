/** Web addresses used by both the browser tests and the HTTP tests, so the two never disagree. */

export const BLOG_ADDRESS = '/posts/';
export const SAMPLE_POST_ADDRESS = '/posts/sample-post/';
export const FEED_ADDRESS = '/feed.xml';
export const SITEMAP_ADDRESS = '/sitemap.xml';
export const ROBOTS_ADDRESS = '/robots.txt';

/** Addresses that look like sections but are not: they must show the 404 page. */
export const NOT_SECTION_ADDRESSES = ['/does-not-exist', '/resume/extra', '/resume.html', '/static/nothing.png', '/mission/mission'];

/** Extra unknown addresses that only make sense for plain HTTP requests (missing file, deep path). */
export const ODD_ADDRESSES = ['/static/missing.css', '/posts/no-such-post/', '/a/b/c/d'];

/**
 * Addresses with broken percent codes. The real GitHub Pages answers 400 (bad request), the local servers answer 404.
 * Either is fine: what matters is that the answer is an error page and nothing private is shown.
 */
export const BROKEN_ENCODING_ADDRESSES = ['/%00', '/%', '/%E0%A4%A'];

/** Broken or hostile `?s=` values. The page must stay on the home page, at the top, without errors. */
export const BROKEN_SECTION_QUERIES = ['?s=%', '?s=%E0%A4%A', '?s=evil', '?s=', '?s=<script>alert(1)</script>'];

/** Files that GitHub Pages never publishes. */
export const PRIVATE_ADDRESSES = ['/.git/config', '/.git/HEAD', '/../etc/passwd', '/%2e%2e/%2e%2e/etc/passwd'];
