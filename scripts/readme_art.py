"""Draws the pictures used by README.md (assets/readme/*.svg).

Run `python3 scripts/readme_art.py` after the tests or the roadmap change, then commit the new files.
The test counts are read from the real tests (Vitest and `playwright test --list`) and the roadmap
counts from the checkboxes in README.md, so the pictures cannot drift from the facts.
`python3 scripts/readme_art.py --check` also fails when numbers typed in the README text differ from them.
Every picture has its own light background, so it reads the same on GitHub's light and dark themes.
"""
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
         ("page sections", ["ui/carousels", "ui/hero", "ui/mission", "ui/recommendations", "ui/resume"], "#2da44e"),
         ("files and links", ["api/assets", "api/links"], "#e8590c"),
         ("layout and theme", ["ui/layout", "ui/theme"], "#8250df"),
         ("content and accessibility", ["ui/content", "ui/accessibility"], "#0f9d9a"),
         ("blog", ["ui/blog", "api/blog"], "#bf3989")]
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
                 ui=sum(n for name, n in per_file.items() if name.startswith("ui/")),
                 api=sum(n for name, n in per_file.items() if name.startswith("api/")),
                 python=python, per_file=per_file, roadmap_done=done, roadmap_total=done + roadmap.count("- [ ]"))


# ---------------------------------------------------------------- drawing

def banner(facts: Facts) -> str:
    chips = [("Test automation", 150), ("AI &amp; LLM quality", 160), ("High-load API testing", 190)]
    gap = 14
    x = (880 - (sum(width for _, width in chips) + gap * (len(chips) - 1))) / 2
    chip_svg = []
    for text, width in chips:
        chip_svg.append(f'<rect x="{x:.0f}" y="128" width="{width}" height="32" rx="16" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".55"/>'
                        f'<text x="{x + width / 2:.0f}" y="149" text-anchor="middle" {FONT} font-size="14" font-weight="600" fill="#fff">{text}</text>')
        x += width + gap
    subtitle = f"Personal site of Sviatoslav Bordovskyi. One static page, {facts.total} automated checks."
    flask = ('<g transform="translate(204 52)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'
             '<path d="M-6 -22 h12 M-4 -22 v12 l-14 24 a5 5 0 0 0 4.4 7.5 h27.2 a5 5 0 0 0 4.4 -7.5 l-14 -24 v-12"/>'
             '<path d="M-12 6 h24" stroke-opacity=".8"/></g>')
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="880" height="180" viewBox="0 0 880 180" role="img" aria-label="sbqeng.github.io: {subtitle} Test automation, AI and LLM quality, high-load API testing.">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".55" stop-color="#ff5e62"/><stop offset="1" stop-color="#7b4bd8"/></linearGradient></defs>
<rect width="880" height="180" rx="14" fill="url(#g)"/>
{flask}
<text x="440" y="66" text-anchor="middle" {FONT} font-size="40" font-weight="700" fill="#fff" textLength="{16 * 25}" lengthAdjust="spacingAndGlyphs">sbqeng.github.io</text>
<text x="440" y="101" text-anchor="middle" {FONT} font-size="17" fill="#fff" textLength="{len(subtitle) * 7}" lengthAdjust="spacingAndGlyphs">{subtitle}</text>
{"".join(chip_svg)}
</svg>
"""


def cards(facts: Facts) -> str:
    items = [("Why", "Show real work,", "not just a CV", "#f0f9f3", "#2da44e"),
             ("How", "Plain HTML, CSS and JS.", "No framework", "#eef5ff", "#0969da"),
             ("Proof", f"{facts.total} automated checks", "on every change", "#fff5ec", "#e8590c")]
    width, gap = 280, 20
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="880" height="150" viewBox="0 0 880 150" role="img" aria-label="Why, how and proof">']
    for i, (title, line1, line2, fill, accent) in enumerate(items):
        x = i * (width + gap)
        cx = x + width / 2
        out.append(f'<rect x="{x + 1}" y="1" width="{width - 2}" height="148" rx="14" fill="{fill}" stroke="{accent}" stroke-width="2"/>'
                   f'<text x="{cx}" y="62" text-anchor="middle" {FONT} font-size="26" font-weight="700" fill="#1f2328">{title}</text>'
                   f'<text x="{cx}" y="95" text-anchor="middle" {FONT} font-size="15" fill="#424a53">{line1}</text>'
                   f'<text x="{cx}" y="116" text-anchor="middle" {FONT} font-size="15" fill="#424a53">{line2}</text>')
    out.append("</svg>\n")
    return "\n".join(out)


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
    row_height, title_height = min(30, 156 // len(rows)), 34  # six rows still fit the card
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
    files = {"banner.svg": banner(facts), "cards.svg": cards(facts), "roadmap.svg": roadmap(facts),
             "test-pyramid.svg": donut("Test pyramid", facts.pyramid, "checks"),
             "test-coverage.svg": donut("Coverage", facts.coverage, "browser + HTTP")}
    for name, label, value, colour in BADGES:
        files[name] = badge(label, value.format(total=facts.total), colour)
    for name, content in files.items():
        (OUT / name).write_text(content, encoding="utf-8")
    print("wrote", ", ".join(sorted(files)))


def check_readme(facts: Facts) -> int:
    """Lists numbers in README.md that differ from the real ones. Returns how many are wrong."""
    text = README.read_text(encoding="utf-8")
    expected = [f"| Unit | Vitest | {facts.unit} |", f"| UI | Playwright | {facts.ui} |", f"| API | Playwright request client | {facts.api} ", f"| Local server | Python unittest | {facts.python} |",
                f"{facts.total} automated checks", f"{facts.roadmap_done} of {facts.roadmap_total}"]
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
