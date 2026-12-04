---
tags: [concept, elliptic, pairing, k3]
aliases: ["supersingular", "supersingular elliptic curve", "#E = p + 1"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# Supersingular curves

An elliptic curve $E/\mathbb{F}_p$ ($p > 3$) is **supersingular** iff its trace $t = p + 1 - \#E(\mathbb{F}_p)$ is
$\equiv 0 \pmod p$; by the [[Hasse bound]] this forces $t = 0$, i.e. $\#E(\mathbb{F}_p) = p + 1$. Equivalently
$E[p](\overline{\mathbb{F}}_p) = 0$.

**The Fermat cubic for $p \equiv 2 \pmod 3$.** $\#E(\mathbb{F}_p) = p + 1$ — supersingular.
*Elementary proof:* $\gcd(3, p - 1) = 1$, so $x \mapsto x^3$ is a bijection of $\mathbb{F}_p$; hence $x^3 + y^3 = 1$
has as many affine solutions as $u + v = 1$, namely $p$, and $X^3 = -Y^3$ has the single point at infinity
$(1 : -1 : 0)$. Total $p + 1$. (Structural reason: $j = 0$ is supersingular exactly when $p \equiv 2 \pmod 3$.)

**Why it matters: embedding degree 2.** If $n \mid p + 1$ with $n > 2$, then $p \equiv -1 \pmod n$, so
$p^2 \equiv 1$ but $p \not\equiv 1 \pmod n$: the [[Embedding degree]] is exactly 2, and the Weil/Tate pairing maps the
DLP into $\mathbb{F}_{p^2}^{*}$ ([[MOV and Frey-Rueck]]), where it is subexponential ([[Index calculus and NFS]]).
**Hence: use $p \equiv 1 \pmod 3$ only** ([[k=3 Fermat cubic]]).

> [!note] Same phenomenon at $k = 4$ (observation)
> In `facts/facts.json`, $\#C_4(\mathbb{F}_p) = p + 1$ for every listed $p \equiv 3 \pmod 4$, matching the
> supersingularity of the $j = 1728$ factors $E_1, E_3$ ([[Kani-Rosen splitting of the Fermat quartic]]). For
> $k = 5$ and $p \not\equiv 1 \pmod 5$ the count $p + 1$ follows from the same bijection argument
> ([[k=5 Fermat quintic]]).

**Code.** `src/fermatgroups/counting.py::closed_form_group_order` (returns $p + 1$ for $p \equiv 2 \pmod 3$),
`projective_count`.

**Verified by:** `tests/test_groups.py::test_closed_form_orders` (asserts `projective_count(3, p) == p + 1` for every
prime $p \equiv 2 \pmod 3$, $5 \le p < 200$).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 3, $\#E = p + 1$ for all $p \equiv 2 \pmod 3$ below 1000.

**See also** (notes linking here): [[Anomalous curves]] · [[CM and the omega automorphism]] · [[Gauss count for the Fermat cubic]] · [[Infographic]] · [[The 2026 twist]] · [[k=4 Fermat quartic]]

[[Menezes-Okamoto-Vanstone 1993]] · [[Silverman AEC]] · [[00 Map of Content]]
