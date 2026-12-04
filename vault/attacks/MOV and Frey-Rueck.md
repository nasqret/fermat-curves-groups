---
tags: [attack, dlp, k3, pairing, subexponential]
aliases: ["MOV attack", "Frey-Rück attack", "Frey-Ruck", "pairing attack", "MOV/FR"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# MOV / Frey–Rück pairing attack

**Idea** ([[Menezes-Okamoto-Vanstone 1993]] with the Weil pairing; [[Frey-Rueck 1994]] with the Tate pairing).
Let $P \in E(\mathbb{F}_p)$ have prime order $q$ and [[Embedding degree]] $k$ (least $k$ with $q \mid p^k - 1$). A
bilinear pairing $e$ with $e(P, R) \ne 1$ for a suitable $R$ maps
$$ Q = xP \ \longmapsto\ e(Q, R) = e(P, R)^x \in \mu_q \subseteq \mathbb{F}_{p^k}^{*}, $$
so the ECDLP becomes a DLP in $\mathbb{F}_{p^k}^{*}$, solved by [[Index calculus and NFS]]. Small $k$ ⇒ subexponential.

**The Fermat cubic trapdoor.** For $p \equiv 2 \pmod 3$ the [[k=3 Fermat cubic]] is supersingular, $\#E = p + 1$,
embedding degree **2** ([[Supersingular curve]]): MOV moves its DLP into $\mathbb{F}_{p^2}^{*}$ — into the order-$(p+1)$
torus, the same group as the non-split circle ([[Torus]], [[k=2 Circle]]). So at $p \equiv 2 \pmod 3$ the cubic
collapses to the security level of $k = 2$. **Use $p \equiv 1 \pmod 3$ only.**

**Fermat-255 is safe from it**: embedding degree $> 1000$ ([[Fermat-255]]).

**General lesson** (`FACTS.md`, classical picture: refereed literature up to 2025): subexponential or polynomial
attacks on elliptic curves existed only for special curves — small embedding degree (this note) or anomalous
$\#E = p$ ([[Anomalous curves]]). 2026 preprints claim subexponential algorithms for general curves, unrefereed and not
verified here ([[The 2026 twist]]). Frey–Rück is phrased for divisor class groups of curves, so it applies to
[[Jacobian]]s as well.

**Code.** Not implemented in the repo (no pairing code). The precondition is: `src/fermatgroups/counting.py::closed_form_group_order`
returns $p + 1$ for $p \equiv 2 \pmod 3$.

**Verified by:** `tests/test_groups.py::test_closed_form_orders` (supersingular order $p + 1$); the attack itself is
cited, not run.

**See also** (notes linking here): [[Attack cost table]] · [[Discrete logarithm problem]] · [[Infographic]] · [[Pollard rho]]

[[SafeCurves]] · [[00 Map of Content]]
