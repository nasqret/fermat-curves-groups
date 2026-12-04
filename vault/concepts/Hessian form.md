---
tags: [concept, elliptic, formulas, side-channel, k3]
aliases: ["Hessian curve", "Hessian form", "X^3 + Y^3 + Z^3 = 3dXYZ"]
status: sketch
source: "FACTS.md § References (Smart 2001; Joye–Quisquater 2001)"
---

# Hessian form

A **Hessian curve** is $X^3 + Y^3 + Z^3 = 3d\,XYZ$ ($d^3 \ne 1$). With $Z \mapsto -Z$ the
[[k=3 Fermat cubic]] $X^3 + Y^3 = Z^3$ becomes $X^3 + Y^3 + Z^3 = 0$: **the Hessian curve with $d = 0$**.
`FACTS.md` lists the two Hessian references ([[Smart 2001 Hessian]], [[Joye-Quisquater 2001]]) for exactly this
reason.

**Shared features** (also visible in the repo's code): identity $(1 : -1 : 0)$
([[Point at infinity]]), negation $(X : Y : Z) \mapsto (Y : X : Z)$ ([[Negation as reflection]]), and the nine
flexes on $XYZ = 0$ when $d = 0$ ([[Flexes and 3-torsion]]).

> [!warning] Sketch: explicit addition formula (not in FACTS.md; checked numerically outside the repo)
> For $P_i = (X_i : Y_i : Z_i)$ on $X^3 + Y^3 + Z^3 = 3dXYZ$:
> $$ P_1 + P_2 = \big(Y_1^2X_2Z_2 - Y_2^2X_1Z_1 \;:\; X_1^2Y_2Z_2 - X_2^2Y_1Z_1 \;:\; Z_1^2X_2Y_2 - Z_2^2X_1Y_1\big). $$
> Transported to $X^3 + Y^3 = Z^3$ via $Z \mapsto -Z$, it agreed with `FermatCubic.add` on all 3582 pairs where it is
> defined, over 8 small primes; it degenerates to $(0 : 0 : 0)$ in the remaining cases, including doubling.
> Joye–Quisquater's point is that doubling can be expressed through the same addition formula after permuting
> coordinates, so one formula serves both — a side-channel countermeasure. The repo uses the projective chord formula
> $R = bP - aQ$ instead ([[Chord-and-tangent law]]).

**Why it matters here.** It shows the Fermat cubic is not only a group but a *convenient* one: symmetric,
division-free formulas, besides [[GLV scalar multiplication]] via $\omega$.

**Code.** No Hessian-specific code; compare `src/fermatgroups/curves.py::FermatCubic.third_point`.

**Verified by:** not machine-checked in the repo (see the sketch callout).

[[Weierstrass model]] · [[Open questions]] · [[00 Map of Content]]
