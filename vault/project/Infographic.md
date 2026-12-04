---
tags: [project, infographic, animation]
aliases: ["animation", "Fermat Curve Fight", "infographic/index.html", "stick-figure animation"]
status: verified
source: "FACTS.md (all sections); checked against infographic/scenes.js, stage.js, lab.js, index.html (v2, with the 2026 twist chapter)"
---

# Infographic: "Fermat Curve Fight"

**Path:** `infographic/index.html` (repo root; open it in a browser — Obsidian cannot link outside the vault).
An animated stick-figure action cartoon on graph paper with an original character: one fighter takes on
$x^k + y^k = 1$ for $k = 1, \dots, 5$, and a final chapter brings in the 2026 claims ([[The 2026 twist]]). Colour code:
cobalt = genus 0 (in the twist also the "subexponential" colour), vermilion = genus 1, graphite = genus $\ge 2$.

**Published** as a private artifact (visible to its owner only): "Fermat Curve Fight",
https://claude.ai/artifact/DFUdLH4LKAERCFzVFiEWtD (v5: the 2026 twist chapter, self-hosted fonts, credits, a share card, links to the repository).

**Public page** (planned): https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/, built with `make site` (see `README.md`).

| file | role |
|---|---|
| `infographic/index.html` | page: stage, controls, chapter chips, live fact card; below: ladder, lab, attack race, fact cards, sources |
| `infographic/engine.js` | drawing engine: real loci of $x^k + y^k = 1$, the stick figure, effects |
| `infographic/scenes.js` | choreography: `CH` chapters, `MORPH`, `ROLL`, fighter keyframes, `CLONES`, `IMP` impacts, `STAMPS`, `CAP` captions, `SUMMARY`, camera |
| `infographic/stage.js` | renders the stage at time $t$, clock and controls, the per-chapter fact card (`CARD`), hash links, `?t=` |
| `infographic/lab.js` | genus ladder, finite-field lab, attack-race chart, fact cards |

**Navigation.** Timeline 0–96 s (`END = 96`), scrubbable, with ½× and ¼× speeds; arrow keys jump 2 s. Hash links
`#open`, `#k1`, `#k2`, `#k3`, `#k4`, `#k5`, `#finale`, `#twist` seek to a chapter (the chips set them too). The debug
parameter `?t=SECONDS` (for local files, e.g. `index.html?t=40.4`) opens the stage paused at that time. With reduced
motion the stage starts paused at $t = 44.2$, in the middle of the $k = 3$ chord construction. The timeline bar is
coloured by chapter; its last segment blends vermilion into cobalt for the twist.

## Chapters (`CH` in `scenes.js`)
Each chapter has a seek time `t` (where its chip and hash link jump) and a card-switch time `sw` (where the fact
card changes). The window runs from `sw` to the next chapter's `sw`.

| hash | chip | seek `t` | switch `sw` | window (s) |
|---|---|---|---|---|
| `#open` | Cold open | 0 | 0 | 0–5.75 |
| `#k1` | k = 1 · line | 5.1 | 5.75 | 5.75–15.8 |
| `#k2` | k = 2 · circle | 15.2 | 15.8 | 15.8–32.8 |
| `#k3` | k = 3 · cubic | 32.2 | 32.8 | 32.8–57 |
| `#k4` | k = 4 · quartic | 56.3 | 57 | 57–68.5 |
| `#k5` | k = 5 · quintic | 67.9 | 68.5 | 68.5–74.2 |
| `#finale` | Finale | 73.6 | 74.2 | 74.2–84.4 |
| `#twist` | 2026 twist | 83.9 | 84.4 | 84.4–96 |

**Chapter changes.** At each boundary the fighter uppercuts the exponent slot of the equation (impact events at
5.75, 15.8, 32.8, 57, 68.5, 74.2 s). `ROLL` turns the exponent digit k → 1 → 2 → 3 → 4 → 5, and in the finale
5 → 4 → 3 (74.2, 74.55 s). `MORPH` changes the curve with an elastic ease: 1 → 2 (15.8–17.3), 2 → 3 (32.8–34.6),
3 → 4 (57–58.5), 4 → 5 (68.5–69.8), and 5 → 3 smoothly (74.2–75.9). Shapes at non-integer $k$ in between are
"only for the eye"; every integer $k$ is exact. There is no curve before 6 s. The 2026 twist changes no exponent: the
curve stays the cubic, and a meteor's impact (85.2 s) takes the place of the uppercut.

## What each chapter shows (captions `CAP`, stamps `STAMPS`)

**Cold open, 0–5.75 s.** "xᵏ + yᵏ = 1 over a finite field F_p" (0.3–2.1), "which exponents give a group for
cryptography?" (2.1–5.6). Card: genus $(k-1)(k-2)/2 = 0, 0, 1, 3, 6$. → [[Fermat family]], [[Genus]].

