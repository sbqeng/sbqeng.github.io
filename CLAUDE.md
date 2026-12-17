# CLAUDE.md

Guide for anyone (human or AI) changing this repository. Keep it short and true; update it when the rules change.

## What this is

Sviatoslav Bordovskyi's personal website: https://sbqeng.github.io/
A static one-page site (HTML5 UP "Read Only" template) on GitHub Pages. No build step.
Sections, in page order: `mission`, `things`, `accomplishments`, `resume`, `recommendations`.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The whole page |
| `404.html` | Redirect page for section addresses (`/resume`) and the "not found" page |
| `static/assets/css/` | `main.css` (template, do not edit), `theme.css` (light/dark, sidebar), `mission.css` (hero, Mission), `recommendations.css`, `resume.css` |
| `static/assets/js/routes.js` | The list of sections and the address rules (shared by site, 404 page and tests) |
| `static/assets/js/rotator.js` | The one auto-rotation helper used by every carousel |
| `static/assets/js/` others | `main.js` (template + menu scrolling), `addons.js` (address handling), `theme.js`, `mission.js`, `recommendations.js`, `resume.js` |
| `tests/unit`, `tests/ui`, `tests/api` | Vitest unit tests, Playwright browser tests, Playwright HTTP tests |
| `tests/support/` | Shared test helpers and the GitHub-Pages-like test server |
| `server.py`, `templates/` | Flask helper for local development (see README); GitHub Pages does not run it. `templates/sviatoslav.html` is a plain example page for testing. Note: `server.py` renders `index.html` from `templates/`, but `index.html` now lives at the repo root, so check this before relying on it |

## How addresses work (important)

GitHub Pages has no server routing. `/resume` is not a file, so GitHub answers 404 and runs `404.html`.
`404.html` sends known section names to `/?s=resume`; `addons.js` then scrolls to the section and shows the clean `/resume` address.
Menu clicks use the same code path (`main.js`), so clicking and opening directly look the same.
Do not add a real file or folder named like a section: it would hide this redirect.

## Commands

```bash
npm install
npx playwright install chromium   # once
npm run test:unit                 # fast, no browser
npm run test:e2e                  # UI + API tests (starts the local server by itself)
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
- Ask before naming a new employer publicly.
- Light theme is the default; it does not follow the computer's setting.
- The sidebar must never get its own scrollbar; keep it fitting windows 600px tall and up.
- The theme switch must stay clear of the sidebar photo.
- Draw icons and arrows as SVG, not as text characters.

## Code style (keep it simple)

Apply these in a practical way, not as a ceremony:

- **KISS**: plain JavaScript, no framework, no build step. Prefer the simplest thing that works.
- **DRY**: one place for each rule. Section names live in `routes.js`; carousel timing and pausing live in `rotator.js`; tests import the same section list.
- **YAGNI**: do not add options, files or abstractions "for later".
- **Single responsibility**: one file, one job. A function does one thing and its name says what.
- **Open for extension**: a new carousel calls `SiteRotator.create(...)` and only describes how to draw one item.
- **Names**: plain English words (`showSlide`, `sectionFromPath`), no abbreviations.
- **Comments**: short, plain English, say *why* and *what for*. Every function that is not obvious gets a one-line description.
- JavaScript in `static/assets/js/` is classic browser code (`var`, IIFE, no modules) so it runs without a build. Shared logic is written so that tests can `require` it (see the small wrapper at the top of `routes.js`).
- Style that depends on the theme uses the CSS variables in `theme.css` (`--t-*`), never hard-coded colours.
- Unique class names per feature (`hero-`, `mission-`, `rec-`, `res-`) because the template has generic ones such as `.row`.

## Rules for tests

- Every bug fix gets a test that fails without the fix. Name the test after the behaviour, not the code.
- Test good cases, bad cases (broken input, unknown addresses) and edge cases (first and last item, wrap-around, empty values).
- Use the shared helpers in `tests/support/site.ts`. Its `test` fails any test where the page logs a JavaScript error.
- Carousel timing is tested with Playwright's fake clock (`page.clock`), never with real waiting.
- Unit tests (`tests/unit`) cover pure logic; UI tests cover what a visitor sees; API tests cover HTTP answers and files.
- No test depends on another test. No test depends on outside websites unless it is gated by `CHECK_EXTERNAL=1`.
- Do not skip or loosen a test to get green: fix the cause.

## Working agreements

- Show a mockup or preview before building a visual change; the owner decides.
- One pull request per topic. Commits end with the Claude co-author lines; pull request text ends with the Claude Code line.
- Before asking for a merge, run the `code-review` skill on the pull request and fix or answer its findings (it checks bugs and the rules in this file).
- Develop on the branch you were given; do not push to `master` directly.
