/** Reads the blog posts from their Markdown files, so every new post is tested without writing a new test. */
import fs from 'node:fs';
import path from 'node:path';
import { PostFileError } from '../errors/PostFileError';

export const ROOT = path.resolve(__dirname, '../..');

export interface Post {
  file: string;
  /** Where the post is published, such as /posts/my-post/. */
  address: string;
  /** The date as YYYY-MM-DD. */
  date: string;
  /** The date as a visitor sees it, such as "27 December 2026". */
  shownDate: string;
  title: string;
  description: string;
  icon?: string;
  image?: string;
  /** Pictures inside the text that live on this website. */
  pictures: string[];
}

const FILE_NAME = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

/** True for a day that exists: 2026-02-30 and YYYY-MM-DD do not. */
function isRealDate(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(date);
}

/** The "name: value" lines between the two --- lines at the top of a post, exactly as typed. */
function readRawTopLines(text: string): Record<string, string> {
  const top = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const lines = [...top.matchAll(/^(\w+):[ \t]*(.*?)[ \t]*$/gm)];
  return Object.fromEntries(lines.map(([, name, value]) => [name, value]));
}

/** The same lines without the quotes around a value. */
function readTopLines(text: string): Record<string, string> {
  return Object.fromEntries(Object.entries(readRawTopLines(text)).map(([name, value]) => [name, value.replace(/^(["'])(.*)\1$/, '$2')]));
}

/** True when Jekyll would misread the value: a colon breaks the top lines, " #" cuts the text off, and some first characters (also a quote mark) have a special meaning. */
function needsQuotes(value: string): boolean {
  const isQuoted = /^("([^"\\]|\\.)*"|'([^']|'')*')$/.test(value);
  return !isQuoted && /: |:$| #|^["'[\]{}*&!|>%@`#,?-]/.test(value);
}

/** Turns one post file into facts. A mistake that would break the post on the website gives an error that says what to fix. */
export function parsePost(file: string, text: string): Post {
  const [, date, name] = FILE_NAME.exec(file) ?? [];
  if (!date || !isRealDate(date)) {
    throw new PostFileError(file, 'the file name must be a real date and a name in small letters, such as 2026-12-27-my-post.md');
  }
  const top = readTopLines(text);
  for (const line of ['title', 'description']) {
    if (!top[line]) throw new PostFileError(file, `the "${line}:" line at the top is missing or empty`);
  }
  for (const [line, value] of Object.entries(readRawTopLines(text))) {
    if (needsQuotes(value)) throw new PostFileError(file, `the "${line}:" line needs quotes, such as ${line}: "Bugs: a love story"`);
  }
  return {
    file, date,
    address: `/posts/${name}/`,
    shownDate: new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    title: top.title,
    description: top.description,
    icon: top.icon,
    image: top.image,
    pictures: [...text.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)/g)].map((match) => match[1]),
  };
}

/** Every published post, newest first. */
export function readPosts(folder = path.join(ROOT, '_posts')): Post[] {
  if (!fs.existsSync(folder)) return []; // Git does not keep an empty folder
  return fs.readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parsePost(file, fs.readFileSync(path.join(folder, file), 'utf8')))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** The dates of the drafts, which test builds show between the real posts. Jekyll dates a draft without a date line as today. */
function draftDates(folder = path.join(ROOT, '_drafts')): string[] {
  if (process.env.BASE_URL || !fs.existsSync(folder)) return []; // the live site never shows drafts
  return fs.readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readTopLines(fs.readFileSync(path.join(folder, file), 'utf8')).date ?? '9999-12-31');
}

/** Every picture of a post: the ones in the text and its own image in the list. */
export function picturesOf(post: Post): string[] {
  return post.image ? [...post.pictures, post.image] : post.pictures;
}

/** Where a test build shows the drafts, such as /posts/sample-post/. The live site has none of them. */
export function draftAddresses(folder = path.join(ROOT, '_drafts')): string[] {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder)
    .filter((file) => file.endsWith('.md'))
    .map((file) => `/posts/${path.basename(file, '.md')}/`);
}

/** The real posts that are among the newest `limit` ones, so the home page must show them. */
export function newestPosts(limit: number, posts = readPosts(), drafts = draftDates()): Post[] {
  return posts.filter((post, position) => position + drafts.filter((date) => date >= post.date).length < limit);
}
