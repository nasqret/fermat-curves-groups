---
tags: [project, code]
aliases: ["code map", "src/fermatgroups", "implementation map", "tests map"]
status: verified
source: "FACTS.md § Code map"
---

# Code map

Everything lives in the repository root, outside the vault (paths in backticks). Install-free: tests run with
`pytest` thanks to `pythonpath = ["src"]` in `pyproject.toml`.

## `src/fermatgroups/field.py` — arithmetic in $\mathbb{F}_p$, $\mathbb{F}_{p^2}$
| function | role | notes |
|---|---|---|
| `egcd`, `inv` | extended Euclid, modular inverse | [[Extended Euclid attack]] |
| `legendre`, `sqrt_mod` | Legendre symbol, Tonelli–Shanks | [[k=2 Circle]], [[Twists]] |
| `is_prime`, `next_prime` | Miller–Rabin | [[Fermat-255]] |
| `cornacchia`, `gauss_A` | $p = x^2 + 3y^2$; the $A$ with $4p = A^2 + 27B^2$, $A \equiv 1 \bmod 3$ | [[Gauss count for the Fermat cubic]] |
| `Fp2` | $\mathbb{F}_p[i]$ for $p \equiv 3 \bmod 4$ | [[Torus]] |

## `src/fermatgroups/curves.py` — the three groups
| object | role | notes |
|---|---|---|
| `LineGroup` | $k = 1$, identity $(0, 1)$ | [[k=1 Line]] |
| `CircleGroup` (`to_field`) | $k = 2$, identity $(1, 0)$; transfer $x + iy$ | [[k=2 Circle]], [[Torus]] |
| `FermatCubic.third_point` | $R = bP - aQ$; tangent case | [[Chord-and-tangent law]] |
| `FermatCubic.add`, `neg`, `double`, `mul` | $P + Q = -R$; $-(X:Y:Z) = (Y:X:Z)$ | [[Negation as reflection]] |
| `FermatCubic.identity`, `points`, `norm` | $O = (1 : -1 : 0)$, point enumeration | [[Point at infinity]] |
| `FermatCubic.omega_map`, `primitive_cube_root` | $(x, y) \mapsto (\omega x, \omega y)$ | [[CM and the omega automorphism]] |
| `Weierstrass`, `cubic_to_weierstrass`, `weierstrass_to_cubic` | $y^2 = x^3 - 432$ and the isomorphism | [[Weierstrass model]] |

## `src/fermatgroups/counting.py` — counts and the $k \ge 4$ obstruction
| function | role | notes |
|---|---|---|
| `genus` | $(k-1)(k-2)/2$ | [[Genus]] |
| `affine_count`, `infinity_count`, `projective_count` | brute-force point counts | [[Fermat family]] |
| `closed_form_group_order` | $p$, $p - (\tfrac{-1}{p})$, Gauss | [[Gauss count for the Fermat cubic]], [[Supersingular curve]] |
| `hyperelliptic_count`, `quartic_jacobian_check` | $E_1$, $E_3$ counts; Kani–Rosen check | [[Kani-Rosen splitting of the Fermat quartic]] |
| `line_hits` | all affine points on a line | [[Bezout theorem]] |
| `automorphism_bound` | $(6k^2, 84(g-1))$ | [[Hurwitz bound]] |

## `src/fermatgroups/dlp.py` — attacks
| function | role | notes |
|---|---|---|
| `euclid_attack` | $k = 1$: $n = t_Q/t_P$ | [[Extended Euclid attack]] |
| `bsgs` | baby-step giant-step baseline | [[Discrete logarithm problem]] |
| `pollard_rho`, `random_point` | $k = 3$: $r$-adding walk, Floyd | [[Pollard rho]] |
| `circle_to_field`, `index_calculus`, `find_circle_test_prime` | $k = 2$: transfer + index calculus, $p = 4q + 1$ | [[Index calculus and NFS]] |

## `tests/test_groups.py` — 116 tests
| test | checks | notes |
|---|---|---|
| `test_closed_form_orders` (44 primes) | closed forms = brute force; $9 \mid \#E$ or $\#E = p + 1$ | [[Gauss count for the Fermat cubic]], [[Flexes and 3-torsion]] |
| `test_cubic_matches_weierstrass` (14 primes) | isomorphism on all pairs | [[Weierstrass model]] |
| `test_cubic_group_axioms` (3 primes) | axioms, negation, $\omega$ homomorphism | [[k=3 Fermat cubic]] |
| `test_collinear_points_sum_to_identity` | $P + Q + R = O$ | [[Chord-and-tangent law]] |
| `test_circle` (5 primes) | circle law, `to_field` | [[k=2 Circle]] |
| `test_line_is_additive` | $k = 1$ law, Euclid attack | [[k=1 Line]] |
| `test_quartic_jacobian_splits` (44 primes) | Kani–Rosen point counts | [[Kani-Rosen splitting of the Fermat quartic]] |
| `test_genus_and_bezout` | genus list, Aut bounds, 4 hits over $\mathbb{F}_{13}$ | [[Genus]], [[Bezout theorem]] |
| `test_pollard_rho_small` | ρ recovers a log, $q \approx 2^{17}$ | [[Pollard rho]] |
| `test_index_calculus_breaks_circle` | 28-bit circle DLP | [[Index calculus and NFS]] |
| `test_cube_roots_of_unity` | $\omega$ for $p = 2^{255} + 1625$ | [[Fermat-255]] |

