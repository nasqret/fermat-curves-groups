---
tags: [concept, geometry]
aliases: ["genus", "degree-genus formula", "plane curve genus"]
status: verified
source: "FACTS.md § Thesis (user's, refined)"
---

# Genus

For a smooth projective curve $C$ over an algebraically closed field, the genus $g = \dim H^0(C, \Omega^1)$; the
canonical divisor has degree $2g - 2$. For a **smooth plane curve of degree $k$** (Plücker / adjunction):
$$ g = \frac{(k-1)(k-2)}{2}. $$
For the [[Fermat family]] $X^k + Y^k = Z^k$ (smooth when $p \nmid k$):

| $k$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| $g$ | 0 | 0 | 1 | 3 | 6 | 10 | 15 |

**Why genus is the right invariant here.**
- $g = 0$: $C \cong \mathbb{P}^1$ over $\overline{\mathbb{F}}_p$; a group can only live on $\mathbb{P}^1$ minus 1 or
  2 points: $\mathbb{G}_a$ ([[k=1 Line]]) or a [[Torus]] ([[k=2 Circle]]).
- $g = 1$: the whole projective curve is a group once a point is chosen ([[k=3 Fermat cubic]]).
- $g \ge 2$: no group law at all ([[Genus criterion for group laws]], [[Hurwitz bound]]); the group attached to $C$
  is its [[Jacobian]], of dimension $g$ ([[k=4 Fermat quartic]], [[k=5 Fermat quintic]]).
- $g$ controls point counts: $\lvert \#C(\mathbb{F}_p) - (p+1) \rvert \le 2g\sqrt p$ ([[Hasse bound]]).
- $g$ controls attacks: for Jacobians of genus $\ge 3$ index calculus beats ρ ([[Index calculus in higher genus]]).

**Code.** `src/fermatgroups/counting.py::genus`.

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` (asserts $[0, 0, 1, 3, 6, 10]$ for $k = 1..6$);
`scripts/verify_facts.py` (`genus` for $k = 1..7$ in `facts/facts.json`).

**See also** (notes linking here): [[Bezout theorem]] · [[Infographic]] · [[Open questions]]

[[Silverman AEC]] · [[Glossary]] · [[00 Map of Content]]
