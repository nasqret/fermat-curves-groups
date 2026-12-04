---
tags: [theorem, arithmetic, rational-points, k3]
aliases: ["E(Q) = Z/3", "Euler n=3", "FLT for n = 3", "Mordell-Weil group of the Fermat cubic"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# $E(\mathbb{Q}) \cong \mathbb{Z}/3$: Euler's case $n = 3$ of FLT

**Statement.** For the [[k=3 Fermat cubic]] over $\mathbb{Q}$:
$$ E(\mathbb{Q}) = \{\,O = (1 : -1 : 0),\ (1, 0),\ (0, 1)\,\} \cong \mathbb{Z}/3, \qquad \text{rank } 0. $$
This is **equivalent** to Euler's case $n = 3$ of Fermat's Last Theorem: a non-trivial solution of
$a^3 + b^3 = c^3$ would be a fourth rational point.

**Structure.** All three points are flexes ([[Flexes and 3-torsion]]), so they are 3-torsion; $-(1, 0) = (0, 1)$ by
[[Negation as reflection]]. In the [[Weierstrass model]] $y^2 = x^3 - 432$ they are $O$ and $(12, \pm 36)$.

**Contrast with $\mathbb{F}_p$.** Over $\mathbb{F}_p$ ($p \equiv 1 \pmod 3$) all nine flexes become rational and
$E(\mathbb{F}_p)$ is large ($\approx p$ points, [[Gauss count for the Fermat cubic]]) — the cryptographic group. The
three rational points survive reduction as a subgroup of $E[3]$.

**Wider context.** [[Faltings and FLT]] — for $k \ge 4$ (genus $\ge 2$) finiteness is Faltings, and triviality is
Wiles.

**Verified by:** the Python code works only over $\mathbb{F}_p$, so the pytest suite does not check this.

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 2: the torsion subgroup has order 3 and the rank is 0
(PARI's upper bound for the rank is 0), on the model $y^2 = x^3 - 432$, which has the same minimal model as
$x^3 + y^3 = 1$ (claim 1).

**See also** (notes linking here): [[Infographic]]

[[Silverman AEC]] · [[00 Map of Content]]
