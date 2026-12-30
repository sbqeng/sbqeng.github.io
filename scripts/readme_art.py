"""Draws the pictures used by README.md (assets/readme/*.svg).

Run `python3 scripts/readme_art.py` after the tests or the roadmap change, then commit the new files.
The test counts are read from the real tests (Vitest and `playwright test --list`) and the roadmap
counts from the checkboxes in README.md, so the pictures cannot drift from the facts.
`python3 scripts/readme_art.py --check` also fails when numbers typed in the README text differ from them.
Every picture has its own light background, so it reads the same on GitHub's light and dark themes.
"""
import base64
import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "readme"
README = ROOT / "README.md"
FONT = 'font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif"'

# Which spec files belong to which area of the coverage donut: label, spec files, colour.
AREAS = [("addresses and menu", ["ui/routing", "ui/navigation", "api/pages"], "#0969da"),
         ("page sections", ["ui/carousels", "ui/hero", "ui/mission", "ui/projects",
                            "ui/recommendations", "ui/resume", "api/projects"], "#2da44e"),
         ("files and links", ["api/assets", "api/links", "api/search-engines", "api/projects-endpoint"], "#e8590c"),
         ("layout and theme", ["ui/layout", "ui/theme", "ui/top-button"], "#8250df"),
         ("content and accessibility", ["ui/content", "ui/accessibility"], "#0f9d9a"),
         ("blog", ["ui/blog", "api/blog"], "#bf3989"),
         ("visual look", ["visual/sections"], "#bf8700")]
# The boxes under the banner: file name, title, text, width of the text, fill, accent colour, icon.
CARDS = [("card-portfolio.svg", "Portfolio", "What I build, what colleagues say", 224, "#effaf6", "#1f9d86",
          '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
         ("card-blog.svg", "Blog", "Notes on testing, AI and life around it", 246, "#fff1f6", "#d6336c",
          '<path d="M4 20l1-5L16 4l4 4L9 19z"/>'),
         ("card-resume.svg", "Resume", "Read it online or download the PDF", 236, "#f5f1ff", "#7b4bd8",
          '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>')]
BADGES = [("badge-live.svg", "live", "sbqeng.github.io", "#0f9d9a"),
          ("badge-tests.svg", "tests", "{total} checks", "#2da44e"),
          ("badge-review.svg", "code review", "every pull request", "#8250df"),
          ("badge-hosting.svg", "hosted on", "GitHub Pages", "#0969da")]


@dataclass
class Facts:
    """Everything the pictures show, read from the real project."""
    unit: int
    ui: int
    api: int
    python: int
    per_file: dict
    roadmap_done: int
    roadmap_total: int

    @property
    def total(self) -> int:
        return self.unit + self.ui + self.api + self.python

    @property
    def pyramid(self) -> list:
        return [("unit (Vitest)", self.unit, "#0969da"), ("browser (Playwright)", self.ui, "#2da44e"),
                ("HTTP (Playwright)", self.api, "#e8590c"), ("local server (Python)", self.python, "#8250df")]

    @property
    def coverage(self) -> list:
        return [(label, sum(self.per_file.get(name, 0) for name in files), colour) for label, files, colour in AREAS]


# ---------------------------------------------------------------- reading the facts

def run_json(command: list) -> dict:
    """Runs a command that prints JSON and returns it. Stops with the error text if there is no JSON."""
    result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True)
    if "{" not in result.stdout:
        sys.exit(f"{' '.join(command)} failed:\n{result.stderr}")
    return json.loads(result.stdout[result.stdout.index("{"):])


def count_browser_tests() -> dict:
    """Number of Playwright tests per spec file, keyed like 'ui/routing'."""
    counts: dict = {}

    def walk(suite: dict) -> None:
        for spec in suite.get("specs", []):
            name = spec["file"].removeprefix("tests/").removesuffix(".spec.ts")
            counts[name] = counts.get(name, 0) + len(spec["tests"])
        for child in suite.get("suites", []):
            walk(child)

    for suite in run_json(["npx", "playwright", "test", "--list", "--reporter=json"])["suites"]:
        walk(suite)
    return counts


def read_facts() -> Facts:
    per_file = count_browser_tests()
    unit = run_json(["npx", "vitest", "run", "--reporter=json"])["numTotalTests"]
    python = sum(path.read_text(encoding="utf-8").count("    def test_") for path in (ROOT / "tests" / "flask_server").glob("test_*.py"))
    text = README.read_text(encoding="utf-8")
    roadmap = text[text.index("## 🗺 Roadmap"):text.index("## 📈 Status")]
    done = roadmap.count("- [x]")
    return Facts(unit=unit,
                 ui=sum(n for name, n in per_file.items() if name.startswith(("ui/", "visual/"))),
                 api=sum(n for name, n in per_file.items() if name.startswith("api/")),
                 python=python, per_file=per_file, roadmap_done=done, roadmap_total=done + roadmap.count("- [ ]"))


# ---------------------------------------------------------------- drawing

