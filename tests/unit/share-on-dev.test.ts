/** Unit tests for scripts/share-on-dev.ts: the text sent to dev.to, and when it is sent. dev.to itself is never called. */
import { describe, it, expect } from 'vitest';
import { WEBSITE, originalAddress, shareOnDev, toDevText, type Outside } from '../../scripts/share-on-dev';
import { parsePost } from '../support/posts';

const TEXT = `---
title: '"Who?!" I asked'
description: What it is about.
image: /static/images/posts/cover.jpg
---

Hello. See [the first post](/posts/first/) and [a friend](https://example.com/a).

![A bug](/static/images/posts/bug.jpg)
`;
const POST = parsePost('2026-02-03-my-post.md', TEXT);
const NEW_ADDRESS = 'https://dev.to/somebody/new';
const KEY = 'test-key';

/** Plays the website and dev.to, and remembers what was asked. */
function fakeOutside({ pageOnlineAtCheck = 1, articles = [] as object[], answerToNew = 201 } = {}) {
  const sent: Array<{ address: string; options: RequestInit }> = [];
  let pageChecks = 0;
  let waits = 0;
  const outside: Outside = {
    wait: async () => { waits += 1; },
    fetch: (async (address: string, options: RequestInit = {}) => {
      if (address.startsWith(WEBSITE)) {
        pageChecks += 1;
        return new Response('', { status: pageChecks >= pageOnlineAtCheck ? 200 : 404 });
      }
      sent.push({ address, options });
      return options.method === 'POST'
        ? new Response(JSON.stringify({ url: NEW_ADDRESS }), { status: answerToNew })
        : new Response(JSON.stringify(articles));
    }) as typeof fetch,
  };
  return { outside, sent, created: () => sent.filter(({ options }) => options.method === 'POST'), waits: () => waits };
}

describe('toDevText', () => {
  it('names the website as the original and keeps quotes in the title', () => {
    const text = toDevText(POST, TEXT);
    expect(text).toContain('title: "\\"Who?!\\" I asked"\npublished: true\n');
    expect(text).toContain(`canonical_url: ${WEBSITE}/posts/my-post/\ncover_image: ${WEBSITE}/static/images/posts/cover.jpg\n---`);
  });

  it('gives links and pictures of the website full addresses and leaves other links alone', () => {
    const text = toDevText(POST, TEXT);
    expect(text).toContain(`[the first post](${WEBSITE}/posts/first/) and [a friend](https://example.com/a)`);
    expect(text).toContain(`![A bug](${WEBSITE}/static/images/posts/bug.jpg)`);
  });

  it('has no cover line for a post without a picture', () => {
    const text = TEXT.replace(/^image:.*\n/m, '');
    expect(toDevText(parsePost(POST.file, text), text)).not.toContain('cover_image');
  });
});

describe('shareOnDev', () => {
  it('publishes a new post with the key', async () => {
    const dev = fakeOutside();
    expect(await shareOnDev(POST, TEXT, KEY, dev.outside)).toBe(NEW_ADDRESS);
    expect(dev.created()).toHaveLength(1);
    expect(dev.created()[0].options.headers).toMatchObject({ 'api-key': KEY });
    expect(JSON.parse(String(dev.created()[0].options.body)).article.body_markdown).toBe(toDevText(POST, TEXT));
  });

  it('updates a post that is already there instead of publishing it twice', async () => {
    const dev = fakeOutside({ articles: [{ id: 6, canonical_url: `${WEBSITE}/posts/other/` }, { id: 7, canonical_url: originalAddress(POST) }] });
    await shareOnDev(POST, TEXT, KEY, dev.outside);
    expect(dev.created()).toHaveLength(0);
    const last = dev.sent.at(-1)!;
    expect([last.options.method, last.address]).toEqual(['PUT', 'https://dev.to/api/articles/7']);
    expect(JSON.parse(String(last.options.body)).article.body_markdown).toBe(toDevText(POST, TEXT));
  });

  it('waits until the page is online', async () => {
    const dev = fakeOutside({ pageOnlineAtCheck: 3 });
    await shareOnDev(POST, TEXT, KEY, dev.outside);
    expect(dev.waits()).toBe(2);
    expect(dev.created()).toHaveLength(1);
  });

  it('sends nothing when the page never comes online', async () => {
    const dev = fakeOutside({ pageOnlineAtCheck: Infinity });
    await expect(shareOnDev(POST, TEXT, KEY, dev.outside)).rejects.toThrow('is not online');
    expect(dev.sent).toHaveLength(0);
  });

  it('says which secret is missing', async () => {
    await expect(shareOnDev(POST, TEXT, '', fakeOutside().outside)).rejects.toThrow('DEV_TO_API_KEY');
  });

  it('shows what dev.to answered when it refuses', async () => {
    await expect(shareOnDev(POST, TEXT, KEY, fakeOutside({ answerToNew: 422 }).outside)).rejects.toThrow('dev.to answered 422');
  });
});