**$k = 1$, 5.75–15.8 s.** "the line x + y = 1, genus 0" (7.1–8.1). "adding points = sliding along the line"
(8.1–10.3): $O = (0, 1)$, $P = (0.45, 0.55)$, $Q = (0.85, 0.15)$; the vector $O \to Q$ is carried to $P$, giving
$P + Q = (1.3, -0.3)$. The law (10.3–11.0). "discrete log: given P and nP, find n" (11.0–12.0) on a toy instance:
$p = 101$, $P = (7, 95)$, $nP = (57, 45)$. The fighter slices it: $n = 57 \cdot 7^{-1} = 57 \cdot 29 \equiv 37 \pmod{101}$.
"n = t_Q · t_P⁻¹ mod p: one extended Euclid" (12.0–13.7); stamp TRIVIAL (12.4–13.6); "trivial. Push the
exponent." (13.7–15.8). → [[k=1 Line]],
[[Extended Euclid attack]].

**$k = 2$, 15.8–32.8 s.** "the circle, genus 0" (16.0–19.0); "points of the circle are rotations" (19.2–21.8;
the circle spins like a wheel). "P + Q: the line through O parallel to PQ" (22.0–25.0) with $O = (1, 0)$, $P$ at 35°,
$Q$ at 75° and $P + Q$ at 110°; then "angles add" (25.0–26.7). "(x, y) ↦ x + iy: the circle sits inside F_p* or
F_p²*" (26.7–28.2). "index calculus: factor over small primes" (28.2–29.9): the primes 2…37 rain down and crack the
circle (27.35–29.33 s). Stamp SUBEXPONENTIAL (29.6–31.5); "128-bit security needs p ≈ 3072 bits" (29.9–32.6).
→ [[k=2 Circle]], [[Torus]], [[Index calculus and NFS]], [[NIST SP 800-57]].

**$k = 3$, 32.8–57 s.** "the circle bursts open" (32.8–36.0). "genus 1: both arms meet at one point O at
infinity" (36.0–37.8), with the dashed asymptote $y = -x$. "throw a line through P and Q" (37.8–40.4) with
$P = (-0.15, 1.0011)$, $Q = (0.95, 0.5225)$. "it meets the cubic exactly once more: 3 = 2 + 1" (40.4–41.2): $R =
(-1.3793, 1.5360)$ appears at 40.35, with the stamp "3 = 2 + 1". "negation is the mirror: −(x, y) = (y, x)"
(41.2–42.7; the mirror $y = x$ is drawn). "P + Q + R = O, so P + Q = −R = (y_R, x_R)" (42.7–44.9): $R$ is kicked across the
mirror to $P + Q = (1.5360, -1.3793)$ (43.8 s).
"no field to divide in: Euclid bounces off" (45.0–46.8; the sword breaks). "no small primes for points: index
calculus bounces off" (46.9–48.8; primes bounce off the curve). "Pollard ρ: about √n random steps" (49.0–52.0): the
fighter runs a ρ-shaped path, a tail into a loop (49.2–51.95 s). "256-bit curve: about 2¹²⁶ steps. Exponential."
(52.0–53.5; stamp EXPONENTIAL). "only with p ≡ 1 (mod 3): for p ≡ 2 the cubic is supersingular" (53.5–55.5);
"more exponent, more security?" (55.5–57.0). The card's verdict is "EXPONENTIAL?": its attack row adds "2026
preprints claim 2ᵒ⁽ᵇ⁾, see the 2026 twist", and its note says "Exponential at every practical size".
→ [[k=3 Fermat cubic]], [[Point at infinity]],
[[Chord-and-tangent law]], [[Negation as reflection]], [[Pollard rho]], [[Attack cost table]], [[Supersingular curve]],
[[MOV and Frey-Rueck]].

**$k = 4$, 57–68.5 s.** "the curve closes up, genus 3" (57.2–59.4). "a line through P and Q" (59.4–61.0): a
javelin through two points of the squircle at polar angles 208° and 322°. "has two more points R₁, R₂ (here
complex)" (61.0–62.6), shown as a ghost pair. "Bézout: 4 = 2 + 2. No canonical third point, no group law"
(62.6–64.4): two clones fight over the candidates (61.8–63.6), stamp "WHICH ONE?!". "genus (k − 1)(k − 2)/2 = 3
holes" (64.4–66.3): the curve inflates into a surface and three holes are punched in. "genus ≥ 2: only 96
symmetries, a group needs one per point" (66.3–68.4); stamp NO GROUP. The card adds
$J(C_4) \sim E_1 \times E_1 \times E_3$ and $\tilde O(q)$ index calculus for plane quartics. → [[k=4 Fermat quartic]],
[[Bezout theorem]], [[Genus criterion for group laws]], [[Hurwitz bound]],
[[Kani-Rosen splitting of the Fermat quartic]], [[Index calculus in higher genus]].

