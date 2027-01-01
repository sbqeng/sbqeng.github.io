<div align="center">

[<img src="assets/readme/banner.svg" alt="Sviatoslav Bordovskyi: personal website and blog" width="880">](https://sbqeng.github.io/)

[<img src="assets/readme/badge-live.svg" alt="live: sbqeng.github.io">](https://sbqeng.github.io/)
[<img src="assets/readme/badge-tests.svg" alt="tests: 576 checks">](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/tests.yml)
[<img src="assets/readme/badge-review.svg" alt="code review: every pull request">](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/code-review.yml)
[<img src="assets/readme/badge-hosting.svg" alt="hosted on GitHub Pages">](https://pages.github.com/)

[<img src="assets/readme/card-portfolio.svg" alt="Portfolio: what I build, what colleagues say" width="33.33%">](https://sbqeng.github.io/mission)[<img src="assets/readme/card-blog.svg" alt="Blog: notes on testing, AI and life around it" width="33.33%">](https://sbqeng.github.io/blog)[<img src="assets/readme/card-resume.svg" alt="Resume: read it online or download the PDF" width="33.33%">](https://sbqeng.github.io/resume)

</div>

---

## Contents

[Tests at a glance](#-tests-at-a-glance) ·
[What is checked](#-what-is-checked) ·
[Why this site exists](#-why-this-site-exists) ·
[What it does](#-what-it-does) ·
[What it does not do](#-what-it-does-not-do) ·
[Tech stack](#-tech-stack) ·
[Architecture](#-architecture) ·
[Project structure](#-project-structure) ·
[Run it locally](#-run-it-locally) ·
[Write a blog post](#️-write-a-blog-post) ·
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
<td width="50%"><img src="assets/readme/test-pyramid.svg" alt="Test pyramid: 179 unit, 262 browser, 129 HTTP and 6 local-server tests, 576 in total" width="440"></td>
<td width="50%"><img src="assets/readme/test-coverage.svg" alt="Coverage of the 391 browser and HTTP tests: 68 addresses and menu, 144 page sections, 73 files and links, 49 layout and theme, 14 content and accessibility, 37 blog, 6 visual look" width="440"></td>
</tr>
</table>

## 🚦 What is checked

| | Area | Tests | Strength | Biggest gap |
| --- | --- | ---: | --- | --- |
| 🟢 | Addresses and menu | 68 | Strong | Live-site run is by hand (`BASE_URL=...`), not in CI |
| 🟢 | Page sections and carousels | 144 | Strong | Touch swipe, the typing animation |
| 🟢 | Files, links, sitemap and API | 73 | Solid | Outside links answer only on demand (`CHECK_EXTERNAL=1`) |
| 🟡 | Layout and theme | 49 | Good | Windows under 600 px tall, print layout |
| 🟠 | Content and accessibility | 14 | Basic | A full audit (contrast, screen reader runs) |
| 🟢 | Blog | 37 | Solid | Very long posts, the RSS feed in a real reader |
| 🟢 | Visual look | 6 | Solid | Dark theme on a desktop, the cards of real posts, emoji |
| ⚪ | Other browsers | 0 | Not covered | Firefox, Safari, real phones (Chromium only today) |

The full map, area by area, is in [Test coverage](#-test-coverage-whats-checked-and-whats-not).

## 🎯 Why this site exists

A recruiter, an engineering manager or a fellow engineer should understand in about a minute **what I can build for them and why they can trust it**.
The site is my shop window as a test automation engineer, and a small, honest example of how I work: plain code, automated tests for the things that matter, and a review on every change.

The three kinds of visitors it is written for:

| Visitor | What they look for | Where they find it |
| --- | --- | --- |
| Recruiters / HR | Role, stack, proof, a way to contact me | Top banner, Online Resume, "Talk to me" button, PDF download |
| Engineering managers | Ownership, results, how colleagues describe working with me | Projects, 20 LinkedIn recommendations |
| Fellow engineers | Real tools and real depth | Services cards, Online Resume, this repository and its tests |

## ✨ What it does

One scrolling page with five sections and a side menu, plus the [blog](#️-write-a-blog-post) pages at `/posts/`:

| Section | What you see |
| --- | --- |
| **Top banner** | Five rotating service cards ("What I can build for you"): test frameworks (UI, API, WebSocket, mobile), AI & LLM quality, high-load API testing, data and database testing, CI/CD. A "Talk to me" button opens my LinkedIn. |
| **Mission** | "I make software *boringly reliable*" with five rotating phrases, each with its own four achievement badges, plus my mission paragraph. |
| **Blog** | "Things I Can Do, and Write About": the newest post as a big card, up to three more beside it, and my habits as bug tickets on sticky notes. |
| **Projects** | Nine film posters in a half circle that turn by themselves. A click opens the project, and unfinished ones say so on a ribbon. |
| **Online Resume** | Three expandable cards with a typed terminal "test run", then "View full resume" and "Download PDF". |
| **Recommendations** | All 20 LinkedIn recommendations, one at a time, with photos, arrows, dots, keyboard and swipe. |

Also:

- **Light and dark theme** (light by default, your choice is remembered).
- **Clean section addresses** such as `/resume` that also work when opened directly in a new tab.
- **Projects API**: [`/api/projects.json`](https://sbqeng.github.io/api/projects.json) gives the same projects to other programs, described in [`openapi.yaml`](https://sbqeng.github.io/api/openapi.yaml). It is free, needs no key and only reads.
- **Responsive**: a side menu on desktop, a top bar on tablet and phone.
- **Polite motion**: carousels pause on hover and keyboard focus, when the tab is hidden or the carousel is off-screen, and never move for visitors who prefer reduced motion.

## 🚫 What it does not do

- No backend, database, login, forms or cookies. It is a static site.
- No analytics or tracking.
- No build step to run by hand: GitHub itself puts the pages together with Jekyll on every change.
- It does not show a phone number, by choice.

## 🧰 Tech stack

| Area | Tools |
| --- | --- |
| Site | HTML5, CSS3, plain JavaScript (jQuery only from the original template), based on the "Read Only" template by [HTML5 UP](https://html5up.net) |
| Fonts and icons | Lato, Fraunces, Source Code Pro, Font Awesome, inline SVG |
| Hosting | GitHub Pages (static, no server code) |
| Blog | [Jekyll](https://jekyllrb.com/), built into GitHub Pages |
| Unit tests | [Vitest](https://vitest.dev/) |
| UI and API tests | [Playwright](https://playwright.dev/) with TypeScript |
| CI | GitHub Actions: tests, and an automatic AI code review on every pull request |
| Local helper | Flask (`server.py`) for local development, see [Run it locally](#-run-it-locally) |

## 🏛 Architecture

The site has no server code and no database. Everything is a file in this repository, and GitHub turns the files into a website.

### The website on one map

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'Lato, Helvetica, Arial, sans-serif', 'cScale0': '#4acaa8', 'cScale1': '#ffb84d', 'cScale2': '#f58ab5', 'cScale3': '#a9a2f2', 'cScale4': '#7fc4f5', 'cScale5': '#ffd98a', 'git0': '#1f9d86', 'gitBranchLabel0': '#ffffff', 'cScaleLabel0': '#1f2328', 'cScaleLabel1': '#1f2328', 'cScaleLabel2': '#1f2328', 'cScaleLabel3': '#1f2328', 'cScaleLabel4': '#1f2328', 'cScaleLabel5': '#1f2328'}}}%%
mindmap
  root((sbqeng.github.io))
    Pages
      Home page
        Mission
        Blog
        Projects
        Resume
        Recommendations
      All posts
      One post
      Not found page
    Content
      Blog posts
      Sticky notes
      Photos
      Resume PDF
    Look
      Page layouts
      Shared side menu
      Light and dark theme
    Behaviour
      Section addresses
      Carousels
      Theme switch
    Quality
      Unit tests
      Browser tests
      HTTP tests
      Code review
```

### From a change to a visitor

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#d9f5ec', 'primaryTextColor': '#1f2328', 'primaryBorderColor': '#1f9d86', 'lineColor': '#8a94a0', 'edgeLabelBackground': '#eef1f4', 'fontFamily': 'Lato, Helvetica, Arial, sans-serif'}}}%%
flowchart LR
    P["New blog post"]:::write --> M["master branch"]:::build
    C["Code change"]:::write --> R["Pull request"]:::check
    R --> T["Tests, review"]:::check
    T --> M
    M --> J["Jekyll build"]:::build
    J --> W["Live website"]:::show
    classDef write fill:#ffe9a8,stroke:#c98a00,color:#1f2328
    classDef check fill:#d9d6fb,stroke:#7b4bd8,color:#1f2328
    classDef build fill:#c9f0e2,stroke:#1f9d86,color:#1f2328
    classDef show fill:#ffd3e2,stroke:#d6336c,color:#1f2328
```

A blog post can go straight to `master`. Code goes through a pull request, where the tests and the automatic review run first.

### What a page is made of

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'primaryColor': '#d9f5ec', 'primaryTextColor': '#1f2328', 'primaryBorderColor': '#1f9d86', 'lineColor': '#8a94a0', 'edgeLabelBackground': '#eef1f4', 'fontFamily': 'Lato, Helvetica, Arial, sans-serif'}}}%%
flowchart LR
    I["index.html"]:::write --> J["Jekyll"]:::build
    N["_posts: the texts"]:::write --> J
    D["_data: sticky notes"]:::write --> J
    L["_layouts and _includes: the frame and shared parts"]:::write --> J
    J --> H["Ready HTML pages"]:::build
    S["static: styles, scripts, pictures"]:::write --> B["Visitor's browser"]:::show
    H --> B
    classDef write fill:#ffe9a8,stroke:#c98a00,color:#1f2328
    classDef check fill:#d9d6fb,stroke:#7b4bd8,color:#1f2328
    classDef build fill:#c9f0e2,stroke:#1f9d86,color:#1f2328
    classDef show fill:#ffd3e2,stroke:#d6336c,color:#1f2328
```

### Which script does what

| Script | Job | Used by |
| --- | --- | --- |
| `routes.js` | The list of sections and the address rules | Home page, 404 page, tests |
| `addons.js` | Opens the right section for an address such as `/resume` | Home page |
| `main.js` | Side menu, smooth scrolling, phone menu | Every page except 404 |
| `theme.js` | Light and dark switch, remembers the choice in the browser | Every page except 404 |
| `rotator.js` | Timing and pausing for everything that rotates | Banner, Mission, Projects, Recommendations |
| `mission.js`, `projects.js`, `recommendations.js`, `resume.js` | One part of the home page each | Home page |

## 🗂 Project structure

<details>
<summary>Show the folder tree</summary>

```text
.
├── index.html                  the home page
├── _posts/                     blog posts, one Markdown file each
├── _drafts/                    unpublished posts, and the sample post
├── _layouts/, posts/           how a post and the list of posts look
├── _includes/                  parts shared by pages: the side menu, the Blog and Projects sections of the home page
├── _data/known_issues.yml      the texts on the sticky notes
├── _data/projects.yml          the projects on the posters
├── api/                        the projects as JSON, and the OpenAPI file that describes them
├── _config.yml, Gemfile        blog settings, and the Jekyll version for local builds
├── 404.html                    redirect page for /resume etc. and the "not found" page
├── static/
│   ├── assets/css/             main.css (template), theme.css, mission.css, projects.css, recommendations.css,
│   │                           resume.css, blog.css, top-button.css
│   ├── assets/js/              routes.js, rotator.js, addons.js, main.js, theme.js,
│   │                           mission.js, projects.js, recommendations.js, resume.js, top-button.js
│   ├── images/                 photos, banners, recommender photos
│   └── files/                  resume PDF
├── tests/
│   ├── unit/                   Vitest: routing rules, carousel timer, post files, project list, API specification, top button, dev.to text, test report
│   ├── ui/                     Playwright: what a visitor sees and does
│   ├── api/                    Playwright: HTTP answers, files, links
│   ├── flask_server/           Python unittest: the local Flask helper
│   ├── pages/                  page objects: one small class per part of the page
│   ├── actions/                the steps tests are written with, in plain English
│   ├── data/                   what the tests expect and the values they try (YAML)
│   ├── errors/                 our own error messages
│   └── support/                shared test, HTML helpers, GitHub-Pages-like test server
├── assets/email/               pictures of the test emails: the drawing (SVG) and the PNG that mail programs show
├── assets/readme/              pictures used by this README (made by scripts/readme_art.py)
├── scripts/readme_art.py       redraws those pictures from the real test counts
├── scripts/share-on-dev.ts     publishes a new post on dev.to
├── scripts/test-report.ts      writes the comment and the email about a test run
├── allurerc.mjs                settings of the test report
├── .github/workflows/          tests.yml, code-review.yml, share-on-dev.yml
├── CLAUDE.md                   rules for anyone changing this repo (human or AI)
├── .claude/skills/             guides for Claude Code (readable for people too): write a post, share it, write tests, tidy up old tests
├── .claude/settings.json       turns on the Skill Creator plugin, which tests and improves those guides
├── server.py, templates/       Flask helper for local development (templates/ holds a plain example page)
└── package.json                test tooling only
```

</details>

## 🚀 Run it locally

You need [Git](https://git-scm.com/), [Node.js 20+](https://nodejs.org/) and [Ruby 3.3](https://www.ruby-lang.org/) with Bundler (for the blog). Python is only needed for the optional Flask helper.

```bash
git clone https://github.com/sbqeng/sbqeng.github.io.git
cd sbqeng.github.io
npm install
bundle install                      # once, the same Jekyll as GitHub Pages
npx playwright install chromium     # once, downloads the test browser
```

**Look at the site** with a server that behaves like GitHub Pages (including the 404 redirect for `/resume`):

```bash
npm run serve                       # then open http://localhost:8766
```

It builds the site first and also shows drafts. Stop and start it again to see your changes.

Plain `python3 -m http.server` also shows the page, but section addresses such as `/resume` will not work there, because that tiny server has no 404 page.

**Flask helper (optional):** `pip install flask && python server.py`, then open http://127.0.0.1:5000. Run `npm run build` first. It serves the built site and answers unknown addresses with `404.html`, like GitHub Pages, so `/resume` works too. Its own tests: `python -m unittest discover tests/flask_server`.

## ✍️ Write a blog post

1. Open **[a new post on GitHub](https://github.com/sbqeng/sbqeng.github.io/new/master?filename=_posts/YYYY-MM-DD-my-first-post.md&value=---%0Atitle%3A%20My%20first%20post%0Adescription%3A%20One%20sentence%20for%20the%20list%20of%20posts%20and%20link%20previews.%0Aicon%3A%20pen%0A---%0A%0AWrite%20here.%0A)**. The file name and the top lines are filled in for you.
2. Put today's date and the address you want in the file name: `_posts/2026-12-27-my-first-post.md` becomes `/posts/my-first-post/`.
3. Change the title and description, write the text in Markdown, then press **Commit changes**. The post is normally online a minute or two later.

| To do this | Do that |
| --- | --- |
| See how each kind of text looks | Copy from [`_drafts/sample-post.md`](_drafts/sample-post.md) |
| Add a picture | Upload it to `static/images/posts/`, then write `![What it shows](/static/images/posts/name.png)` |
| Choose the picture in the list of posts | Add `image: /static/images/posts/name.jpg` at the top. LinkedIn and other link previews can use it too. Without it the list shows the icon on colour |
| Save an unfinished post | Put it in `_drafts/` without a date in the name. It is not published on the website, but this repository is public, so people can still read it here |
| Choose the picture on its home page card | Add `icon: bug` at the top: any free [Font Awesome 5](https://fontawesome.com/v5/search?o=r&m=free&s=solid) icon name. Without it the card shows a pen |
| Add a project to the home page | Copy a block in [`_data/projects.yml`](_data/projects.yml), put its picture in `_includes/projects/` and add it to `tests/data/projects.yaml` |
| Change a sticky note | Edit [`_data/known_issues.yml`](_data/known_issues.yml) |
| Fix or remove a post | Edit or delete its file |
| Check style, jokes and what must stay private | Read the [writing guide](.claude/skills/write-post/SKILL.md), or ask Claude Code to "write a post": it follows the same guide |
| Share a post on dev.to | Nothing: GitHub publishes every new post there by itself, with this website named as the original. It needs the repository secret `DEV_TO_API_KEY` ([make a key](https://dev.to/settings/extensions), then [add it](https://github.com/sbqeng/sbqeng.github.io/settings/secrets/actions)). For an older post, or to send a correction, run [Share on dev.to](https://github.com/sbqeng/sbqeng.github.io/actions/workflows/share-on-dev.yml) by hand |
| Share a post on LinkedIn, X and Threads | Ask Claude Code to "share the post". It follows the [sharing guide](.claude/skills/share-post/SKILL.md) and shows you every text first |

How it works: GitHub Pages runs [Jekyll](https://jekyllrb.com/) every time `master` changes.

```mermaid
flowchart LR
    A["_posts/2026-12-27-my-first-post.md"] --> B["GitHub Pages runs Jekyll"]
    L["_layouts/post.html and blog.html: the look"] --> B
    B --> C["/posts/my-first-post/"]
    B --> H["Home page: the 4 newest posts"]
    B --> D["/posts/ list, newest first"]
    B --> E["/feed.xml for RSS readers"]
    B --> M["/sitemap.xml for search engines"]
```

There is no database, no login service and no extra cost: your GitHub account is the login, and every post is a file with its full history.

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
npm run test:visual                # only the picture comparison
npm run test:visual:update         # take new pictures on this computer (do not commit them)
BASE_URL=https://sbqeng.github.io npm run test:e2e   # the same UI and API tests against the live site
CHECK_EXTERNAL=1 npm run test:api  # also check that outside links answer
```

| Kind | Tool | Count (Dec 2026) | What it proves |
| --- | --- | --- | --- |
| Unit | Vitest | 179 | Address rules, carousel timing, every post file, the list of projects, the API specification, the top button, the dev.to text and the test report, including broken input |
| UI | Playwright | 262 | What a visitor sees and does, in a real Chromium |
| API | Playwright request client | 129 (1 gated by `CHECK_EXTERNAL=1`) | HTTP answers, files, link hygiene |
| Local server | Python unittest | 6 | The Flask helper serves files and the 404 page like GitHub Pages |

**Visual tests** compare each section and a blog post with their saved pictures in `tests/visual/pictures`: 24 pictures, four screens for each part. They use Playwright's own screenshot comparison, so there is no account and no cost.

1. When one fails on a pull request, open the [test report](#test-report): it shows the saved picture, the new one and the difference.
2. A mistake? Fix it. A change on purpose? Add the label `new pictures` to the pull request. GitHub takes the new pictures and commits them, and the pull request shows old and new side by side.

Every computer draws letters a little differently, so only GitHub's pictures are saved. To compare on your own computer, run `npm run test:visual:update` before your change and `npm run test:visual` after it, and do not commit those pictures.

### Test report

After every run a separate `report` job on GitHub puts all kinds of tests into one [Allure](https://allurereport.org) report, with the steps of each test and the pictures of the visual tests.

The report is one HTML file, saved with the run on GitHub. Its link opens it in the browser for anyone signed in to GitHub, for 90 days.

| Where the link goes | When |
| --- | --- |
| Comment on the pull request, with the counts and the failed tests | Every run. The same comment is updated |
| Email with the same text and a picture | Every failure, and green runs on `master` |

The email needs two secrets, and without them the job skips it. [Make a Gmail app password](https://myaccount.google.com/apppasswords) (it needs 2-Step Verification), then [save here](https://github.com/sbqeng/sbqeng.github.io/settings/secrets/actions) the Gmail address as `MAIL_USERNAME` and the app password, without spaces, as `MAIL_PASSWORD`. The email goes from this address to itself.

To see a report on your own computer: `CI=1 npm run test:unit`, then `npm run report`, and open `allure-report/index.html`.

Every pull request runs all of it on GitHub, plus the automatic code review. Carousel timing uses a fake clock, so tests are fast and never flaky from waiting.

## 📊 Test coverage: what's checked and what's not

There is no line-coverage percentage because the site is plain browser scripts. This table is a hand-kept map of behaviour instead.

<details>
<summary>Show the full coverage map</summary>

| Area | Checked by tests | Not checked yet |
| --- | --- | --- |
| **Section addresses** | All five addresses open on the right section, trailing slash, capital letters, tracking parameters, old `#hash` links, the old name `/accomplishments`, broken or hostile parameters, unknown addresses show 404, reload keeps the section | Behaviour on the real GitHub Pages host (only a look-alike local server is tested) |
| **Side menu** | Scroll target, one active item, clean address, double click, Resume buttons visible, phone menu opens and closes, heading not hidden under the top bar | Swipe gestures to open the phone menu |
| **Top banner** | Five cards, the toolboxes on the first two, no cut-off text at any width, dots, click to switch, 10 s rotation, pause on hover and off-screen, reduced motion, "Talk to me" target, square corners, height on wide screens | The look of banner cards two to five |
| **Mission** | Paragraph word for word, five phrases with four different badges each, rotation and pause, keyboard use | Emoji rendering on every operating system |
| **Projects** | The posters in order, arrows past both ends, keyboard, also from the button that hides, a click on a side poster, where each one leads, a real click that opens the project in a new tab, a swipe on a phone, a project without a link, the ribbon on unfinished ones, two buttons of the same size, the GitHub logo and the button to the code, 12 s rotation and pauses. What the server sends: every poster with all its words, equal links, light pictures. Mistakes in the project list | The moving pictures on the posters |
| **Projects API** | The OpenAPI file is valid, and the real answer follows it field by field. Same projects as on the website, wrong addresses are not found, POST, PUT, PATCH and DELETE are refused | Speed under load |
| **Recommendations** | 20 quotes, photos load, arrows centred and side by side on phones, dots, keyboard, wrap-around, 8 s rotation and pauses, reduced motion | Touch swipe, the stack of small photos in the header |
| **Online Resume** | Three cards, one open at a time, the "6000 tests a night" line, keyboard, title and badges, buttons and their targets | The typed terminal animation text |
| **Blog** | Newest posts on the home page in the same order as the list, sticky notes, list of posts, a post page, way back to every home section, theme kept, RSS feed, link preview tags. Every post by itself: file name, title, description, pictures, its place on the home page, in the list and in the feed. The text sent to dev.to | Very long posts, the feed in a real reader, dev.to itself |
| **Back to top** | Hidden at the top, works from three sections, keyboard, phone, clear of the sidebar at every sidebar width | The scroll animation itself |
| **Theme** | Light default even on a dark computer, remembered after reload, bad saved value, both switches, phone button | Colour contrast of every text and background pair |
| **Layout** | Sidebar without a scrollbar (windows 600 px tall and up), no sideways scroll at nine widths, space under every section on a phone, sidebar or top bar by size | Very small windows (under 600 px tall), print layout |
| **Visual look** | Every section and a blog post match their saved pictures on a phone (light and dark), a tablet and a desktop | Dark theme on a desktop, the cards of real posts, emoji |
| **Content rules** | Name spelling, no phone number, no stock banner, contact links | Spelling and grammar of the whole text |
| **Accessibility** | Alt text, names for buttons and links, keyboard menu, page language | A full audit (screen reader runs, contrast) |
| **Files, links and sitemap** | Sitemap lists every page and post, robots.txt points to it, the home page has a title, a description and the owner code for Google. Every file the page uses exists with the right type, PDF is a PDF, anchors point somewhere, https only, `rel="noopener"`, old names are gone | Outside links answering (only with `CHECK_EXTERNAL=1`, not in CI) |
| **Browsers** | Chromium | Firefox, Safari (WebKit), real phones |
| **Not covered at all** | | Page speed and weight, SEO tags, `server.py` |

</details>

## 🧑‍🔧 Working on it

1. Read [`CLAUDE.md`](CLAUDE.md): content rules, code style (KISS, DRY, YAGNI, plain names) and test rules.
2. Make a branch, change the code, add or update tests. A bug fix gets a test that fails without the fix.
3. Run `npm run test:unit && npm run test:e2e`.
4. Open a pull request. Tests and the automatic code review run by themselves. Fix or answer the review comments, then merge when everything is green.

**Add a test for a part of the page:** put its selectors in a small class in `tests/pages/`, its steps in `tests/actions/`, its expected wording in a YAML file in `tests/data/`, and write the test as calls to actions (named steps only when there are two or more) in `tests/ui/`. Copy the style of `tests/ui/resume.spec.ts`.
**Update the pictures in this README:** run `python3 scripts/readme_art.py` (it reads the real test counts and the roadmap checkboxes), commit the new files in `assets/readme/`, and run `python3 scripts/readme_art.py --check` to see whether numbers typed in this text are stale.
**Add a carousel:** call `SiteRotator.create({ count, delay, area, watch, show })` and only describe how to draw one item.
**Add a section:** add it to `SECTIONS` in `routes.js`, to `index.html` and the side menu, then add tests for it.

## 🗺 Roadmap

<img src="assets/readme/roadmap.svg" alt="Roadmap: 5 of 11 items done" width="880">

Ideas, not promises. Order is roughly by value.

- [x] Light and dark theme
- [x] Automatic code review on every pull request
- [x] Tests in CI (unit, UI and API as separate steps)
- [x] Fix the Flask helper (`server.py`), with its own tests
- [ ] Run the UI tests in Firefox and WebKit as well
- [ ] Accessibility audit with an automated tool (contrast, landmarks) added to CI
- [ ] Page-weight and speed budget check in CI
- [x] Visual tests: every section compared with its saved picture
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
