import { describe, it, expect } from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const R = require('../../static/assets/js/routes.js');

describe('sectionFromPath', () => {
  it.each(['mission', 'things', 'accomplishments', 'resume', 'recommendations'])('maps /%s to its section', (id) => {
    expect(R.sectionFromPath('/' + id)).toBe(id);
  });
  it('ignores a trailing slash and letter case', () => {
    expect(R.sectionFromPath('/resume/')).toBe('resume');
    expect(R.sectionFromPath('/Resume')).toBe('resume');
  });
  it.each(['/', '', '/nope', '/resume/extra', '/static/images/x.png'])('returns null for %j', (p) => {
    expect(R.sectionFromPath(p)).toBeNull();
  });
});

describe('sectionFromLocation', () => {
  it('reads ?s= from the 404 redirect', () => {
    expect(R.sectionFromLocation('?s=things', '')).toBe('things');
  });
  it('prefers ?s= over the hash', () => {
    expect(R.sectionFromLocation('?s=things', '#resume')).toBe('things');
  });
  it('supports old #hash links', () => {
    expect(R.sectionFromLocation('', '#resume')).toBe('resume');
  });
  it('returns null for unknown or empty values', () => {
    expect(R.sectionFromLocation('?s=evil', '')).toBeNull();
    expect(R.sectionFromLocation('', '#nope')).toBeNull();
    expect(R.sectionFromLocation('', '')).toBeNull();
  });
});

describe('pathFor', () => {
  it('builds a clean path', () => { expect(R.pathFor('resume')).toBe('/resume'); });
});
