/** Unit tests for the list of projects: the reader the other tests use, and the rules every real project must follow. */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { ROOT } from '../support/posts';
import { parseProjects, readProjects } from '../support/projects';

const GOOD_TEXT = `
- name: My tool
  tagline: It works
  credit: Starring me
  text: What it does.
  art: tiles
  link: https://example.com/
  button: Open it
`;

describe('parseProjects', () => {
  it('reads a project with a link', () => {
    expect(parseProjects(GOOD_TEXT)).toMatchObject([{ name: 'My tool', art: 'tiles', link: 'https://example.com/', button: 'Open it' }]);
  });

  it('accepts a project without a link when a note says why', () => {
    const text = GOOD_TEXT.replace(/link:.*/, 'note: Coming soon').replace(/ +button:.*\n/, '');
    expect(parseProjects(text)).toMatchObject([{ note: 'Coming soon' }]);
  });

  it('gives an empty list for an empty file', () => {
    expect(parseProjects('')).toEqual([]);
  });

  it.each(['tagline', 'credit', 'text', 'art'])('names the project and the missing line "%s"', (line) => {
    const text = GOOD_TEXT.replace(new RegExp(` +${line}:.*\n`), '');
    expect(() => parseProjects(text)).toThrow(`"My tool": add the missing lines: ${line}`);
  });

  it('counts the projects when the name itself is missing', () => {
    expect(() => parseProjects(GOOD_TEXT.replace('My tool', ''))).toThrow('"project number 1": add the missing lines: name');
  });

  it.each([
    ['the link is not https', GOOD_TEXT.replace('https:', 'http:'), /must start with https/],
    ['the address of the code is not https', `${GOOD_TEXT}  code: http://example.com/code`, /"code:" must start with https/],
    ['the button has no text', GOOD_TEXT.replace('Open it', ''), /needs a "button:" line/],
    ['there is no link and no note', GOOD_TEXT.replace(/ +link:.*\n/, ''), /needs a "note:" line/],
  ])('says what to change when %s', (_label, text, message) => {
    expect(() => parseProjects(text)).toThrow(message);
  });
});

describe('every real project', () => {
  const projects = readProjects();

  it.each(projects)('$name has a picture file for its poster', ({ art }) => {
    expect(fs.existsSync(path.join(ROOT, '_includes/projects', `${art}.html`))).toBe(true);
  });

  it('has its own name, because the dots are told apart by it', () => {
    const names = projects.map((project) => project.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
