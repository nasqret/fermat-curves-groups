---
tags: [attack, dlp, k3, automorphism, exponential]
aliases: ["sqrt 6 speed-up", "√6 speed-up", "equivalence classes in rho", "negation map", "fruitless cycles"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# The $\sqrt 6$ speed-up of ρ from automorphisms

**Claim** (`FACTS.md`). For $p \equiv 1 \pmod 3$ the [[k=3 Fermat cubic]] has $j = 0$ and
$\mathrm{Aut}(E, O) = \langle -1, [\omega] \rangle \cong \mathbb{Z}/6$ ([[CM and the omega automorphism]]). Walking on
classes under this group gives $\approx \sqrt{\pi n/12}$ steps: a $\sqrt 6$ speed-up over plain [[Pollard rho]]
($\sqrt{\pi n/2}$) and $\sqrt 3$ over ρ with negation ($\sqrt{\pi n/4}$) — **still exponential**.

**Mechanism.** On the order-$q$ subgroup, $\psi \in \mathrm{Aut}(E, O)$ acts as multiplication by a sixth root of
unity $\lambda_\psi \in (\mathbb{Z}/q)^{*}$. Walk on equivalence classes $[X] = \{\psi(X)\}$ (size 6 for $X \ne O$) using
a canonical representative (e.g. the smallest coordinate among the six). If $X = aP + bQ$ then
$\psi(X) = \lambda_\psi aP + \lambda_\psi bQ$, so the bookkeeping survives. The class space has $\approx q/6$ elements,
so the expected collision time drops by $\sqrt 6$:
$$ \sqrt{\pi q/2}\ \ (\text{plain})\ \longrightarrow\ \sqrt{\pi q/4}\ \ (\pm,\ \text{as in FACTS.md})\ \longrightarrow\ \sqrt{\pi q/12}\ \ (\mathbb{Z}/6). $$
Relative to the $\sqrt{\pi n/4}$ figure used in the [[Attack cost table]], the extra gain is $\sqrt 3$
(`FACTS.md`), about 0.8 bits (derived).

> [!note] Practical caveat (standard, not repo-checked)
> Walks on classes suffer **fruitless cycles** (short cycles that never yield a collision), which must be detected
> and escaped; done well, the speed-up is close to the full $\sqrt{\lvert \mathrm{Aut} \rvert}$. Literature beyond
> `FACTS.md`: Wiener–Zuccherato (1998), Duursma–Gaudry–Morain (1999).

**Interpretation.** Extra structure is a double-edged sword with a fixed exchange rate: CM by $\mathbb{Z}[\omega]$
costs the defender $\log_2\sqrt 6 \approx 1.3$ bits of ρ-security and buys fast scalar multiplication
([[GLV scalar multiplication]]). secp256k1 makes the same trade ([[secp256k1 twist]]). The [[Hurwitz bound]] keeps such
gains bounded on any curve of genus $\ge 2$, too.

**Code.** Not implemented: `src/fermatgroups/dlp.py::pollard_rho` walks on points, not classes;
`src/fermatgroups/curves.py::FermatCubic.omega_map`, `FermatCubic.neg` supply the two generators.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms` (both maps are group automorphisms); the speed-up
itself is not measured in the repo ([[Open questions]]).

**See also** (notes linking here): [[Discrete logarithm problem]] · [[Fermat-255]] · [[Negation as reflection]] · [[The 2026 twist]]

[[Teske 1998]] · [[00 Map of Content]]
