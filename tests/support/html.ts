/** Small helpers for the HTTP tests that read the page's HTML as text. */
import type { APIRequestContext } from '@playwright/test';

/** The home page HTML without comments (the template still carries commented-out example links). */
export async function homeHtml(request: APIRequestContext): Promise<string> {
  const response = await request.get('/');
  return (await response.text()).replace(/<!--[\s\S]*?-->/g, '');
}

/** Text as a person reads it: codes such as &amp; become characters, and curly quotes become straight ones. */
export function readable(html: string): string {
  const codes: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&' };
  return html.replace(/&(?:lt|gt|quot|#39|amp);/g, (code) => codes[code]).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
}

/** Every opening `<a ...>` tag in the HTML. */
export function anchorTags(html: string): string[] {
  return [...html.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]);
}

/** The value of one attribute inside a tag, or undefined when the tag does not have it. */
export function attributeOf(tag: string, name: string): string | undefined {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
}

/** Anchors that point to another website. */
export function outsideAnchors(html: string): string[] {
  return anchorTags(html).filter((tag) => /href="(https?:)?\/\//.test(tag));
}
