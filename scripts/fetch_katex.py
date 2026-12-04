"""Self-host KaTeX, which typesets every formula on the page (MIT License; the fonts also carry SIL OFL 1.1 notices).

Downloads the KaTeX release tarball from the npm registry and checks it against the registry's sha512 integrity.
Writes into infographic/katex/:
- katex.min.js;
- katex.min.css, rewritten so that it references the woff2 fonts only;
- fonts/*.woff2;
- the licences: LICENSE (KaTeX) and LICENSE-fonts.txt (the KaTeX fonts, from KaTeX/katex-fonts); both MIT.
  The fonts, which descend from the MathJax fonts, also name the SIL OFL 1.1 in their own metadata (name table).
The browser loads a font file only when a formula needs it, and the page makes no third-party request.
Run from the repository root:  python3 -I scripts/fetch_katex.py [version]
"""
import base64
import hashlib
import io
import json
import pathlib
import re
import shutil
import sys
import tarfile
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "infographic" / "katex"
VERSION = "0.19.1"
FONT_LICENCE = "https://raw.githubusercontent.com/KaTeX/katex-fonts/master/LICENSE"


def get(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "fetch_katex.py"}), timeout=60) as r:
        return r.read()


def main() -> int:
    version = sys.argv[1] if len(sys.argv) > 1 else VERSION
    meta = json.loads(get(f"https://registry.npmjs.org/katex/{version}"))
    algo, _, digest = meta["dist"]["integrity"].partition("-")
    assert algo == "sha512", algo
    blob = get(meta["dist"]["tarball"])
    assert hashlib.sha512(blob).digest() == base64.b64decode(digest), "tarball does not match the registry's sha512"

    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "fonts").mkdir(parents=True)
    fonts = 0
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tar:
        for m in tar.getmembers():
            if not m.isfile():
                continue
            name = m.name.removeprefix("package/")
            if name in ("dist/katex.min.js", "LICENSE"):
                (OUT / pathlib.Path(name).name).write_bytes(tar.extractfile(m).read())
            elif name == "dist/katex.min.css":
                css = tar.extractfile(m).read().decode()
            elif name.startswith("dist/fonts/") and name.endswith(".woff2"):
                data = tar.extractfile(m).read()
                assert data[:4] == b"wOF2", name
                (OUT / "fonts" / pathlib.Path(name).name).write_bytes(data)
                fonts += 1
    # keep only the woff2 source of each @font-face; every current browser reads woff2
    css, n = re.subn(r'src:url\((fonts/[\w-]+\.woff2)\) format\("woff2"\)(?:,url\([^)]+\) format\("[\w-]+"\))*',
                     r'src:url(\1) format("woff2")', css)
    assert n == fonts and "woff)" not in css and ".ttf" not in css, (n, fonts)
    (OUT / "katex.min.css").write_text(f"/* KaTeX {version} (MIT License; the fonts: MIT License, and SIL OFL 1.1 in their own metadata); fetched by scripts/fetch_katex.py */\n" + css)
    licence = get(FONT_LICENCE).decode()
    assert licence.startswith("The MIT License"), "unexpected licence text for the KaTeX fonts"
    (OUT / "LICENSE-fonts.txt").write_text(licence)
    size = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
    print(f"KaTeX {version}: katex.min.js, katex.min.css, {fonts} woff2 fonts, licences; {size / 1024:.0f} KiB in {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
