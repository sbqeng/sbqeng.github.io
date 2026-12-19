<div align="center">

<img src="assets/readme/banner.svg" alt="sbqeng.github.io: personal site of Sviatoslav Bordovskyi. Test automation, AI and LLM quality, high-load API testing." width="880">

[<img src="assets/readme/badge-live.svg" alt="live: sbqeng.github.io">](https://sbqeng.github.io/)
[<img src="assets/readme/badge-tests.svg" alt="tests: 299 checks">](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/tests.yml)
[<img src="assets/readme/badge-review.svg" alt="code review: every pull request">](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/code-review.yml)
[<img src="assets/readme/badge-hosting.svg" alt="hosted on GitHub Pages">](https://pages.github.com/)

<img src="assets/readme/cards.svg" alt="Why: show real work, not just a CV. How: plain HTML, CSS and JS, no build step. Proof: 299 automated checks on every change." width="880">

</div>

---

## Contents

[Tests at a glance](#-tests-at-a-glance) ·
[What is checked](#-what-is-checked) ·
[Why this site exists](#-why-this-site-exists) ·
[What it does](#-what-it-does) ·
[What it does not do](#-what-it-does-not-do) ·
[Tech stack](#-tech-stack) ·
[Project structure](#-project-structure) ·
[Run it locally](#-run-it-locally) ·
[How section addresses work](#-how-section-addresses-work) ·
[Tests](#-tests) ·
[Test coverage](#-test-coverage-whats-checked-and-whats-not) ·
[Working on it](#-working-on-it) ·
[Roadmap](#-roadmap) ·
[Status](#-status)

---

## 📊 Tests at a glance

<table>
<tr>
<td width="50%"><img src="assets/readme/test-pyramid.svg" alt="Test pyramid: 69 unit, 150 browser, 74 HTTP and 6 local-server tests, 299 in total" width="440"></td>
<td width="50%"><img src="assets/readme/test-coverage.svg" alt="Coverage of the 224 browser and HTTP tests: 67 addresses and menu, 64 page sections, 49 files and links, 33 layout and theme, 11 content and accessibility" width="440"></td>
</tr>
</table>

## 🚦 What is checked

| | Area | Tests | Strength | Biggest gap |
| --- | --- | ---: | --- | --- |
| 🟢 | Addresses and menu | 67 | Strong | Live-site run is by hand (`BASE_URL=...`), not in CI |
| 🟢 | Page sections and carousels | 64 | Strong | Touch swipe, the typing animation |
| 🟢 | Files and links | 49 | Solid | Outside links answer only on demand (`CHECK_EXTERNAL=1`) |
| 🟡 | Layout and theme | 33 | Good | Windows under 600 px tall, print layout |
| 🟠 | Content and accessibility | 11 | Basic | A full audit (contrast, screen reader runs) |
| ⚪ | Visual look | 0 | Not covered | Screenshot comparison |
| ⚪ | Other browsers | 0 | Not covered | Firefox, Safari, real phones (Chromium only today) |

The full map, area by area, is in [Test coverage](#-test-coverage-whats-checked-and-whats-not).

## 🎯 Why this site exists

A recruiter, an engineering manager or a fellow engineer should understand in about a minute **what I can build for them and why they can trust it**.
The site is my shop window as a test automation engineer, and a small, honest example of how I work: plain code, automated tests for the things that matter, and a review on every change.

The three kinds of visitors it is written for:

| Visitor | What they look for | Where they find it |
| --- | --- | --- |
| Recruiters / HR | Role, stack, proof, a way to contact me | Top banner, Online Resume, "Talk to me" button, PDF download |
| Engineering managers | Ownership, results, how colleagues describe working with me | Accomplishments, 20 LinkedIn recommendations |
| Fellow engineers | Real tools and real depth | Services cards, Online Resume, this repository and its tests |

## ✨ What it does

One scrolling page with five sections and a side menu:

| Section | What you see |
| --- | --- |
| **Top banner** | Five rotating service cards ("What I can build for you"): test frameworks (UI, API, WebSocket, mobile), AI & LLM quality, high-load API testing, data and database testing, CI/CD. A "Talk to me" button opens my LinkedIn. |
| **Mission** | "I make software *boringly reliable*" with five rotating phrases, each with its own four achievement badges, plus my mission paragraph. |
| **Things I Can Do** | A short, light-hearted list of what I do. |
| **A Few Accomplishments** | Light-hearted cards on mentoring, reliability and results. |
| **Online Resume** | Three expandable cards with a typed terminal "test run", then "View full resume" and "Download PDF". |
| **Recommendations** | All 20 LinkedIn recommendations, one at a time, with photos, arrows, dots, keyboard and swipe. |

Also:

- **Light and dark theme** (light by default, your choice is remembered).
- **Clean section addresses** such as `/resume` that also work when opened directly in a new tab.
- **Responsive**: a side menu on desktop, a top bar on tablet and phone.
- **Polite motion**: carousels pause on hover and keyboard focus, when the tab is hidden or the carousel is off-screen, and never move for visitors who prefer reduced motion.

## 🚫 What it does not do

- No backend, database, login, forms or cookies. It is a static site.
- No analytics or tracking.
- No blog (my blog lives elsewhere and is linked from my profiles).
- No build step: the files in this repository are exactly what GitHub Pages serves.
- It does not show a phone number, by choice.

## 🧰 Tech stack

| Area | Tools |
| --- | --- |
| Site | HTML5, CSS3, plain JavaScript (jQuery only from the original template), based on the "Read Only" template by [HTML5 UP](https://html5up.net) |
| Fonts and icons | Lato, Fraunces, Source Code Pro, Font Awesome, inline SVG |
| Hosting | GitHub Pages (static, no server code) |
| Unit tests | [Vitest](https://vitest.dev/) |
| UI and API tests | [Playwright](https://playwright.dev/) with TypeScript |
| CI | GitHub Actions: tests, and an automatic AI code review on every pull request |
| Local helper | Flask (`server.py`) for local development, see [Run it locally](#-run-it-locally) |

## 🗂 Project structure

<details>
<summary>Show the folder tree</summary>

```text
.
├── index.html                  the whole page
├── 404.html                    redirect page for /resume etc. and the "not found" page
├── static/
│   ├── assets/css/             main.css (template), theme.css, mission.css, recommendations.css, resume.css
│   ├── assets/js/              routes.js, rotator.js, addons.js, main.js, theme.js,
│   │                           mission.js, recommendations.js, resume.js
│   ├── images/                 photos, banners, recommender photos
│   └── files/                  resume PDF
├── tests/
│   ├── unit/                   Vitest: routing rules, carousel timer
│   ├── ui/                     Playwright: what a visitor sees and does
│   ├── api/                    Playwright: HTTP answers, files, links
│   ├── flask_server/           Python unittest: the local Flask helper
│   ├── pages/                  page objects: one small class per part of the page
│   ├── data/                   what the tests expect, and the addresses they try
│   └── support/                shared test, HTML helpers, GitHub-Pages-like test server
├── assets/readme/              pictures used by this README (made by scripts/readme_art.py)
├── scripts/readme_art.py       redraws those pictures from the real test counts
├── .github/workflows/          tests.yml, code-review.yml
├── CLAUDE.md                   rules for anyone changing this repo (human or AI)
├── server.py, templates/       Flask helper for local development (templates/ holds a plain example page)
└── package.json                test tooling only
```

</details>

Two small shared scripts keep the code simple:

- `routes.js`: the list of sections and the address rules. Used by the site, the 404 page and the tests.
- `rotator.js`: the one auto-rotation helper behind all three carousels.

## 🚀 Run it locally

You need [Git](https://git-scm.com/) and [Node.js 20+](https://nodejs.org/). Python is only needed for the optional Flask helper.

```bash
git clone https://github.com/sbqeng/sbqeng.github.io.git
cd sbqeng.github.io
npm install
npx playwright install chromium     # once, downloads the test browser
```

**Look at the site** with a server that behaves like GitHub Pages (including the 404 redirect for `/resume`):

```bash
npm run serve                       # then open http://localhost:8766
```

Plain `python3 -m http.server` also shows the page, but section addresses such as `/resume` will not work there, because that tiny server has no 404 page.

**Flask helper (optional):** `pip install flask && python server.py`, then open http://127.0.0.1:5000. It serves the repository files and answers unknown addresses with `404.html`, like GitHub Pages, so `/resume` works too. Its own tests: `python -m unittest discover tests/flask_server`.

## 🔗 How section addresses work

GitHub Pages has no server routing, so `/resume` is not a real file. This is how it still works:

```mermaid
flowchart LR
    A["Visitor opens /resume"] --> B["GitHub Pages: no such file, serves 404.html"]
    B --> C["404.html: known section? yes"]
    C --> D["redirect to /?s=resume"]
    D --> E["addons.js scrolls to the section"]
    E --> F["address bar shows /resume again"]
    B -. "unknown address" .-> G["Shows the 404 page with a link home"]
```

Clicking the side menu uses the same code, so clicking and opening directly behave the same.

## 🧪 Tests

```bash
npm run test:unit                  # fast, no browser
npm run test:e2e                   # UI + API tests (starts its own local server)
npm run test:ui                    # only UI tests
npm run test:api                   # only API tests
BASE_URL=https://sbqeng.github.io npm run test:e2e   # the same UI and API tests against the live site
CHECK_EXTERNAL=1 npm run test:api  # also check that outside links answer
```

| Kind | Tool | Count (Dec 2026) | What it proves |
| --- | --- | --- | --- |
| Unit | Vitest | 69 | Address rules and carousel timing, including broken input |
| UI | Playwright | 150 | What a visitor sees and does, in a real Chromium |
| API | Playwright request client | 74 (1 gated by `CHECK_EXTERNAL=1`) | HTTP answers, files, link hygiene |
| Local server | Python unittest | 6 | The Flask helper serves files and the 404 page like GitHub Pages |

Every pull request runs all of it on GitHub, plus the automatic code review. Carousel timing uses a fake clock, so tests are fast and never flaky from waiting.

## 📊 Test coverage: what's checked and what's not

There is no line-coverage percentage because the site is plain browser scripts. This table is a hand-kept map of behaviour instead.

<details>
<summary>Show the full coverage map</summary>

| Area | Checked by tests | Not checked yet |
| --- | --- | --- |
| **Section addresses** | All five addresses open on the right section, trailing slash, capital letters, tracking parameters, old `#hash` links, broken or hostile parameters, unknown addresses show 404, reload keeps the section | Behaviour on the real GitHub Pages host (only a look-alike local server is tested) |
| **Side menu** | Scroll target, one active item, clean address, double click, Resume buttons visible, phone menu opens and closes, heading not hidden under the top bar | Swipe gestures to open the phone menu |
| **Top banner** | Five cards, dots, click to switch, 10 s rotation, pause on hover and off-screen, reduced motion, "Talk to me" target, square corners, height on wide screens | Visual look (colours, gradients) |
| **Mission** | Paragraph word for word, five phrases with four different badges each, rotation and pause, keyboard use | Emoji rendering on every operating system |
| **Recommendations** | 20 quotes, photos load, arrows centred, dots, keyboard, wrap-around, 8 s rotation and pauses, reduced motion | Touch swipe, the stack of small photos in the header |
| **Online Resume** | Three cards, one open at a time, keyboard, title and badges, buttons and their targets | The typed terminal animation text |
| **Theme** | Light default even on a dark computer, remembered after reload, bad saved value, both switches, phone button | Colour contrast of every text and background pair |
| **Layout** | Sidebar without a scrollbar (windows 600 px tall and up), no sideways scroll at nine widths, sidebar or top bar by size | Very small windows (under 600 px tall), print layout |
| **Content rules** | Name spelling, no phone number, no stock banner, contact links | Spelling and grammar of the whole text |
| **Accessibility** | Alt text, names for buttons and links, keyboard menu, page language | A full audit (screen reader runs, contrast) |
| **Files and links** | Every file the page uses exists with the right type, PDF is a PDF, anchors point somewhere, https only, `rel="noopener"`, old names are gone | Outside links answering (only with `CHECK_EXTERNAL=1`, not in CI) |
| **Browsers** | Chromium | Firefox, Safari (WebKit), real phones |
| **Not covered at all** | | Page speed and weight, SEO tags, `server.py`, pixel-by-pixel visual comparison |

</details>

## 🧑‍🔧 Working on it

1. Read [`CLAUDE.md`](CLAUDE.md): content rules, code style (KISS, DRY, YAGNI, plain names) and test rules.
2. Make a branch, change the code, add or update tests. A bug fix gets a test that fails without the fix.
3. Run `npm run test:unit && npm run test:e2e`.
4. Open a pull request. Tests and the automatic code review run by themselves. Fix or answer the review comments, then merge when everything is green.

**Add a test for a part of the page:** put its selectors in a small class in `tests/pages/`, its expected wording in `tests/data/site-facts.ts`, and write the check in the matching spec in `tests/ui/`.
**Update the pictures in this README:** run `python3 scripts/readme_art.py` (it reads the real test counts and the roadmap checkboxes), commit the new files in `assets/readme/`, and run `python3 scripts/readme_art.py --check` to see whether numbers typed in this text are stale.
**Add a carousel:** call `SiteRotator.create({ count, delay, area, watch, show })` and only describe how to draw one item.
**Add a section:** add it to `SECTIONS` in `routes.js`, to `index.html` and the side menu, then add tests for it.

## 🗺 Roadmap

<img src="assets/readme/roadmap.svg" alt="Roadmap: 4 of 11 items done" width="880">

Ideas, not promises. Order is roughly by value.

- [x] Light and dark theme
- [x] Automatic code review on every pull request
- [x] Tests in CI (unit, UI and API as separate steps)
- [x] Fix the Flask helper (`server.py`), with its own tests
- [ ] Run the UI tests in Firefox and WebKit as well
- [ ] Accessibility audit with an automated tool (contrast, landmarks) added to CI
- [ ] Page-weight and speed budget check in CI
- [ ] Visual snapshot tests for the banner and the Mission section
- [ ] Share preview (Open Graph tags and image) for links to the site
- [ ] Optional external-link check on a weekly schedule
- [ ] Test coverage for touch swipe and the terminal typing animation

## 📈 Status

| | |
| --- | --- |
| Live site | https://sbqeng.github.io/ |
| Latest test and review runs | [Tests](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/tests.yml) · [Code review](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/code-review.yml) |
| Latest big changes (Dec 2026) | Light/dark theme, flat Recommendations with photos, services banner, new Mission section, clean section addresses, full test suite, automatic code review |
| Work in progress | See the [open pull requests](https://github.com/sbqeng/sbqeng.github.io/pulls) and the [commit history](https://github.com/sbqeng/sbqeng.github.io/commits/master) |

---

<sub>Template: "Read Only" by [HTML5 UP](https://html5up.net), licensed [CCA 3.0](https://html5up.net/license). Everything else © Sviatoslav Bordovskyi.</sub>
