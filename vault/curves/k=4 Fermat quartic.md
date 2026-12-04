---
tags: [curve, genus-3, k4, no-group]
aliases: ["Fermat quartic", "k=4", "C_4", "squircle", "x^4 + y^4 = 1"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# $k = 4$: the Fermat quartic $x^4 + y^4 = 1$

Genus $g = 3$ ([[Genus]]). **No group law on the curve**; the group that survives is the [[Jacobian]], and for
this curve it splits into elliptic curves again.

## Why the chord construction fails
By [[Bezout theorem]] a line meets a degree-4 curve in 4 points over $\overline{\mathbb{F}}_p$ (with multiplicity).
Two given points leave **2 candidates** for "the third point": no well-defined binary operation.
- Over $\mathbb{R}$ the extra candidates may be complex: the real squircle $x^4 + y^4 = 1$ is convex, so a real
  line meets it in at most 2 real points.
- Over $\mathbb{F}_{13}$ the line $x = 0$ meets the quartic in the 4 rational points $(0,1), (0,5), (0,8), (0,12)$.

The rigorous obstruction is the [[Genus criterion for group laws]]: $\mathrm{Aut}$ of a genus-$\ge 2$ curve is
finite ([[Hurwitz bound]]: $\lvert\mathrm{Aut}(C_4)\rvert = 96 \le 168$ over $\mathbb{C}$), while a group would
act on itself by infinitely many translations.

## What survives: the Jacobian
[[Kani-Rosen splitting of the Fermat quartic]]: with the Klein group $\{(\pm x, \pm y)\}$,
$$ J(C_4) \sim E_1 \times E_1 \times E_3, \qquad E_1 : w^2 = 1 - x^4, \quad E_3 : w^2 = 2m - 2m^3, $$
both with $j = 1728$. Checked through $\#C_4(\mathbb{F}_p) = p + 1 - (2a_1 + a_3)$ for every prime $5 \le p \le 397$.
Consequence: the DLP in $J(C_4)(\mathbb{F}_p)$ reduces to DLPs on the $E_i$ of size $\approx p$. Even for a
*generic* genus-3 plane quartic, index calculus runs in $\tilde O(q)$ against ρ's $q^{3/2}$
([[Index calculus in higher genus]]).

> [!note] Observation from the data (consistent with standard theory, not a separate test)
> In `facts/facts.json`, $\#C_4(\mathbb{F}_p) = p + 1$ for every $p \equiv 3 \pmod 4$ listed ($7 \le p \le 107$).
> This matches the splitting: curves with $j = 1728$ are supersingular for $p \equiv 3 \pmod 4$
> ([[Supersingular curve]]), so $a_1 = a_3 = 0$.

> [!warning] Sketch: characteristic 3
> Since $4 = 3 + 1$, over $\mathbb{F}_9$ the quartic is the Hermitian curve with $q = 3$; its automorphism group
> over $\overline{\mathbb{F}}_3$ is $\mathrm{PGU}(3, 3)$, of order $q^3(q^3+1)(q^2-1) = 6048 > 168$ — the
> characteristic-$p$ failure of the [[Hurwitz bound]] mentioned in `FACTS.md`, realised by this very curve.
> Derived here, not checked by repo code.

**Code** (all functions: [[Code map]]). `src/fermatgroups/counting.py::quartic_jacobian_check`, `hyperelliptic_count`, `line_hits`,
`projective_count`, `automorphism_bound`.

**Verified by:** `tests/test_groups.py::test_quartic_jacobian_splits` (primes 5…199),
`tests/test_groups.py::test_genus_and_bezout` (4 hits over $\mathbb{F}_{13}$; $(96, 168)$),
`scripts/verify_facts.py` (`quartic_kani_rosen_ok_up_to_397`, `orders_small_p`).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 8–10 (the splitting count below 1000, $j = 1728$, the four hits over $\mathbb{F}_{13}$).

**See also** (notes linking here): [[Chord-and-tangent law]] · [[Fermat family]]

Previous: [[k=3 Fermat cubic]] · Next: [[k=5 Fermat quintic]] · [[Infographic]] · [[00 Map of Content]]
