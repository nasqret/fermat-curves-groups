---
tags: [concept, group-variety, k2, torus]
aliases: ["split torus", "non-split torus", "norm-one torus", "G_m", "T_2"]
status: verified
source: "FACTS.md § k = 2 — the circle x² + y² = 1"
---

# Tori: split and non-split

A one-dimensional **torus** over $\mathbb{F}_p$ is a form of $\mathbb{G}_m$: an algebraic group that becomes
isomorphic to $\mathbb{G}_m$ over $\overline{\mathbb{F}}_p$ ([[Algebraic group]]). There are two:

| torus | $\mathbb{F}_p$-points | as a curve |
|---|---|---|
| split, $\mathbb{G}_m$ | $\mathbb{F}_p^{*}$, order $p - 1$ | $\mathbb{P}^1$ minus two rational points |
| non-split, $T = \ker\big(N : R_{\mathbb{F}_{p^2}/\mathbb{F}_p}\mathbb{G}_m \to \mathbb{G}_m\big)$ | norm-one subgroup of $\mathbb{F}_{p^2}^{*}$, order $p + 1$ | $\mathbb{P}^1$ minus a conjugate pair of points |

**The circle is a torus** ([[k=2 Circle]]): $x^2 + y^2 = 1$ minus its points at infinity $(1 : \pm i : 0)$
([[Point at infinity]]), via $(x, y) \mapsto x + iy$:
- $p \equiv 1 \pmod 4$ ($i \in \mathbb{F}_p$): isomorphism onto $\mathbb{F}_p^{*}$ — **split**, order $p - 1$;
- $p \equiv 3 \pmod 4$: image is the norm-one subgroup of $\mathbb{F}_{p^2} = \mathbb{F}_p[i]$ (norm $x^2 + y^2 = 1$) —
  **non-split**, order $p + 1$.

**Why this kills the DLP.** A torus *is* a subgroup of the multiplicative group of a finite field, so its DLP is a
finite-field DLP, where [[Index calculus and NFS]] gives subexponential time ($L_p[1/3]$ split,
$L_{p^2}[1/3]$ non-split; `FACTS.md`) — the reason $k = 2$ needs
3072-bit $p$ for 128-bit security ([[NIST SP 800-57]], [[Attack cost table]]).

> [!note] Same mechanism elsewhere
> Pairing attacks on elliptic curves ([[MOV and Frey-Rueck]]) work by landing in a torus of $\mathbb{F}_{p^k}^{*}$:
> for the supersingular Fermat cubic ($p \equiv 2 \pmod 3$) the pairing values lie in the order-$(p+1)$ torus of
> $\mathbb{F}_{p^2}^{*}$ — the same group as the non-split circle.

**Code.** `src/fermatgroups/curves.py::CircleGroup.to_field`; `src/fermatgroups/field.py::Fp2` (the model
$\mathbb{F}_p[i]$ for $p \equiv 3 \pmod 4$); `src/fermatgroups/dlp.py::circle_to_field`.

**Verified by:** `tests/test_groups.py::test_circle` (homomorphism onto $\mathbb{F}_p^{*}$ for $p \equiv 1 \pmod 4$;
order $p - (\tfrac{-1}{p})$), `tests/test_groups.py::test_closed_form_orders`.

**See also** (notes linking here): [[Discrete logarithm problem]] · [[Embedding degree]] · [[Fermat family]] · [[Genus]] · [[Genus criterion for group laws]] · [[Infographic]]

[[Glossary]] · [[00 Map of Content]]
