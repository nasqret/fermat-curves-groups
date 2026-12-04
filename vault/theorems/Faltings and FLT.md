---
tags: [theorem, arithmetic, rational-points]
aliases: ["Faltings", "FLT", "Fermat's Last Theorem", "Mordell conjecture", "Wiles"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Faltings and Fermat's Last Theorem: the view over $\mathbb{Q}$

Over $\mathbb{Q}$ the genus ladder has a second, arithmetic meaning:

| genus | rational points (general theory) | Fermat curve $C_k$ |
|---|---|---|
| 0 | none or infinitely many | $k = 1, 2$: infinitely many (lines, Pythagorean triples) |
| 1 | finitely generated group $E(\mathbb{Q})$ (Mordell–Weil) | $k = 3$: $E(\mathbb{Q}) \cong \mathbb{Z}/3$ ([[Rational points of the Fermat cubic]]) |
| $\ge 2$ | **finitely many** (Faltings) | $k \ge 4$: only the trivial points (Wiles) |

- **Faltings**: a curve of genus $\ge 2$ over a number field has finitely many rational points.
- **Wiles** (FLT): for $k \ge 3$, $x^k + y^k = 1$ has only the trivial rational solutions (those with $xy = 0$).
  For $k = 3$ this is Euler's case, which is precisely the statement $E(\mathbb{Q}) = \{O, (1,0), (0,1)\}$.

**Relation to this project.** The cryptographic story lives over $\mathbb{F}_p$, where every curve has
$\approx p$ points ([[Hasse bound]]) and the question is the *group structure*, not finiteness. The parallel is that
genus $\ge 2$ is "rigid" in both worlds: finitely many rational points over $\mathbb{Q}$; finitely many automorphisms
and hence no group law ([[Hurwitz bound]], [[Genus criterion for group laws]]).

**Verified by:** not machine-checked (deep theorems, cited). See [[Silverman AEC]] for Mordell–Weil.

[[Fermat family]] · [[00 Map of Content]]
