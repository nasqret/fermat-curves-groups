---
tags: [concept, torsion, k3]
aliases: ["flexes", "inflection points", "3-torsion", "9 | #E", "E[3]"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Flexes and 3-torsion: why $9 \mid \#E$

On a plane cubic whose identity $O$ is a flex, **the flexes are exactly the 3-torsion points**: $3P = O$ iff the
tangent at $P$ meets the curve only at $P$ ([[Chord-and-tangent law]]).

**The nine flexes of $X^3 + Y^3 = Z^3$.** The Hessian of $F = X^3 + Y^3 - Z^3$ is
$\det(\partial^2 F) = 6X \cdot 6Y \cdot (-6Z)$, so the flexes are $F = 0 \cap XYZ = 0$:
$$ (0 : \omega^i : 1), \quad (\omega^i : 0 : 1), \quad (1 : -\omega^i : 0), \qquad i = 0, 1, 2. $$
They are all $\mathbb{F}_p$-rational iff $\omega \in \mathbb{F}_p$ iff $p \equiv 1 \pmod 3$. Then
$E[3] \cong (\mathbb{Z}/3)^2 \subseteq E(\mathbb{F}_p)$ and **$9 \mid \#E(\mathbb{F}_p)$**.

**Consequences.**
- The small-order table of the [[k=3 Fermat cubic]]: $p = 7 \to 9$, $13 \to 9$, $19 \to 27$, $31 \to 36$,
  $37 \to 27$, $43 \to 36$, $61 \to 63$, $67 \to 63$, $73 \to 81$ — all multiples of 9.
- The best possible cofactor is 9: [[Fermat-255]] has $\#E = 9q$; the [[secp256k1 twist]] order starts with $3^2$.
- The Fermat cubic is never [[Anomalous curves|anomalous]] for $p \equiv 1 \pmod 3$ ($9 \nmid p$).
- Over $\mathbb{Q}$ only $O, (1:0:1), (0:1:1)$ are rational — the three flexes with $i = 0$ —, forming $\mathbb{Z}/3$
  ([[Rational points of the Fermat cubic]]).
- $9 \mid \#E$ is also visible in Gauss's formula: $p + 1 + A \equiv 0 \pmod 9$ follows from $4p = A^2 + 27B^2$,
  $A \equiv 1 \pmod 3$ ([[Gauss count for the Fermat cubic]]).

> [!note] Standard fact used
> "Flexes = 3-torsion when $O$ is a flex" and the Hessian computation are classical ([[Silverman AEC]],
> [[Hessian form]]); the repo checks only the consequence $9 \mid \#E$.

**Code.** `src/fermatgroups/curves.py::FermatCubic.points`; `src/fermatgroups/counting.py::projective_count`.

**Verified by:** `tests/test_groups.py::test_closed_form_orders` (asserts `projective_count(3, p) % 9 == 0` for every
prime $p \equiv 1 \pmod 3$ below 200).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 4, $9 \mid \#E$ for all $p \equiv 1 \pmod 3$ below 1000.

**See also** (notes linking here): [[Attack cost table]] · [[Infographic]] · [[Liu Zhang Ren 2026]] · [[Point at infinity]]

[[00 Map of Content]]
