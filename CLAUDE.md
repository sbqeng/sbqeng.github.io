# CLAUDE.md

Guide for anyone (human or AI) changing this repository. Keep it short and true; update it when the rules change.

## What this is

Sviatoslav Bordovskyi's personal website: https://sbqeng.github.io/
A static one-page site (HTML5 UP "Read Only" template) on GitHub Pages, plus a small blog at `/posts/`. GitHub Pages builds the blog with Jekyll by itself.
Sections, in page order: `mission`, `blog`, `projects`, `resume`, `recommendations`.

## Where things are

| Path | What it holds |
| --- | --- |
| `index.html` | The home page. Jekyll fills in the sidebar and the Blog section, so look at it with `npm run serve`, not by opening the file |
| `_posts/`, `_drafts/` | Blog posts as Markdown. `_posts/2026-12-27-my-post.md` is published at `/posts/my-post/`. Drafts are never published; tests use the sample posts in `_drafts/` |
| `_layouts/`, `posts/index.html`, `_config.yml` | `blog.html` (frame), `post.html` (one post), the list of posts, Jekyll settings |
| `_includes/`, `_data/known_issues.yml` | `sidebar.html` (the one side menu for every page), `blog_section.html` (Blog section of the home page: newest posts and sticky notes); the texts on the sticky notes |
| `404.html` | Redirect page for section addresses (`/resume`) and the "not found" page |
| `_data/projects.yml`, `_includes/projects_section.html`, `_includes/projects/` | The Projects section: the list of projects (add a project here), the section, and one small picture file per poster |
| `api/` | `projects.json` (the projects for other programs, filled in by Jekyll from `_data/projects.yml`) and `openapi.yaml` (what it promises, OpenAPI 3.1). Change both together; the tests compare them |
| `static/assets/css/` | `main.css` (template, do not edit), `theme.css` (light/dark, sidebar), `mission.css` (hero, Mission), `projects.css`, `recommendations.css`, `resume.css`, `blog.css`, `top-button.css` |
| `static/assets/js/routes.js` | The list of sections and the address rules (shared by site, 404 page and tests) |
| `static/assets/js/rotator.js` | The one auto-rotation helper used by every carousel, with the arrow keys and swipe |
| `static/assets/js/` others | `main.js` (template + menu scrolling), `poster-story.js` (plays a drawn picture while its poster is in front), `five-agents.js`, `arcade.js`, `puzzle.js` and `self-fixing.js` (the drawn pictures on the posters), `addons.js` (address handling), `theme.js`, `mission.js`, `projects.js`, `recommendations.js`, `resume.js`, `top-button.js` ("Back to top") |
| `tests/unit`, `tests/ui`, `tests/api`, `tests/flask_server` | Vitest unit tests, Playwright browser tests, Playwright HTTP tests, Python tests for `server.py` |
| `tests/visual/`, `.github/workflows/new-pictures.yml` | Visual tests with their saved pictures, and the workflow that takes new ones |
| `tests/pages/` | Page objects: `HomePage` plus one small component per part of the page (menu, hero, mission, ...) and the shared `carousels.ts` |
| `tests/actions/` | The steps that tests are written with: one class per part of the page (`ResumeActions`), each method named with `@step` |
| `tests/data/` | What the tests expect and the values they try, in YAML: one file per part of the page, its shape in `types.ts`. `site-facts.ts` and `addresses.ts` hold the values of tests that are not moved to YAML yet |
| `tests/errors/` | Our own error classes, one file per class |
| `tests/support/` | The shared `test` (adds the actions, `home` and the "no JavaScript errors" rule), `@step`, `testEach` (repeats a test for a list), the YAML reader, the `test` for API tests written with actions (`api.ts`), HTML helpers for them, the readers of the post files, the project list, the folders of website files and the API specification (`api-spec.ts`), and the GitHub-Pages-like test server |
| `allurerc.mjs`, `scripts/test-report.ts`, `assets/email/` | The test report: its settings, the text of the comment and the email, and the pictures of the email (after changing an SVG, save it as a PNG again, 1200 × 400). The `report` job in `tests.yml` runs them; the setup is in the README ("Test report") |
| `assets/readme/`, `scripts/readme_art.py` | The pictures in README.md and the script that draws them. Never edit an SVG by hand: run `python3 scripts/readme_art.py` (it reads the real test counts and the README roadmap), then `python3 scripts/readme_art.py --check` to see if numbers typed in the README text are stale |
| `.claude/skills/` | Step-by-step guides that Claude Code loads when they fit: `write-post` (blog posts), `share-post` (LinkedIn, X, Threads and dev.to texts, accounts and times), `write-tests` (adding, running and fixing tests) and `refactor-tests` (moving an old test file to the standards). `.claude/settings.json` turns on Anthropic's Skill Creator plugin, for testing and improving them |
| `.github/workflows/share-on-dev.yml`, `scripts/share-on-dev.ts` | Publish a new post on dev.to by themselves after it is merged. Merging a post therefore publishes it in two places |
| `server.py`, `templates/` | Flask helper for local development: serves the built site (`npm run build` first) and answers unknown addresses with `404.html`, like GitHub Pages (see README). Its tests are in `tests/flask_server` (`python -m unittest discover tests/flask_server`). `templates/sviatoslav.html` is a plain example page |

