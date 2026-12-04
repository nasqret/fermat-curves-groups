---
tags: [concept, pairing, security-criterion]
aliases: ["embedding degree", "MOV degree", "k_emb"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# Embedding degree

For a subgroup of prime order $q$ of $E(\mathbb{F}_p)$ with $q \ne p$, the **embedding degree** is the least
$k \ge 1$ with $q \mid p^k - 1$ (i.e. the order of $p$ in $(\mathbb{Z}/q)^{*}$). Then $\mu_q \subseteq \mathbb{F}_{p^k}^{*}$ and the
Weil or Tate pairing gives an injective homomorphism $\langle P \rangle \to \mathbb{F}_{p^k}^{*}$
([[MOV and Frey-Rueck]]), turning the ECDLP into a finite-field DLP ([[Index calculus and NFS]]).

**Rule of thumb.** Small $k$ ⇒ subexponential attack; for random curves $k$ is huge (of the order of $q$).

**In this project.**
- [[k=3 Fermat cubic]] with $p \equiv 2 \pmod 3$: supersingular, $\#E = p + 1$, **embedding degree 2**
  ([[Supersingular curve]]) — MOV-weak.
- [[Fermat-255]]: $p^k \not\equiv 1 \pmod q$ for all $k \le 1000$, i.e. **embedding degree $> 1000$**.
- The circle ([[k=2 Circle]]) needs no pairing: it already *is* a subgroup of $\mathbb{F}_p^{*}$ or
  $\mathbb{F}_{p^2}^{*}$ — "embedding degree 1 or 2" in spirit ([[Torus]]).

> [!warning] Not computed
> The embedding degree of the 220-bit prime factor of the [[secp256k1 twist]] order is not computed in this repo.

**Code.** The Fermat-255 check is inline in `scripts/verify_facts.py`
(`any(pow(pp, k, q) == 1 for k in range(1, 1001))`).

**Verified by:** `scripts/verify_facts.py` → `facts/facts.json` key `fermat255.embedding_degree_at_most_1000 = false`;
`tests/test_groups.py::test_closed_form_orders` (supersingular order $p + 1$ for $p \equiv 2 \pmod 3$).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 16, Fermat-255 has embedding degree $> 1000$.

**See also** (notes linking here): [[Anomalous curves]] · [[Discrete logarithm problem]] · [[Pollard rho]] · [[The 2026 twist]]

[[Menezes-Okamoto-Vanstone 1993]] · [[Frey-Rueck 1994]] · [[SafeCurves]] · [[00 Map of Content]]
