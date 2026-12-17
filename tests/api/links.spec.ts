/** Links in the page: anchors point somewhere, outside links are safe, and old names are gone. */
import { test, expect } from '@playwright/test';
import { SECTION_IDS } from '../support/sections';

/** The home page HTML without comments (the template still carries commented-out example links). */
async function homeHtml(request: import('@playwright/test').APIRequestContext): Promise<string> {
  return (await (await request.get('/')).text()).replace(/<!--[\s\S]*?-->/g, '');
}

const anchors = (html: string) => [...html.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
const attr = (tag: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];

test('every #anchor link points to an element that exists', async ({ request }) => {
  const html = await homeHtml(request);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const broken = anchors(html)
    .map((tag) => attr(tag, 'href'))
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
  const external = async (request: import('@playwright/test').APIRequestContext) =>
    anchors(await homeHtml(request)).filter((tag) => /href="(https?:)?\/\//.test(tag));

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

  test('the blog link is left exactly as it was', async ({ request }) => {
    const html = await homeHtml(request);
    if (html.includes('bordovski.pp.ua')) expect(html).toMatch(/https?:\/\/(www\.)?bordovski\.pp\.ua/);
  });

  // Reaching other websites is slow and can fail for reasons we do not control, so it only runs when asked:
  //   CHECK_EXTERNAL=1 npm run test:api
  test('every outside link answers (only with CHECK_EXTERNAL=1)', async ({ request }) => {
    test.skip(!process.env.CHECK_EXTERNAL, 'set CHECK_EXTERNAL=1 to check outside websites');
    const urls = new Set((await external(request)).map((tag) => attr(tag, 'href')!).filter((u) => u.startsWith('http')));
    const failed: string[] = [];
    for (const url of urls) {
      const response = await request.get(url, { failOnStatusCode: false, timeout: 15_000 }).catch(() => null);
      // LinkedIn answers 999 to automated visitors; that still means the address is alive.
      if (!response || (response.status() >= 400 && response.status() !== 999)) failed.push(url);
    }
    expect(failed).toEqual([]);
  });
});
