---
tags: [concept, point-counting]
aliases: ["Hasse bound", "Hasse-Weil bound", "Weil bound", "trace of Frobenius"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Hasse bound (and Hasse–Weil)

**Elliptic curves.** For $E/\mathbb{F}_p$, write $\#E(\mathbb{F}_p) = p + 1 - t$. Then
$$ \lvert t \rvert \le 2\sqrt p . $$
**Curves of genus $g$** (Weil): $\lvert \#C(\mathbb{F}_p) - (p + 1) \rvert \le 2g\sqrt p$.

**In this project.**
- [[k=3 Fermat cubic]], $p \equiv 1 \pmod 3$: $t = -A$ with $4p = A^2 + 27B^2$, so $A^2 \le 4p$ — Gauss's formula
  satisfies Hasse automatically ([[Gauss count for the Fermat cubic]]).
- $p \equiv 2 \pmod 3$: $t = 0$ ([[Supersingular curve]]).
- Large prime subgroups: $\#E \approx p$, so a cofactor-9 curve has $q \approx p/9$ — the assumption behind the
  ρ column of the [[Attack cost table]].
- [[secp256k1 twist]]: the two twists have traces $\pm t$ with $t = 432420386565659656852420866390673177327$,
  a 129-bit number, below $2\sqrt p \approx 2^{129}$ (derived here, not a repo check).
- Genus 3 and 6: the brute-force counts in `facts/facts.json` (`k4_projective`, `k5_projective`) respect
  $\lvert \#C - (p+1) \rvert \le 6\sqrt p$ and $\le 12\sqrt p$ (checked while building this vault; not a repo test).
- [[Jacobian]]s: $\#J(C)(\mathbb{F}_q) \in [(\sqrt q - 1)^{2g}, (\sqrt q + 1)^{2g}]$, i.e. $\approx q^g$.

> [!note] Status
> A theorem ([[Silverman AEC]], [[Weil 1949]]), not machine-checked by the repo. The repo's tests check exact orders,
> which imply the bound in each case.

**Code.** `src/fermatgroups/counting.py::closed_form_group_order`, `projective_count`.

**Verified by:** consistent with `tests/test_groups.py::test_closed_form_orders` and `facts/facts.json`
(`orders_small_p`); the bound itself is cited, not tested.

**See also** (notes linking here): [[Anomalous curves]] · [[Faltings and FLT]] · [[Fermat family]] · [[Genus]] · [[k=5 Fermat quintic]]

[[Glossary]] · [[00 Map of Content]]
