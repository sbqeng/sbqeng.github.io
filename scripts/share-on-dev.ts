/**
 * Publishes a blog post on https://dev.to/sbordovskyi, with the website named as the original.
 * GitHub runs it after a new post is merged (.github/workflows/share-on-dev.yml).
 *
 *   npx tsx scripts/share-on-dev.ts _posts/2026-12-27-my-post.md            publishes it (needs DEV_TO_API_KEY)
 *   npx tsx scripts/share-on-dev.ts --show _posts/2026-12-27-my-post.md     only prints the text, to check it or paste it by hand
 */
import fs from 'node:fs';
import path from 'node:path';
import { parsePost, type Post } from '../tests/support/posts';

export const WEBSITE = 'https://sbqeng.github.io';
const ARTICLES = 'https://dev.to/api/articles';
/** dev.to allows four tags at most. */
const TAGS = 'webdev, career, testing, beginners';
/** GitHub Pages needs a minute or two after a merge. */
const PAGE_CHECKS = 40;
const SECONDS_BETWEEN_CHECKS = 15;

/** What the script needs from the outside, so that tests can replace it. */
export interface Outside {
  fetch: typeof fetch;
  wait(seconds: number): Promise<void>;
}

const realOutside: Outside = {
  fetch: (...request) => fetch(...request),
  wait: (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000)),
};

export function originalAddress(post: Post): string {
  return WEBSITE + post.address;
}

/** The post as dev.to wants it: its own top lines, and full addresses, because "/static/..." means nothing on another website. */
export function toDevText(post: Post, text: string): string {
  const top = [
    `title: ${JSON.stringify(post.title)}`,
    'published: true',
    `description: ${JSON.stringify(post.description)}`,
    `tags: ${TAGS}`,
    `canonical_url: ${originalAddress(post)}`,
    ...(post.image ? [`cover_image: ${new URL(post.image, WEBSITE)}`] : []),
  ];
  const story = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim().replaceAll('](/', `](${WEBSITE}/`);
  return `---\n${top.join('\n')}\n---\n\n${story}\n`;
}

/** dev.to copies the pictures when the post is created, so the page has to be online first. */
async function waitUntilLive(address: string, outside: Outside): Promise<void> {
  for (let check = 1; check <= PAGE_CHECKS; check += 1) {
    if ((await outside.fetch(address)).ok) return;
    if (check < PAGE_CHECKS) await outside.wait(SECONDS_BETWEEN_CHECKS);
  }
  throw new Error(`${address} is not online, so nothing was sent to dev.to`);
}

/** Asks dev.to and stops with its own words when it says no. */
async function askDev(outside: Outside, key: string, address: string, options: RequestInit = {}): Promise<any> {
  const answer = await outside.fetch(address, {
    ...options,
    headers: {
      'api-key': key,
      accept: 'application/vnd.forem.api-v1+json',
      'content-type': 'application/json',
      'user-agent': 'blog-publisher',
    },
  });
  if (!answer.ok) throw new Error(`dev.to answered ${answer.status}: ${await answer.text()}`);
  return answer.json();
}

/** Publishes the post and returns its dev.to address. A post that is already there is updated, never published twice. */
export async function shareOnDev(post: Post, text: string, key: string, outside: Outside = realOutside): Promise<string> {
  if (!key) throw new Error('The repository secret DEV_TO_API_KEY is missing. The README says how to add it.');
  const original = originalAddress(post);
  await waitUntilLive(original, outside);
  const mine: Array<{ id: number; canonical_url: string }> = await askDev(outside, key, `${ARTICLES}/me/all?per_page=1000`);
  const existing = mine.find((article) => article.canonical_url === original);
  const article = { title: post.title, body_markdown: toDevText(post, text) };
  const [address, method] = existing ? [`${ARTICLES}/${existing.id}`, 'PUT'] : [ARTICLES, 'POST'];
  return (await askDev(outside, key, address, { method, body: JSON.stringify({ article }) })).url;
}

async function main(): Promise<void> {
  const files = process.argv.slice(2).filter((word) => word !== '--show');
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const post = parsePost(path.basename(file), text);
    if (process.argv.includes('--show')) console.log(toDevText(post, text));
    else console.log(`${file} is on dev.to: ${await shareOnDev(post, text, process.env.DEV_TO_API_KEY ?? '')}`);
  }
}

if (process.argv[1] === __filename) {
  main().catch((problem: Error) => {
    console.error(problem.message);
    process.exitCode = 1;
  });
}
