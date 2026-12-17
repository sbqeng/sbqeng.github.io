import { test, expect } from '@playwright/test';

// "API" checks: HTTP-level behaviour of the deployed (or local GitHub-Pages-like) site.
test('home page answers 200 as HTML', async ({ request }) => {
  const res = await request.get('/');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('text/html');
  expect(await res.text()).toContain('id="mission"');
});

test('unknown path answers 404 with the custom page', async ({ request }) => {
  const res = await request.get('/definitely-not-here');
  expect(res.status()).toBe(404);
  expect(await res.text()).toContain('Back to the website');
});

for (const file of [
  'static/assets/css/main.css', 'static/assets/css/theme.css', 'static/assets/css/mission.css',
  'static/assets/css/recommendations.css', 'static/assets/css/resume.css',
  'static/assets/js/main.js', 'static/assets/js/routes.js', 'static/assets/js/addons.js', 'static/assets/js/mission.js',
]) {
  test(`${file} is served`, async ({ request }) => {
    expect((await request.get('/' + file)).status()).toBe(200);
  });
}

test('resume PDF is served as a PDF', async ({ request }) => {
  const res = await request.get('/static/files/Sviatoslav_Bordovskyi_Resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('every local image referenced by the page exists', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const srcs = [...html.matchAll(/(?:src)="(static\/[^"]+)"/g)].map((m) => m[1]);
  expect(srcs.length).toBeGreaterThan(20);
  for (const src of new Set(srcs)) {
    const res = await request.get('/' + src);
    expect(res.status(), src).toBe(200);
  }
});

test('every section path is a 404 that redirects (not a real file)', async ({ request }) => {
  for (const id of ['mission', 'things', 'accomplishments', 'resume', 'recommendations']) {
    const res = await request.get('/' + id);
    expect(res.status(), id).toBe(404);
    expect(await res.text()).toContain('routes.js');
  }
});
