/** Links in the page: anchors point somewhere, outside links are safe, and old names are gone. */
import { expect } from '@playwright/test';
import { test } from '../support/api';
import { SECTION_IDS } from '../support/sections';
import { homeHtml, anchorTags, attributeOf, outsideAnchors } from '../support/html';


test('every #anchor link points to an element that exists', async ({ request }) => {
  const html = await homeHtml(request);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const broken = anchorTags(html)
    .map((tag) => attributeOf(tag, 'href'))
    .filter((href): href is string => !!href && href.startsWith('#') && href.length > 1)
    .filter((href) => !ids.has(href.slice(1)));
  expect(broken).toEqual([]);
});

test('the menu links match the five section addresses', async ({ request }) => {
  const html = await homeHtml(request);
  const nav = /<nav id="nav">([\s\S]*?)<\/nav>/.exec(html)![1];
  const hrefs = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  expect(hrefs).toEqual(SECTION_IDS.map((id) => `#${id}`));
});

test.describe('outside links', () => {
  const external = async (request: import('@playwright/test').APIRequestContext) => outsideAnchors(await homeHtml(request));

  test('all use https', async ({ request }) => {
    const insecure = (await external(request)).filter((tag) => /href="http:\/\//.test(tag));
    expect(insecure).toEqual([]);
  });

  test('all links that open a new tab also say rel="noopener"', async ({ request }) => {
    const unsafe = (await external(request)).filter((tag) => /target="_blank"/.test(tag) && !/rel="[^"]*noopener/.test(tag));
    expect(unsafe).toEqual([]);
  });

  test('none uses the old GitHub name or the old name spelling', async ({ request }) => {
    const html = await homeHtml(request);
    expect(html).not.toMatch(/github\.com\/sbaqa/i);
    expect(html).not.toMatch(/linkedin\.com\/in\/sviatoslavbordovski(?!y)/i);
  });

  // Reaching other websites is slow and can fail for reasons we do not control, so it only runs when asked:
  //   CHECK_EXTERNAL=1 npm run test:api
  test('every outside link answers (only with CHECK_EXTERNAL=1)', async ({ siteApiActions }) => {
    test.skip(!process.env.CHECK_EXTERNAL, 'set CHECK_EXTERNAL=1 to check outside websites');

    await test.step('Ask each website', async () => {
      await siteApiActions.checkOutsideLinksAnswer();
    });
  });
});
