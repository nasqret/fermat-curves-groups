---
tags: [concept, group-law, k3]
aliases: ["chord-tangent", "chord and tangent", "P + Q + R = O", "third point"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Chord-and-tangent law

On a plane cubic with a **flex** $O$ chosen as identity: $P + Q + R = O$ **iff $P, Q, R$ are collinear** (with
multiplicity; the tangent line when $P = Q$). Then $P + Q = -R$, and $-R$ is the third point on the line $RO$.
[[Bezout theorem]] guarantees exactly one third point; the flex condition makes $-P$ the third point on $PO$.

**On the [[k=3 Fermat cubic]]** with $O = (1 : -1 : 0)$ ([[Point at infinity]]):
parametrise the line through $P = (X_1 : Y_1 : Z_1)$, $Q = (X_2 : Y_2 : Z_2)$ as $\lambda P + \mu Q$. Then
$$ F(\lambda P + \mu Q) = \lambda^3 F(P) + 3\lambda^2\mu\, a + 3\lambda\mu^2\, b + \mu^3 F(Q) = 3\lambda\mu(\lambda a + \mu b), $$
$$ a = X_1^2X_2 + Y_1^2Y_2 - Z_1^2Z_2, \qquad b = X_1X_2^2 + Y_1Y_2^2 - Z_1Z_2^2, $$
so the third root is $(\lambda : \mu) = (b : -a)$, i.e. **$R = bP - aQ$**, and $P + Q = -R$ is $R$ with $X, Y$
swapped ([[Negation as reflection]]). No division is needed — the formula is projective.

**Tangent case** ($P = Q$): `third_point` builds the tangent line $X_1^2X + Y_1^2Y - Z_1^2Z = 0$, picks a second
point $D$ on it and solves the same restricted cubic.

**Real picture** (used in the [[Infographic]]): $P = (-0.15, 1.0011)$, $Q = (0.95, 0.5225)$ give
$R = (-1.3793, 1.5360)$ and $P + Q = (1.5360, -1.3793)$.

**Contrast.** For conics there is no third point ([[k=2 Circle]]: parallel-line construction); for $k \ge 4$ there
are $k - 2$ of them ([[k=4 Fermat quartic]]). Unified symmetric formulas for this curve: [[Hessian form]].

**Code.** `src/fermatgroups/curves.py::FermatCubic.third_point`, `FermatCubic.add`, `FermatCubic.double`.

**Verified by:** `tests/test_groups.py::test_collinear_points_sum_to_identity` ($P + Q + R = O$ on $p = 31$),
`tests/test_groups.py::test_cubic_group_axioms` (identity, inverse, associativity, commutativity),
`tests/test_groups.py::test_cubic_matches_weierstrass`.

**See also** (notes linking here): [[Flexes and 3-torsion]] · [[Jacobian]]

[[Silverman AEC]] · [[00 Map of Content]]
