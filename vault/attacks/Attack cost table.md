---
tags: [attack, costs, data]
aliases: ["cost table", "attack costs", "security comparison", "log2 cost"]
status: verified
source: "FACTS.md § Attack cost table (log₂ of operations, indicative, no o(1) terms) — from facts.json"
---

# Attack cost table

$\log_2$ of the number of operations of the best known attack in the refereed literature (up to 2025), against the
bit length of $p$ — **indicative, no $o(1)$ terms**. All values from `facts/facts.json` → `attack_cost_log2`. Units are
mixed (`FACTS.md`): bit operations for Euclid, bit operations for the NFS model, group operations for ρ.

| bits of $p$ | $k=1$: [[Extended Euclid attack]] | $k=2$: [[Index calculus and NFS]] $L(1/3)$, split case | $k=3$: [[Pollard rho]] with negation, $\sqrt{\pi q/4}$, $q \approx p/9$ |
|---|---|---|---|
| 64 | 12.0 | 23.9 | 30.2 |
| 128 | 14.0 | 33.7 | 62.2 |
| 256 | 16.0 | 46.7 | 126.2 |
| 512 | 18.0 | 63.9 | 254.2 |
| 1024 | 20.0 | 86.8 | 510.2 |
| 2048 | 22.0 | 116.9 | 1022.2 |
| 3072 | 23.2 | 138.7 | 1534.2 |
| 4096 | 24.0 | 156.5 | 2046.2 |

**Formulas** (as in `scripts/verify_facts.py`), $b$ = bits of $p$, $\ln p = b\ln 2$:
- $k = 1$: $2\log_2 b = \log_2 b^2$, the $O(\log^2 p)$ of [[Extended Euclid attack]] (on the unit, see
  [[Open questions]] §7);
- $k = 2$: $1.923\,(\ln p)^{1/3}(\ln\ln p)^{2/3} / \ln 2$ — $L_p[1/3, (64/9)^{1/3}]$ without $o(1)$ (constant: [[Schirokauer 1993]]);
- $k = 3$: $b/2 - \tfrac12\log_2 9 + \tfrac12\log_2(\pi/4)$ — $\sqrt{\pi q/4}$ with $q = p/9$ (cofactor 9 from
  [[Flexes and 3-torsion]]).

**Reading.** Polynomial vs subexponential vs exponential — in the classical picture, the three classes of the
[[Discrete logarithm problem]] on the three group-carrying rungs of the [[Fermat family]]. Security equivalence
([[NIST SP 800-57]]): 128-bit security ↔ 3072-bit finite field ↔ 256-bit elliptic curve. (`FACTS.md` rounds the
$k = 1$ entries to 16 and 23, and the $k = 3$ entries to 126 and 1534.)

**Scope of the columns** (`FACTS.md` headers). The $k = 2$ column is the split case $\mathbb{F}_p^{*}$ (the non-split
case costs $L_{p^2}[1/3]$); the $k = 3$ column is ρ with the negation map and assumes $p \equiv 1 \pmod 3$ (no MOV,
[[MOV and Frey-Rueck]]). Using the full $\mathbb{Z}/6$ ([[Automorphism speed-up of rho]]) would subtract
$\log_2\sqrt 3 \approx 0.8$ more bits (derived). Genus $\ge 3$ is absent because those curves are not groups
([[Index calculus in higher genus]] for their Jacobians).

**Not in the table: the 2026 preprints** (`FACTS.md`). Their bounds carry unknown constants, and their crossover
with ρ lies far beyond these sizes ([[The 2026 twist]]; [[Akshima et al 2026]] estimate group orders around
$2^{2^{10^{15}}}$).

**NFS model vs NIST** (`FACTS.md`): without its $o(1)$ term the NFS model reaches $2^{128}$ near 2538 bits, not NIST's
3072 (recomputed: 128.01 bits at $b = 2538$).

**Code / Verified by:** `scripts/verify_facts.py` (function `nfs_bits` and the `attack_cost_log2` dictionary) →
`facts/facts.json`.

**See also** (notes linking here): [[Genus criterion for group laws]] · [[Hasse bound]] · [[Open questions]] · [[Torus]] · [[k=1 Line]] · [[k=2 Circle]]

[[Infographic]] (finale) · [[00 Map of Content]]
