---
tags: [moc]
aliases: ["MOC", "Map of Content", "Home"]
status: verified
source: "FACTS.md § Thesis (user's, refined); § Status of k = 3 (as of 4 December 2026)"
---

# Fermat curves as cryptographic groups — Map of Content

> [!abstract] Thesis
> The Fermat family $C_k : x^k + y^k = 1$ (projective $X^k + Y^k = Z^k$, smooth for $p \nmid k$) has genus
> $g = (k-1)(k-2)/2 = 0, 0, 1, 3, 6, 10$ for $k = 1, \dots, 6$.
> A curve can carry an **algebraic group law only if $g \le 1$**, and $g \le 1 \iff k \le 3$.
> So in this family elliptic curves are the *last* curves that are groups, and the *first* where, until 2026, no
> subexponential DLP algorithm was known. **"Elliptic curves are inevitable."**
>
> **Status of $k = 3$ (as of 4 December 2026).** Classical picture (refereed literature up to 2025): the best known
> generic DLP algorithms on elliptic curves were exponential. 2026 preprints claim subexponential ECDLP over prime fields,
> e.g. $2^{O(b/(\log b)^{1/4})}$ for $b$-bit fields. They are unrefereed and not verified in this repo, and by their own
> estimates ρ still wins at every practical size. See [[The 2026 twist]].

Source of truth: `FACTS.md` and `facts/facts.json` in the repository root (outside this vault).
If a note disagrees with `FACTS.md`, `FACTS.md` wins. Visual overview: [[Fermat family.canvas]].

## The genus ladder

| $k$ | curve | genus | group | best known DLP attack | verdict |
|---|---|---|---|---|---|
| 1 | [[k=1 Line]] | 0 | $\mathbb{G}_a$, order $p$ | [[Extended Euclid attack]], $O(\log^2 p)$ | broken: one extended Euclid |
| 2 | [[k=2 Circle]] | 0 | [[Torus]]: $\mathbb{G}_m$ or norm-one torus, order $p \mp 1$ | [[Index calculus and NFS]], $L_p[1/3, (64/9)^{1/3}]$ (split), $L_{p^2}[1/3]$ (non-split) | subexponential: 128-bit security needs a 3072-bit $p$ |
| 3 | [[k=3 Fermat cubic]] | 1 | elliptic curve $y^2 = x^3 - 432$, $j = 0$ | classical: [[Pollard rho]], $\sqrt{\pi n/2}$ plain, $\sqrt{\pi n/4}$ with negation; [[MOV and Frey-Rueck]] if $p \equiv 2 \pmod 3$. Claimed in 2026 (unrefereed): $2^{O(b/(\log b)^{1/4})}$, see [[The 2026 twist]] | exponential at every practical size for $p \equiv 1 \pmod 3$: the sweet spot; subexponential on paper (2026 claims) |
| 4 | [[k=4 Fermat quartic]] | 3 | none on the curve; [[Jacobian]] $J(C_4) \sim E_1 \times E_1 \times E_3$ | DLP in $J$ reduces to the $E_i$; generic genus 3: $\tilde O(q)$ ([[Index calculus in higher genus]]) | no group law; the Jacobian splits into elliptic curves |
| 5 | [[k=5 Fermat quintic]] | 6 | none on the curve; $J(C_5)$ has dimension 6 | not analysed in this repo | no group law |
| 6 | (no note) | 10 | none on the curve | — | — |

The $k = 3$ row separates the classical picture (refereed literature up to 2025) from the 2026 claims, as `FACTS.md`
does. Attack costs in numbers: [[Attack cost table]]. The ladder's hinge: [[Genus criterion for group laws]].

## Everything in the vault

**Curves** — [[Fermat family]] · [[k=1 Line]] · [[k=2 Circle]] · [[k=3 Fermat cubic]] · [[k=4 Fermat quartic]] ·
[[k=5 Fermat quintic]] · [[Weierstrass model]] · [[Fermat-255]] · [[secp256k1 twist]]

**Concepts** — [[Genus]] · [[Bezout theorem]] · [[Chord-and-tangent law]] · [[Point at infinity]] ·
[[Negation as reflection]] · [[Flexes and 3-torsion]] · [[CM and the omega automorphism]] · [[Algebraic group]] ·
[[Torus]] · [[Jacobian]] · [[Supersingular curve]] · [[Embedding degree]] · [[Twists]] · [[Hasse bound]] ·
[[Discrete logarithm problem]] · [[Hessian form]] · [[The 2026 twist]] · [[Exponential Time Hypothesis]] ·
[[Boolean tensor contraction]]

**Theorems** — [[Genus criterion for group laws]] · [[Hurwitz bound]] · [[Gauss count for the Fermat cubic]] ·
[[Kani-Rosen splitting of the Fermat quartic]] · [[Faltings and FLT]] · [[Rational points of the Fermat cubic]]

**Attacks** — [[Extended Euclid attack]] · [[Index calculus and NFS]] · [[Pollard rho]] · [[MOV and Frey-Rueck]] ·
[[Anomalous curves]] · [[Index calculus in higher genus]] · [[Automorphism speed-up of rho]] ·
[[GLV scalar multiplication]] · [[Attack cost table]]

**Project** — [[Infographic]] · [[Code map]] · [[Open questions]] · [[Glossary]] · [[Journal]] · [[Plan]]

