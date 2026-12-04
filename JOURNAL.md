# JOURNAL

## 2026-12-04

### The request

Show that x^k + y^k = 1 gives natural groups for cryptography:
- k = 1: the DLP is trivial, broken by the Euclidean algorithm;
- k = 2: subexponential (index calculus);
- k = 3: an elliptic curve;
- k > 3: no group, and the user asked why.

Then make a very dynamic infographic in the style of Alan Becker. The documentation bundle is:
- memory, journal and plan files;
- an Obsidian vault;
- a Jupyter Book;
- compilable artifacts;
- a local git repository and a private GitHub repository.

### The mathematics, verified in code

- **Groups and genus.** The genus is (k − 1)(k − 2)/2. A group law on the curve exists ⇔ g ≤ 1 ⇔ k ≤ 3. For k ≥ 4 there are three arguments:
  - Bézout: a line through two points leaves k − 2 candidates for the third;
  - Hurwitz: Aut is finite (6k² ≤ 84(g − 1));
  - the group variety would need a trivial tangent bundle.
- **The Fermat cubic.**
  - Chord law R = bP − aQ, with −(x, y) = (y, x) and O = (1 : −1 : 0).
  - Isomorphic to y² = x³ − 432.
  - Gauss's point count; 9 | #E for p ≡ 1 (mod 3); supersingular for p ≡ 2 (mod 3).
  - Over the secp256k1 field it is secp256k1's quadratic twist.
  - A named toy curve, Fermat-255, was found.
- **The Fermat quartic.** Point counts confirm J ~ E₁ × E₁ × E₃ for every p < 1000.
- **A fixed bug.** The first Hessian addition formula recursed forever. It was replaced by the chord-and-tangent construction; 116 tests pass.

### The infographic

- The hero is an original character: a black-ink stick figure with a vermilion scarf.
- Every frame is a pure function of t. That makes it scrubbable and gives hash chapters and `?t=` jumps.
- It was render-tested in headless Chrome at 1280 px and 360 px. Fixed along the way:
  - stamp collisions;
  - a finale legend that ran into the curve;
  - a root-finder tolerance that showed P and Q as extra hits;
  - impact points;
  - the chip row hiding the active chapter.
- A scripted sweep seeks every 0.1 s at both widths: 961 frames each, 0 errors.

### The documentation

- The vault, and the book with its LaTeX note, were written by two agents.
- Their reviews produced precision fixes to FACTS.md:
  - the NFS constant is credited to Schirokauer 1993;
  - the ρ constants were corrected;
  - L_{p²}[1/3] for p ≡ 3 (mod 4);
  - the quintic wording;
  - the twist order of Fermat-255;
  - unit caveats.
- Sage turned out to be unavailable (the launcher exists, the app is missing). An independent PARI/GP cross-check passes 18/18.

### The 2026 twist

The user pointed to ePrint 2026/3020. Sources read:
- the ePrint 2026/3020 abstract (the PDF refused automated access);
- the Akshima et al. preprint, v1.0, pp. 1–7;
- the README of Kaarelson's repository.

What these sources claim (as the preprints present them):
- **The trigger.** Claimed refutations of ETH in October 2026: OpenAI; Claude (Anthropic) independently; Mazor–Pass.
- **The first ECDLP claim.** Akshima et al. (v0.1 dated 28 Oct 2026) claim ECDLP over F_p in expected time 2^{O(b/(log b)^{1/4})}.
- **More claims.** Kaarelson claims p^{2/m+o(1)}. Liu–Zhang–Ren claim a deterministic 2^{O(b/√(log log b))}, conditional on OpenAI's construction.
- **The authors' own crossover estimate.** About 2^{2^{10^{15}}}, so it has no effect on deployed curves.

My first pass had "corrected" the user's draft to "only exponential attacks". That reflected the literature up to mid-2026 and is superseded. What changed:
- FACTS.md now has a dated status section.
- The infographic has a final chapter, "2026 twist":
  - a meteor marked 2^{o(b)} hits the cubic;
  - the curve turns blue;
  - stamps say SUBEXPONENTIAL?! and ON PAPER;
  - the hero shrugs at the crossover;
  - a shadow figure stands for the attacks nobody has published.

### Published

- The infographic artifact, v1 to v4: https://claude.ai/artifact/DFUdLH4LKAERCFzVFiEWtD (private).
- The git history begins with this state; the GitHub repository is private.

### The public page (/fermat)

