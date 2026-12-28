# CLAUDE.md

Guide for anyone (human or AI) changing this repository. Keep it short and true; update it when the rules change.

## What this is

Sviatoslav Bordovskyi's personal website: https://sbqeng.github.io/
A static one-page site (HTML5 UP "Read Only" template) on GitHub Pages, plus a small blog at `/posts/`. GitHub Pages builds the blog with Jekyll by itself.
Sections, in page order: `mission`, `blog`, `accomplishments`, `resume`, `recommendations`.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The home page. Jekyll fills in the sidebar and the Blog section, so look at it with `npm run serve`, not by opening the file |
| `_posts/`, `_drafts/` | Blog posts as Markdown. `_posts/2026-12-27-my-post.md` is published at `/posts/my-post/`. Drafts are never published; tests use the sample posts in `_drafts/` |
| `_layouts/`, `posts/index.html`, `_config.yml` | `blog.html` (frame), `post.html` (one post), the list of posts, Jekyll settings |
| `_includes/`, `_data/known_issues.yml` | `sidebar.html` (the one side menu for every page), `blog_section.html` (Blog section of the home page: newest posts and sticky notes); the texts on the sticky notes |
| `404.html` | Redirect page for section addresses (`/resume`) and the "not found" page |
| `static/assets/css/` | `main.css` (template, do not edit), `theme.css` (light/dark, sidebar), `mission.css` (hero, Mission), `recommendations.css`, `resume.css`, `blog.css`, `top-button.css` |
| `static/assets/js/routes.js` | The list of sections and the address rules (shared by site, 404 page and tests) |
| `static/assets/js/rotator.js` | The one auto-rotation helper used by every carousel |
| `static/assets/js/` others | `main.js` (template + menu scrolling), `addons.js` (address handling), `theme.js`, `mission.js`, `recommendations.js`, `resume.js`, `top-button.js` ("Back to top") |
| `tests/unit`, `tests/ui`, `tests/api`, `tests/flask_server` | Vitest unit tests, Playwright browser tests, Playwright HTTP tests, Python tests for `server.py` |
| `tests/visual/`, `.github/workflows/new-pictures.yml` | Visual tests with their saved pictures, and the workflow that takes new ones |
| `tests/pages/` | Page objects: `HomePage` plus one small component per part of the page (menu, hero, mission, ...) and the shared `carousels.ts` |
| `tests/data/` | What the tests expect (`site-facts.ts`) and the web addresses they try (`addresses.ts`) |
| `tests/support/` | The shared `test` (adds `home` and the "no JavaScript errors" rule), HTML helpers for API tests, the reader of the post files, and the GitHub-Pages-like test server |
| `assets/readme/`, `scripts/readme_art.py` | The pictures in README.md and the script that draws them. Never edit an SVG by hand: run `python3 scripts/readme_art.py` (it reads the real test counts and the README roadmap), then `python3 scripts/readme_art.py --check` to see if numbers typed in the README text are stale |
| `.claude/skills/` | Step-by-step guides that Claude Code loads when they fit: `write-post` (blog posts), `share-post` (LinkedIn, X, Threads and dev.to texts, accounts and times) and `write-tests` (adding, running and fixing tests). `.claude/settings.json` turns on Anthropic's Skill Creator plugin, for testing and improving them |
| `.github/workflows/share-on-dev.yml`, `scripts/share-on-dev.ts` | Publish a new post on dev.to by themselves after it is merged. Merging a post therefore publishes it in two places |
| `server.py`, `templates/` | Flask helper for local development: serves the built site (`npm run build` first) and answers unknown addresses with `404.html`, like GitHub Pages (see README). Its tests are in `tests/flask_server` (`python -m unittest discover tests/flask_server`). `templates/sviatoslav.html` is a plain example page |

## How addresses work (important)

GitHub Pages has no server routing. `/resume` is not a file, so GitHub answers 404 and runs `404.html`.
`404.html` sends known section names to `/?s=resume`; `addons.js` then scrolls to the section and shows the clean `/resume` address.
Menu clicks use the same code path (`main.js`), so clicking and opening directly look the same.
Do not add a real file or folder named like a section (also not `resume.html`: GitHub Pages serves it at `/resume`): it would hide this redirect.

## Commands

```bash
npm install
bundle install                    # once, Jekyll for the blog (Ruby 3.3)
npx playwright install chromium   # once
npm run test:unit                 # fast, no browser
npm run test:ui                   # browser tests only (starts the local server by itself)
npm run test:api                  # HTTP tests only
npm run test:e2e                  # UI + API together
npm run test:visual               # compare every section with its saved picture
npm run test:visual:update        # take new pictures on this computer, to compare before and after (do not commit them)
CHECK_EXTERNAL=1 npm run test:api # also checks that outside links answer
```