def mini_website() -> str:
    """A small drawing of the website in a browser window. The photo is embedded because GitHub blocks pictures inside pictures."""
    photo = base64.b64encode((OUT / "avatar-small.jpg").read_bytes()).decode()
    dots = "".join(f'<circle cx="{12 + i * 11}" cy="10" r="3.5" fill="{colour}"/>' for i, colour in enumerate(["#ff5f57", "#febc2e", "#28c840"]))
    posts = "".join(f'<rect x="126" y="{y}" width="90" height="16" rx="3" fill="#e6e9ec"/>' for y in (70, 90, 110))
    notes = "".join(f'<rect x="{8 + i * 53}" y="136" width="48" height="30" fill="{colour}"/>' for i, colour in enumerate(["#ffe9a8", "#c9f0e2", "#ffd3e2", "#d9d6fb"]))
    menu = "".join(f'<rect x="240" y="{y}" width="44" height="5" rx="2.5" fill="#fff" fill-opacity=".8"/>' for y in range(80, 150, 14))
    return f"""<g transform="translate(536 17)">
<rect x="4" y="8" width="300" height="176" rx="10" fill="#000" fill-opacity=".22"/>
<g clip-path="url(#window)"><rect width="300" height="176" fill="#fff"/><rect width="300" height="20" fill="#e9ecef"/>{dots}
<text x="50" y="13.5" {FONT} font-size="9" fill="#57606a">sbqeng.github.io</text>
<rect x="8" y="28" width="208" height="34" rx="4" fill="url(#sunrise)"/><rect x="8" y="70" width="110" height="56" rx="4" fill="url(#green)"/>
{posts}{notes}<rect x="224" y="20" width="76" height="156" fill="#4acaa8"/>{menu}
<image x="245" y="32" width="34" height="34" clip-path="url(#photo)" href="data:image/jpeg;base64,{photo}"/></g></g>"""


def banner() -> str:
    serif = 'font-family="Fraunces,Georgia,Times New Roman,serif"'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="880" height="210" viewBox="0 0 880 210" role="img" aria-label="Sviatoslav Bordovskyi. Personal website and blog.">
<defs><linearGradient id="sunrise" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#141036"/><stop offset=".65" stop-color="#ec4899"/><stop offset="1" stop-color="#ffaa40"/></linearGradient>
<linearGradient id="green"><stop offset="0" stop-color="#1f9d86"/><stop offset="1" stop-color="#4acaa8"/></linearGradient>
<clipPath id="window"><rect width="300" height="176" rx="10"/></clipPath><clipPath id="photo"><circle cx="262" cy="49" r="17"/></clipPath></defs>
<rect width="880" height="210" rx="14" fill="url(#sunrise)"/>
<text x="44" y="104" {serif} font-size="38" font-weight="600" fill="#fff" textLength="410" lengthAdjust="spacingAndGlyphs">Sviatoslav Bordovskyi</text>
<text x="44" y="139" {FONT} font-size="19" fill="#fff" textLength="220" lengthAdjust="spacingAndGlyphs">Personal website and blog</text>
{mini_website()}
</svg>
"""


def link_card(position: int, title: str, line: str, line_width: int, fill: str, accent: str, icon: str) -> str:
    """One box under the banner. Each box is its own picture, so README.md can link it to that part of the website.
    The three pictures touch each other; the empty space inside them makes equal gaps and lines the outer boxes up with the banner."""
    slot, box = 293.33, 280
    left = position * (slot - box) / 2
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{slot}" height="136" viewBox="{-left:.2f} 0 {slot} 136" role="img" aria-label="{title}: {line}">
<rect x="1" y="1" width="278" height="134" rx="14" fill="{fill}" stroke="{accent}" stroke-width="2"/>
<g transform="translate(125 16) scale(1.25)" fill="none" stroke="{accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{icon}</g>
<text x="140" y="78" text-anchor="middle" {FONT} font-size="22" font-weight="700" fill="#1f2328">{title}</text>
<text x="140" y="106" text-anchor="middle" {FONT} font-size="14.5" fill="#424a53" textLength="{line_width}" lengthAdjust="spacingAndGlyphs">{line}</text>
</svg>
"""


