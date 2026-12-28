---
name: write-post
description: Write, edit or check a blog post for this website (files in _posts/ and _drafts/). Use whenever the owner wants to tell a story on the blog, turn notes into a post, or asks for a post idea, an outline, a better title, more jokes or pictures, or a check before publishing, even when the word "post" is not used.
---

# Write a blog post

A post is one Markdown file. A file in `_posts/` on `master` is public a minute or two later, so **merging is publishing**: do it only when the owner says so.

## Steps

1. **Ask before writing.** Three or four short questions: what happened, why it mattered, what was hard, what the owner thinks now. Name the exact situation in every question ("when you opened /resume and got a 404, what did you think?", not "that moment"). Use the answers. If an answer is too thin for the story, ask once more instead of stretching it. Never invent a motive, a feeling, an event or a number: readers will ask the owner about them in an interview.
   Notes can hold things that must stay private (see below). Leave them out, and if a password or key was in them, tell the owner to change it.
2. **Suggest a title and the headings.** When the owner has no title, offer about six that use different kinds of humour. Short and absurd, with the punchline at the end, and still true: "Who tested this?!" I shouted, alone, at my own website. A title that explains its own joke is not funny. When the owner says "not funny enough", write new ones instead of rewording the old ones. The first lines of the post must pay off the chosen title. Read how the newest post ends: if it promises another topic next, ask which one comes first.
3. **Write the file** on a branch, following the rules below.
4. **Make the pictures:** one cover for the list and about three pictures in the text (two at least). See Pictures.
5. **Check it** with the list at the end, then show a preview of the post, the list and the home page card.
6. **Open a pull request** for the post and its pictures alone. A new post raises the number of tests, but leave the numbers in `README.md` for the next change of the tests.
7. **Write to the owner:** the jokes as a numbered list, every sentence or opinion that was not in the notes, what was left out and why, and the open questions. The post speaks in the owner's name, so nothing in it should be a surprise.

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
| `title` | Yes | Put it in "quotes" when it has a colon or a `#`. Without them the website loses the title. A title that starts with a quotation goes in 'single quotes' |
| `description` | Yes | Up to 160 characters, the home page cuts the rest. The same rule for "quotes" |
| `icon` | No | The home page card, and the list when there is no `image`. A free solid Font Awesome 5 name without `fa-`. Default: `pen` |
| `image` | No, but better with it | The picture in the list and in link previews. A wide JPG or PNG; the list shows its left and middle part |

An unfinished post goes to `_drafts/` without a date in the name. It is not on the website, but this repository is public, so anyone can read it there.

## How it should sound

- Avoid "for a living" and similar phrases that sound like hardship. Say "testing is my job".
- A mistake is told straight: what went wrong, what the owner skipped, what changed after it.
- The owner speaks: "I", simple English, short sentences, one idea per paragraph.
- Written for recruiters, managers and engineers. Explain a technical word in the same sentence, or leave it out.
- True today: when a post says how this website works, check it in the code first.
- Honest: say what went wrong and what is still not good. No bragging, no advertising words.
- About 500 to 900 words, with a heading every few paragraphs. The first lines say why the reader should care.
- End with something useful to take away. Announce the next post only when it is planned.

## Jokes

- Four or five in a post, spread out. Not in the middle of a serious paragraph.
- Make the joke, never announce it. "With a sense of humour" and "a few jokes" kill it.
- Someone who does not write code must get it without an explanation.
- Laugh at yourself, at software or at everyday office life. Never at a real person, an employer, a client, a nationality, a religion or looks.
- Do not repeat a joke from another post or from the home page, except to talk about it.
- If the owner does not get a joke, replace it. Do not explain it.

## Pictures

- They live in `static/images/posts/`, each under 200 KB. Write `![What the picture shows](/static/images/posts/name.jpg)`; the text in brackets is required, because screen readers read it out.
- Each picture shows evidence: a real screenshot, a before and after, a result with real numbers, a mind map. Run the thing again to get them. If a part is redrawn, tell the owner. A picture that only decorates can go.
- One modern look for all pictures of a post: dark blue background with soft pink, green and orange light, large bold text, rounded cards and browser windows. Build it as an HTML page and take a screenshot of it, 1500 pixels wide, JPG.
- A cover is 1200 by 630 pixels, JPG, with the main thing on the left: the list cuts the right side. The colours of the site are dark blue `#141036`, pink `#ec4899`, orange `#ffaa40` and green `#1f9d86`.
- No SVG files: dev.to, where every post is published too, does not show them. A simple diagram becomes a PNG or JPG with its own background, so it works in both themes. Few words, large letters: every picture must be readable on a phone. Draw arrows as shapes, not as text characters.
- Screenshots are real, cropped, about 1100 pixels wide. No stock photos.
- Use only pictures the owner made or may use.

## What must never be in a post

This also covers screenshots, picture details, code samples and drafts.

- Passwords, keys, tokens, internal addresses, or names of internal systems.
- Code, data, screenshots or numbers that belong to an employer or a client.
- The name of a new employer or client, before the owner has agreed.
- A quote from a real person, or a story in which colleagues would recognise someone, before that person has agreed. Leaving out the name is not enough.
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

The tests read `_posts/`, not `_drafts/`. To check a draft, move it to `_posts/` with a date in the name, run them, and move it back.

A new post needs no new test: every file in `_posts/` is tested by itself. Then look at the post on a computer and on a phone, in the light and the dark theme, and read it once from start to end as a stranger.
