"""Self-host the infographic's text fonts (Bangers, Inter; both SIL Open Font License).
Formulas use KaTeX's fonts (scripts/fetch_katex.py) and, on the canvas, LaTeX outlines (scripts/typeset_tex.py).

Downloads the woff2 files Google Fonts serves for every subset whose unicode-range covers a character
that occurs in the page (infographic/*.html, *.js), writes infographic/fonts/fonts.css with local URLs,
and stores the OFL licence of each family next to them. Rerun it after adding text in a new script.
Run from the repository root:  python3 -I scripts/fetch_fonts.py
Afterwards the page makes no third-party requests (no visitor IP addresses go to Google).
"""
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "infographic" / "fonts"
API = ("https://fonts.googleapis.com/css2?family=Bangers"
       "&family=Inter:wght@400..800&display=swap")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0 Safari/537.36"
LICENCES = {"bangers": "Bangers", "inter": "Inter"}


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def page_chars() -> set[int]:
    files = [*ROOT.glob("infographic/*.html"), *ROOT.glob("infographic/*.js")]
    return {ord(c) for f in files for c in f.read_text(encoding="utf-8")}


def covers(urange: str, chars: set[int]) -> bool:
    for part in urange.split(","):
        lo, _, hi = part.strip().removeprefix("U+").partition("-")
        lo_i = int(lo.replace("?", "0"), 16)
        hi_i = int(hi, 16) if hi else int(lo.replace("?", "F"), 16)
        if any(lo_i <= c <= hi_i for c in chars):
            return True
    return False


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    used = page_chars()
    css = get(API).decode()
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*@font-face \{(.*?)\}", css, re.S)
    rules, seen, skipped = [], {}, []
    for subset, body in blocks:
        family = re.search(r"font-family: '([^']+)'", body).group(1)
        style = re.search(r"font-style: (\w+)", body).group(1)
        weight = re.search(r"font-weight: ([\d ]+);", body).group(1)
        url = re.search(r"src: url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)", body).group(1)
        urange = re.search(r"unicode-range: ([^;]+);", body).group(1)
        if not covers(urange, used):
            skipped.append(f"{family}/{subset}")
            continue
        name = f"{family.lower().replace(' ', '')}-{style}-{subset}.woff2"
        if name not in seen:
            data = get(url)
            assert data[:4] == b"wOF2", f"{url} is not a woff2 file"
            (OUT / name).write_bytes(data)
            seen[name] = len(data)
        rules.append(f"/* {family}, {style}, {subset} */\n@font-face {{\n  font-family: '{family}';\n  font-style: {style};\n"
                     f"  font-weight: {weight};\n  font-display: swap;\n  src: url({name}) format('woff2');\n"
                     f"  unicode-range: {urange};\n}}")
    header = ("/* Self-hosted fonts, fetched by scripts/fetch_fonts.py from Google Fonts.\n"
              "   Bangers and Inter are licensed under the SIL Open Font License 1.1;\n"
              "   see the OFL-*.txt files in this folder. */\n")
    for stale in OUT.glob("*.woff2"):
        if stale.name not in seen:
            stale.unlink()
    for stale in OUT.glob("OFL-*.txt"):
        if stale.stem.removeprefix("OFL-") not in {f.replace(" ", "") for f in LICENCES.values()}:
            stale.unlink()
    (OUT / "fonts.css").write_text(header + "\n".join(rules) + "\n")
    for slug, fam in LICENCES.items():
        text = get(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{slug}/OFL.txt").decode()
        assert "SIL OPEN FONT LICENSE" in text.upper(), f"unexpected licence text for {fam}"
        (OUT / f"OFL-{fam.replace(' ', '')}.txt").write_text(text)
    total = sum(seen.values())
    print(f"{len(rules)} @font-face rules, {len(seen)} files, {total / 1024:.0f} KiB, licences: {', '.join(LICENCES.values())}")
    print("kept:", ", ".join(sorted(seen)))
    print("skipped (no character of the page in range):", ", ".join(skipped) or "none")
    return 0


if __name__ == "__main__":
    sys.exit(main())
