---
name: write-post
description: Write, edit or check a blog post for this website (files in _posts/ and _drafts/). Use when asked for a new post, a post idea or outline, a better title, more jokes or pictures in a post, or a check before publishing.
---

# Write a blog post

A post is one Markdown file. A file in `_posts/` on `master` is public a minute or two later, so **merging is publishing**: do it only when the owner says so.

## Steps

1. **Ask before writing.** Three or four short questions: what happened, why it mattered, what was hard, what the owner thinks now. Use the answers. Never invent a motive, a feeling, an event or a number.
2. **Suggest a title and the headings.** Offer two to four titles when the owner has none.
3. **Write the file** on a branch, following the rules below.
4. **Add pictures** where they explain something faster than text.
5. **Check it** with the list at the end, then show a preview of the post, the list and the home page card.
6. **Open a pull request** for the post alone. List the jokes and any sentence written for the owner, so they can be approved or swapped.

## The file

Name: `_posts/2026-12-27-my-post.md`. A real date, then small letters, digits and hyphens. This becomes `/posts/my-post/`. Do not rename a published file: old links would stop working.

```markdown
---
title: My post
description: One or two sentences for the list, the home page and link previews.
icon: laptop-code
image: /static/images/posts/my-post.jpg
---

The text starts here.
```

| Line | Needed? | What for |
| --- | --- | --- |
| `title` | Yes | Put it in "quotes" when it has a colon followed by a space |
| `description` | Yes | Up to 160 characters, the home page cuts the rest |
| `icon` | No | The home page card, and the list when there is no `image`. A free solid Font Awesome 5 name without `fa-`. Default: `pen` |
| `image` | No, but better with it | The picture in the list and in link previews. A wide JPG or PNG; the list shows its left and middle part |

An unfinished post goes to `_drafts/` without a date in the name. It is not on the website, but this repository is public, so anyone can read it there.

## How it should sound

- The owner speaks: "I", simple English, short sentences, one idea per paragraph.
- Written for recruiters, managers and engineers. Explain a technical word in the same sentence, or leave it out.
- Honest: say what went wrong and what is still not good. No bragging, no advertising words.
- About 500 to 800 words, with a heading every few paragraphs. The first lines say why the reader should care.
- End with something useful to take away. Announce the next post only when it is planned.

## Jokes

- Four or five in a post, spread out. Not in the middle of a serious paragraph.
- Someone who does not write code must get it without an explanation.
- Laugh at yourself, at software or at everyday office life. Never at a real person, an employer, a client, a nationality, a religion or looks.
- Do not repeat a joke from another post or from the home page, except to talk about it.
- If the owner does not get a joke, replace it. Do not explain it.

## Pictures

- They live in `static/images/posts/`. Write `![What the picture shows](/static/images/posts/name.svg)`; the text in brackets is required, because screen readers read it out.
- A diagram is an SVG with its own light background, so it works in both themes. Few words, large letters: it must be readable on a phone. Draw arrows as shapes, not as text characters.
- Screenshots are real, cropped, about 1100 pixels wide. No stock photos.
- Use only pictures the owner made or may use.

## What must never be in a post

This also covers screenshots, picture details, code samples and drafts.

- Passwords, keys, tokens, internal addresses, or names of internal systems.
- Code, data, screenshots or numbers that belong to an employer or a client.
- The name of a new employer or client, or a quote from a real person, before the owner has agreed.
- A phone number, a home address, or private details about family.
- Numbers or claims nobody checked. Link to the source when a fact comes from somewhere else.
- `<script>`, embedded pages, or trackers.

## Good to know

- `{{` and `{%` are commands for Jekyll, also inside code. Put `{% raw %}` before and `{% endraw %}` after a sample that has them, or it disappears or stops the build.
- `_drafts/sample-post.md` shows every kind of text. The tests need the sample drafts, so do not delete them.
- The content rules in `CLAUDE.md` (spelling of the name, no repeated claims) are valid for posts too.

## Check before asking to publish

```bash
npm run test:unit                       # file name, top lines, pictures and icon exist
npm run build && npx playwright test blog --trace off
```

A new post needs no new test: every file in `_posts/` is tested by itself. Then look at the post on a computer and on a phone, in the light and the dark theme, and read it once from start to end as a stranger.
