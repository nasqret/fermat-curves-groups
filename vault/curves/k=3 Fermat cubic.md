---
tags: [curve, genus-1, k3, elliptic]
aliases: ["Fermat cubic", "k=3", "C_3", "X^3 + Y^3 = Z^3", "x^3 + y^3 = 1"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve); § Status of k = 3 (as of 4 December 2026)"
---

# $k = 3$: the Fermat cubic $X^3 + Y^3 = Z^3$

Genus 1 ([[Genus]]): the whole projective curve is a group, an elliptic curve once the base point is chosen.
In the [[Fermat family]] it is the **last curve that is a group** and the **first where, until 2026, no
subexponential DLP algorithm was known** (2026 preprints claim one: [[The 2026 twist]]).

## Geometry of the group law
- **Identity** $O = (1 : -1 : 0)$, a flex at infinity; both real branches run into it along $y = -x$
  ([[Point at infinity]]).
- **Negation** $-(x, y) = (y, x)$: reflection in the line $y = x$ ([[Negation as reflection]]).
- **Chord-and-tangent**: $P + Q + R = O$ iff $P, Q, R$ are collinear ([[Chord-and-tangent law]]). On the line
  $\lambda P + \mu Q$ the cubic restricts to $3\lambda\mu(\lambda a + \mu b)$ with
  $a = X_1^2X_2 + Y_1^2Y_2 - Z_1^2Z_2$, $b = X_1X_2^2 + Y_1Y_2^2 - Z_1Z_2^2$, so
  $$ R = bP - aQ, \qquad P + Q = -R. $$
- **Flexes = 3-torsion**: the nine flexes are $XYZ = 0$ on the curve; all are rational iff $p \equiv 1 \pmod 3$
  ([[Flexes and 3-torsion]]).
- It is the Hessian curve with parameter $d = 0$ after $Z \mapsto -Z$ ([[Hessian form]]).

## Models and symmetries
- [[Weierstrass model]]: $x = 12Z/(X + Y)$, $y = 36(X - Y)/(X + Y)$ gives $y^2 = x^3 - 432$, $j = 0$.
- For $p \equiv 1 \pmod 3$: $(x, y) \mapsto (\omega x, \omega y)$, $\omega^3 = 1$, is a group automorphism of order 3;
  with negation it generates $\mathrm{Aut}(E, O) \cong \mathbb{Z}/6$, and $E$ has CM by $\mathbb{Z}[\omega]$
  ([[CM and the omega automorphism]]).

## Group order
- $p \equiv 2 \pmod 3$: $\#E(\mathbb{F}_p) = p + 1$, **supersingular** ([[Supersingular curve]]),
  embedding degree 2 ⇒ [[MOV and Frey-Rueck]] moves the DLP into $\mathbb{F}_{p^2}^{*}$ (subexponential).
- $p \equiv 1 \pmod 3$: $\#E(\mathbb{F}_p) = p + 1 + A$, $4p = A^2 + 27B^2$, $A \equiv 1 \pmod 3$
  ([[Gauss count for the Fermat cubic]]); affine count $p - 2 + A$; $9 \mid \#E$.

| $p$ | 7 | 13 | 19 | 31 | 37 | 43 | 61 | 67 | 73 |
|---|---|---|---|---|---|---|---|---|---|
| $\#E(\mathbb{F}_p)$ | 9 | 9 | 27 | 36 | 27 | 36 | 63 | 63 | 81 |

Over $\mathbb{Q}$: $E(\mathbb{Q}) = \{O, (1, 0), (0, 1)\} \cong \mathbb{Z}/3$, rank 0 — Euler's case $n = 3$ of
FLT ([[Rational points of the Fermat cubic]]).

## Cryptographic verdict
- **Classical picture** (refereed literature up to 2025): generic DLP by [[Pollard rho]], $\approx\sqrt{\pi n/2}$
  steps (plain walk), $\sqrt{\pi n/4}$ (negation map), $\sqrt{\pi n/12}$ (all of $\mathrm{Aut}(E, O)$) —
  **exponential**. Measured toy runs: $q$ = 16…29 bits, 624 … 22 932 steps, ≤ 0.2 s.
- **2026 claims** (unrefereed preprints, not verified in this repo; [[The 2026 twist]]): expected time
  $2^{O(b/(\log b)^{1/4})}$ over $b$-bit prime fields, any cofactor ([[Akshima et al 2026]]); $p^{2/m + o(1)}$ for every
  fixed $m$ ([[Kaarelson 2026]]); deterministic $2^{O(b/\sqrt{\log\log b})}$ for prime-order curves, conditional
  ([[Liu Zhang Ren 2026]]; the Fermat cubic is never of prime order). By the authors' own estimates ρ still wins at
  every practical size: subexponential on paper.
- **Use $p \equiv 1 \pmod 3$ only** (the $p \equiv 2$ case is MOV-weak), with $\#E/9$ prime.
- [[Anomalous curves|Anomalous]] never: $\#E = p + 1$ or $9 \mid \#E$ rule out $\#E = p$.
- The order-6 automorphism group costs a factor $\sqrt 6$ in ρ ([[Automorphism speed-up of rho]]) and buys
  fast scalar multiplication ([[GLV scalar multiplication]]).
- Named parameters: [[Fermat-255]] (toy), and over the secp256k1 prime the cubic is exactly the quadratic twist of
  secp256k1 ([[secp256k1 twist]], [[Twists]]).

## The real picture used in the animation
$P = (-0.15, 1.0011)$, $Q = (0.95, 0.5225)$, third point $R = (-1.3793, 1.5360)$,
$P + Q = -R = (1.5360, -1.3793)$ — see the "k=3" scene of the [[Infographic]].

**Code** (all functions: [[Code map]]). `src/fermatgroups/curves.py::FermatCubic` — `third_point`, `add`, `neg`, `mul`, `omega_map`, `points`,
`identity`; `src/fermatgroups/curves.py::primitive_cube_root`; `src/fermatgroups/dlp.py::pollard_rho`, `random_point`.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms`,
`tests/test_groups.py::test_collinear_points_sum_to_identity`,
`tests/test_groups.py::test_cubic_matches_weierstrass`, `tests/test_groups.py::test_closed_form_orders`,
`tests/test_groups.py::test_pollard_rho_small`; `scripts/verify_facts.py` (`orders_small_p`, `secp256k1`, `fermat255`).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 1–6 (model, $E(\mathbb{Q})$, Gauss's count and $9 \mid \#E$ below 1000, the small table, the animation's $R$).

**See also** (notes linking here): [[Algebraic group]] · [[Bezout theorem]] · [[Discrete logarithm problem]] · [[Embedding degree]] · [[Genus criterion for group laws]] · [[Hasse bound]] · [[Hurwitz bound]]

Previous: [[k=2 Circle]] · Next: [[k=4 Fermat quartic]] · [[00 Map of Content]]
