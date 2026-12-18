"""Draws the pictures used by README.md (assets/readme/*.svg) from the numbers below.

Run `python3 scripts/readme_art.py` after the test counts change, then commit the new files.
Get the counts with `npm run test:unit` and `npx playwright test --list`.
The pictures read well on light and dark GitHub pages (text colours follow the viewer's setting).
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "readme"

# Tests by kind (the "test pyramid"): label, count, colour.
PYRAMID = [("unit (Vitest)", 69, "#0969da"), ("browser (Playwright UI)", 150, "#2da44e"), ("HTTP (Playwright API)", 75, "#e8590c")]
# Browser and HTTP tests by what they cover.
COVERAGE = [("addresses and menu", 68, "#0969da"), ("page sections", 64, "#2da44e"), ("files and links", 49, "#e8590c"),
            ("layout and theme", 33, "#8250df"), ("content and accessibility", 11, "#0f9d9a")]
ROADMAP_DONE, ROADMAP_TOTAL = 3, 11
TOTAL_CHECKS = sum(n for _, n, _ in PYRAMID)

THEME_STYLE = """<style>
  .t{fill:#1f2328}.s{fill:#57606a}.track{stroke:#eaeef2}.bar{fill:#eaeef2}
  @media (prefers-color-scheme: dark){.t{fill:#f0f6fc}.s{fill:#9198a1}.track{stroke:#30363d}.bar{fill:#30363d}}
</style>"""
FONT = "font-family=\"-apple-system,Segoe UI,Helvetica,Arial,sans-serif\""


def write(name: str, content: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / name).write_text(content, encoding="utf-8")


def banner() -> str:
    chips = [("Test automation", 150), ("AI &amp; LLM quality", 160), ("High-load API testing", 190)]
    gap = 14
    start = (880 - (sum(w for _, w in chips) + gap * (len(chips) - 1))) / 2
    chip_svg, x = [], start
    for text, width in chips:
        chip_svg.append(f'<rect x="{x:.0f}" y="128" width="{width}" height="32" rx="16" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".55"/>'
                        f'<text x="{x + width / 2:.0f}" y="149" text-anchor="middle" {FONT} font-size="14" font-weight="600" fill="#fff">{text}</text>')
        x += width + gap
    flask = ('<g transform="translate(212 52)" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'
             '<path d="M-6 -22 h12 M-4 -22 v12 l-14 24 a5 5 0 0 0 4.4 7.5 h27.2 a5 5 0 0 0 4.4 -7.5 l-14 -24 v-12"/>'
             '<path d="M-12 6 h24" stroke-opacity=".8"/></g>')
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="880" height="180" viewBox="0 0 880 180" role="img" aria-label="sbqeng.github.io: personal site of Sviatoslav Bordovskyi. Test automation, AI and LLM quality, high-load API testing.">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".55" stop-color="#ff5e62"/><stop offset="1" stop-color="#7b4bd8"/></linearGradient></defs>
<rect width="880" height="180" rx="14" fill="url(#g)"/>
{flask}
<text x="450" y="66" text-anchor="middle" {FONT} font-size="40" font-weight="700" fill="#fff" textLength="400" lengthAdjust="spacingAndGlyphs">sbqeng.github.io</text>
<text x="440" y="101" text-anchor="middle" {FONT} font-size="17" fill="#fff" textLength="610" lengthAdjust="spacingAndGlyphs">Personal site of Sviatoslav Bordovskyi. One static page, {TOTAL_CHECKS} automated checks.</text>
{"".join(chip_svg)}
</svg>
"""


def cards() -> str:
    items = [("Why", "Show real work,", "not just a CV", "#f0f9f3", "#2da44e"),
             ("How", "Plain HTML, CSS and JS.", "No build step", "#eef5ff", "#0969da"),
             ("Proof", f"{TOTAL_CHECKS} automated checks", "on every change", "#fff5ec", "#e8590c")]
    width, gap = 280, 20
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="880" height="150" viewBox="0 0 880 150" role="img" aria-label="Why, how and proof">']
    for i, (title, line1, line2, fill, accent) in enumerate(items):
        x = i * (width + gap)
        cx = x + width / 2
        out.append(f'<rect x="{x + 1}" y="1" width="{width - 2}" height="148" rx="14" fill="{fill}" stroke="{accent}" stroke-width="2"/>'
                   f'<text x="{cx}" y="62" text-anchor="middle" {FONT} font-size="26" font-weight="700" fill="#1f2328">{title}</text>'
                   f'<text x="{cx}" y="95" text-anchor="middle" {FONT} font-size="15" fill="#424a53">{line1}</text>'
                   f'<text x="{cx}" y="116" text-anchor="middle" {FONT} font-size="15" fill="#424a53">{line2}</text>')
    out.append("</svg>\n")
    return "\n".join(out)


def donut(title: str, rows, centre_number: int, centre_label: str) -> str:
    """One picture: donut on the left, title and number list on the right, both centred on the same line."""
    total = sum(n for _, n, _ in rows)
    radius, circumference = 64, 2 * 3.141592653589793 * 64
    cx = cy = 100
    arcs, offset = [], 0.0
    for _, n, colour in rows:
        length = n / total * circumference
        arcs.append(f'<circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke="{colour}" stroke-width="24" '
                    f'stroke-dasharray="{length:.2f} {circumference:.2f}" stroke-dashoffset="{-offset:.2f}" transform="rotate(-90 {cx} {cy})"/>')
        offset += length
    row_height, title_height = 30, 34
    block = title_height + row_height * len(rows)
    top = 100 - block / 2
    text = [f'<text x="214" y="{top + 22:.0f}" {FONT} font-size="20" font-weight="700" class="t">{title}</text>']
    for i, (label, n, colour) in enumerate(rows):
        y = top + title_height + i * row_height
        text.append(f'<rect x="214" y="{y + 4:.0f}" width="14" height="14" rx="3" fill="{colour}"/>'
                    f'<text x="236" y="{y + 17:.0f}" {FONT} font-size="15" class="t"><tspan font-weight="700">{n}</tspan> {label}</text>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="440" height="200" viewBox="0 0 440 200" role="img" aria-label="{title}">\n{THEME_STYLE}\n'
            f'<circle cx="{cx}" cy="{cy}" r="{radius}" fill="none" stroke-width="24" class="track"/>\n' + "\n".join(arcs) +
            f'\n<text x="{cx}" y="{cy + 6}" text-anchor="middle" {FONT} font-size="38" font-weight="700" class="t">{centre_number}</text>'
            f'<text x="{cx}" y="{cy + 28}" text-anchor="middle" {FONT} font-size="11" class="s">{centre_label}</text>\n' + "\n".join(text) + "\n</svg>\n")


def roadmap() -> str:
    share = ROADMAP_DONE / ROADMAP_TOTAL
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="880" height="44" viewBox="0 0 880 44" role="img" aria-label="Roadmap: {ROADMAP_DONE} of {ROADMAP_TOTAL} done">
{THEME_STYLE}
<defs><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#2da44e"/><stop offset="1" stop-color="#0f9d9a"/></linearGradient></defs>
<rect y="8" width="880" height="16" rx="8" class="bar"/>
<rect y="8" width="{880 * share:.0f}" height="16" rx="8" fill="url(#r)"/>
<text x="0" y="42" {FONT} font-size="13" class="s">{ROADMAP_DONE} of {ROADMAP_TOTAL} roadmap items done</text>
</svg>
"""


# Badges: file name, left label, right text, colour of the right part.
BADGES = [("badge-live.svg", "live", "sbqeng.github.io", "#0f9d9a"),
          ("badge-tests.svg", "tests", f"{TOTAL_CHECKS} checks", "#2da44e"),
          ("badge-review.svg", "code review", "every pull request", "#8250df"),
          ("badge-hosting.svg", "hosted on", "GitHub Pages", "#0969da")]


def badge(label: str, value: str, colour: str) -> str:
    """A flat two-part badge. Width is estimated from the text length (7 pixels per letter)."""
    left, right = 14 + 7 * len(label), 14 + 7 * len(value)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{left + right}" height="30" viewBox="0 0 {left + right} 30" role="img" aria-label="{label}: {value}">
<rect width="{left}" height="30" rx="6" fill="#4b5563"/><rect x="{left}" width="{right}" height="30" rx="6" fill="{colour}"/><rect x="{left - 6}" width="12" height="30" fill="#4b5563"/><rect x="{left}" width="6" height="30" fill="{colour}"/>
<text x="{left / 2}" y="20" text-anchor="middle" {FONT} font-size="12" font-weight="600" fill="#fff">{label}</text>
<text x="{left + right / 2}" y="20" text-anchor="middle" {FONT} font-size="12" font-weight="700" fill="#fff">{value}</text>
</svg>
"""


if __name__ == "__main__":
    for name, label, value, colour in BADGES:
        write(name, badge(label, value, colour))
    write("banner.svg", banner())
    write("cards.svg", cards())
    write("test-pyramid.svg", donut("Test pyramid", PYRAMID, TOTAL_CHECKS, "checks"))
    write("test-coverage.svg", donut("Coverage", COVERAGE, sum(n for _, n, _ in COVERAGE), "browser + HTTP"))
    write("roadmap.svg", roadmap())
    print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
