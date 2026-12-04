---
tags: [concept, group-law, k3, automorphism]
aliases: ["negation", "-(x,y) = (y,x)", "reflection in y = x"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Negation is reflection in the line $y = x$

On the [[k=3 Fermat cubic]] with identity $O = (1 : -1 : 0)$:
$$ -(x, y) = (y, x), \qquad -(X : Y : Z) = (Y : X : Z). $$

**Proof.** Because $O$ is a flex ([[Point at infinity]]), $-P$ is the third intersection of the line $PO$ with the
curve. The line through $P = (x, y)$ and $O$ is $\{(x + s, y - s)\}$, and
$$ (x+s)^3 + (y-s)^3 - 1 = 3s(x+y)(x - y + s) $$
(the $s^3$ terms cancel — the third root is at infinity, at $O$). The roots $s = 0$ and $s = y - x$ give $P$ and
$(y, x)$. ∎

**Comparison along the ladder.**
- [[k=1 Line]]: $-(x, y) = (-x, 2 - y)$ (point reflection through the identity $(0, 1)$).
- [[k=2 Circle]]: $-(x, y) = (x, -y)$ (reflection in the $x$-axis, complex conjugation of $x + iy$).
- [[k=3 Fermat cubic]]: reflection in $y = x$ — the swap symmetry of the Fermat equation.
- [[Weierstrass model]]: the usual $(x, y) \mapsto (x, -y)$; indeed $y = 36(X - Y)/(X + Y)$ changes sign under
  $X \leftrightarrow Y$.

**Cryptographic role.** Negation is the order-2 part of $\mathrm{Aut}(E, O) \cong \mathbb{Z}/6$; with the
$\omega$-map it gives the $\sqrt 6$ factor in ρ ([[Automorphism speed-up of rho]], [[CM and the omega automorphism]]).
The $\sqrt{\pi n/4}$ figure in `FACTS.md` already uses the negation classes $\{\pm P\}$ ([[Pollard rho]]).

**Code.** `src/fermatgroups/curves.py::FermatCubic.neg`; compare `LineGroup.neg`, `CircleGroup.neg`.

**Verified by:** `tests/test_groups.py::test_cubic_group_axioms` (asserts `C.neg(P) == C.norm(P[1], P[0], P[2])` and
$P + (-P) = O$ for all points, $p = 7, 13, 31$).

**See also** (notes linking here): [[Hessian form]] · [[Infographic]] · [[Rational points of the Fermat cubic]]

[[Chord-and-tangent law]] · [[00 Map of Content]]
