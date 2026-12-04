---
tags: [attack, constructive, k3, endomorphism, implementation]
aliases: ["GLV", "GLV method", "endomorphism scalar multiplication", "GLV-style fast scalar multiplication"]
status: sketch
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# GLV scalar multiplication (the defender's side of the $\omega$-map)

Filed under attacks because it is the *same structure* as the [[Automorphism speed-up of rho]], seen from the other side.

**Claim** (`FACTS.md`). For $p \equiv 1 \pmod 3$ the endomorphism $[\omega] : (x, y) \mapsto (\omega x, \omega y)$ of the
[[k=3 Fermat cubic]] allows **GLV-style fast scalar multiplication** ([[Gallant-Lambert-Vanstone 2001]]).

**Method (textbook GLV).** On the order-$q$ subgroup $[\omega]$ acts as $\lambda$ with $\lambda^2 + \lambda + 1 \equiv 0 \pmod q$.
1. Decompose $n \equiv n_1 + n_2\lambda \pmod q$ with $\lvert n_1\rvert, \lvert n_2\rvert = O(\sqrt q)$ (a short vector in the lattice
   $\{(a, b) : a + b\lambda \equiv 0 \bmod q\}$).
2. Compute $nP = n_1P + n_2[\omega]P$ by simultaneous (Shamir–Straus) multi-scalar multiplication: about half the
   doublings.

On the Fermat model $[\omega]P$ costs two field multiplications (or one, as $(X : Y : \omega^2 Z)$ projectively);
on the [[Weierstrass model]] it is $(x, y) \mapsto (\omega^2 x, y)$.

**Trade-off.** The same automorphism group gives the attacker a $\sqrt 6$ constant in ρ — it does not change the
exponential nature of ρ on this curve ([[Discrete logarithm problem]]; for the 2026 claims see [[The 2026 twist]]).

> [!warning] Why `status: sketch`
> GLV is **not implemented** in `src/fermatgroups/` and no speed-ups are measured. What the repo verifies is only that
> `omega_map` is a group homomorphism; the decomposition and any performance claim are textbook background.

**Code.** `src/fermatgroups/curves.py::FermatCubic.omega_map`, `FermatCubic.mul` (plain double-and-add), `primitive_cube_root`.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms` (homomorphism property of `omega_map`),
`tests/test_groups.py::test_cube_roots_of_unity`. GLV itself: not verified.

**See also** (notes linking here): [[Hessian form]]

[[CM and the omega automorphism]] · [[Fermat-255]] · [[Open questions]] · [[00 Map of Content]]
