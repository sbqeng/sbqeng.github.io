/** Unit tests for static/assets/js/routes.js: which URLs count as a section page. */
import { describe, it, expect } from 'vitest';
import { SECTION_IDS, routes } from '../support/sections';

describe('sectionFromPath', () => {
  it.each(SECTION_IDS)('maps /%s to its section', (id) => {
    expect(routes.sectionFromPath('/' + id)).toBe(id);
  });

  it('ignores a trailing slash, repeated slashes and letter case', () => {
    expect(routes.sectionFromPath('/resume/')).toBe('resume');
    expect(routes.sectionFromPath('//resume//')).toBe('resume');
    expect(routes.sectionFromPath('/Resume')).toBe('resume');
    expect(routes.sectionFromPath('/RECOMMENDATIONS')).toBe('recommendations');
  });

  it.each([
    ['the home page', '/'],
    ['an empty path', ''],
    ['an unknown name', '/nope'],
    ['a section with extra parts', '/resume/extra'],
    ['a section with a file extension', '/resume.html'],
    ['a file path', '/static/images/banner.png'],
    ['a folder-escape attempt', '/../resume'],
    ['a name with spaces around it', '/ resume '],
    ['an object property name', '/constructor'],
    ['the __proto__ name', '/__proto__'],
  ])('returns null for %s', (_label, path) => {
    expect(routes.sectionFromPath(path)).toBeNull();
  });

  it.each([undefined, null, 42, {}, []])('does not crash on the non-text value %j', (value) => {
    expect(() => routes.sectionFromPath(value as never)).not.toThrow();
    expect(routes.sectionFromPath(value as never)).toBeNull();
  });
});

describe('sectionFromLocation', () => {
  it('reads ?s= from the 404 redirect', () => {
    expect(routes.sectionFromLocation('?s=blog', '')).toBe('blog');
  });

  it('finds s= among other query parameters', () => {
    expect(routes.sectionFromLocation('?utm_source=x&s=resume&y=1', '')).toBe('resume');
  });

  it('prefers ?s= over the hash', () => {
    expect(routes.sectionFromLocation('?s=blog', '#resume')).toBe('blog');
  });

  it('supports old #hash links', () => {
    expect(routes.sectionFromLocation('', '#resume')).toBe('resume');
    expect(routes.sectionFromLocation('', 'resume')).toBe('resume');
  });

  it('is exact about names (no partial matches) but ignores letter case, like the path does', () => {
    expect(routes.sectionFromLocation('?s=res', '')).toBeNull();
    expect(routes.sectionFromLocation('?s=resumes', '')).toBeNull();
    expect(routes.sectionFromLocation('?s=RESUME', '')).toBe('resume');
    expect(routes.sectionFromLocation('', '#Resume')).toBe('resume');
  });

  it('decodes percent codes in the hash the same way as in ?s=', () => {
    expect(routes.sectionFromLocation('', '#%72esume')).toBe('resume');
  });

  it.each([
    ['an unknown section', '?s=evil', ''],
    ['an empty value', '?s=', ''],
    ['no value at all', '?s', ''],
    ['a script in the value', '?s=%3Cscript%3E', ''],
    ['an unknown hash', '', '#nope'],
    ['nothing', '', ''],
    ['undefined input', undefined, undefined],
  ])('returns null for %s', (_label, search, hash) => {
    expect(routes.sectionFromLocation(search as never, hash as never)).toBeNull();
  });

  // Regression found in review: a broken percent sign used to throw and stop the page script.
  it.each(['?s=%', '?s=%E0%A4%A', '?s=%zz'])('does not throw on the broken text %s', (search) => {
    expect(() => routes.sectionFromLocation(search, '')).not.toThrow();
    expect(routes.sectionFromLocation(search, '')).toBeNull();
  });

  it('accepts a section name written with percent codes', () => {
    expect(routes.sectionFromLocation('?s=%72esume', '')).toBe('resume');
  });
});

describe('pathFor', () => {
  it.each(SECTION_IDS)('builds /%s', (id) => {
    expect(routes.pathFor(id)).toBe('/' + id);
  });

  it('refuses names that are not sections', () => {
    expect(routes.pathFor('nope')).toBeNull();
    expect(routes.pathFor('')).toBeNull();
  });
});

describe('the old section name "things"', () => {
  it.each(['/things', '/things/', '/Things'])('%s means the Blog section', (address) => {
    expect(routes.sectionFromPath(address)).toBe('blog');
  });

  it('also works as an old #things link', () => {
    expect(routes.sectionFromLocation('', '#things')).toBe('blog');
  });
});
