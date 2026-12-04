---
tags: [curve, family]
aliases: ["Fermat curves", "C_k", "x^k + y^k = 1"]
status: verified
source: "FACTS.md § Thesis (user's, refined)"
---

# The Fermat family $C_k : x^k + y^k = 1$

**Definition.** For $k \ge 1$ and a prime $p$, $C_k$ is the affine curve $x^k + y^k = 1$ over $\mathbb{F}_p$, with
projective closure $X^k + Y^k = Z^k$. It is smooth when $p \nmid k$. By the degree–genus formula for smooth plane
curves ([[Genus]]),
$$ g(C_k) = \frac{(k-1)(k-2)}{2} = 0,\ 0,\ 1,\ 3,\ 6,\ 10 \quad (k = 1,\dots,6). $$

| $k$ | note | $g$ | group on the curve? |
|---|---|---|---|
| 1 | [[k=1 Line]] | 0 | yes: $\mathbb{G}_a$ |
| 2 | [[k=2 Circle]] | 0 | yes: a one-dimensional [[Torus]] |
| 3 | [[k=3 Fermat cubic]] | 1 | yes: the whole projective curve, an elliptic curve |
| 4 | [[k=4 Fermat quartic]] | 3 | no — the [[Jacobian]] takes over |
| 5 | [[k=5 Fermat quintic]] | 6 | no |

The dividing line is the [[Genus criterion for group laws]]: a curve carries an algebraic group law only if
$g \le 1$, and $g \le 1 \iff k \le 3$. The naive geometric reason is [[Bezout theorem]] (a line leaves $k-2$
candidates for a "third point"); the rigorous one is the [[Hurwitz bound]] (finite automorphism groups in genus $\ge 2$).

## Points at infinity
$Z = 0$ forces $X^k = -Y^k$, so the points at infinity are $(t : 1 : 0)$ with $t^k = -1$ (see
`src/fermatgroups/counting.py::infinity_count`). For every odd $k$ this includes $(1 : -1 : 0)$
([[Point at infinity]]). For $k = 1$ it is the single point removed to obtain $\mathbb{G}_a$ (whose identity is
the affine point $(0, 1)$); for $k = 3$ it is the identity $O$ of the elliptic curve.

## Point counts
Brute-force counts for all primes $5 \le p \le 113$ are in `facts/facts.json` → `orders_small_p`
(keys `k1`, `k2`, `k3`, `k4_projective`, `k5_projective`). Closed forms exist for $k \le 3$:
$\#C_1 = p$, $\#C_2^{\text{aff}} = p - (\tfrac{-1}{p})$, and [[Gauss count for the Fermat cubic]].
All entries respect the [[Hasse bound]] $\lvert \#C - (p+1) \rvert \le 2g\sqrt p$.

**Degenerate case** (`FACTS.md`): for $p = k = 5$, $X^5 + Y^5 - Z^5 = (X + Y - Z)^5$ in characteristic 5 — a
non-reduced line, not a genus-6 curve — so `orders_small_p["5"]["k5_projective"]` is `null`.

## Symmetry
Over $\mathbb{C}$, $\lvert \mathrm{Aut}(C_k) \rvert = 6k^2$ for $k \ge 4$ (coordinate scalings by $k$-th roots of
unity and permutations of $X, Y, Z$): 96 for $k = 4$, 150 for $k = 5$, 216 for $k = 6$ — always below the
[[Hurwitz bound]] 168, 420, 756.

> [!note] Coverings inside the family (standard remark, not machine-checked)
> If $d \mid k$, then $(x, y) \mapsto (x^{k/d}, y^{k/d})$ maps $C_k \to C_d$. So $C_6$ covers both the
> [[k=3 Fermat cubic]] and the [[k=2 Circle]], and $C_4$ covers the circle; this is one source of the
> elliptic factors in the [[Jacobian]]s of higher Fermat curves (see [[Open questions]]).

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` (genus list, automorphism bounds),
`tests/test_groups.py::test_closed_form_orders`, `scripts/verify_facts.py` (`genus`, `aut_vs_hurwitz`,
`orders_small_p`). Code: `src/fermatgroups/counting.py::genus`, `affine_count`, `projective_count`.

**See also** (notes linking here): [[Algebraic group]] · [[Attack cost table]] · [[Discrete logarithm problem]] · [[Faltings and FLT]] · [[Infographic]]

Overview canvas: [[Fermat family.canvas]] · Back to [[00 Map of Content]].
