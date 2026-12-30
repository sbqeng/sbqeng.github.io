/** Files the page needs: they exist, have the right type, and are not empty. */
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { testEach } from '../support/test-each';

const ROOT = path.resolve(__dirname, '../..');
const list = (dir: string, extension: string) =>
  fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(extension)).map((f) => `${dir}/${f}`);

const TYPES: Record<string, string> = { css: 'text/css', js: 'javascript', jpg: 'image/jpeg', png: 'image/png', pdf: 'pdf' };
const typeOf = (file: string) => TYPES[file.split('.').pop()!];

test.describe('own stylesheets and scripts', () => {
  const files = [...list('static/assets/css', '.css'), ...list('static/assets/js', '.js')];
  testEach(files, (file) => {
    test(`${file} is served, typed correctly and not empty`, async ({ request }) => {
      const response = await request.get('/' + file);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain(typeOf(file));
      expect((await response.body()).length).toBeGreaterThan(50);
    });
  });
});

test.describe('recommender photos', () => {
  testEach(list('static/images/recommenders', '.jpg'), (file) => {
    test(`${file} is a small JPEG`, async ({ request }) => {
      const response = await request.get('/' + file);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('image/jpeg');
      expect((await response.body()).length).toBeLessThan(60_000);
    });
  });

  test('there are 19 photos (20 recommenders, one has no photo on LinkedIn)', async () => {
    expect(list('static/images/recommenders', '.jpg')).toHaveLength(19);
  });
});

test('resume PDF is served as a PDF and starts with the PDF marker', async ({ request }) => {
  const response = await request.get('/static/files/Sviatoslav_Bordovskyi_Resume.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('pdf');
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('every local file the page points to exists', async ({ request }) => {
  const html = (await (await request.get('/')).text()).replace(/<!--[\s\S]*?-->/g, '');
  const files = [...html.matchAll(/(?:src|href)="(static\/[^"#?]+)"/g)].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(25);
  const missing: string[] = [];
  for (const file of new Set(files)) {
    if ((await request.get('/' + file)).status() !== 200) missing.push(file);
  }
  expect(missing).toEqual([]);
});

test('scripts are loaded in an order that works (shared helpers before the code that uses them)', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const index = (name: string) => html.indexOf(`static/assets/js/${name}`);
  expect(index('routes.js')).toBeLessThan(index('addons.js'));
  expect(index('rotator.js')).toBeLessThan(index('recommendations.js'));
  expect(index('rotator.js')).toBeLessThan(index('mission.js'));
  expect(index('rotator.js')).toBeLessThan(index('projects.js'));
  expect(index('jquery.min.js')).toBeLessThan(index('main.js'));
});
