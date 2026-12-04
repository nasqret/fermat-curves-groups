---
tags: [concept, group-variety]
aliases: ["group variety", "algebraic group law", "G_a", "G_m", "one-dimensional algebraic groups"]
status: verified
source: "FACTS.md § Thesis (user's, refined)"
---

# Algebraic group / group variety

An **algebraic group** over a field $K$ is a variety $G$ with a point $e$ and morphisms
$m : G \times G \to G$, $i : G \to G$ satisfying the group axioms. "The curve carries a group law" in this vault
always means: *the group operations are morphisms* (given by polynomials / rational functions without
singularities on the curve), not an arbitrary bijection with some abstract group.

**One-dimensional connected algebraic groups** (over $\overline{K}$):

| group | as a curve | genus of completion | in the [[Fermat family]] |
|---|---|---|---|
| $\mathbb{G}_a$ | $\mathbb{P}^1$ minus 1 point | 0 | [[k=1 Line]] |
| $\mathbb{G}_m$ (and its forms, the tori) | $\mathbb{P}^1$ minus 2 points | 0 | [[k=2 Circle]] ([[Torus]]) |
| elliptic curve | complete curve | 1 | [[k=3 Fermat cubic]] |

Affine one-dimensional groups are forms of $\mathbb{G}_a$, $\mathbb{G}_m$ (genus 0); complete ones have genus 1.
Nothing else exists, which is the [[Genus criterion for group laws]].

**Two standard facts behind the criterion.**
1. *Translations*: on a group variety $G$, $x \mapsto x + a$ is an automorphism of the variety for every
   $a \in G(\overline{K})$ — infinitely many automorphisms. Genus $\ge 2$ curves have finite $\mathrm{Aut}$
   ([[Hurwitz bound]]).
2. *Trivial tangent bundle*: translating a tangent vector at $e$ trivialises $T_G$, so for a complete curve
   $\deg K = 2g - 2 = 0$, i.e. $g = 1$.

> [!note] Fine print (standard, not repo-checked)
> Over $\mathbb{F}_p$ the axioms must be read over $\overline{\mathbb{F}}_p$ — a finite point set can always be given
> *some* group structure; the content is that no *morphism* $C \times C \to C$ does it. Forms of $\mathbb{G}_a$ are
> trivial over perfect fields such as $\mathbb{F}_p$.

**Higher dimension.** The group attached to a curve of genus $g$ is its [[Jacobian]], a $g$-dimensional
abelian variety (complete group variety).

**See also** (notes linking here): [[Infographic]]

[[Silverman AEC]] · [[Glossary]] · [[00 Map of Content]]
