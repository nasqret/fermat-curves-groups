---
tags: [concept, elliptic, twist]
aliases: ["twist", "quadratic twist", "sextic twist", "twist security"]
status: verified
source: "FACTS.md § secp256k1 connection (verified)"
---

# Twists: quadratic and sextic

A **twist** of $E/\mathbb{F}_p$ is a curve $E'/\mathbb{F}_p$ isomorphic to $E$ over $\overline{\mathbb{F}}_p$ (same
$j$-invariant) but possibly not over $\mathbb{F}_p$. Twists are classified by $H^1(\mathrm{Gal}, \mathrm{Aut}(E))$.

- **Quadratic twist** (any $j$): $E^{(c)} : cy^2 = f(x)$ for a non-square $c$; $\#E + \#E^{(c)} = 2p + 2$.
- **$j = 0$, $p \equiv 1 \pmod 3$**: $\mathrm{Aut}(E) \cong \mathbb{Z}/6$ ([[CM and the omega automorphism]]), and
  $y^2 = x^3 + b$, $y^2 = x^3 + b'$ are isomorphic iff $b'/b \in (\mathbb{F}_p^{*})^6$: **six twists**, indexed by
  $\mathbb{F}_p^{*}/(\mathbb{F}_p^{*})^6$. If $b'/b$ is a cube but not a square, the twist is quadratic; a square
  but not a cube, cubic; neither, sextic.

**The headline example** ([[secp256k1 twist]]): over $p = 2^{256} - 2^{32} - 977$, the ratio $-432/7$ is a cube and
not a square, so the [[k=3 Fermat cubic]] ($y^2 = x^3 - 432$, [[Weierstrass model]]) is **exactly the quadratic
twist of secp256k1** ($y^2 = x^3 + 7$): $\#\mathrm{Fermat} = p + 1 + t$ where $\#\mathrm{secp256k1} = p + 1 - t$.

**Twist security** ([[SafeCurves]]): implementations that use only $x$-coordinates, or skip point validation, can be
pushed onto a twist; its order should then also have a large prime factor. For secp256k1 the twist order is
$3^2 \cdot 13^2 \cdot 3319 \cdot 22639 \cdot q_{220}$.

> [!warning] Sketch: orders of the six twists (checked numerically outside the repo, not by repo tests)
> For $j = 0$, $p \equiv 1 \pmod 3$, $4p = A^2 + 27B^2$, the six twists have traces
> $$ t \in \{\pm A,\ \pm (A + 9B)/2,\ \pm (A - 9B)/2\}, $$
> i.e. Frobenius $\pi$ multiplied by the six units of $\mathbb{Z}[\omega]$. The Fermat cubic itself has trace $-A$
> ([[Gauss count for the Fermat cubic]]). This formula was confirmed by brute force for all primes
> $p \equiv 1 \pmod 3$ below 400 while building this vault (scratch script, not part of `tests/`). Applying it to
> [[Fermat-255]] would settle the remaining twist-security items in [[Open questions]] §3; that has not been done.

**Fermat-255's quadratic twist** (`FACTS.md`; checked in `scripts/verify_pari.gp`): order
$p + 1 - A = 7 \cdot 13 \cdot 103 \cdot 229 \cdot c$, $c$ composite (234 bits), so twist security is not established
([[Fermat-255]]).

**Code.** `src/fermatgroups/field.py::gauss_A`, `legendre`; `src/fermatgroups/curves.py::Weierstrass`.

**Verified by:** `scripts/verify_facts.py` (`fermat_is_quadratic_twist`, `ratio_is_square = false`,
`ratio_is_cube = true` in `facts/facts.json`).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 12, 13 and 18 (secp256k1's twist, the cube and square test, Fermat-255's quadratic twist order).

[[Silverman AEC]] · [[SEC 2]] · [[00 Map of Content]]