**$k = 5$, 68.5–74.2 s.** "k = 5: genus 6" (68.6–70.8). "two points in, three candidates out" (70.8–72.2): the
line through $P = (-1.2, 1.2839)$ and $Q = (-0.45, 1.0037)$ has one real third hit $R_1 \approx (0.9957, 0.4636)$
(71.85 s) and a complex pair $R_2, R_3$ (72.1 s). That is the real maximum of 3 hits ([[k=5 Fermat quintic]]). Three
clones appear (72.3–73.3), stamp "THREE?!". "the group survives only in the Jacobian" (72.2–73.9); the genus
legend shows "k = 5: g = 6". → [[k=5 Fermat quintic]], [[Jacobian]].

**Finale, 74.2–84.4 s.** The exponent rolls back to 3: "back to the only exponent that works" (73.9–76.0), "k = 3:
the elliptic curve" (76.0–77.2); a flag "g = 1" is planted on the cubic (76.6). Summary lines at 77.2 / 78.2 / 79.2 s,
faded out over 84.2–84.5:
- genus 0: "a field in disguise, Euclid or index calculus";
- genus 1: "the curve is the group, only √n attacks";
- genus ≥ 2: "no group law on the curve, only the Jacobian".

Then "genus ≤ 1 ⇔ k ≤ 3, and genus 1 is the hard one" (80.5–84.35) and the stamp "THE CUBIC SURVIVES" (80.6–84.45),
with the fighter in a victory pose. Card: verdict "ONLY THE CUBIC"; genus 1 gets "√n attacks in practice", and the
note says "Until 2026 no subexponential algorithm was known for generic elliptic curves; the fast cases were special:
supersingular (MOV), anomalous (Smart). Then came the twist." → [[Genus criterion for group laws]],
[[Algebraic group]], [[MOV and Frey-Rueck]], [[Anomalous curves]].

**2026 twist, 84.4–96 s** (`#twist`). The claims of [[The 2026 twist]], staged as an ambush. Everything shown is the
authors' claims, not checked here.
- **Meteor, 84.45–85.2 s.** A meteor labelled $2^{o(b)}$ falls from the upper right and hits the cubic at 85.2 s at
  $(0.55, 0.941)$, that is $(0.55, (1 - 0.55^3)^{1/3})$: inverted flash, big shake. The "g = 1" flag is gone; the
  fighter, who looked up at 84.65, is thrown back to $x = -1.05$ (lands at 86.0).
- **The colour turns, 85.2–88.6 s.** The cubic changes from vermilion to cobalt, the "subexponential" colour, spreading
  outward from the impact.
- **Stamps:** PLOT TWIST (85.35–86.9), SUBEXPONENTIAL?! (87.0–89.6), ON PAPER (90.0–91.9).
- **Captions:** "October 2026: claimed refutations of ETH" (84.45–86.0); "late 2026: ECDLP in time 2ᵒ⁽ᵇ⁾ (Akshima et
  al.)" (86.0–88.0); "more claims: Kaarelson; deterministic (ePrint 2026/3020)" (88.0–90.0); "genus 1 joins the
  subexponential club, on paper" (90.0–92.0); "it beats ρ only past about 2^(2^(10¹⁵)): no real key" (92.0–93.6);
  "and attacks nobody has published? Unknown, by definition" (93.6–96).
- **The fighter** watches (88.1), shakes its head (88.9–89.65), shrugs (92.3–93.3) and takes a guard pose from 94.0.
  From 93.35 a dark figure fades in near the right edge, flickering, with red eyes and a "?" above it: the undisclosed
  attacks.
- **Card "2026"** (tag "plot twist · unrefereed preprints", verdict "SUBEXPONENTIAL, ON PAPER"). Rows: Spark (claimed
  refutations of ETH, October 2026: OpenAI, under review; Claude (Anthropic), independently); ECDLP (Akshima et al.,
  expected $2^{O(b/(\log b)^{1/4})}$ on $b$-bit prime fields); More (Kaarelson $p^{2/m+o(1)}$; Liu–Zhang–Ren
  deterministic $p^{o(1)}$, conditional); Practice (crossover with ρ near group orders $2^{2^{10^{15}}}$). Note: "Claims
  of the authors, not checked here. Attacks that stay undisclosed are unknowable by definition."