The user wants the page on their homesite under /fermat, and asked whether the page should name its inspiration.
- **Credit.** It is not a legal requirement: a style is not protected, and nothing of Alan Becker's was copied. It is still the
  honest and usual thing to do, since the brief named him. The footer now does four things:
  - says the style is inspired by his stick-figure animations;
  - links his channel;
  - says the character and the scenes are original;
  - says the page is not affiliated with or endorsed by him.

  His name stays out of the title, the description and the share card.
- **No third-party requests.**
  - Loading Google Fonts sends every visitor's IP address to Google, which LG München I found unlawful without consent (January 2022).
  - The fonts are now self-hosted, with their OFL licences.
  - `scripts/fetch_fonts.py` keeps every subset that covers a character the page uses.
- **Share card.** `og.png` (1200 × 630) is the page's own frame at t = 86.6, rendered by `scripts/make_og.py`. The Open Graph and
  canonical tags point at https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/.
- **Public wording.**
  - The link to the private repository is gone, since visitors would get a 404.
  - A dated status line says the 2026 results are unrefereed claims.
  - The lede now says square-root attacks were the best known "against well-chosen curves".
- **Fixes from the two agents' reports.**
  - The Euclid unit is "bit operations" in FACTS.md, the book, the note and the vault.
  - The caption no longer suggests that Kaarelson came after Akshima et al.
  - The PARI twist-order check now verifies the exponents (still 18/18).
  - The corner label has a halo.
- **Bundle.**
  - `make site` builds `dist/fermat/` and `dist/fermat.zip`, 22 files.
  - Checked over a local HTTP server at 1280 px, and in real 360 px iframes, because headless Chrome on macOS will not make a window narrower than 500 px.
  - All checks pass, the book builds, and the PDF has 12 pages.
- The artifact was republished as v4. The upload itself is the user's step.

### The repository goes public

The user's answers:
- make the repository public;
- add an AI-assistance line to the page;
- the address https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/ is right.

Asked separately, the user chose the license: MIT for code, CC BY 4.0 for text and figures.
- **Audit before publishing.** I checked the whole git history and found:
  - no secrets;
  - no personal email (only the GitHub no-reply address and Anthropic's co-author address);
  - no local paths;
  - no notebooks with stored outputs;
  - no paths inside the PDF.
- **Licenses.**
  - `LICENSE`: MIT, © 2026 Bartosz Naskręcki.
  - `LICENSE-CC-BY-4.0.txt`: the official legal code.
  - `pyproject.toml` declares MIT (PEP 639, setuptools ≥ 77).
  - The fonts keep their OFL.
- **Links.**
  - The page links the repository again, and its script names and "Verified by" lines link to the files on GitHub.
  - The README, the book, the note and the vault point to the public page instead of the private artifact.
- **Credits.** The page and the README say the project was made with the help of Claude, an AI model by Anthropic.
- **Published.** The artifact was republished as v5. The repository was made public, with a description and the page as its homepage.

### Live at /fermat

With the user's approval, the bundle was uploaded into `fermat/` in the web root by rsync over SSH. The 22 files
match the build checksum for checksum.
- **A short delay.** The web server is a different host that reads the home directories over NFS. The new folder
  answered 404 for a few minutes, then 200.
- **Checks.** Every asset is served with a sensible type; `.woff2` has none, which browsers accept. A live render
  in headless Chrome matches the local one.
- **Repeat uploads.** `make deploy` repeats the upload. Its target sits in the untracked `.deploy.mk`, so the login
  host stays out of the public repository.

### Video for X

`scripts/export_video.py` (`make video`) renders the animation frame by frame through `window.__stage.seek(t)` in
headless Chrome.
- **Size.** The stage is pinned at 800 × 450 CSS px with device pixel ratio 2.4, which gives 1920 × 1080 with the
  desktop proportions. The DPR cap of 2 in `stage.js` is lifted for the export only.
- **Encoding.** Each frame goes as a PNG into ffmpeg: H.264 High, 60 fps, BT.709 tags, CRF 18, `+faststart`, no audio.
- **Cards.**
  - The cold open starts on empty graph paper, a poor first frame for a feed. So a title card, drawn over that same
    blank frame, opens the video.
  - An end card with the page's address closes it.
- **Result.** `dist/fermat-curve-fight.mp4`: 6082 frames, 101.4 s, 38 MB (about 3.2 Mbit/s), rendered in four minutes.
  - It meets X's limits: at most 140 s, 512 MB, 60 fps and 1920 × 1200.
  - Impact flashes: 12, each at most 5 frames long, never more than 2 in any one second; the guideline allows 3.
