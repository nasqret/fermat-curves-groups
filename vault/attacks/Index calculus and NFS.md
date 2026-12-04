---
tags: [attack, dlp, k2, subexponential, finite-field]
aliases: ["index calculus", "NFS", "number field sieve", "L(1/3)", "L_p[1/3, (64/9)^(1/3)]"]
status: verified
source: "FACTS.md § k = 2 — the circle x² + y² = 1"
---

# Index calculus and the number field sieve ($k = 2$)

**Step 0 — transfer.** The [[k=2 Circle]] is a [[Torus]]: $(x, y) \mapsto x + iy$ embeds it into $\mathbb{F}_p^{*}$
($p \equiv 1 \bmod 4$) or into the norm-one subgroup of $\mathbb{F}_{p^2}^{*}$ ($p \equiv 3 \bmod 4$). The circle DLP
is a finite-field DLP.

**Index calculus in $\mathbb{F}_p^{*}$** (the repo's version). Fix a factor base of small primes $\le B$.
1. *Relations*: for random $r$, if $\gamma^r \bmod p$ is $B$-smooth, $\gamma^r = \prod \ell^{e_\ell}$ gives a linear
   relation $r \equiv \sum e_\ell \log_\gamma \ell \pmod q$.
2. *Linear algebra* modulo the prime $q \mid p - 1$: solve for the $\log_\gamma \ell$.
3. *Individual log*: find $s$ with $h\gamma^s$ smooth; then $\log_\gamma h = \sum e_\ell \log_\gamma \ell - s$.

Smoothness probabilities make this subexponential, $L_p[1/2]$ for the basic method.

**The number field sieve** (relations from two number fields sharing a root mod $p$) achieves, in the split case,
$$ L_p[1/3, (64/9)^{1/3}] \approx \exp\!\big(1.923\,(\ln p)^{1/3}(\ln\ln p)^{2/3}\big), $$
**subexponential**: 128-bit security needs $p \approx 3072$ bits ([[NIST SP 800-57]]). With the $o(1)$ dropped,
this is 46.7 bits of work at 256-bit $p$ and 138.7 at 3072-bit $p$ ([[Attack cost table]]).
The constant $(64/9)^{1/3}$ is Schirokauer's ([[Schirokauer 1993]]); [[Gordon 1993]], the first NFS for discrete logs
in $\mathbb{F}_p$, had $3^{2/3} \approx 2.08$ (`FACTS.md`).

**Non-split case** ($p \equiv 3 \pmod 4$): the log lives in $\mathbb{F}_{p^2}^{*}$ and the cost is $L_{p^2}[1/3]$ (NFS
variants for $\mathbb{F}_{p^2}$; `FACTS.md`). The repo implements and tests only the split case.

**Measured** (`FACTS.md`): $p = 4q + 1$ of 28 / 32 / 36 bits, factor base of 35 primes: 0.02 / 0.09 / 0.41 s.

**Same engine elsewhere.** After a pairing, elliptic-curve DLPs with small [[Embedding degree]] land here
([[MOV and Frey-Rueck]]). In higher genus, index calculus works directly on the [[Jacobian]]
([[Index calculus in higher genus]]). In the classical picture no useful factor base was known on ordinary elliptic
curves — the reason $k = 3$ was exponential ([[Pollard rho]]). The 2026 preprints claim index calculus on elliptic
curves after all, unrefereed and not verified here: randomly hashed factor bases with the relation search encoded as a
Boolean tensor network ([[Akshima et al 2026]], [[Boolean tensor contraction]]), and Semaev index calculus with a fast
decomposition step ([[Kaarelson 2026]]). See [[The 2026 twist]].

**Code.** `src/fermatgroups/dlp.py::index_calculus` (with `_small_primes`, `_factor_over`, `_solve_mod`),
`find_circle_test_prime` ($p = 4q + 1$), `circle_to_field`.

**Verified by:** `tests/test_groups.py::test_index_calculus_breaks_circle` ($p = 4q + 1$ of 28 bits, $B = 150$, recovers
$123456 \bmod q$); `scripts/verify_facts.py` (`attack_cost_log2`, column `k2_nfs`).

**See also** (notes linking here): [[Discrete logarithm problem]] · [[Extended Euclid attack]] · [[Liu Zhang Ren 2026]] · [[Open questions]] · [[Supersingular curve]]

[[Gordon 1993]] · [[Schirokauer 1993]] · [[Infographic]] (scene k=2) · [[00 Map of Content]]
