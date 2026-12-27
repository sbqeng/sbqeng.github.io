---
name: share-post
description: Share a published blog post on the owner's LinkedIn, X, Threads and dev.to accounts, with a separate text for each. Use whenever the owner wants to cross-post, promote or announce a post, asks for a LinkedIn, X, Threads or dev.to text, or when a scheduled run says a post is live and must be shared.
---

# Share a blog post

One post becomes four texts, because four different groups of people read them. The goal is always the same: bring people to the blog.

**A social post is seen at once and cannot be corrected quietly.** Show the owner the exact texts, pictures and times, and schedule only after a clear yes to them. A yes to one post is not a yes to the next one.

## The accounts

| Where | Account | Who reads it | How it gets there |
| --- | --- | --- | --- |
| LinkedIn | https://www.linkedin.com/in/sviatoslavbordovskyi | Recruiters, managers | Buffer |
| X | https://x.com/sbordovskyi | Engineers | Buffer |
| Threads | https://www.threads.com/@sbordovskyi | Everybody | Buffer |
| dev.to | https://dev.to/sbordovskyi | Engineers | The owner pastes it |

No Facebook and no Medium: the owner decided against them.

## Steps

1. **Check that the post is live.** Open its address, and the address of each picture you want to use. Never share a link that does not open.
2. **Write the texts** following the table and the rules below. Take facts, numbers and jokes only from the post.
3. **Show them to the owner** with the picture and the time for each one. Wait for the yes.
4. **Schedule them** in Buffer. Look first at what is already scheduled, so that nothing goes out twice.
5. **Read the scheduled posts back** and compare text, picture, link and time with what the owner approved.
6. **Tell the owner** what is scheduled, and what is left to do by hand: the first comment on LinkedIn, and dev.to.

If Buffer is not connected, give the owner the texts to copy. Do not look for another way into the accounts, and never ask for a password or a key in the chat.

## The texts

| | LinkedIn | X | Threads | dev.to |
| --- | --- | --- | --- | --- |
| Length | 60 to 120 words | Under 280 characters, link included | Two to four sentences | The full post |
| Tone | A short story with a lesson | Dry, technical words are fine | Casual, one joke | As on the blog |
| Picture | The cover | None, the link shows the cover | The funniest picture of the post | All, with full addresses |
| Link | In the first comment | In the text | In the first reply | `canonical_url` |
| Time in Dubai | 17:00 | 18:00 | 18:00 | Any time that day |

- The first line decides if people read on. Start with the title or the best joke, not with "I wrote a new post".
- Do not send the same text to two places. Some people follow the owner on both.
- Make the joke, never announce it: no "funny story", no "with a sense of humour".
- No hashtags in the middle of a sentence, three at most, none on Threads.
- End the LinkedIn text with a question that a reader can answer from their own work.
- Times suit readers all over the world: 17:00 in Dubai is lunchtime in Europe and morning in New York. Wednesday and Friday are the usual days.
- Everything in "What must never be in a post" of the `write-post` skill is valid here too.

## Buffer

- The free plan has three channels, and ten posts waiting in each. It has no automatic first comment, so the owner adds the LinkedIn link by hand right after the post goes out. Remind them, with the link ready to copy.
- Threads can be a chain of two posts: the text with the picture first, the link second.
- Give the time with its offset, for example `2026-12-30T17:00:00+04:00`.
- Pictures are loaded from the website, so the blog post must be live first.
- When something fails, say what failed. Check what was really scheduled before trying again.

## dev.to

Give the owner a file to paste, with this at the top:

```markdown
---
title: "The title of the post"
published: false
tags: testing, webdev, career, beginners
canonical_url: https://sbqeng.github.io/posts/my-post/
cover_image: https://sbqeng.github.io/static/images/posts/my-post.jpg
---
```

- `canonical_url` tells Google that the website has the original. Without it, dev.to could appear in the search results instead of the blog.
- Four tags at most, small letters.
- Pictures and links that start with `/` get `https://sbqeng.github.io` in front, or they break.
- `published: false` makes a draft. The owner looks at it and publishes it.