CI (`.github/workflows/tests.yml`) runs all of this on every pull request. Do not merge on red.
`.github/workflows/code-review.yml` runs an automatic code review on every pull request and posts inline comments. It needs the `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` repository secret; without one it skips quietly. Fix or answer its findings before merging.

## Rules for the website content

- Spell the last name **Bordovskyi** in visible text. Leave handles and the blog link (`bordovski.pp.ua`) untouched.
- Never touch the blog link. Never show a phone number.
- The Mission paragraph ("My mission? To ensure ...") stays word for word unless the owner asks.
- Do not change the resume PDF unless asked.
- Do not repeat numbers or claims across sections (for example the "6000 nightly tests" lives only in Accomplishments).
- Jokes must make sense to people who do not write code (recruiters read this too).
- Ask before naming a new employer publicly.
- Light theme is the default; it does not follow the computer's setting.
- The sidebar must never get its own scrollbar; keep it fitting windows 600px tall and up.
- The theme switch must stay clear of the sidebar photo.
- Draw icons and arrows as SVG, not as text characters.

## Code style (keep it simple)

Apply these in a practical way, not as a ceremony:

- **KISS**: plain JavaScript, no framework, no build step beyond the Jekyll that GitHub Pages runs. Prefer the simplest thing that works.
- **DRY**: one place for each rule. Section names live in `routes.js`; carousel timing and pausing live in `rotator.js`; tests import the same section list.
- **YAGNI**: do not add options, files or abstractions "for later".
- **Single responsibility**: one file, one job. A function does one thing and its name says what.
- **Open for extension**: a new carousel calls `SiteRotator.create(...)` and only describes how to draw one item.
- **Names**: plain English words (`showSlide`, `sectionFromPath`), no abbreviations.
- **Comments**: short, plain English, say *why* and *what for*. Every function that is not obvious gets a one-line description.
- JavaScript in `static/assets/js/` is classic browser code (`var`, IIFE, no modules) so it runs without a build. Shared logic is written so that tests can `require` it (see the small wrapper at the top of `routes.js`).
- Style that depends on the theme uses the CSS variables in `theme.css` (`--t-*`), never hard-coded colours.
- Unique class names per feature (`hero-`, `mission-`, `rec-`, `res-`, `blog-`, `note-`) because the template has generic ones such as `.row`.

## Rules for tests

- Every bug fix gets a test that fails without the fix. Name the test after the behaviour, not the code.
- Test good cases, bad cases (broken input, unknown addresses) and edge cases (first and last item, wrap-around, empty values).
- Import `test` and `expect` from `tests/support/site.ts`. Its `test` gives every test a `home` page object and fails any test where the page logs a JavaScript error.
- Page object model: selectors live only in `tests/pages/` (one component per part of the page). A spec never writes a selector for a part that already has a component; it calls `home.hero`, `home.menu`, and so on.
- No hard-coded wording or numbers in specs: expected texts, counts, delays and window sizes live in `tests/data/site-facts.ts`, addresses in `tests/data/addresses.ts`. Repeat a check over a list with a `for` loop so each value gets its own named test.
- Rules that are the same for every carousel go in `tests/ui/carousels.spec.ts`; add the new carousel to `tests/pages/carousels.ts`.
- Test titles read as plain sentences; helper functions have a one-line description.
- Carousel timing is tested with Playwright's fake clock (`page.clock`), never with real waiting.
- Unit tests (`tests/unit`) cover pure logic; UI tests cover what a visitor sees; API tests cover HTTP answers and files.
- Every file in `_posts/` is tested by itself (`tests/support/posts.ts` reads the folder): a new post needs no new test.
- No test depends on another test. No test depends on outside websites unless it is gated by `CHECK_EXTERNAL=1`.
- Do not skip or loosen a test to get green: fix the cause.
- Visual tests (`tests/visual`) compare with the pictures in `tests/visual/pictures`. Only GitHub takes the saved ones (label `new pictures` on the pull request), never commit pictures from your own computer. Use the label only when the look changed on purpose: look at every changed picture and name the change in the pull request.

## Working agreements

- Show a mockup or preview before building a visual change; the owner decides.
- One pull request per topic. Commits end with the Claude co-author lines; pull request text ends with the Claude Code line.
- Before asking for a merge, run the `code-review` skill on the pull request and fix or answer its findings (it checks bugs and the rules in this file).
- Nothing goes to the owner's social accounts before they approved the exact text.
- Develop on the branch you were given; do not push to `master` directly.
