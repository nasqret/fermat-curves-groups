---
tags: [theorem, automorphism, higher-genus]
aliases: ["Hurwitz bound", "84(g-1)", "Hurwitz automorphism theorem", "Hermitian curve"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Hurwitz bound — and its failure (but finiteness) in characteristic $p$

**Theorem (Hurwitz).** A smooth projective curve of genus $g \ge 2$ over $\mathbb{C}$ (any field of characteristic 0)
has
$$ \lvert\mathrm{Aut}(C)\rvert \le 84(g - 1). $$
**In every characteristic** $\mathrm{Aut}(C)$ is still **finite** for $g \ge 2$ — which is all the
[[Genus criterion for group laws]] needs.

**Fermat curves** ($k \ge 4$, over $\mathbb{C}$): $\mathrm{Aut}(C_k) \cong (\mathbb{Z}/k)^2 \rtimes S_3$, of order $6k^2$.

| $k$ | $g$ | $6k^2$ | $84(g-1)$ |
|---|---|---|---|
| 4 | 3 | 96 | 168 |
| 5 | 6 | 150 | 420 |
| 6 | 10 | 216 | 756 |

(168 is attained by the Klein quartic, not by the [[k=4 Fermat quartic]].)

**Failure of the bound in characteristic $p$.** $x^{q+1} + y^{q+1} = 1$ over $\mathbb{F}_{q^2}$ is the **Hermitian
curve**, with $\mathrm{Aut} = \mathrm{PGU}(3, q)$ — far larger than $84(g-1)$ for large $q$, yet finite.

> [!warning] Sketch: a Fermat curve in the ladder is Hermitian
> With $q = 3$: the [[k=4 Fermat quartic]] in characteristic 3 is the Hermitian curve over $\mathbb{F}_9$, and
> $\lvert\mathrm{PGU}(3,3)\rvert = q^3(q^3+1)(q^2-1) = 6048 > 168 = 84(g-1)$. With $q = 2$ the
> [[k=3 Fermat cubic]] in characteristic 2 is Hermitian too (genus 1, so Hurwitz does not apply). Derived here,
> not checked by repo code.

**Why this kills group laws.** A group acts on itself by translations — infinitely many over $\overline{\mathbb{F}}_p$ —
so a curve with finite $\mathrm{Aut}$ cannot be a group ([[Algebraic group]]).

**Cryptographic side remark.** Automorphisms of a curve (or of its [[Jacobian]]) give ρ only a constant speed-up,
$\sqrt{\lvert \mathrm{Aut} \rvert}$-type ([[Automorphism speed-up of rho]]) — finiteness keeps that harmless.

**Code.** `src/fermatgroups/counting.py::automorphism_bound` (returns $(6k^2, 84(g-1))$).

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` (`automorphism_bound(4) == (96, 168)`,
`automorphism_bound(5) == (150, 420)`); `scripts/verify_facts.py` (`aut_vs_hurwitz`, including $(216, 756)$ for
$k = 6$). The theorem is cited, not machine-checked.

**See also** (notes linking here): [[Faltings and FLT]] · [[Genus]] · [[Infographic]] · [[k=5 Fermat quintic]]

[[Fermat family]] · [[00 Map of Content]]
