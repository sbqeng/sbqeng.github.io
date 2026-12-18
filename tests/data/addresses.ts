/** Web addresses used by both the browser tests and the HTTP tests, so the two never disagree. */

/** Addresses that look like sections but are not: they must show the 404 page. */
export const NOT_SECTION_ADDRESSES = ['/does-not-exist', '/resume/extra', '/resume.html', '/static/nothing.png', '/mission/mission'];

/** Extra unknown addresses that only make sense for plain HTTP requests (odd characters, deep paths). */
export const ODD_ADDRESSES = ['/index', '/static/missing.css', '/%00', '/%', '/%E0%A4%A', '/a/b/c/d'];

/** Broken or hostile `?s=` values. The page must stay on the home page, at the top, without errors. */
export const BROKEN_SECTION_QUERIES = ['?s=%', '?s=%E0%A4%A', '?s=evil', '?s=', '?s=<script>alert(1)</script>'];

/** Files that GitHub Pages never publishes. */
export const PRIVATE_ADDRESSES = ['/.git/config', '/.git/HEAD', '/../etc/passwd', '/%2e%2e/%2e%2e/etc/passwd'];
