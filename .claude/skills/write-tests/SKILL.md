---
name: write-tests
description: Add, change, run or debug tests for this website (Vitest, Playwright browser and HTTP tests, Python). Use when a feature or bug fix needs a test, when a test fails, or when asked what is covered.
---

# Write and run tests

The rules (page objects, no typed-in wording or numbers, titles, good and bad cases) are in `CLAUDE.md`, "Rules for tests", and are not repeated here. This page has what the rules do not say: which test to choose, how to prove it works, and what failures mean.

## Which kind of test

Take the first one that can catch the problem. It is the fastest.

| Question | Kind | Where |
| --- | --- | --- |
| Is it a rule or a calculation, with no page needed? | Unit | `tests/unit/*.test.ts` |
| Is it about an address, a file, or HTML the server sends? | HTTP | `tests/api/*.spec.ts` |
| Does a visitor have to see, click, scroll or type? | Browser | `tests/ui/*.spec.ts` |
| Is it about `server.py`? | Python | `tests/flask_server/` |

Do not test the same thing twice in two kinds.

## Add a test

1. Find the spec for that part of the page and read it. Make a new spec only for a new part.
2. Search `tests/data/` and `tests/pages/` for a value or helper that already exists. If the same number sits in two specs, move it to `site-facts.ts`.
3. Write the test by the rules.
4. **See it fail once.** For a bug fix, run the test without the fix. For a new feature, break the feature for a moment, then undo it. A test that passes both ways checks nothing: look for something else on the page that hides the problem.
5. If the website works differently from what the owner described, test what it does today, and ask. Do not change the website on the way.

Blog posts: `tests/support/posts.ts` reads `_posts/`, and the tests repeat for every file. Add a test only for a new *rule* about posts, inside the existing loop.

## Run

```bash
npm run test:unit                                      # seconds, no browser
npm run build && npx playwright test blog --trace off  # one topic, by file name
npm test                                               # everything except Python, once, before the pull request
python -m unittest discover tests/flask_server         # only when server.py changed
BASE_URL=https://sbqeng.github.io npm run test:e2e     # the live website
```

While fixing, run only the tests that failed. Run everything once at the end.

## When a test fails

| What you see | Likely cause |
| --- | --- |
| Your change is not on the page | An old server still answers on port 8766, or `npm run build` was not run. Stop the old server and build again |
| The build fails with a "US-ASCII" error | Run `export LANG=C.UTF-8` first |
| "the page logged JavaScript errors" | A real error on the page. Fix the page, not the rule |
| "the file name must be a real date", "needs quotes" | A mistake in a post file. The message says what to change |
| It fails only sometimes | The test does not wait for the right thing. Use `expect(...)` on a locator, `expect.poll`, or the fake clock. Never a fixed pause |
| A test about the window size passes without the fix | Above 790px of height the banner changes size with the window and the browser scrolls by itself. Use lower windows |
| A visual test fails | On GitHub: the look changed. Open the difference in `playwright-report`. A mistake: fix it. On purpose: add the label `new pictures` to the pull request. On your own computer: expected, see README |
| It fails only on the live site | Test builds show drafts, the live site does not |

Never skip, delete or loosen a test to get green. If the website changed on purpose, update the expected value in `tests/data/` and say so in the pull request.

## After the number of tests changes

```bash
python3 scripts/readme_art.py          # draws the README pictures again
python3 scripts/readme_art.py --check  # lists numbers in the README text that are out of date
```

Update the coverage table in `README.md` when something new is covered.
