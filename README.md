# Fermat curves as cryptographic groups

The curves x^k + y^k = 1 over a finite field F_p, for k = 1, 2, 3, …:
- the line (k = 1) and the circle (k = 2) are groups that live inside a finite field;
- the cubic (k = 3) is an elliptic curve;
- from k = 4 on, no group law exists on the curve at all.

This repository holds the verified mathematics, an animated infographic, and the documentation for one thesis:

> **Only one exponent survives.** The Fermat cubic, an elliptic curve, is the last member of the family that is a group, and by far the hardest for discrete logarithms.
>
> *December 2026 update:* preprints claim subexponential discrete logarithms on elliptic curves over prime fields. On paper, genus 1 joins the subexponential club; in practice Pollard ρ still wins at every key size anyone uses. See [FACTS.md](FACTS.md#the-2026-twist-preprints-unrefereed-not-verified-in-this-repo).

**See it:** the animated infographic [Fermat Curve Fight](https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/).

| k | genus | group on the curve | best attack on the discrete log |
|---|---|---|---|
| 1 | 0 | G_a: (x₁, y₁) + (x₂, y₂) = (x₁ + x₂, y₁ + y₂ − 1) | one extended Euclid: polynomial |
| 2 | 0 | rotations: a torus inside F_p^* or F_{p²}^* | index calculus / NFS: L[1/3] |
| 3 | 1 | chord and tangent: an elliptic curve, ≅ y² = x³ − 432 | Pollard ρ, √n; 2026 preprints claim 2^{O(b/(log b)^{1/4})} on paper |
| ≥ 4 | ≥ 3 | none: a line meets the curve k times, and Aut is finite | the Jacobian takes over (k = 4: it splits into elliptic curves) |

## Where everything is

| Part | Location | Build or open |
|---|---|---|
| Animated infographic | `infographic/`; public page: https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/ (built by `make site`) | open `infographic/index.html`; chapters `#open #k1 #k2 #k3 #k4 #k5 #finale #twist`; `?t=SECONDS` jumps |
| Single source of truth | `FACTS.md`, `facts/facts.json` | `make facts` |
| Python library and tests | `src/fermatgroups/`, `tests/` (116 tests) | `make test` |
| Independent cross-check | `scripts/verify_pari.gp` (PARI/GP, 18 claims) | `make pari` |
| Jupyter Book | `book/` (6 chapters, references) | `make book`, then open `book/_build/html/index.html` |
| LaTeX note | `tex/fermat-groups.tex`, compiled `tex/fermat-groups.pdf` | `make pdf` |
| Obsidian vault | `vault/`: open the folder as a vault, start at `00 Map of Content.md` | |
| Memory, plan, journal | `MEMORY.md`, `PLAN.md`, `JOURNAL.md`, `CLAUDE.md` | |

## Quick start

```sh
make check   # pytest, facts.json, PARI/GP cross-check, JavaScript syntax
make all     # check, then the Jupyter Book and the PDF
```

Requirements:
- Python ≥ 3.10 with pytest;
- jupyter-book 1.x for the book;
- a TeX distribution with latexmk for the note, and with `latex` and `dvisvgm` to retypeset the animation's formulas (`make tex`);
- PARI/GP ≥ 2.15 for the cross-check;
- Node.js for the JavaScript check.

The infographic needs only a browser. Every formula in it is typeset by TeX: KaTeX on the page, and LaTeX glyph
outlines in the animation (generated into `infographic/texpaths.js` by `make tex`).

## Public page

`make site` builds `dist/fermat/` and `dist/fermat.zip`. Upload the contents of `dist/fermat/` into a folder `fermat/` in the
web root of the homesite, next to `doku.php`, by SFTP or SSH. The DokuWiki media manager cannot do this, because it rejects
`.html` and `.js` files.
- **No third-party requests.** The text fonts are self-hosted with their SIL Open Font License files
  (`scripts/fetch_fonts.py`), and so is KaTeX (`scripts/fetch_katex.py`).
- **Share card.** `og.png` is rendered by the page itself (`scripts/make_og.py`).
- **Live.** The page is at https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/. `make deploy` uploads it when the untracked `.deploy.mk` names the target.
- **Video.** `make video` renders `dist/fermat-curve-fight.mp4`, for X and for the page:
  - 1920 × 1080, 60 fps, H.264 High, BT.709, no audio;
  - rendered frame by frame from the page's own engine;
  - a title card at the start and an end card at the close;
  - `make site` adds it to `dist/fermat/` when it exists, and the page's footer links it.
- **Fixed address.** The canonical and share URLs in `infographic/index.html` assume https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/.

## Results worth knowing (all verified in code)

- **Why k ≥ 4 has no group.** A curve carries an algebraic group law only if its genus is 0 or 1. The genus of x^k + y^k = 1 is (k − 1)(k − 2)/2, which is at most 1 exactly when k ≤ 3. For genus ≥ 2:
  - translations would give infinitely many automorphisms, but such curves have only finitely many (|Aut| = 6k² ≤ 84(g − 1));
  - geometrically, a line through two points meets the curve in k − 2 further points, so there is no single "third point" to define a sum.
- **The cubic is a familiar elliptic curve.** It is j = 0, y² = x³ − 432, with Aut ≅ Z/6. Over the secp256k1 field it is exactly secp256k1's quadratic twist, of order 3² · 13² · 3319 · 22639 · q₂₂₀.
- **Choose p ≡ 1 (mod 3).** For p ≡ 2 (mod 3) the cubic is supersingular (#E = p + 1), and MOV moves its discrete log into F_{p²}^*.
- **Fermat-255** (a toy named curve): p = 2²⁵⁵ + 1625 gives #E = 9q with q a 252-bit prime and embedding degree > 1000. Its quadratic twist is not secure.
- **The k = 4 Jacobian splits.** For the Fermat quartic, J ~ E₁ × E₁ × E₃ (Kani–Rosen). This is checked by point counts for every prime below 1000.

## The 2026 twist, in one paragraph

- **October 2026, the trigger.** OpenAI claimed a refutation of the Exponential Time Hypothesis; Akshima et al. also cite an independent one by Claude (Anthropic).
- **The first ECDLP claim.** Building on this, Akshima et al. (Ruhr-Universität Bochum, MPI-SP) claim discrete logarithms on elliptic curves over b-bit prime fields in expected time 2^{O(b/(log b)^{1/4})}.
- **Two more claims.** Kaarelson claims p^{2/m+o(1)} for every fixed m. Liu, Zhang and Ren ([ePrint 2026/3020](https://eprint.iacr.org/2026/3020)) claim a deterministic p^{o(1)} algorithm, conditional on OpenAI's construction.
- **The authors' own crossover estimate.** Akshima et al. put the crossover with Pollard ρ near group orders 2^{2^{10^{15}}}, so no deployed curve is affected.

These are unrefereed preprints and are not verified here. The infographic's last chapter stages them as a plot twist.

## License

- **Code: MIT** ([LICENSE](LICENSE)). This covers `src/`, `scripts/`, `tests/`, `book/bookkit.py`, the infographic's HTML and
  JavaScript, and the `Makefile`.
- **Text, figures and notes: CC BY 4.0** ([LICENSE-CC-BY-4.0.txt](LICENSE-CC-BY-4.0.txt)). This covers `FACTS.md`, `facts/`,
  the book's chapters, `tex/`, `vault/`, `infographic/og.png`, `infographic/favicon.svg` and the other Markdown files.
- **Fonts** in `infographic/fonts/`: SIL Open Font License 1.1, see the OFL files there.
- **KaTeX** in `infographic/katex/`: MIT License (`LICENSE`).
  - Its fonts are MIT (`LICENSE-fonts.txt`), and their own metadata also names the SIL Open Font License 1.1.
  - They are redistributed unmodified.
- **The animation's formula outlines** in `infographic/texpaths.js` are LaTeX output, set in the Computer Modern and
  AMS fonts (SIL Open Font License 1.1).

Copyright © 2026 Bartosz Naskręcki. To credit the text or figures, cite: Bartosz Naskręcki, *Fermat curves as
cryptographic groups* (2026), https://github.com/nasqret/fermat-curves-groups, CC BY 4.0.

## Credits

Made with the help of Claude, an AI model by Anthropic. The animation style is inspired by Alan Becker's stick-figure
animations. The character and every scene are original, and the project is not affiliated with or endorsed by Alan Becker.
