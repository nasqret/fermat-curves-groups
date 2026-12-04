---
tags: [theorem, point-counting, k3]
aliases: ["Gauss count", "4p = A^2 + 27B^2", "Gauss's theorem on x^3 + y^3 = 1", "gauss_A"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Gauss's count for $x^3 + y^3 = 1$ over $\mathbb{F}_p$

**Theorem (Gauss; see [[Ireland-Rosen]], ch. 8).** Let $p$ be a prime.
- If $p \equiv 2 \pmod 3$: $\#E(\mathbb{F}_p) = p + 1$ ([[Supersingular curve]]).
- If $p \equiv 1 \pmod 3$: write $4p = A^2 + 27B^2$ with $A \equiv 1 \pmod 3$ (this fixes $A$ uniquely). Then
  $$ \#\{x^3 + y^3 = 1\}_{\text{affine}} = p - 2 + A, \qquad \#E(\mathbb{F}_p) = p + 1 + A, $$
  the difference being the three points at infinity $(1 : -\omega^i : 0)$ ([[Point at infinity]]).

So the Frobenius trace is $t = -A$; the [[Hasse bound]] is automatic from $A^2 \le 4p$, and $9 \mid p + 1 + A$
([[Flexes and 3-torsion]]).

**Worked values** ($p \equiv 1 \pmod 3$):

| $p$ | $A$ | $\#E$ |
|---|---|---|
| 7 | 1 | 9 |
| 13 | −5 | 9 |
| 19 | 7 | 27 |

(the full table up to 73 is in [[k=3 Fermat cubic]]).

**Why it is true (outline).** The number of solutions is a sum of Jacobi sums $J(\chi^a, \chi^b)$ for a cubic
character $\chi$; $J(\chi, \chi) \in \mathbb{Z}[\omega]$ has norm $p$, and the normalisation
$J(\chi,\chi) \equiv -1 \pmod 3$ singles out $A$ ([[Ireland-Rosen]], [[Weil 1949]]). In modern language the Frobenius
is an element of $\mathbb{Z}[\omega]$ ([[CM and the omega automorphism]]).

**Computation.** $A$ is found by Cornacchia: solve $p = x^2 + 3y^2$, then among the three representations
$4p = u^2 + 3v^2$ obtained from it pick the one with $3 \mid v$, and fix the sign so that $A \equiv 1 \pmod 3$.

**Large instances.** [[Fermat-255]]: $A = -405841478616665963260866640447260934325$. Over the secp256k1 prime,
$A$ equals the secp256k1 trace $t$ ([[secp256k1 twist]]).

**Code.** `src/fermatgroups/field.py::gauss_A`, `cornacchia`; `src/fermatgroups/counting.py::closed_form_group_order`.

**Verified by:** `tests/test_groups.py::test_closed_form_orders` (closed form = brute-force projective count for all
primes $5 \le p < 200$); `scripts/verify_facts.py` (`orders_small_p`: `k3` vs `k3_brute`).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 3 and 5, the count for all primes $5 \le p < 1000$ and the small table.

**See also** (notes linking here): [[Anomalous curves]] · [[Fermat family]] · [[Infographic]] · [[Rational points of the Fermat cubic]] · [[Twists]]

[[00 Map of Content]]
