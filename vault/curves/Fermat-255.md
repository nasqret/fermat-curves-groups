---
tags: [curve, genus-1, k3, parameters, toy]
aliases: ["Fermat255", "toy named curve", "p = 2^255 + 1625"]
status: verified
source: "FACTS.md § Fermat-255 (toy named curve, verified, not for production)"
---

# Fermat-255 (toy named curve — not for production)

The [[k=3 Fermat cubic]] $X^3 + Y^3 = Z^3$ over $\mathbb{F}_p$ with
$$ p = 2^{255} + 1625, $$
the **smallest prime $> 2^{255}$ with $p \equiv 1 \pmod 3$ and $\#E/9$ prime**. Since $p \equiv 1 \pmod 3$, the
nine 3-torsion points are rational ([[Flexes and 3-torsion]]) and $9 \mid \#E$ is forced; the search asks for the
cofactor to be exactly 9.

| quantity | value (from `facts/facts.json` → `fermat255`) |
|---|---|
| $p$ | 57896044618658097711785492504343953926634992332820282019728792003956564821593 |
| $A$ (with $4p = A^2 + 27B^2$, $A \equiv 1 \bmod 3$) | −405841478616665963260866640447260934325 |
| $\#E = p + 1 + A = 9q$ | 57896044618658097711785492504343953926229150854203616056467925363509303887269 |
| $q$ (prime, 252 bits) | 6432893846517566412420610278260439325136572317133735117385325040389922654141 |
| $\omega$ (primitive cube root of unity mod $p$) | 1673917236251626185366247672769801650407884225394524019054444554168556874694 |
| anomalous? | no ([[Anomalous curves]]) |
| [[Embedding degree]] of $q$ | $> 1000$ (so [[MOV and Frey-Rueck]] does not apply) |

The same $p, q, A$ are in `facts/facts.json` → `fermat255` (key `omega` is the cube root from `primitive_cube_root`).

**Security reading.** Best known attack in the classical picture: [[Pollard rho]] in the order-$q$ subgroup, with the
[[Automorphism speed-up of rho]] ($\mathrm{Aut}(E, O) \cong \mathbb{Z}/6$) — exponential in $\log q$. The 2026
preprints (unrefereed) claim subexponential algorithms, but by their own estimates they gain nothing at this size
([[The 2026 twist]]). The
cofactor 9 must be handled to avoid small-subgroup leakage; since the 3-part of $E(\mathbb{F}_p)$ is the full
rational 3-torsion $E[3] \cong (\mathbb{Z}/3)^2$, multiplication by 3 already maps $E(\mathbb{F}_p)$ onto the order-$q$
subgroup (derived, not tested). See [[Discrete logarithm problem]] (Pohlig–Hellman). Fast arithmetic: [[GLV scalar multiplication]] with $\omega$.

**Quadratic twist** (`FACTS.md`; checked in `scripts/verify_pari.gp`): its order is
$p + 1 - A = 7 \cdot 13 \cdot 103 \cdot 229 \cdot c$ with $c$ a composite 234-bit number. So **twist security is
not established**; it matters for $x$-only arithmetic ([[Twists]], [[SafeCurves]]).

> [!warning] Not established
> The factorisation of $c$, the orders of the other four sextic [[Twists]], side-channel properties and the rigidity
> of the parameter choice have not been computed or assessed in this repo. See [[Open questions]] §3.

**Code** (all functions: [[Code map]]). `src/fermatgroups/field.py::gauss_A`, `next_prime`, `is_prime`;
`src/fermatgroups/curves.py::primitive_cube_root`; parameters also in `facts/fermat255.txt`.

**Verified by:** `scripts/verify_facts.py` (section "Fermat-255 toy curve"; writes `fermat255` in `facts/facts.json`),
`tests/test_groups.py::test_cube_roots_of_unity` (checks $\omega \ne 1$, $\omega^3 = 1$ for this $p$).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 15–18 ($p$, $\#E = 9q$, not anomalous, embedding degree $> 1000$, minimality of $p$, the twist order).

**See also** (notes linking here): [[Akshima et al 2026]] · [[Gauss count for the Fermat cubic]] · [[Infographic]]

[[k=3 Fermat cubic]] · [[secp256k1 twist]] · [[00 Map of Content]]