## `scripts/verify_facts.py` → `facts/facts.json`
Recomputes: `genus`, `aut_vs_hurwitz`, `orders_small_p` (primes 5…113), `quartic_kani_rosen_ok_up_to_397`,
`secp256k1` ([[secp256k1 twist]]), `fermat255` ([[Fermat-255]]), `attack_cost_log2` ([[Attack cost table]]).
`facts/fermat255.txt` holds $p, q, A$ and $\#E = 9q$. Running the script rewrites `facts/facts.json`.

## `scripts/verify_pari.gp` — independent PARI/GP cross-check
A second code base (PARI/GP ≥ 2.15, independent of `src/fermatgroups/`) that re-derives 18 claims of `FACTS.md`. Run
`gp -q scripts/verify_pari.gp`: one line per claim, then `ALL OK (18/18)`; exit status 1 if a claim fails or a line
errors. Re-run while writing this note (4 December 2026): ALL OK (18/18). Several checks go further than the pytest
suite (all primes below 1000).

| # | claim | notes |
|---|---|---|
| 1 | $x^3 + y^3 = 1$ has the same minimal model as $y^2 = x^3 - 432$, $j = 0$ | [[Weierstrass model]] |
| 2 | $E(\mathbb{Q}) \cong \mathbb{Z}/3$, rank 0 | [[Rational points of the Fermat cubic]] |
| 3 | Gauss's count, all primes $5 \le p < 1000$ | [[Gauss count for the Fermat cubic]], [[Supersingular curve]] |
| 4 | $9 \mid \#E$ for $p \equiv 1 \pmod 3$, $p < 1000$ | [[Flexes and 3-torsion]] |
| 5 | the small table, $p = 7, \dots, 73$ | [[k=3 Fermat cubic]] |
| 6 | the animation's third point $R$ and $P + Q$ | [[Infographic]], [[Chord-and-tangent law]] |
| 7 | circle count $p - (\tfrac{-1}{p})$, primes $3 \le p < 1000$ | [[k=2 Circle]] |
| 8 | quartic count $p + 1 - (2a_1 + a_3)$, primes $5 \le p < 1000$ | [[Kani-Rosen splitting of the Fermat quartic]] |
| 9 | $E_1$ and $E_3$ have $j = 1728$ | [[Kani-Rosen splitting of the Fermat quartic]] |
| 10 | over $\mathbb{F}_{13}$ the line $x = 0$ meets $x^4 + y^4 = 1$ at $y = 1, 5, 8, 12$ | [[Bezout theorem]] |
| 11 | secp256k1: $n$ prime, trace $t$ as in `FACTS.md` | [[secp256k1 twist]] |
| 12 | the Fermat cubic over that field has $p + 1 + t$ points | [[secp256k1 twist]], [[Twists]] |
| 13 | $-432/7$ is a cube but not a square mod $p$ | [[Twists]] |
| 14 | $\#\mathrm{Fermat} = 3^2 \cdot 13^2 \cdot 3319 \cdot 22639 \cdot q_{220}$ | [[secp256k1 twist]] |
| 15 | Fermat-255: $p$ prime, $p \equiv 1 \pmod 3$, $\#E = 9q$, $q$ the 252-bit prime | [[Fermat-255]] |
| 16 | Fermat-255: not anomalous, embedding degree $> 1000$ | [[Anomalous curves]], [[Embedding degree]] |
| 17 | $2^{255} + 1625$ is the smallest prime $> 2^{255}$ with $p \equiv 1 \pmod 3$ and $\#E/9$ prime | [[Fermat-255]] |
| 18 | quadratic twist order $7 \cdot 13 \cdot 103 \cdot 229 \cdot c$, $c$ composite, 234 bits | [[Fermat-255]], [[Twists]] |

Claim 18 compares the four small primes but not their exponents; trial division while writing this note confirms that
each occurs once and that $c$ has no prime factor below $10^6$.

## Other deliverables in the repo
- `infographic/` — [[Infographic]]; also published as a private artifact,
  https://claude.ai/artifact/DFUdLH4LKAERCFzVFiEWtD
- `book/` — a Jupyter Book (chapters `intro.md`, `k1-line.md`, `k2-circle.md`, `k3-cubic.md`, `k-ge-4.md`,
  `attacks-and-security.md`, `references.md`), present when this vault was written.

**See also** (notes linking here): [[k=4 Fermat quartic]] · [[k=5 Fermat quintic]]

[[Glossary]] · [[00 Map of Content]]