Every caption and card row agrees with `FACTS.md` § Status of $k = 3$. → [[Exponential Time Hypothesis]],
[[Boolean tensor contraction]], [[Akshima et al 2026]], [[Kaarelson 2026]], [[Liu Zhang Ren 2026]].
**Tested** (reported with v2, not repeated for this note): a scripted sweep seeks every 0.1 s over 0–96 s at 1280 px
and 360 px width, 961 frames each, 0 errors.

## Below the stage (`lab.js`)
- **Genus ladder**: five rungs with genus, group, point count, attack and verdict (as in [[00 Map of Content]]). The
  $k = 3$ rung reads "Pollard ρ: about √n (2026 preprints: 2ᵒ⁽ᵇ⁾, on paper)", verdict "EXPONENTIAL?".
- **Finite-field lab**: choose $k \in \{1, \dots, 5\}$ and $p$ among 24 primes $7 \dots 103$ (labelled by $p \bmod 3$ and
  $p \bmod 4$; default $k = 3$, $p = 31$), plot $C_k(\mathbb{F}_p)$ and pick two points.
  - $k = 1$: $P + Q$, and Euclid reading $n$ off $x$.
  - $k = 2$: the line through $O = (1, 0)$ parallel to $PQ$.
  - $k = 3$: the third point $R$, reflected in $y = x$.
  - $k \ge 4$: Bézout's count ($k$ points over the closure, $k - 2$ remain, how many rational).

  "Walk multiples" ($k \le 3$) lists multiples of $P$ and the group order. The lab mirrors
  `src/fermatgroups/counting.py::line_hits` and `src/fermatgroups/curves.py::FermatCubic.third_point`.
- **Attack race**: $\log_2$ cost against bits of $p$: Euclid $2\log_2 b$, NFS with the 1.923 formula, ρ. NIST SP
  800-57 dots at (256, 128) and (3072, 128) ([[Attack cost table]], [[NIST SP 800-57]]). The 2026 bounds are not
  drawn: the caption says their constants are unknown and their crossover with ρ lies far beyond the chart.
- **Fact cards** ("What the cubic hides"): [[secp256k1 twist]], the supersingular trap ([[Supersingular curve]]), Aut
  $= \mathbb{Z}/6$ and $9 \mid \#E$ ([[CM and the omega automorphism]], [[Flexes and 3-torsion]]), [[Fermat-255]],
  $E(\mathbb{Q}) \cong \mathbb{Z}/3$ ([[Rational points of the Fermat cubic]]), the quartic splitting, and "2026: the wall
  cracks, on paper" ([[The 2026 twist]]), whose source line reads "unrefereed preprints, not checked here (FACTS.md)".

> [!warning] Simplifications in the infographic (not changed; `FACTS.md` is more precise)
> - The race chart's ρ curve is $b/2$ (that is, $\sqrt p$). This is about 1.8 bits above the `facts.json` ρ column,
>   $\sqrt{\pi q/4}$ with $q \approx p/9$ (126.2 at 256 bits). The chart is labelled indicative.
> - The finale's summary line "genus 1: the curve is the group, only √n attacks" states the classical picture; the
>   twist chapter that follows qualifies it, as `FACTS.md` does.
> - `stage.js` honours `?t=` for any URL; nothing restricts it to local files.

**Verified by:** times and texts read from the v2 files — `infographic/scenes.js` (`CH`, `MORPH`, `ROLL`, `CAP`,
`STAMPS`, `IMP`, `SUMMARY`, `TWIST`, the fighter's keyframes), `infographic/stage.js` (`CARD`, hash handling, `?t=`,
speeds and arrow keys, the meteor, the shadow figure, the summary fade), `infographic/lab.js` and
`infographic/index.html` (timeline gradient, race caption, lede) — then checked against `FACTS.md`. The scene numbers
not in `FACTS.md` were recomputed while writing this note:
- the toy run: $7 + 95 \equiv 57 + 45 \equiv 1$, $7 \cdot 29 \equiv 1$, $37 \cdot 7 \equiv 57 \pmod{101}$;
- the $k = 5$ hits (one real third point and a complex pair);
- the $k = 4$ hits (a complex pair);
- the meteor's impact point $(0.55, 0.9411)$ on the real cubic.

The third point $R$ and $P + Q$ of the $k = 3$ scene are also checked by `scripts/verify_pari.gp` (claim 6).

The animation itself is not tested.

**See also** (notes linking here): [[Diem-Thome 2008]] · [[Gauss count for the Fermat cubic]] · [[Gordon 1993]] · [[Ireland-Rosen]] · [[Kani-Rosen 1989]] · [[Menezes-Okamoto-Vanstone 1993]] · [[Open questions]] · [[Pollard 1978]] · [[SEC 2]] · [[Silverman AEC]] · [[Teske 1998]] · [[Weil 1949]]

[[Code map]] · [[00 Map of Content]]
