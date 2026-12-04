# FACTS — single source of truth

Every number below is recomputed by `scripts/verify_facts.py` (writes `facts/facts.json`)
and/or asserted in `tests/test_groups.py` (116 tests). If a document disagrees with this file, this file wins.

## Thesis (user's, refined)

The Fermat family C_k : x^k + y^k = 1 (projective X^k + Y^k = Z^k, smooth for p ∤ k) has genus
g = (k−1)(k−2)/2 = 0, 0, 1, 3, 6, 10 for k = 1..6.

* A curve can carry an **algebraic group law only if g ≤ 1**:
  genus 0 → the group is G_a or a one-dimensional torus (affine curve = P¹ minus 1 or 2 points);
  genus 1 → the whole projective curve is the group (an elliptic curve once a point is chosen).
* g ≤ 1 ⇔ k ≤ 3. So in this family elliptic curves are the *last* curves that are groups, and the
  *first* where, until 2026, no subexponential DLP algorithm was known. "Elliptic curves are inevitable."

## Status of k = 3 (as of 4 December 2026)

### The classical picture (refereed literature up to 2025)

* For **k = 3 (elliptic curves)** the best known generic DLP algorithms were **exponential**
  (Pollard ρ: ≈ √(πn/2) steps for the plain walk, √(πn/4) with the negation map). Subexponential/polynomial attacks
  existed only for special curves (small embedding degree → MOV/Frey–Rück; anomalous #E = p → Smart/Semaev/Satoh–Araki).
* The Fermat cubic is such a special curve when **p ≡ 2 (mod 3)**: it is supersingular, #E = p + 1,
  embedding degree 2, so MOV moves the DLP into F_{p²}^* (subexponential). Use **p ≡ 1 (mod 3)** only.
* For p ≡ 1 (mod 3) the curve has j = 0 and CM by Z[ω]: walking on classes under the automorphism group of order 6
  gives ≈ √(πn/12) steps, a √6 speed-up over plain ρ (√3 over ρ with negation); still exponential.
  It also gives GLV-style fast scalar multiplication. (`pollard_rho` in this repo is the plain walk, √(πn/2).)

### The 2026 twist (preprints: unrefereed, not verified in this repo)

Sources actually read: the Akshima et al. PDF (v1.0, pp. 1–7), the ePrint 2026/3020 abstract page (its PDF refused
automated access), the README of the Kaarelson repository. Everything below is *their* claim.

* **October 2026, the spark.** OpenAI announced an algorithm counting satisfying assignments of k-CNF formulas in time
  2^{O(n log log n/√log n)}, which would refute the Exponential Time Hypothesis (manuscript under external review). Its engine
  solves Boolean tensor contraction on networks with s edges in time 2^{O(s/√log s)}. Akshima et al. also cite an independent
  refutation of ETH by Claude (Anthropic) and an alternative proof by Mazor and Pass.
* **Akshima, Bacho, Huang, Kiltz, Nishaburi, Nooripoor, Tittelbach, Wiedijk** (Ruhr-Universität Bochum; MPI-SP),
  *A Subexponential Time Algorithm for Elliptic Curve Discrete Logarithm*, v0.1 28 Oct 2026, v1.0 2 Dec 2026.
  Classical algorithm, **expected time 2^{O(b/(log b)^{1/4})}** for elliptic curves over b-bit prime fields (any cofactor;
  also Jacobians of fixed-genus hyperelliptic curves). Index calculus with randomly hashed factor bases, the relation search
  encoded as a Boolean tensor network. This is 2^{o(b)}, "though not 2^{O(b^{1−ε})}"; no contradiction with the generic
  lower bound, because the algorithm computes on point coordinates.
  **Practical impact (their §1.4):** estimated crossover with ρ at group orders r ≈ 2^{2^{10^{15}}} (log₂ b ≈ 10¹⁵) for one
  implementation; at the sizes used in practice "our analysis yields no improvement over [ρ]".
* **Kaarelson**, *A Fast Algorithm for Elliptic-Curve Discrete Logarithms* (2026; ePrint identifier "to appear"). Per its README:
  a Las Vegas algorithm for **every** elliptic curve over F_p, expected time p^{2/m+o(1)} for every fixed m (Semaev index
  calculus with a fast decomposition step); beats ρ only once log₂ log₂ p ≳ 5·10¹¹ (version 1), 6.3·10⁷ (version 2).
  The Lean formalization covers the decomposition step, not the discrete-log theorem.
* **Liu, Zhang, Ren** (Zhejiang University), *A Deterministic Subexponential-time Algorithm for the Discrete Logarithm
  Problem*, IACR ePrint 2026/3020 (received 24 Nov 2026, since revised). **Deterministic**, worst-case time
  2^{O(b/√(log log b))} = p^{o(1)}, space 2^{O(b/(log b)^{1/4})}, for prime-order elliptic curves over F_p (p > 3) and for F_p^*.
  **Conditional** on OpenAI's "Cauchy–Hermite Boolean tensor contraction construction".
* **Undisclosed attacks** (the user's "or even worse"): not assessable; recorded as a possibility, not a fact.

### What this does to the thesis

* Asymptotically, genus 1 joins the subexponential club *on paper*, as the user's draft said. The ladder becomes:
  k = 1 polynomial; k = 2 L_p[1/3] (heuristic NFS), i.e. 2^{O(b^{1/3} (log b)^{2/3})}; k = 3 2^{O(b/(log b)^{1/4})} (claimed).
  The ordering survives: the cubic is still by far the hardest of the three, and ρ still wins at every practical size.
* Claude's first version of this file "corrected" the user to "exponential only". That reflected the literature up to
  mid-2026 and is superseded by the section above.

## k = 1 — the line x + y = 1

* genus 0. Projective line minus the point at infinity (1 : −1 : 0). Group = G_a.
* Law (identity (0, 1)): (x₁, y₁) + (x₂, y₂) = (x₁ + x₂, y₁ + y₂ − 1). Points (t, 1 − t) add by adding t.
* #C(F_p) = p.
* DLP: Q = nP ⇒ n = t_Q · t_P^{-1} mod p: **one extended Euclid**, O(log² p) bit operations. Trivial.

## k = 2 — the circle x² + y² = 1

* genus 0. Identity (1, 0). Law = angle addition: (x₁, y₁)(x₂, y₂) = (x₁x₂ − y₁y₂, x₁y₂ + x₂y₁).
  Geometric: P + Q is where the line through O parallel to PQ meets the circle again.
* #C(F_p) (affine) = p − (−1 | p): p − 1 if p ≡ 1 (mod 4), p + 1 if p ≡ 3 (mod 4).
  (Projective conic X² + Y² = Z² has p + 1 points; 2 at infinity iff −1 is a square.)
* p ≡ 1 (mod 4): (x, y) ↦ x + iy (i² = −1 in F_p) is an isomorphism onto F_p^* (split torus G_m).
* p ≡ 3 (mod 4): (x, y) ↦ x + iy ∈ F_{p²} = F_p[i], image = norm-one subgroup of order p + 1 (non-split torus).
* DLP: transfer to a finite field, then index calculus / number field sieve. **Subexponential.**
  Split case p ≡ 1 (mod 4): the log lives in F_p^*, cost L_p[1/3, (64/9)^{1/3}] ≈ exp(1.923 (ln p)^{1/3} (ln ln p)^{2/3})
  (constant (64/9)^{1/3} from Schirokauer 1993; Gordon 1993 had 3^{2/3} ≈ 2.08).
  Non-split case p ≡ 3 (mod 4): the log lives in F_{p²}^*, cost L_{p²}[1/3] (NFS variants for F_{p²}).
  The repo implements and tests the split case only (`index_calculus`).
  128-bit security needs p ≈ 3072 bits (NIST SP 800-57), in the split case; for p ≡ 3 (mod 4) the log lives in F_{p²}^*.

## k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)

* genus 1. Identity O = (1 : −1 : 0), a flex at infinity; both real branches run into it along y = −x.
* Negation: −(x, y) = (y, x) — **reflection in the line y = x**.
* Chord-and-tangent: P + Q + R = O iff P, Q, R collinear. On the line λP + μQ the cubic restricts to
  3λμ(λa + μb), a = X₁²X₂ + Y₁²Y₂ − Z₁²Z₂, b = X₁X₂² + Y₁Y₂² − Z₁Z₂², so **R = bP − aQ** and P + Q = −R.
* Isomorphism to Weierstrass: x = 12Z/(X + Y), y = 36(X − Y)/(X + Y) gives **y² = x³ − 432** (j = 0).
  Inverse: (x, y) ↦ ((36 + y)/(6x), (36 − y)/(6x)). Verified on all pairs of points for the 14 primes 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43, 61, 67, 73
  (`test_cubic_matches_weierstrass`).
* Extra automorphism (p ≡ 1 mod 3): (x, y) ↦ (ωx, ωy), ω³ = 1 — a group automorphism of order 3.
  With negation it generates Aut(E, O) ≅ Z/6.
* #E(F_p) = p + 1 if p ≡ 2 (mod 3) (supersingular);
  #E(F_p) = p + 1 + A if p ≡ 1 (mod 3), where 4p = A² + 27B², A ≡ 1 (mod 3) (Gauss).
  Affine count x³ + y³ = 1: p − 2 + A. For p ≡ 1 (mod 3) all nine 3-torsion points (flexes) are rational ⇒ **9 | #E**.
  Small table: p = 7 → 9, 13 → 9, 19 → 27, 31 → 36, 37 → 27, 43 → 36, 61 → 63, 67 → 63, 73 → 81.
* Over Q: E(Q) = {O, (1, 0), (0, 1)} ≅ Z/3 (rank 0) — this is Euler's case n = 3 of Fermat's Last Theorem.
* Real picture used in the animation: P = (−0.15, 1.0011), Q = (0.95, 0.5225), third point
  R = (−1.3793, 1.5360), P + Q = (1.5360, −1.3793).

### secp256k1 connection (verified)

* p = 2²⁵⁶ − 2³² − 977. secp256k1: y² = x³ + 7, #E = n (prime), trace t = p + 1 − n
  = 432420386565659656852420866390673177327.
* Over the same field the Fermat cubic has #E = p + 1 + t: **it is exactly the quadratic twist of secp256k1**
  (−432/7 is a cube but not a square in F_p). Both have j = 0, so over F̄_p they are the same curve.
* #Fermat(F_p) = 3² · 13² · 3319 · 22639 · q₂₂₀ (q₂₂₀ a 220-bit prime) — the well-known twist order of secp256k1.

### Fermat-255 (toy named curve, verified, not for production)

* p = 2²⁵⁵ + 1625 (smallest prime > 2²⁵⁵ with p ≡ 1 mod 3 and #E/9 prime), #E = 9q, q a 252-bit prime,
  not anomalous, embedding degree > 1000. Its quadratic twist has order 7 · 13 · 103 · 229 · c with c a composite
  234-bit number, so twist security is not established (it matters for x-only arithmetic). All checked in `scripts/verify_pari.gp`.
  q = 6432893846517566412420610278260439325136572317133735117385325040389922654141.

## k ≥ 4 — no group on the curve

* **Bézout picture**: a line meets a degree-k curve in k points (over F̄, with multiplicity). Two given ⇒ k − 2 remain.
  Only k = 3 leaves exactly one ⇒ a well-defined binary operation. For k = 4 there are 2 candidates, for k = 5 three.
  Over R the extras may be complex: the real squircle x⁴ + y⁴ = 1 is convex (≤ 2 real hits), and a real line meets
  the real quintic in ≤ 3 points (g(x) = x⁵ + (mx + c)⁵ − 1 has g′ with ≤ 2 real zeros, so g has ≤ 3 real roots). Over F_13 the line x = 0 meets x⁴ + y⁴ = 1 in 4 rational points
  (0,1), (0,5), (0,8), (0,12).
* **Rigorous reason**: if a smooth projective curve C were an algebraic group, translations would give infinitely many
  automorphisms; but genus ≥ 2 curves have finite Aut (Hurwitz: |Aut| ≤ 84(g − 1) in characteristic 0; finite in every
  characteristic). Equivalently: a group variety has trivial tangent bundle, so deg K = 2g − 2 = 0 ⇒ g = 1. One-dimensional
  affine groups over a perfect field are forms of G_a, G_m (genus 0).
  Fermat: |Aut(F_k)| = 6k² over C (k ≥ 4): 96 ≤ 168 for k = 4; 150 ≤ 420 for k = 5.
  (In characteristic p the Hurwitz bound can fail — e.g. x^{q+1} + y^{q+1} = 1 over F_{q²} is the Hermitian curve with
  Aut = PGU(3, q) — but Aut stays finite.)
* **The group that survives is the Jacobian** J(C_k), an abelian variety of dimension g.
  For k = 4 (genus 3): Kani–Rosen with the Klein group {(±x, ±y)} gives J(C₄) ~ E₁ × E₁ × E₃ with
  E₁ : w² = 1 − x⁴ and E₃ : w² = 2m − 2m³ (both j = 1728). Checked: #C₄(F_p) = p + 1 − (2a₁ + a₃) for every prime 5..397.
  ⇒ the Jacobian of the Fermat quartic **splits into elliptic curves again**, and its DLP reduces to DLPs on E_i of size ≈ p.
  Even for a generic genus-3 plane quartic, index calculus (Diem; Diem–Thomé) runs in Õ(q) vs ρ's q^{3/2}.
* Over Q, Faltings: finitely many points for g ≥ 2; Wiles: only the trivial ones for Fermat.

Note: in facts.json, `orders_small_p[5].k5_projective` is null: for p = k = 5 the curve degenerates to (X + Y − Z)⁵.

## Attack cost table (log₂ of operations, indicative, no o(1) terms) — from facts.json

Units are mixed and indicative: word operations for Euclid, bit operations for the NFS model, group operations for ρ.
Without its o(1) term the NFS model reaches 2^128 near 2538 bits, not NIST's 3072. The 2026 ECDLP preprints are not in
this table: their bounds carry unknown constants, and their crossover with ρ lies far beyond these sizes.

| bits of p | k=1 Euclid | k=2 NFS L(1/3), split case | k=3 ρ with negation, √(πq/4), q ≈ p/9 |
|---|---|---|---|
| 256 | 16 | 46.7 | 126 |
| 3072 | 23 | 138.7 | 1534 |

Security equivalence (NIST SP 800-57): 128-bit ↔ 3072-bit finite field ↔ 256-bit elliptic curve.

## Measured toy timings (Python, this repo; machine- and seed-dependent)

* ρ on Fermat cubic, q = 16…29 bits: 624 … 22 932 steps (≈ √q), ≤ 0.2 s.
* Index calculus on the circle (p = 4q + 1, 28/32/36 bits, factor base 35 primes): 0.02 / 0.09 / 0.41 s.

## Code map

* `src/fermatgroups/field.py` — egcd, inv, legendre, sqrt_mod, is_prime, cornacchia, gauss_A, Fp2
* `src/fermatgroups/curves.py` — LineGroup, CircleGroup, FermatCubic (third_point, add, neg, mul, omega_map, points),
  Weierstrass, cubic_to_weierstrass, weierstrass_to_cubic, primitive_cube_root
* `src/fermatgroups/counting.py` — genus, affine/projective counts, closed forms, quartic_jacobian_check, line_hits, automorphism_bound
* `src/fermatgroups/dlp.py` — euclid_attack, bsgs, pollard_rho, random_point, circle_to_field, index_calculus, find_circle_test_prime

## References

* J. H. Silverman, *The Arithmetic of Elliptic Curves*, GTM 106, 2nd ed., Springer 2009.
* K. Ireland, M. Rosen, *A Classical Introduction to Modern Number Theory*, 2nd ed., GTM 84, Springer 1990, ch. 8 (x³ + y³ = 1 over F_p).
* A. Weil, Numbers of solutions of equations in finite fields, Bull. AMS 55 (1949) 497–508.
* E. Kani, M. Rosen, Idempotent relations and factors of Jacobians, Math. Ann. 284 (1989) 307–327.
* A. Menezes, T. Okamoto, S. Vanstone, Reducing elliptic curve logarithms to logarithms in a finite field, IEEE Trans. IT 39 (1993).
* G. Frey, H.-G. Rück, A remark concerning m-divisibility and the DLP in the divisor class group of curves, Math. Comp. 62 (1994).
* J. M. Pollard, Monte Carlo methods for index computation (mod p), Math. Comp. 32 (1978) 918–924.
* E. Teske, Speeding up Pollard's rho method for computing discrete logarithms, ANTS-III, LNCS 1423 (1998).
* D. M. Gordon, Discrete logarithms in GF(p) using the number field sieve, SIAM J. Discrete Math. 6 (1993) 124–138.
* O. Schirokauer, Discrete logarithms and local units, Phil. Trans. R. Soc. Lond. A 345 (1993) 409–423 (constant (64/9)^{1/3}).
* C. Diem, E. Thomé, Index calculus in class groups of non-hyperelliptic curves of genus three, J. Cryptology 21 (2008) 593–611.
* P. Gaudry, E. Thomé, N. Thériault, C. Diem, A double large prime variation for small genus hyperelliptic index calculus, Math. Comp. 76 (2007).
* R. Gallant, R. Lambert, S. Vanstone, Faster point multiplication on elliptic curves with efficient endomorphisms, CRYPTO 2001.
* N. P. Smart, The Hessian form of an elliptic curve, CHES 2001; M. Joye, J.-J. Quisquater, Hessian elliptic curves and side-channel attacks, CHES 2001.
* N. P. Smart, The discrete logarithm problem on elliptic curves of trace one, J. Cryptology 12 (1999).
* Certicom, SEC 2: Recommended Elliptic Curve Domain Parameters, v2.0 (2010) — secp256k1.
* NIST SP 800-57 Part 1 Rev. 5 (2020) — comparable security strengths.
* D. J. Bernstein, T. Lange, SafeCurves, https://safecurves.cr.yp.to (twist security).
* Akshima, R. Bacho, Y.-H. Huang, E. Kiltz, A. Nishaburi, S. Nooripoor, N. Tittelbach, E. Wiedijk, *A Subexponential Time
  Algorithm for Elliptic Curve Discrete Logarithm*, preprint v1.0, 2 Dec 2026 (v0.1 28 Oct 2026),
  https://github.com/bochum-crypto/subexponential-ecdl
* K. Kaarelson, *A Fast Algorithm for Elliptic-Curve Discrete Logarithms*, preprint 2026, https://github.com/kaarelkaarelson/fast-ecdlp
  (read via the fork https://github.com/Slait/fast-ecdlp)
* S. Liu, B. Zhang, K. Ren, *A Deterministic Subexponential-time Algorithm for the Discrete Logarithm Problem*,
  IACR ePrint 2026/3020, https://eprint.iacr.org/2026/3020
