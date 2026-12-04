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
  - Republish with `publish_files`: every file under `infographic/` (22: five code files, `favicon.svg`, `og.png`, `fonts/`), with the live version as `base_version`.
- **The hero.** An original character: a black-ink stick figure with a vermilion scarf. Only the style is borrowed from Alan Becker (dynamic stick-figure fights), never his characters.

## Public page

- **Where.** The user's homesite is a DokuWiki at https://bnaskrecki.faculty.wmi.amu.edu.pl. The page goes to https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/.
- **Build and deploy.** `make site` → `dist/fermat/`. Live at https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/ since 4 December 2026.
  - `make deploy` uploads it. Its target lives in the untracked `.deploy.mk`; ask the user for the target if the file is missing.
  - Deploy only with the user's go-ahead.
  - A new folder can take a few minutes to appear on the web server (NFS).
- **Video.** `make video` → `dist/fermat-curve-fight.mp4` (for X: 1920 × 1080, 60 fps, H.264, a title card and an end card), rendered frame by frame by `scripts/export_video.py`.
- **Rules.**
  - No third-party requests: the fonts are self-hosted by `scripts/fetch_fonts.py`; rerun it after adding text in a new script.
  - Linking the repository is fine: it is public.
  - Regenerate the share image with `scripts/make_og.py` when the stage changes.
- **Credits.** The footer credits Alan Becker as inspiration, with a no-affiliation sentence. Keep his name out of the title, the description and the share card. The footer also says the page was made with the help of Claude (the user's decision).

## Tooling and repository

- **Sage.** The `sage` launcher exists but the app is missing, so use PARI/GP (`gp`) instead.
- **LaTeX.** Needs `/Library/TeX/texbin` on PATH; the Makefile adds it.
- **Screenshots.**
  - Headless Chrome needs `--virtual-time-budget`.
  - zsh does not word-split `$VAR` in `for` loops, so list values literally.
  - On macOS headless Chrome will not make a window narrower than 500 px. For 360 px, screenshot a page holding a 360 px iframe, served over http (`python3 -m http.server --directory dist`; port 8765 may already be taken by an older server).
- **GitHub.** The repository `nasqret/fermat-curves-groups` has been public since 4 December 2026, by the user's decision.
  - Code is MIT and text and figures are CC BY 4.0, © Bartosz Naskręcki.
  - Never change its visibility or licenses without the user's decision.
- **This user's documentation standard.** Memory, journal and plan files; an Obsidian vault; a Jupyter Book; compilable artifacts; a local git repository; a private GitHub repository.
