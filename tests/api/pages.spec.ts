/** HTTP answers for pages: what is served, what is a 404, and what must never be served. */
import type { AddressesData, PagesData } from '../data/types';
import { test } from '../support/api';
import { SECTION_IDS } from '../support/sections';
import { testEach } from '../support/test-each';
import { readTestData } from '../support/test-data';

const pages = readTestData<PagesData>('pages');
const { notSections } = readTestData<AddressesData>('addresses');

test.describe('pages that exist', () => {
  testEach(pages.homeAddresses, (address) => {
    /** The first thing every visitor asks for. */
    test(`${address} answers with the home page`, async ({ siteApiActions }) => {
      await siteApiActions.checkHomePageAt(address, pages.homePage.contentType, pages.homePage.text);
    });
  });

  /** A section can disappear when its file is not included. */
  test('the page contains every section', async ({ siteApiActions }) => {
    await siteApiActions.checkSections(SECTION_IDS);
  });
});

test.describe('section addresses are redirect pages, not real files', () => {
  testEach(SECTION_IDS, (id) => {
    /** A real file with a section's name would hide the redirect. */
    test(`/${id} answers 404 with the redirect script`, async ({ siteApiActions }) => {
      await siteApiActions.checkNotFound('/' + id, pages.redirectScript);
    });
  });

  /** Shared links often carry tracking words. */
  test('a query string does not change the answer', async ({ siteApiActions }) => {
    await siteApiActions.checkStatusNotFound(pages.addressWithQuery);
  });
});

test.describe('unknown addresses', () => {
  testEach([...notSections, ...pages.oddAddresses], (address) => {
    /** A mistyped link must still offer a way back. */
    test(`${address} answers 404 with the custom page`, async ({ siteApiActions }) => {
      await siteApiActions.checkNotFound(address, pages.notFoundText);
    });
  });

  testEach(pages.brokenAddresses, (address) => {
    /** Hostile addresses must not break the server. */
    test(`${address} (broken percent code) answers with an error, not a page`, async ({ siteApiActions }) => {
      await siteApiActions.checkRefused(address, pages.brokenStatuses, pages.homePage.text);
    });
  });

  /** An unknown name must stay "not found", not jump to the home page. */
  test('the 404 page itself does not redirect unknown names', async ({ siteApiActions }) => {
    await siteApiActions.checkNotFound(pages.unknownAddress, pages.notFoundHeading);
  });
});

test.describe('things that must not be served', () => {
  testEach(pages.privateAddresses, (address) => {
    /** The repository folder and the server's own files stay private. */
    test(`${address} gives nothing private`, async ({ siteApiActions }) => {
      await siteApiActions.checkNothingPrivate(address, pages.secrets);
    });
  });
});

test.describe('other HTTP methods', () => {
  /** Link checkers ask for the headers only. */
  test('HEAD on the home page answers 200 with no body', async ({ siteApiActions }) => {
    await siteApiActions.checkHeadersOnly(pages.homePage.address);
  });
});
