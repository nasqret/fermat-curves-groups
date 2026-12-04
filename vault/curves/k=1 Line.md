---
tags: [curve, genus-0, k1]
aliases: ["line x+y=1", "k=1", "C_1", "additive group curve"]
status: verified
source: "FACTS.md § k = 1 — the line x + y = 1"
---

# $k = 1$: the line $x + y = 1$

Part of the [[Fermat family]]; genus 0 ([[Genus]]).

**Curve.** Projectively $X + Y = Z$, a copy of $\mathbb{P}^1$. Its only [[Point at infinity]] is $(1 : -1 : 0)$;
removing it leaves the affine line, and the group is $\mathbb{G}_a$ ([[Algebraic group]]).

**Group law.** Identity $(0, 1)$,
$$ (x_1, y_1) + (x_2, y_2) = (x_1 + x_2,\ y_1 + y_2 - 1). $$
Writing points as $(t, 1 - t)$, addition is addition of $t$: $(t_1, 1 - t_1) + (t_2, 1 - t_2) = (t_1 + t_2, 1 - (t_1 + t_2))$.
So $C_1 \cong (\mathbb{F}_p, +)$ and $\#C_1(\mathbb{F}_p) = p$.

**Geometry.** [[Bezout theorem]] is degenerate here (a line meets a line once), so there is no chord
construction; the law is simply translation along the line.

**DLP.** If $Q = nP$ then $t_Q = n\,t_P$, hence
$$ n = t_Q \cdot t_P^{-1} \bmod p, $$
**one extended Euclid**, $O(\log^2 p)$ bit operations — see [[Extended Euclid attack]]. This is the
[[Discrete logarithm problem]] in $\mathbb{G}_a$: it is not hard at all. In the [[Attack cost table]] it costs
$\log_2 \approx 16$ at 256-bit $p$ and $\approx 23.2$ at 3072-bit $p$.

**Code** (all functions: [[Code map]]). `src/fermatgroups/curves.py::LineGroup` (`add`, `neg`, `mul`, `points`, `order`);
`src/fermatgroups/dlp.py::euclid_attack`; `src/fermatgroups/field.py::egcd`, `inv`.

**Verified by:** `tests/test_groups.py::test_line_is_additive` (closure on $p = 101$ and recovery of all
$n = 1, \dots, 100$ by `euclid_attack`), `tests/test_groups.py::test_closed_form_orders` ($\#C_1 = p$).

**See also** (notes linking here): [[Anomalous curves]] · [[Negation as reflection]]

Next rung: [[k=2 Circle]] · Scene "k=1" of the [[Infographic]] · [[00 Map of Content]]