**References** — [[Silverman AEC]] · [[Ireland-Rosen]] · [[Weil 1949]] · [[Kani-Rosen 1989]] ·
[[Menezes-Okamoto-Vanstone 1993]] · [[Frey-Rueck 1994]] · [[Pollard 1978]] · [[Teske 1998]] · [[Gordon 1993]] · [[Schirokauer 1993]] ·
[[Diem-Thome 2008]] · [[Gaudry-Thome-Theriault-Diem 2007]] · [[Gallant-Lambert-Vanstone 2001]] ·
[[Smart 2001 Hessian]] · [[Joye-Quisquater 2001]] · [[Smart 1999 trace one]] · [[SEC 2]] · [[NIST SP 800-57]] ·
[[SafeCurves]] · 2026 preprints (unrefereed): [[Akshima et al 2026]] · [[Kaarelson 2026]] · [[Liu Zhang Ren 2026]]

## Reading paths

### 5-minute path
1. [[Fermat family]]: one equation, five behaviours.
2. [[Genus]], then [[Genus criterion for group laws]]: why only $k \le 3$ can be groups.
3. [[k=3 Fermat cubic]]: the last group in the family, and why it is the cryptographic sweet spot at every practical
   size; then [[The 2026 twist]] for what changed, on paper, in 2026.
4. [[Attack cost table]]: 16 vs 46.7 vs 126 bits of work at 256-bit $p$.
5. [[Infographic]]: the same story as an animation.

### Crypto path
1. [[Discrete logarithm problem]], then [[k=1 Line]] → [[Extended Euclid attack]].
2. [[k=2 Circle]] → [[Torus]] → [[Index calculus and NFS]].
3. [[k=3 Fermat cubic]] → [[Pollard rho]] → [[Automorphism speed-up of rho]] → [[GLV scalar multiplication]].
4. The trapdoors: [[Supersingular curve]] → [[Embedding degree]] → [[MOV and Frey-Rueck]]; [[Anomalous curves]].
5. Concrete parameters: [[Fermat-255]], [[secp256k1 twist]], [[Twists]].
6. Beyond genus 1: [[Jacobian]] → [[Kani-Rosen splitting of the Fermat quartic]] → [[Index calculus in higher genus]].
7. Costs and gaps: [[Attack cost table]], [[Open questions]].
8. The 2026 claims (unrefereed): [[The 2026 twist]] → [[Exponential Time Hypothesis]] → [[Boolean tensor contraction]]
   → [[Akshima et al 2026]], [[Kaarelson 2026]], [[Liu Zhang Ren 2026]].

### Algebraic-geometry path
1. [[Fermat family]] → [[Genus]] → [[Bezout theorem]] → [[Point at infinity]].
2. The cubic's geometry: [[Chord-and-tangent law]] → [[Negation as reflection]] → [[Flexes and 3-torsion]] →
   [[Hessian form]] → [[Weierstrass model]] → [[CM and the omega automorphism]].
3. Counting: [[Gauss count for the Fermat cubic]] → [[Hasse bound]] → [[Supersingular curve]].
4. Why groups stop: [[Algebraic group]] → [[Genus criterion for group laws]] → [[Hurwitz bound]].
5. What survives: [[Jacobian]] → [[Kani-Rosen splitting of the Fermat quartic]].
6. Over $\mathbb{Q}$: [[Rational points of the Fermat cubic]] → [[Faltings and FLT]].

## Conventions

- **Frontmatter**: `tags` (one type tag — `curve`, `concept`, `theorem`, `attack`, `project`, `ref` — plus topical
  tags), `aliases`, `status`, `source` (the `FACTS.md` section the note relies on).
- **status: verified** — the note's core claims are stated in `FACTS.md` and, where marked, checked by code.
  **status: sketch** — the note contains material not established by the repo; the unsure part is named in a
  `[!warning]` callout. Inside a verified note, any extra remark not backed by `FACTS.md` sits in such a callout too.
- **2026 notes.** For the 2026 preprints, `status: verified` means only that the note matches what `FACTS.md` records
  from a source that was actually read (Akshima et al. pp. 1–7, the ePrint 2026/3020 abstract, the Kaarelson README).
  It never means the mathematics was checked. Notes that rest on documents not read here (the OpenAI announcement, the
  Claude and Mazor–Pass refutations) are `sketch`.
- **Verified by** lines name a pytest node (`tests/test_groups.py::test_name`), `scripts/verify_facts.py` (which
  writes `facts/facts.json`), `scripts/verify_pari.gp` (an independent PARI/GP check of 18 claims), or say plainly
  that the statement is not machine-checked.
- Code is referenced in backticks, e.g. `src/fermatgroups/curves.py::FermatCubic.third_point`, because Obsidian
  cannot link outside the vault. Map of all functions: [[Code map]].
- Notation follows `FACTS.md`: $C_k$, $\#E(\mathbb{F}_p)$, $A$ with $4p = A^2 + 27B^2$, $A \equiv 1 \pmod 3$,
  $O = (1 : -1 : 0)$, $\omega^3 = 1$, $q$ for a large prime subgroup order, $L_p[\alpha, c]$.

## Outside the vault

- `infographic/index.html` — animated infographic, see [[Infographic]]. Published as a private artifact,
  "Fermat Curve Fight": https://claude.ai/artifact/DFUdLH4LKAERCFzVFiEWtD
- `src/fermatgroups/` — implementation, see [[Code map]].
- `tests/test_groups.py` (116 tests), `scripts/verify_facts.py` → `facts/facts.json`, `facts/fermat255.txt`.
- `JOURNAL.md`, `PLAN.md` — project-wide journal and plan (the vault's own: [[Journal]], [[Plan]]).
- `scripts/verify_pari.gp` — independent PARI/GP cross-check of 18 claims: `gp -q scripts/verify_pari.gp` prints
  `ALL OK (18/18)` ([[Code map]]).
