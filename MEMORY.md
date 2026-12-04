# MEMORY (project)

Durable facts for whoever works on this next, human or agent. Details live in FACTS.md.

## Mathematics

- **Source of truth.** FACTS.md and `facts/facts.json`; every document defers to them. Run `make check` after any change.
- **Thesis.** For x^k + y^k = 1: a group ⇔ genus ≤ 1 ⇔ k ≤ 3.
  - k = 1: trivial DLP (Euclid).
  - k = 2: L[1/3].
  - k = 3: elliptic, y² = x³ − 432, j = 0.
  - k ≥ 4: no group on the curve.
- **Status of k = 3 on 2026-12-04.**
  - The classical picture is exponential (Pollard ρ).
  - 2026 preprints claim 2^{o(b)} ECDLP over F_p: Akshima et al.; Kaarelson; Liu–Zhang–Ren, ePrint 2026/3020, conditional.
  - Treat these as unrefereed claims. Their crossover with ρ lies far beyond deployed sizes.
  - Undisclosed attacks cannot be assessed.
- **Choice of p.** Use p ≡ 1 (mod 3) for the cubic: p ≡ 2 (mod 3) is supersingular (MOV).

## Infographic

- **Files.** In `infographic/`:
  - `engine.js`: maths, view, drawing, the rig;
  - `scenes.js`: the timeline (keyframes, captions, stamps, impacts, camera);
  - `stage.js`: the renderer, cards and controls;
  - `lab.js`: genus ladder, finite-field lab, attack race, fact cards.
- **Timeline.** Every frame is a pure function of t, and END = 96.
  - Chapters: open, k1–k5, finale, twist.
  - `?t=SECONDS` jumps to a time.
  - `window.__stage.seek(t)` renders synchronously, which is useful for sweeps.
- **The published artifact.**
  - Slug `63331a22-50bd-45f4-be3f-c2855fe68c86`, URL https://claude.ai/artifact/DFUdLH4LKAERCFzVFiEWtD.
  - Private (owner only).
  - Republish with `publish_files`: the same five files, with the live version as `base_version`.
- **The hero.** An original character: a black-ink stick figure with a vermilion scarf. Only the style is borrowed from Alan Becker (dynamic stick-figure fights), never his characters.

## Tooling and repository

- **Sage.** The `sage` launcher exists but the app is missing, so use PARI/GP (`gp`) instead.
- **LaTeX.** Needs `/Library/TeX/texbin` on PATH; the Makefile adds it.
- **Screenshots.** Headless Chrome needs `--virtual-time-budget`. zsh does not word-split `$VAR` in `for` loops, so list values literally.
- **GitHub.** The repository `nasqret/fermat-curves-groups` is private. Never change its visibility or add a license without the user's decision.
- **This user's documentation standard.** Memory, journal and plan files; an Obsidian vault; a Jupyter Book; compilable artifacts; a local git repository; a private GitHub repository.
