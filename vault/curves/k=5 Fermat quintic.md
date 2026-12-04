---
tags: [curve, genus-6, k5, no-group]
aliases: ["Fermat quintic", "k=5", "C_5", "x^5 + y^5 = 1"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# $k = 5$: the Fermat quintic $x^5 + y^5 = 1$

Genus $g = 6$ ([[Genus]]). No group law on the curve; the [[Jacobian]] $J(C_5)$ is an abelian variety of dimension 6.

## Bézout: three candidates
A line meets $C_5$ in 5 points over $\overline{\mathbb{F}}_p$ ([[Bezout theorem]]); after $P, Q$ there remain
**3 candidates** for a third point. Over $\mathbb{R}$, a real line $y = mx + c$ meets the real quintic in at most
3 points (`FACTS.md`): $g(x) = x^5 + (mx + c)^5 - 1$ has $g'(x) = 5x^4 + 5m(mx + c)^4$ with at most 2 real zeros, so
$g$ has at most 3 real roots (Rolle). For $m < 0$, $g' = 0$ means $x = \pm\lvert m\rvert^{1/4}(mx + c)$ — two linear
equations; for $m \ge 0$ there is at most one zero; the asymptote $y = -x$ gives $g \equiv -1$; vertical lines meet
the curve once.

## Why there is no group
[[Genus criterion for group laws]]: over $\mathbb{C}$, $\lvert\mathrm{Aut}(C_5)\rvert = 150 \le 420 = 84(g-1)$
([[Hurwitz bound]]) — finitely many automorphisms, whereas a group law would supply infinitely many translations.

## Point counts (from `facts/facts.json`)
- If $p \not\equiv 1 \pmod 5$, then $x \mapsto x^5$ is a bijection of $\mathbb{F}_p$, so the affine curve has as
  many points as $u + v = 1$, namely $p$, plus one point at infinity: $\#C_5(\mathbb{F}_p) = p + 1$. Every such
  entry with $p \ne 5$ in `orders_small_p` agrees.
- For $p \equiv 1 \pmod 5$ the listed deviations $\#C_5(\mathbb{F}_p) - (p + 1)$ are
  $3, 33, -27, 3, -57, -87$ for $p = 11, 31, 41, 61, 71, 101$ — all within the [[Hasse bound]] $12\sqrt p$.
- $p = 5$ is excluded: for $p = k = 5$ the curve degenerates to $(X + Y - Z)^5$, and
  `orders_small_p["5"]["k5_projective"]` is `null` (`FACTS.md`; [[Fermat family]]).

> [!warning] Sketch: how $J(C_5)$ decomposes
> Not established in this repo. Classical CM theory of Fermat Jacobians suggests $J(C_5)$ is isogenous over
> $\overline{\mathbb{Q}}$ to the cube of a simple abelian surface with CM by $\mathbb{Q}(\zeta_5)$ (the Jacobian of
> $y^2 = x^5 + 1$), i.e. **no elliptic factors** — unlike [[k=4 Fermat quartic]]. The deviations above being
> divisible by 3 is consistent with a cube, but proves nothing. Tracked in [[Open questions]].

**Code** (all functions: [[Code map]]). `src/fermatgroups/counting.py::projective_count`, `automorphism_bound`, `line_hits`.

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` ($g = 6$; $(150, 420)$),
`scripts/verify_facts.py` (`genus`, `aut_vs_hurwitz`, `orders_small_p`). The real-line bound is not machine-checked.

**See also** (notes linking here): [[Index calculus in higher genus]] · [[Supersingular curve]]

Previous: [[k=4 Fermat quartic]] · Finale: [[Infographic]] · [[00 Map of Content]]