def donut(title: str, rows: list, centre_label: str) -> str:
    """One picture: donut on the left, title and number list on the right, both centred on the same line."""
    total = sum(n for _, n, _ in rows)
    radius, circumference, cx, cy = 64, 2 * 3.141592653589793 * 64, 100, 100
    arcs, offset = [], 0.0
    for _, n, colour in rows:
        length = n / total * circumference
        arcs.append(f'<circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke="{colour}" stroke-width="24" '
                    f'stroke-dasharray="{length:.2f} {circumference:.2f}" stroke-dashoffset="{-offset:.2f}" transform="rotate(-90 {cx} {cy})"/>')
        offset += length
    row_height, title_height = min(30, 156 // len(rows)), 34  # seven rows still fit the card
    top = 100 - (title_height + row_height * len(rows)) / 2
    text = [f'<text x="214" y="{top + 22:.0f}" {FONT} font-size="20" font-weight="700" fill="#1f2328">{title}</text>']
    for i, (label, n, colour) in enumerate(rows):
        y = top + title_height + i * row_height
        text.append(f'<rect x="214" y="{y + 4:.0f}" width="14" height="14" rx="3" fill="{colour}"/>'
                    f'<text x="236" y="{y + 17:.0f}" {FONT} font-size="15" fill="#1f2328"><tspan font-weight="700">{n}</tspan> {label}</text>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="440" height="200" viewBox="0 0 440 200" role="img" aria-label="{title}">\n'
            f'<rect x="1" y="1" width="438" height="198" rx="14" fill="#fff" stroke="#d0d7de"/>\n'
            f'<circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke="#eaeef2" stroke-width="24"/>\n' + "\n".join(arcs) +
            f'\n<text x="{cx}" y="{cy + 6}" text-anchor="middle" {FONT} font-size="38" font-weight="700" fill="#1f2328">{total}</text>'
            f'<text x="{cx}" y="{cy + 28}" text-anchor="middle" {FONT} font-size="11" fill="#57606a">{centre_label}</text>\n' + "\n".join(text) + "\n</svg>\n")


def roadmap(facts: Facts) -> str:
    share = facts.roadmap_done / facts.roadmap_total
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="880" height="56" viewBox="0 0 880 56" role="img" aria-label="Roadmap: {facts.roadmap_done} of {facts.roadmap_total} done">
<defs><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#2da44e"/><stop offset="1" stop-color="#0f9d9a"/></linearGradient></defs>
<rect x="1" y="1" width="878" height="54" rx="14" fill="#fff" stroke="#d0d7de"/>
<rect x="16" y="14" width="848" height="14" rx="7" fill="#eaeef2"/>
<rect x="16" y="14" width="{848 * share:.0f}" height="14" rx="7" fill="url(#r)"/>
<text x="16" y="47" {FONT} font-size="12" fill="#57606a">{facts.roadmap_done} of {facts.roadmap_total} roadmap items done</text>
</svg>
"""


def badge(label: str, value: str, colour: str) -> str:
    """A two-part badge. Each text has a fixed length, so the badge looks the same in any font."""
    left_text, right_text = 7 * len(label), 7.4 * len(value)
    left, right = left_text + 20, right_text + 20
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{left + right:.0f}" height="30" viewBox="0 0 {left + right:.0f} 30" role="img" aria-label="{label}: {value}">
<rect width="{left:.0f}" height="30" rx="6" fill="#4b5563"/><rect x="{left:.0f}" width="{right:.0f}" height="30" rx="6" fill="{colour}"/><rect x="{left - 6:.0f}" width="12" height="30" fill="#4b5563"/><rect x="{left:.0f}" width="6" height="30" fill="{colour}"/>
<text x="{left / 2:.0f}" y="20" text-anchor="middle" {FONT} font-size="12" font-weight="600" fill="#fff" textLength="{left_text:.0f}" lengthAdjust="spacingAndGlyphs">{label}</text>
<text x="{left + right / 2:.0f}" y="20" text-anchor="middle" {FONT} font-size="12" font-weight="700" fill="#fff" textLength="{right_text:.0f}" lengthAdjust="spacingAndGlyphs">{value}</text>
</svg>
"""


# ---------------------------------------------------------------- running

def write_pictures(facts: Facts) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    files = {"banner.svg": banner(), "roadmap.svg": roadmap(facts),
             "test-pyramid.svg": donut("Test pyramid", facts.pyramid, "checks"),
             "test-coverage.svg": donut("Coverage", facts.coverage, "browser + HTTP")}
    for position, (name, *card) in enumerate(CARDS):
        files[name] = link_card(position, *card)
    for name, label, value, colour in BADGES:
        files[name] = badge(label, value.format(total=facts.total), colour)
    for name, content in files.items():
        (OUT / name).write_text(content, encoding="utf-8")
    print("wrote", ", ".join(sorted(files)))


def check_readme(facts: Facts) -> int:
    """Lists numbers in README.md that differ from the real ones. Returns how many are wrong."""
    text = README.read_text(encoding="utf-8")
    expected = [f"| Unit | Vitest | {facts.unit} |", f"| UI | Playwright | {facts.ui} |", f"| API | Playwright request client | {facts.api} ", f"| Local server | Python unittest | {facts.python} |",
                f"tests: {facts.total} checks", f"{facts.roadmap_done} of {facts.roadmap_total}"]
    expected += [f"| {n} |" for _, n, _ in facts.coverage]
    missing = [item for item in expected if item not in text]
    for item in missing:
        print("README.md does not contain:", item)
    return len(missing)


if __name__ == "__main__":
    real_facts = read_facts()
    if "--check" in sys.argv:
        sys.exit(1 if check_readme(real_facts) else 0)
    write_pictures(real_facts)
