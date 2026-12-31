/** The files that the pages are built from. They are read from the folders, so a new file is tested by itself. */
import { test } from '../support/api';
import { readTestData } from '../support/test-data';
import { testEach } from '../support/test-each';
import { websiteFiles } from '../support/website-files';
import type { AssetsData, ResumeData } from '../data/types';

const { stylesheets, scripts, photos, pdf, emptyFile, largestPhoto, photoCount, leastLocalFiles, sharedScripts } = readTestData<AssetsData>('assets');
const { pdfPath } = readTestData<ResumeData>('resume');

test.describe('own stylesheets and scripts', () => {
  /** A missing or empty style file leaves a part of the page without its look. */
  testEach(websiteFiles(stylesheets), (file) => {
    test(`${file} is served, typed correctly and not empty`, async ({ assetsApiActions }) => {
      await test.step('The server sends it as a stylesheet', async () => {
        await assetsApiActions.checkServedAs(file, stylesheets.type);
      });

      await test.step('It has something inside', async () => {
        await assetsApiActions.checkLargerThan(file, emptyFile);
      });
    });
  });

  /** A browser refuses to run a script that is sent with a wrong type. */
  testEach(websiteFiles(scripts), (file) => {
    test(`${file} is served, typed correctly and not empty`, async ({ assetsApiActions }) => {
      await test.step('The server sends it as a script', async () => {
        await assetsApiActions.checkServedAs(file, scripts.type);
      });

      await test.step('It has something inside', async () => {
        await assetsApiActions.checkLargerThan(file, emptyFile);
      });
    });
  });
});

test.describe('recommender photos', () => {
  /** Heavy photos make the page slow on a phone. */
  testEach(websiteFiles(photos), (file) => {
    test(`${file} is a small JPEG`, async ({ assetsApiActions }) => {
      await test.step('The server sends it as a photo', async () => {
        await assetsApiActions.checkServedAs(file, photos.type);
      });

      await test.step('It is light', async () => {
        await assetsApiActions.checkSmallerThan(file, largestPhoto);
      });
    });
  });

  /** A recommendation is easier to believe with a face next to it. */
  test(`there are ${photoCount} photos (20 recommenders, one has no photo on LinkedIn)`, async ({ assetsApiActions }) => {
    await test.step('Every photo is in its folder', async () => {
      await assetsApiActions.checkCount(websiteFiles(photos), photoCount);
    });
  });
});

/** The resume is the file that recruiters come for. */
test('resume PDF is served as a PDF and starts with the PDF marker', async ({ assetsApiActions }) => {
  await test.step('The server sends it as a PDF', async () => {
    await assetsApiActions.checkServedAs(pdfPath, pdf.type);
  });

  await test.step('It really is a PDF', async () => {
    await assetsApiActions.checkStartsWith(pdfPath, pdf.marker);
  });
});

/** A wrong file name shows up as a hole in the page. */
test('every local file the page points to exists', async ({ assetsApiActions }) => {
  await test.step('The server sends each of them', async () => {
    await assetsApiActions.checkLocalFiles(leastLocalFiles);
  });
});

/** A script that starts before the one it needs stops with an error. */
test('scripts are loaded in an order that works (shared helpers before the code that uses them)', async ({ assetsApiActions }) => {
  await test.step('Shared scripts come first', async () => {
    await assetsApiActions.checkLoadedFirst(sharedScripts);
  });
});
