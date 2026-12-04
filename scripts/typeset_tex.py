"""Typeset every formula the animation draws with LaTeX, and store the glyph outlines in infographic/texpaths.js.

The canvas cannot run TeX, so the build does it.
- **Collect.** Every $...$ segment in a single-quoted string literal of the canvas sources (SOURCES), plus the
  dynamic formulas in FAMILIES.
- **Typeset.** One preview page per formula: latex (Computer Modern and AMS fonts), then dvisvgm --no-fonts,
  which turns every glyph into an outline.
- **Store.** Shared glyph outlines and, per formula, its width, height, depth, glyph placements and rules,
  all in 1/1000 em, y down, with the origin on the baseline at the left edge. engine.js draws them with Path2D.

\\slot{...} marks the exponent slots of the title equation: those glyphs carry tag 1, and stage.js draws them
itself.

Usage, from the repository root:
- `python3 scripts/typeset_tex.py` regenerates texpaths.js (`make tex`);
- `python3 scripts/typeset_tex.py --check` only checks that texpaths.js covers every formula (part of `make check-js`).
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "infographic" / "texpaths.js"
SOURCES = ["infographic/engine.js", "infographic/scenes.js", "infographic/stage.js", "scripts/export_video.py"]
# formulas built at run time, which the scan cannot see: the Pollard-rho step counter in stage.js
FAMILIES = [f"\\approx 2^{{{n}}}" for n in range(127)]
PREAMBLE = r"""\documentclass{article}
\usepackage{amsmath,amssymb,xcolor}
\usepackage[active,tightpage]{preview}
\newcommand{\slot}[1]{{\color[RGB]{255,0,1}#1}}
\begin{document}
"""
EM_BP = 10 * 72 / 72.27          # the 10 pt em in big points, dvisvgm's unit
UNIT = 1000 / EM_BP              # big points -> 1/1000 em
SLOT_FILL = "#ff0001"
NS = {"s": "http://www.w3.org/2000/svg", "x": "http://www.w3.org/1999/xlink"}
LIT = re.compile(r"'((?:[^'\\\n]|\\.)*)'")
ESC = {"n": "\n", "t": "\t", "'": "'", '"': '"', "\\": "\\"}


def unescape(s: str) -> str:
    """The value of a JS (or Python) single-quoted literal's body."""
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c == "\\" and i + 1 < len(s):
            n = s[i + 1]
            if n == "u":
                out.append(chr(int(s[i + 2:i + 6], 16)))
                i += 6
                continue
            out.append(ESC.get(n, n))
            i += 2
            continue
        out.append(c)
        i += 1
    return "".join(out)


def collect() -> list[str]:
    found = set(FAMILIES)
    for rel in SOURCES:
        text = (ROOT / rel).read_text(encoding="utf-8")   # export_video.py holds its JS in a raw string: same rules
        for m in LIT.finditer(text):
            parts = unescape(m.group(1)).split("$")
            if len(parts) >= 3:
                assert len(parts) % 2 == 1, f"{rel}: unbalanced $ in {m.group(0)}"
                found.update(p for p in parts[1::2] if p.strip())
    return sorted(found)


def number_scaler(d: str) -> str:
    """Scale every number of an SVG path from big points to integer 1/1000 em."""
    out = []
    for tok in re.findall(r"[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?", d):
        if tok.isalpha():
            out.append(tok)
        else:
            v = str(round(float(tok) * UNIT))
            if out and not out[-1].isalpha() and not v.startswith("-"):
                out.append(" ")
            out.append(v)
    return "".join(out)


ARGS = {"M": 2, "L": 2, "T": 2, "C": 6, "S": 4, "Q": 4, "H": 1, "V": 1, "Z": 0}


def bbox(d: str) -> list[int]:
    """Bounding box [x0, y0, x1, y1] of a path of absolute commands (control points included)."""
    xs, ys, cmd, args = [], [], None, []
    for tok in re.findall(r"[A-Za-z]|-?\d+", d):
        if tok.isalpha():
            assert tok in ARGS, f"unexpected path command {tok}"
            cmd, args = tok, []
            continue
        args.append(int(tok))
        if len(args) == ARGS[cmd]:
            if cmd == "H":
                xs.append(args[0])
            elif cmd == "V":
                ys.append(args[0])
            else:
                xs += args[0::2]
                ys += args[1::2]
            args = []
    return [min(xs), min(ys), max(xs), max(ys)]


def parse(svg: pathlib.Path, glyphs: dict) -> list:
    root = ET.parse(svg).getroot()
    vx, vy, vw, vh = map(float, root.get("viewBox").split())
    assert abs(vx) < 1e-9, f"{svg.name}: origin not at x = 0"
    defs = {p.get("id"): p.get("d") for p in root.iterfind("s:defs/s:path", NS)}
    items, rules = [], []

    def walk(node, fill):
        for ch in node:
            tag = ch.tag.split("}")[1]
            assert ch.get("transform") is None, f"{svg.name}: unexpected transform"
            if tag == "g":
                walk(ch, ch.get("fill", fill))
            elif tag == "use":
                ref = ch.get(f"{{{NS['x']}}}href")[1:]
                d = number_scaler(defs[ref])
                gi = glyphs.setdefault(d, len(glyphs))
                items.append([gi, round(float(ch.get("x", 0)) * UNIT), round(float(ch.get("y", 0)) * UNIT),
                              1 if fill == SLOT_FILL else 0])
            elif tag == "rect":
                assert fill != SLOT_FILL
                rules.append([round(float(ch.get(a)) * UNIT) for a in ("x", "y", "width", "height")])
            else:
                raise AssertionError(f"{svg.name}: unexpected <{tag}>")

    page = root.find("s:g", NS)
    walk(page, None)
    return [round(vw * UNIT), round(-vy * UNIT), round((vh + vy) * UNIT), items, rules]


def typeset(formulas: list[str]) -> dict:
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        body = "".join(f"\\begin{{preview}}${f}$\\end{{preview}}\n" for f in formulas)
        (tmp / "f.tex").write_text(PREAMBLE + body + "\\end{document}\n")
        r = subprocess.run(["latex", "-interaction=nonstopmode", "-halt-on-error", "f.tex"], cwd=tmp,
                           capture_output=True, text=True)
        if r.returncode:
            log = (tmp / "f.log").read_text(errors="replace")
            err = log[log.find("\n!"):][:1500] if "\n!" in log else r.stdout[-1500:]
            sys.exit(f"latex failed:\n{err}")
        r = subprocess.run(["dvisvgm", "--no-fonts", "--bbox=preview", "--page=1-", "--output=p%p", "f.dvi"],
                           cwd=tmp, capture_output=True, text=True)
        pages = sorted(tmp.glob("p*.svg"), key=lambda p: int(p.stem[1:]))
        assert r.returncode == 0 and len(pages) == len(formulas), (r.returncode, len(pages), len(formulas), r.stderr[-800:])
        glyphs: dict[str, int] = {}
        table = {f: parse(p, glyphs) for f, p in zip(formulas, pages)}
    return {"g": list(glyphs), "b": [bbox(d) for d in glyphs], "f": table}


def stored() -> set[str]:
    text = OUT.read_text(encoding="utf-8")
    return set(json.loads(text[text.index("{"):text.rindex("}") + 1])["f"])


def main() -> int:
    formulas = collect()
    if "--check" in sys.argv:
        have = stored() if OUT.exists() else set()
        missing, stale = sorted(set(formulas) - have), sorted(have - set(formulas))
        for f in missing:
            print(f"missing from texpaths.js: {f}")
        for f in stale:
            print(f"stale in texpaths.js: {f}")
        if missing or stale:
            print("run `make tex` to retypeset")
            return 1
        print(f"texpaths.js covers all {len(formulas)} canvas formulas")
        return 0
    for tool in ("latex", "dvisvgm"):
        assert shutil.which(tool), f"{tool} not found (MacTeX: add /Library/TeX/texbin to PATH)"
    data = typeset(formulas)
    js = ("/* texpaths.js: GENERATED by scripts/typeset_tex.py, do not edit. Run `make tex` after changing a formula.\n"
          "   LaTeX typeset every formula the animation draws (Computer Modern and AMS fonts, SIL Open Font License);\n"
          "   g: glyph outlines; b: their bounding boxes; f: formula -> [width, height, depth, [[glyph, x, y, tag]...], [[x, y, w, h] rules]],\n"
          "   in 1/1000 em, y down, origin on the baseline at the left. */\n"
          "window.TEXP = " + json.dumps(data, separators=(",", ":"), ensure_ascii=False) + ";\n")
    OUT.write_text(js, encoding="utf-8")
    print(f"typeset {len(formulas)} formulas, {len(data['g'])} distinct glyphs; wrote {OUT.relative_to(ROOT)} "
          f"({OUT.stat().st_size / 1024:.0f} KiB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
