---
tags: [ref, preprint, preprint-2026, ecdlp, code]
aliases: ["Kaarelson", "A Fast Algorithm for Elliptic-Curve Discrete Logarithms", "fast-ecdlp"]
status: verified
source: "FACTS.md § References; § Status of k = 3 (as of 4 December 2026) — The 2026 twist"
---

# Kaarelson 2026

**Reference** (as listed in `FACTS.md`): K. Kaarelson, *A Fast Algorithm for Elliptic-Curve Discrete Logarithms*,
preprint 2026, https://github.com/kaarelkaarelson/fast-ecdlp (read via the fork https://github.com/Slait/fast-ecdlp).
ePrint identifier: "to appear".

> [!warning] Unrefereed; only the README was read
> Read for this project: the README of the repository, through the fork named above. `status: verified` means only
> that this note matches what `FACTS.md` records from that README. The paper, the code and the Lean files were not read
> or run here.

**Claims** (README, as recorded):
- A **Las Vegas** algorithm for **every** elliptic curve over $\mathbb{F}_p$, expected time $p^{2/m + o(1)}$ for every
  fixed $m$.
- Method: Semaev index calculus with a fast decomposition step ([[Index calculus and NFS]]).
- Crossover: it beats ρ only once $\log_2\log_2 p \gtrsim 5\cdot 10^{11}$ (version 1), $6.3\cdot 10^{7}$ (version 2)
  ([[Pollard rho]]).
- The Lean formalization covers the decomposition step, not the discrete-log theorem.

**Why it matters here.** A second route past ρ on paper, for every curve over a prime field, the [[k=3 Fermat cubic]]
included ([[The 2026 twist]]). For fixed $m$ the bound is a power of $p$; its exponent $2/m$ is below ρ's $1/2$ once
$m \ge 5$ (derived). A 255-bit $p$ has $\log_2\log_2 p \approx 8$.

## Cited by
<!-- cited-by:start -->
- [[Glossary]]
- [[Index calculus and NFS]]
- [[Infographic]]
- [[Open questions]]
- [[Pollard rho]]
- [[The 2026 twist]]
- [[k=3 Fermat cubic]]
<!-- cited-by:end -->

[[00 Map of Content]]
