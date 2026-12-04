---
tags: [theorem, group-variety, central]
aliases: ["genus ≤ 1 criterion", "group law only if g <= 1", "no group law in genus >= 2", "elliptic curves are inevitable"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Theorem: a curve carries an algebraic group law only if $g \le 1$

**Statement.** Let $C$ be a smooth curve over a perfect field $K$ (e.g. $\mathbb{F}_p$) and $\overline C$ its smooth
projective model. If $C$ is an [[Algebraic group]], then $g(\overline C) \le 1$. More precisely:
- $g = 0$: the group is $\mathbb{G}_a$ or a one-dimensional [[Torus]] — the affine curve is $\mathbb{P}^1$ minus 1 or 2
  points (minus a conjugate pair, for the non-split torus);
- $g = 1$: the whole projective curve is the group — an elliptic curve once a point is chosen.

For the [[Fermat family]], $g = (k-1)(k-2)/2 \le 1 \iff k \le 3$.

**Proof sketch 1 (automorphisms).** If $C$ (over $\overline K$) were a group, the translations $x \mapsto x + a$,
$a \in C(\overline K)$, would be infinitely many automorphisms of $C$, extending to $\overline C$. But a curve of
genus $g \ge 2$ has a finite automorphism group: $\lvert\mathrm{Aut}\rvert \le 84(g-1)$ in characteristic 0
([[Hurwitz bound]]), and finite in every characteristic. Hence $g \le 1$.

**Proof sketch 2 (tangent bundle).** A group variety has trivial tangent bundle (translate a tangent vector at the
identity). For a complete curve this gives $\deg K = 2g - 2 = 0$, so $g = 1$. One-dimensional *affine* groups are
forms of $\mathbb{G}_a$, $\mathbb{G}_m$, of genus 0.

**Fermat numbers.** Over $\mathbb{C}$, $\lvert\mathrm{Aut}(C_k)\rvert = 6k^2$ for $k \ge 4$: $96 \le 168$ ($k = 4$),
$150 \le 420$ ($k = 5$), $216 \le 756$ ($k = 6$).

**The heuristic shadow.** [[Bezout theorem]]: the chord through two points leaves $k - 2$ candidates, exactly one
only for $k = 3$. Bézout explains why *the obvious construction* fails; this theorem shows *every* algebraic
construction fails.

**What replaces the group.** The [[Jacobian]] $J(C_k)$ — for $k = 4$ isogenous to a product of elliptic curves
([[Kani-Rosen splitting of the Fermat quartic]]).

**Cryptographic reading** ("elliptic curves are inevitable"): in this family elliptic curves are the *last* curves
that are groups and the *first* where, until 2026, no subexponential DLP algorithm was known ([[k=3 Fermat cubic]],
[[Attack cost table]]). 2026 preprints claim one, on paper ([[The 2026 twist]]); the theorem itself is untouched.

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` (genus values and the Fermat automorphism counts vs.
Hurwitz); the theorem itself is cited, not machine-checked.

**See also** (notes linking here): [[Faltings and FLT]] · [[Genus]] · [[Open questions]] · [[k=4 Fermat quartic]] · [[k=5 Fermat quintic]]

[[Silverman AEC]] · [[Infographic]] (finale) · [[00 Map of Content]]
