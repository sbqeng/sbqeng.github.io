/** Unit tests for the blog posts: the reader the other tests use, and the rules every real post file must follow. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { ROOT, newestPosts, parsePost, readPosts } from '../support/posts';

const GOOD_FILE = '2026-02-03-my-post.md';
const GOOD_TEXT = '---\ntitle: My post\ndescription: What it is about.\nicon: bug\n---\n\nHello.\n';

describe('parsePost', () => {
  it('reads the address, date and top lines', () => {
    expect(parsePost(GOOD_FILE, GOOD_TEXT)).toMatchObject({
      address: '/posts/my-post/', date: '2026-02-03', shownDate: '3 February 2026',
      title: 'My post', description: 'What it is about.', icon: 'bug', image: undefined,
    });
  });

  it('keeps a colon and removes the quotes around a title', () => {
    expect(parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', '"Bugs: a love story"')).title).toBe('Bugs: a love story');
  });

  it.each(['Bugs: a love story', 'My favourite bug #1', '[Draft] My post', 'Three things:'])('asks for quotes around the title %j, because Jekyll would misread it', (title) => {
    expect(() => parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', title))).toThrow(/"title:" line needs quotes/);
    expect(parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', `"${title}"`)).title).toBe(title);
  });

  it('asks for single quotes around a title that starts with a quotation', () => {
    const title = '"Who tested this?!" I shouted';
    expect(() => parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', title))).toThrow(/"title:" line needs quotes/);
    expect(parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', `'${title}'`)).title).toBe(title);
  });

  it.each(['No jokes, but jokes included', 'It works at 10:30', "It's C# time", 'Well-known bugs'])('accepts the title %j without quotes', (title) => {
    expect(parsePost(GOOD_FILE, GOOD_TEXT.replace('My post', title)).title).toBe(title);
  });

  it('finds the pictures of this website and leaves out links and outside pictures', () => {
    const text = GOOD_TEXT + '![One](/static/a.png)\n[A link](/posts/)\n![Outside](https://example.com/b.png)\n![Two](/static/c.svg)\n';
    expect(parsePost(GOOD_FILE, text).pictures).toEqual(['/static/a.png', '/static/c.svg']);
  });

  it.each([
    ['the date was never typed in', 'YYYY-MM-DD-my-post.md'],
    ['the day does not exist', '2026-02-30-my-post.md'],
    ['there is no date', 'my-post.md'],
    ['there is a space', '2026-02-03-my post.md'],
    ['there is a capital letter', '2026-02-03-My-post.md'],
    ['there is no name after the date', '2026-02-03-.md'],
  ])('explains the file name when %s', (_label, file) => {
    expect(() => parsePost(file, GOOD_TEXT)).toThrow(/file name must be/);
  });

  it.each([
    ['title', 'the title line is empty', GOOD_TEXT.replace('My post', '')],
    ['description', 'the description line is missing', GOOD_TEXT.replace(/description.*\n/, '')],
    ['title', 'there are no top lines at all', 'Hello.'],
  ])('asks for the %s when %s', (line, _label, text) => {
    expect(() => parsePost(GOOD_FILE, text)).toThrow(`"${line}:"`);
  });
});

describe('readPosts', () => {
  it('gives the newest post first and ignores other files', () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'));
    for (const file of ['2026-01-01-old.md', '2026-03-01-new.md', '2026-02-01-middle.md']) fs.writeFileSync(path.join(folder, file), GOOD_TEXT);
    fs.writeFileSync(path.join(folder, 'notes.txt'), 'not a post');
    expect(readPosts(folder).map((post) => post.address)).toEqual(['/posts/new/', '/posts/middle/', '/posts/old/']);
    fs.rmSync(folder, { recursive: true });
  });

  it('gives an empty list when there is no folder yet', () => {
    expect(readPosts(path.join(ROOT, 'no-such-folder'))).toEqual([]);
  });
});

describe('newestPosts', () => {
  const posts = ['2026-03-03', '2026-02-02', '2026-01-01'].map((date) => parsePost(`${date}-post.md`, GOOD_TEXT));
  const datesOf = (limit: number, drafts: string[]) => newestPosts(limit, posts, drafts).map((post) => post.date);

  it('keeps the newest posts up to the limit', () => {
    expect(datesOf(2, [])).toEqual(['2026-03-03', '2026-02-02']);
    expect(datesOf(9, [])).toHaveLength(posts.length);
  });

  it('gives a place to every newer draft and none to an older one', () => {
    expect(datesOf(2, ['9999-12-31'])).toEqual(['2026-03-03']);
    expect(datesOf(2, ['2025-01-01'])).toEqual(['2026-03-03', '2026-02-02']);
  });
});

describe('every real post', () => {
  const posts = readPosts();
  const iconNames = fs.readFileSync(path.join(ROOT, 'static/assets/css/fontawesome-all.min.css'), 'utf8');

  it.each(posts)('$file uses pictures and an icon that exist', ({ image, icon, pictures }) => {
    const missing = [...pictures, ...(image ? [image] : [])].filter((file) => !fs.existsSync(path.join(ROOT, file)));
    expect(missing).toEqual([]);
    if (icon) expect(iconNames).toContain(`.fa-${icon}:before`);
  });

  it.each(posts)('$file has no SVG pictures, because dev.to does not show them', ({ image, pictures }) => {
    expect([...pictures, image ?? ''].filter((file) => file.endsWith('.svg'))).toEqual([]);
  });

  it('has its own address', () => {
    const addresses = posts.map((post) => post.address);
    expect(new Set(addresses).size).toBe(addresses.length);
  });
});
