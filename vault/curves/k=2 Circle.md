---
tags: [curve, genus-0, k2, torus]
aliases: ["circle x^2+y^2=1", "k=2", "C_2", "unit circle group"]
status: verified
source: "FACTS.md § k = 2 — the circle x² + y² = 1"
---

# $k = 2$: the circle $x^2 + y^2 = 1$

Part of the [[Fermat family]]; genus 0 ([[Genus]]). The group is a one-dimensional [[Torus]].

**Group law.** Identity $(1, 0)$; points add like angles:
$$ (x_1, y_1)\cdot(x_2, y_2) = (x_1x_2 - y_1y_2,\ x_1y_2 + x_2y_1). $$
*Geometric form:* $P + Q$ is the second intersection of the circle with the line through $O = (1, 0)$
parallel to $PQ$ (tangent direction if $P = Q$). A conic meets a line in 2 points, so after $P, Q$ there is no
"third point" ([[Bezout theorem]]); the parallel line through $O$ replaces it.

**Order.** Affine: $\#C_2(\mathbb{F}_p) = p - \left(\tfrac{-1}{p}\right)$, i.e. $p - 1$ if $p \equiv 1 \pmod 4$ and
$p + 1$ if $p \equiv 3 \pmod 4$. The projective conic $X^2 + Y^2 = Z^2$ has $p + 1$ points; it has 2 points at
infinity iff $-1$ is a square.

**It is a torus inside a finite field.**
- $p \equiv 1 \pmod 4$: $(x, y) \mapsto x + iy$ with $i^2 = -1$ in $\mathbb{F}_p$ is an isomorphism onto
  $\mathbb{F}_p^{*}$ (split torus $\mathbb{G}_m$).
- $p \equiv 3 \pmod 4$: $(x, y) \mapsto x + iy \in \mathbb{F}_{p^2} = \mathbb{F}_p[i]$ has image the norm-one
  subgroup of order $p + 1$ (non-split torus).

**DLP.** Transfer to the finite field, then [[Index calculus and NFS]] — **subexponential** (`FACTS.md`):
- split case $p \equiv 1 \pmod 4$: the log lives in $\mathbb{F}_p^{*}$, cost
  $L_p[1/3, (64/9)^{1/3}] \approx \exp\!\big(1.923 (\ln p)^{1/3} (\ln\ln p)^{2/3}\big)$, with the constant from
  [[Schirokauer 1993]] ([[Gordon 1993]] had $3^{2/3} \approx 2.08$);
- non-split case $p \equiv 3 \pmod 4$: the log lives in $\mathbb{F}_{p^2}^{*}$, cost $L_{p^2}[1/3]$ (NFS variants for
  $\mathbb{F}_{p^2}$).

The repo implements and tests the split case only (`index_calculus`). 128-bit security needs $p \approx 3072$ bits
([[NIST SP 800-57]]). Cost figures (split case): [[Attack cost table]] (46.7 bits of work at 256-bit $p$, 138.7 at
3072-bit $p$, indicative, no $o(1)$).

**Measured** (`FACTS.md`, not recomputed by `verify_facts.py`): index calculus on the circle for $p = 4q + 1$ of
28/32/36 bits with a factor base of 35 primes takes 0.02 / 0.09 / 0.41 s.

**Code** (all functions: [[Code map]]). `src/fermatgroups/curves.py::CircleGroup` (`add`, `neg`, `mul`, `points`, `order`, `to_field`);
`src/fermatgroups/dlp.py::circle_to_field`, `index_calculus`, `find_circle_test_prime`.

**Verified by:** `tests/test_groups.py::test_circle` (closure, order, and multiplicativity of `to_field` for
$p \equiv 1 \pmod 4$), `tests/test_groups.py::test_index_calculus_breaks_circle`,
`tests/test_groups.py::test_closed_form_orders`.

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 7, the affine count for all primes $3 \le p < 1000$.

**See also** (notes linking here): [[Algebraic group]] · [[Chord-and-tangent law]] · [[Discrete logarithm problem]] · [[Embedding degree]] · [[Extended Euclid attack]] · [[Kani-Rosen splitting of the Fermat quartic]] · [[Liu Zhang Ren 2026]] · [[MOV and Frey-Rueck]] · [[Negation as reflection]] · [[Point at infinity]]

Previous: [[k=1 Line]] · Next: [[k=3 Fermat cubic]] · [[Infographic]] · [[00 Map of Content]]
