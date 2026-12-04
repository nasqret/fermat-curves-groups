---
tags: [concept, automorphism, cm, k3]
aliases: ["omega automorphism", "omega map", "CM by Eisenstein integers", "j = 0", "Aut(E,O) = Z/6"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# CM by $\mathbb{Z}[\omega]$ and the $\omega$-automorphism

**The map.** For $p \equiv 1 \pmod 3$ let $\omega \in \mathbb{F}_p$ be a primitive cube root of unity. On the
[[k=3 Fermat cubic]]
$$ [\omega] : (x, y) \mapsto (\omega x, \omega y), \qquad (X : Y : Z) \mapsto (\omega X : \omega Y : Z) = (X : Y : \omega^2 Z). $$
It preserves $x^3 + y^3 = 1$ and fixes $O = (1 : -1 : 0)$, hence is a **group automorphism of order 3**. It
commutes with negation $(x, y) \mapsto (y, x)$ ([[Negation as reflection]]); together they generate
$$ \mathrm{Aut}(E, O) \cong \mathbb{Z}/6 . $$
In the [[Weierstrass model]] $y^2 = x^3 - 432$ the same map is $(x, y) \mapsto (\omega^2 x, y)$.

**CM.** $j = 0$, and $\mathrm{End}(E) \supseteq \mathbb{Z}[\omega]$ (Eisenstein integers), $[\omega]^2 + [\omega] + 1 = 0$.
For $p \equiv 1 \pmod 3$ the curve is ordinary with CM by $\mathbb{Z}[\omega]$; for $p \equiv 2 \pmod 3$ the map is
only defined over $\mathbb{F}_{p^2}$ and the curve is [[Supersingular curve|supersingular]].
On a subgroup of prime order $q$ the map acts as multiplication by an eigenvalue $\lambda$ with
$\lambda^2 + \lambda + 1 \equiv 0 \pmod q$.

> [!note] Link to point counting (classical, not machine-checked)
> Frobenius is an element $\pi \in \mathbb{Z}[\omega]$ of norm $p$ with trace $-A$, where $4p = A^2 + 27B^2$ — this is
> the content of [[Gauss count for the Fermat cubic]] ([[Ireland-Rosen]], Jacobi sums; [[Weil 1949]]).

**Two consequences** (both from `FACTS.md`):
1. **Attack side**: walking on $\mathbb{Z}/6$-classes takes $\approx\sqrt{\pi n/12}$ steps, a $\sqrt 6$ speed-up over
   plain ρ — still exponential ([[Automorphism speed-up of rho]]).
2. **Defence side**: GLV-style fast scalar multiplication ([[GLV scalar multiplication]]).

secp256k1 has the same $j = 0$ structure; over its field the Fermat cubic is its quadratic twist
([[secp256k1 twist]], [[Twists]]).

**Code.** `src/fermatgroups/curves.py::FermatCubic.omega_map`, `primitive_cube_root`.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms` (asserts
`omega_map(P + Q) == omega_map(P) + omega_map(Q)` for random triples, $p = 7, 13, 31$),
`tests/test_groups.py::test_cube_roots_of_unity` ($p = 2^{255} + 1625$).

**See also** (notes linking here): [[Infographic]]

[[Silverman AEC]] · [[00 Map of Content]]
