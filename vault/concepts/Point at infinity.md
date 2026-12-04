---
tags: [concept, geometry, k3]
aliases: ["(1:-1:0)", "identity O", "O = (1 : -1 : 0)", "points at infinity"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# The point at infinity $(1 : -1 : 0)$

The points at infinity of $X^k + Y^k = Z^k$ satisfy $X^k = -Y^k$, i.e. $(t : 1 : 0)$ with $t^k = -1$
([[Fermat family]]). For odd $k$ this always includes $(1 : -1 : 0)$.

**$k = 1$.** $(1 : -1 : 0)$ is the only point at infinity of $X + Y = Z$; removing it leaves $\mathbb{G}_a$
([[k=1 Line]]).

**$k = 2$.** The points at infinity are $(1 : \pm i : 0)$, rational iff $-1$ is a square, i.e.
$p \equiv 1 \pmod 4$. Removing them leaves the split or non-split [[Torus]] ([[k=2 Circle]]).

**$k = 3$.** $O = (1 : -1 : 0)$ is the identity of the [[k=3 Fermat cubic]]:
- the tangent there is $X + Y = 0$, which meets the curve only at $O$ (triple contact): **$O$ is a flex**
  ([[Flexes and 3-torsion]]), which is what makes the [[Chord-and-tangent law]] take the simple form
  $P + Q + R = O \iff$ collinear;
- in the affine picture both real branches run into $O$ along the asymptote $y = -x$;
- the line through an affine $P = (x, y)$ and $O$ has slope $-1$ and meets the curve again at $(y, x)$, so
  $-P = (y, x)$ ([[Negation as reflection]]);
- for $p \equiv 1 \pmod 3$ there are two more points at infinity, $(-\omega : 1 : 0)$ and $(-\omega^2 : 1 : 0)$,
  which are 3-torsion points; the [[Weierstrass model]] sends them to the points with $x = 0$.

**Code.** `src/fermatgroups/curves.py::FermatCubic.identity` (normalised to $(-1 : 1 : 0)$ by `norm`, the same
projective point), `FermatCubic.points` (adds the points with $X^3 = -Y^3$);
`src/fermatgroups/counting.py::infinity_count`.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms` ($P + O = P$, $P + (-P) = O$),
`tests/test_groups.py::test_closed_form_orders` (projective counts include the points at infinity).

**See also** (notes linking here): [[Gauss count for the Fermat cubic]] · [[Hessian form]] · [[Infographic]]

[[Glossary]] · [[00 Map of Content]]
