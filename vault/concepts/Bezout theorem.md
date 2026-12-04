---
tags: [concept, geometry]
aliases: ["Bézout's theorem", "Bezout", "k-2 candidates", "Bézout picture"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Bézout's theorem and the "$k - 2$ candidates" picture

**Statement (lines).** A line not contained in a plane curve of degree $k$ meets it in exactly $k$ points over
$\overline{\mathbb{F}}$, counted with multiplicity. (General form: curves of degrees $m, n$ without common
component meet in $mn$ points.)

**Consequence for group laws.** Try the chord construction "the line through $P, Q$ meets the curve again in $R$":
two points are given, so **$k - 2$ remain**.

| $k$ | remaining points | what happens |
|---|---|---|
| 1 | — | the curve *is* the line; the law is translation ([[k=1 Line]]) |
| 2 | 0 | no third point; use the parallel line through $O$ instead ([[k=2 Circle]]) |
| 3 | exactly 1 | a well-defined operation: the [[Chord-and-tangent law]] ([[k=3 Fermat cubic]]) |
| 4 | 2 | two candidates — no binary operation ([[k=4 Fermat quartic]]) |
| 5 | 3 | three candidates ([[k=5 Fermat quintic]]) |

**Over $\mathbb{R}$ the extra points may be complex**: the real squircle $x^4 + y^4 = 1$ is convex ($\le 2$ real
hits); a real line meets the real quintic in $\le 3$ points. **Over finite fields they can all be rational**: over
$\mathbb{F}_{13}$ the line $x = 0$ meets $x^4 + y^4 = 1$ in $(0,1), (0,5), (0,8), (0,12)$.

> [!note] Heuristic, not proof
> Bézout shows that *this particular* construction fails for $k \ge 4$; it does not exclude some other algebraic
> group law. The proof that no law exists is the [[Genus criterion for group laws]].

**Code.** `src/fermatgroups/counting.py::line_hits` (brute-force affine points on a line).

**Verified by:** `tests/test_groups.py::test_genus_and_bezout` (`len(line_hits(4, 13, (0, 1), (0, 5))) == 4`).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 10, the four hits of $x = 0$ over $\mathbb{F}_{13}$.

**See also** (notes linking here): [[Fermat family]]

[[Infographic]] (scenes k=4, k=5) · [[Genus]] · [[00 Map of Content]]