## How addresses work (important)

GitHub Pages has no server routing. `/resume` is not a file, so GitHub answers 404 and runs `404.html`.
`404.html` sends known section names to `/?s=resume`; `addons.js` then scrolls to the section and shows the clean `/resume` address.
Menu clicks use the same code path (`main.js`), so clicking and opening directly look the same.
Do not add a real file or folder named like a section (also not `resume.html`: GitHub Pages serves it at `/resume`): it would hide this redirect.
When a section gets a new name, add the old one to `OLD_NAMES` in `routes.js`, so that shared links keep working (`/accomplishments` opens `projects`).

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
npm run report                    # build one Allure report from allure-results (tests write it when CI=1)
CHECK_EXTERNAL=1 npm run test:api # also checks that outside links answer
```

CI (`.github/workflows/tests.yml`) runs all of this on every pull request, then its `report` job comments the result. Do not merge on red.
`.github/workflows/code-review.yml` runs an automatic code review of every commit on a pull request and posts comments. It turns red when there is no comment about the newest code; then run the job again. It needs the `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` repository secret; without one it skips quietly. Fix or answer its findings before merging.

## Rules for the website content

- Spell the last name **Bordovskyi** in visible text. Leave handles and the blog link (`bordovski.pp.ua`) untouched.
- Never touch the blog link. Never show a phone number.
- The Mission paragraph ("My mission? To ensure ...") stays word for word unless the owner asks.
- Do not change the resume PDF unless asked.
- Do not repeat numbers or claims across sections (for example the "6000 nightly tests" lives only in Online Resume).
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
- Unique class names per feature (`hero-`, `mission-`, `proj-`, `rec-`, `res-`, `blog-`, `note-`) because the template has generic ones such as `.row`.

## Rules for tests

A test reads like a page of a book: anyone can follow it without knowing how the page is built. The example to copy is `tests/ui/resume.spec.ts`.
Older test files do not follow all of this yet. Write new tests this way, and move old ones with the `refactor-tests` skill, one file per pull request.

**Where things go**

| Layer | Holds | Never holds |
| --- | --- | --- |
| Test (`tests/ui`, `tests/api`) | A title, a one-line reason and calls to actions, in named steps when there are two or more | Selectors, `expect`, `page`, calculations, typed-in values |
| Actions (`tests/actions`) | Steps: what a visitor does (`openCard`) and must see (`checkOnlyOpenCard`) | Selectors, typed-in values |
| Page objects (`tests/pages`) | Selectors, and reading values from the page | `expect`, expected values |
| Helpers (`tests/support`) | Logic that needs no page: reading files, HTML text | Anything about one single test |
| Data (`tests/data/*.yaml`) | Expected texts, counts, delays, window sizes, addresses | Logic |
| Errors (`tests/errors`) | One class per kind of mistake | Anything else |

**Steps and descriptions**

- **A test with one step has no `test.step` block.** Its title and reason already say what it does, so the body calls the actions directly. Always, for every test, old and new.
- **A test with two or more steps puts each one in a block**: `await test.step('Open a closed card', async () => { ... })`, with an empty line between them and nothing outside a block (`test.skip` aside). Fold the blocks in the editor and the test reads as a list of sentences; the report folds the same way.
- A step is one sentence of the story: something the visitor does, or something they must see. It holds one to three actions that belong together, not one block per click.
- A test has at most seven steps. A longer one is usually two tests.
- Every action is a method marked with `@step('Open the resume card')`. Inside the block, the report then shows what exactly was done, with the values.
- A `beforeEach` that calls one action needs no block: the action already has a name.
- Every test has a title that says the behaviour, and a one-line `/** ... */` above it that says why it matters. Do not repeat the title.
- Every class and helper has a one-line `/** ... */`. The text in `@step` is the description of an action, so add a comment only when something is surprising.

**No logic inside a test**

- No `if`, `switch`, `? :`, `try`, loops or calculations in the body of a test. Different behaviour means a different test.
- Do not write `try`/`catch` to hide or log a failure: let the test fail. Catch only when the helper can add what to fix, and then throw one of our own errors.
- Make an error class only when its message tells the reader what to change. Its name says what is wrong (`PostFileError`). When `tests/errors/` gets crowded, group the files in folders by module.
- Keep it flat: a step calls actions, actions call page objects and helpers. Actions never call tests, page objects never call actions.

**Parameters**

- One YAML file per part of the page, with plain names and short comments. Add its shape to `tests/data/types.ts`.
- To repeat a test, wrap it in `testEach(cards, (card) => { ... })` from `tests/support/test-each.ts`, with a list from YAML and the value in the title. Use `testEachFound` for a list read from the website itself (posts, projects), which may be empty. Never write a `for` loop in a test file, and never put one `testEach` in another.
- A choice that the code itself names, such as `'dark'` in `checkTheme('dark')`, may stand in a test. Everything the owner could reword, and every number, goes to YAML.
- A value in the list is one word, or a few named fields (`name`, `address`). If it needs options or flags, write a second test.
- Python tests read the same kind of YAML file and repeat with `subTest`.

**What to test**

- Every bug fix gets a test that fails without the fix. Name the test after the behaviour, not the code.
- Test good cases, bad cases (broken input, unknown addresses) and edge cases (first and last item, wrap-around, empty values).
- Unit tests (`tests/unit`) cover pure logic; UI tests cover what a visitor sees; API tests cover HTTP answers and files. A unit test calls one function and checks the answer, so it uses `expect` directly and needs no actions.
- Rules that are the same for every carousel go in `tests/ui/carousels.spec.ts`; add the new carousel to `tests/pages/carousels.ts` and its delay to `tests/data/carousels.yaml`.
- Every file in `_posts/` is tested by itself (`tests/support/posts.ts` reads the folder): a new post needs no new test. `tests/support/projects.ts` does the same for `_data/projects.yml`; only the UI tests need the new project in `tests/data/projects.yaml`.

**Always**

- Browser tests import `test` from `tests/support/site.ts`. It fails any test where the page logs a JavaScript error.
- Carousel timing is tested with Playwright's fake clock (`page.clock`), never with real waiting.
- No test depends on another test. No test depends on outside websites unless it is gated by `CHECK_EXTERNAL=1`.
- Do not skip or loosen a test to get green: fix the cause.
- KISS, DRY, YAGNI and single responsibility from "Code style" count for tests too: no base classes, options or helpers "for later".
- Visual tests (`tests/visual`) compare with the pictures in `tests/visual/pictures`. Only GitHub takes the saved ones (label `new pictures` on the pull request), never commit pictures from your own computer. Use the label only when the look changed on purpose: look at every changed picture and name the change in the pull request.

## Working agreements

- Show a mockup or preview before building a visual change; the owner decides.
- One pull request per topic. Commits end with the Claude co-author lines; pull request text ends with the Claude Code line.
- Before asking for a merge, run the `code-review` skill on the pull request and fix or answer its findings (it checks bugs and the rules in this file).
- Nothing goes to the owner's social accounts before they approved the exact text.
- Develop on the branch you were given; do not push to `master` directly.
