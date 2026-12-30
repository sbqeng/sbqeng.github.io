/** HTTP answers for pages: what is served, what is a 404, and what must never be served. */
import { expect } from '@playwright/test';
import { test } from '../support/api';
import { SECTION_IDS } from '../support/sections';
import { NOT_SECTION_ADDRESSES, ODD_ADDRESSES, BROKEN_ENCODING_ADDRESSES, PRIVATE_ADDRESSES } from '../data/addresses';
import { testEach } from '../support/test-each';

test.describe('pages that exist', () => {
  testEach(['/', '/index.html'], (path) => {
    test(`${path} answers 200 as HTML`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');
      expect(await response.text()).toContain('id="mission"');
    });
  });

  /** A section can disappear when its file is not included. */
  test('the page contains every section', async ({ siteApiActions }) => {
    await test.step('All sections are in the page', async () => {
      await siteApiActions.checkSections(SECTION_IDS);
    });
  });
});

test.describe('section addresses are redirect pages, not real files', () => {
  testEach(SECTION_IDS, (id) => {
    test(`/${id} answers 404 with the redirect script`, async ({ request }) => {
      const response = await request.get('/' + id);
      expect(response.status()).toBe(404);
      expect(await response.text()).toContain('routes.js');
    });
  });

  test('a query string does not change the answer', async ({ request }) => {
    expect((await request.get('/resume?utm_source=x')).status()).toBe(404);
  });
});

test.describe('unknown addresses', () => {
  testEach([...NOT_SECTION_ADDRESSES, ...ODD_ADDRESSES], (path) => {
    test(`${path} answers 404 with the custom page`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
      expect(await response.text()).toContain('Back to the website');
    });
  });

  testEach(BROKEN_ENCODING_ADDRESSES, (path) => {
    test(`${path} (broken percent code) answers with an error, not a page`, async ({ request }) => {
      const response = await request.get(path);
      expect([400, 404]).toContain(response.status()); // GitHub Pages says 400, the local servers say 404
      expect(await response.text()).not.toContain('id="mission"');
    });
  });

  test('the 404 page itself does not redirect unknown names', async ({ request }) => {
    const html = await (await request.get('/nope')).text();
    expect(html).toContain('<h1>404</h1>');
  });
});

// GitHub Pages publishes the repository files, but never the .git folder or anything outside the repository.
test.describe('things that must not be served', () => {
  testEach(PRIVATE_ADDRESSES, (path) => {
    test(`${path} gives nothing private`, async ({ request }) => {
      const body = await (await request.get(path)).text();
      expect(body).not.toContain('[core]');
      expect(body).not.toContain('ref: refs/');
      expect(body).not.toContain('root:x:');
    });
  });
});

test.describe('other HTTP methods', () => {
  test('HEAD on the home page answers 200 with no body', async ({ request }) => {
    const response = await request.head('/');
    expect(response.status()).toBe(200);
    expect((await response.body()).length).toBe(0);
  });
});
