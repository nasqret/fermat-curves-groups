---
tags: [curve, genus-1, k3, parameters, twist]
aliases: ["secp256k1 twist connection", "Fermat cubic over the secp256k1 field", "twist of secp256k1"]
status: verified
source: "FACTS.md § secp256k1 connection (verified)"
---

# The Fermat cubic is the quadratic twist of secp256k1

Let $p = 2^{256} - 2^{32} - 977$ (the secp256k1 prime, [[SEC 2]]). Note $p \equiv 1 \pmod 3$.

- secp256k1: $y^2 = x^3 + 7$, $\#E = n$ (prime), trace $t = p + 1 - n = 432420386565659656852420866390673177327$.
- The [[k=3 Fermat cubic]] over the same field has Gauss parameter $A = t$, hence
  $$ \#\mathrm{Fermat}(\mathbb{F}_p) = p + 1 + t. $$
  So $n + \#\mathrm{Fermat} = 2p + 2$: **it is exactly the quadratic twist of secp256k1**.

**Why.** Both curves have $j = 0$; in the [[Weierstrass model]] the Fermat cubic is $y^2 = x^3 - 432$. Two $j = 0$
curves $y^2 = x^3 + b$, $y^2 = x^3 + b'$ differ by the class of $b'/b$ in $\mathbb{F}_p^{*}/(\mathbb{F}_p^{*})^6$
([[Twists]]). Here $-432/7$ is a **cube but not a square**: writing $-432/7 = c^3$ with $c$ a non-square, the
substitution $x \mapsto cx$ exhibits the quadratic twist by $c$. Over $\overline{\mathbb{F}}_p$ the two curves are
the same curve.

**Twist order.**
$$ \#\mathrm{Fermat}(\mathbb{F}_p) = 3^2 \cdot 13^2 \cdot 3319 \cdot 22639 \cdot q_{220}, $$
$q_{220}$ a 220-bit prime — the well-known twist order of secp256k1. The factor $3^2$ is the rational 3-torsion of
the Fermat cubic ([[Flexes and 3-torsion]]).

**Why a cryptographer cares.** An $x$-only implementation of secp256k1 that skips point validation can be fed
$x$-coordinates of points on the quadratic twist — i.e. on the Fermat cubic. Points of small order (orders built
from 3, 13, 3319, 22639) leak the secret scalar modulo those orders (Pohlig–Hellman,
[[Discrete logarithm problem]]); the rest rests on a [[Pollard rho]] problem in the 220-bit factor — this is what
"twist security" measures ([[SafeCurves]]). Note that the 3-part is $\mathbb{Z}/3 \times \mathbb{Z}/3$ (full rational
3-torsion), so it contributes only a residue mod 3; the structure of the $13^2$-part is not determined here.
(Derived reasoning, not computed by the repo beyond the factorisation.)

**Code** (all functions: [[Code map]]). `src/fermatgroups/field.py::gauss_A`, `inv`, `legendre`, `is_prime`.

**Verified by:** `scripts/verify_facts.py` (section "secp256k1 and the Fermat cubic over the same field"):
`fermat_is_quadratic_twist = true`, `ratio_is_square = false`, `ratio_is_cube = true`,
`fermat_order_small_factors = {3: 2, 13: 2, 3319: 1, 22639: 1}`, `fermat_order_cofactor_bits = 220`,
`fermat_order_cofactor_prime = true` in `facts/facts.json`.

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 11–14 ($n$ prime and $t$, $p + 1 + t$, $-432/7$ a cube and not a square, the factorisation).

**See also** (notes linking here): [[Automorphism speed-up of rho]] · [[Embedding degree]] · [[Gauss count for the Fermat cubic]] · [[Hasse bound]] · [[Infographic]] · [[Liu Zhang Ren 2026]] · [[Open questions]]

[[Fermat-255]] · [[CM and the omega automorphism]] · [[00 Map of Content]]
