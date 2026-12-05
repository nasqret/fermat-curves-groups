# PLAN

**Goal.** Show the following, and present it as a dramatic infographic in the style of Alan Becker's stick-figure fights, with full documentation:
- the Fermat curves x^k + y^k = 1 give natural groups for cryptography exactly when k ≤ 3;
- how hard their discrete logarithms are;
- why there is no group for k ≥ 4.

## Deliverables (status 2026-12-04)

- [x] Verified mathematics: `src/fermatgroups/`, 116 tests, `facts/facts.json`, `FACTS.md` (single source of truth)
- [x] Independent cross-check in PARI/GP: `scripts/verify_pari.gp`, 18/18 (Sage was not available)
- [x] Infographic `infographic/`:
  - eight chapters, including the 2026 twist;
  - a finite-field lab that draws lines over F_p as wrapped stripes (rebuilt on 2026-12-04);
  - every formula typeset by TeX: KaTeX on the page, LaTeX outlines in the animation (`make tex`);
  - render-tested at 1280 px and 360 px, light and dark;
  - published as a private artifact (v8)
- [x] Jupyter Book `book/`: six chapters and references, executed on every build
- [x] LaTeX note `tex/fermat-groups.tex`: 12 pages
- [x] Obsidian vault `vault/`: Map of Content, notes, canvas, link-checked
- [x] Memory, plan and journal files, `CLAUDE.md`, `Makefile`
- [x] Local git repository; GitHub repository `nasqret/fermat-curves-groups`, public since 2026-12-04 (MIT for code, CC BY 4.0 for text and figures)
- [x] Public-page bundle: `make site` builds `dist/fermat/`, with self-hosted fonts, a share card and a credits line (the upload is the user's step)

## Open items and next steps

1. **Read the 2026 papers in full.**
   - ePrint 2026/3020 refused automated PDF access, so only its abstract was read.
   - Only the README of Kaarelson's paper was read.
   - Update FACTS.md, "The 2026 twist", when the papers are refereed, revised or disputed.
2. **Watch the crossover estimates.** Akshima et al. §1.4 put it at about 2^{2^{10^{15}}}; Kaarelson v2 at log₂ log₂ p ≳ 6.3 · 10⁷. If either moves toward practical sizes, the thesis changes, not just its footnote.
3. **Undisclosed attacks** (the user's remark): there is nothing to verify. Keep the claim worded as a possibility.
4. Optional: add a Sage cross-check once Sage is reinstalled (the launcher exists, the app is missing).
5. Optional: decompose the Jacobian of the quintic (genus 6), as was done for k = 4.
6. **The public page at /fermat** (https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/): live since 2026-12-04.
   - Redeploy with `make deploy` (target in the untracked `.deploy.mk`), only with the user's go-ahead.
   - Redeployed on 2026-12-04 with the rebuilt lab and the TeX typesetting (the user's go-ahead).
   - The video for X: `make video` → `dist/fermat-curve-fight.mp4`. Still to check: the share preview once the link is posted.
   - Re-rendered on 2026-12-04 with the TeX formulas: 101.4 s, 39 MiB. A render needs about 1 GiB of free disk.
   - 2026-12-05: the genus caption is corrected (a reader's catch: "only 96 symmetries"). The video is re-rendered,
     and with the user's go-ahead both are live; the page's footer links the video, which `make site` now bundles.
   - Decided on 2026-12-04: the repository is public and the page links it; the credits say the page was made with the help of Claude; the address is confirmed.
7. **Sharing.**
   - The repository is public. The artifact stays private: it is the owner's preview.
   - Optional: publish the Jupyter Book with GitHub Pages, which the public repository now allows.
