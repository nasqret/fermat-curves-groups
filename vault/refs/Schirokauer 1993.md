---
tags: [ref, paper, attack-ref, finite-field]
aliases: ["Schirokauer", "Discrete logarithms and local units", "(64/9)^(1/3) constant"]
status: verified
source: "FACTS.md § References"
---

# Schirokauer 1993

**Reference** (as listed in `FACTS.md`): O. Schirokauer, Discrete logarithms and local units, Phil. Trans. R. Soc.
Lond. A 345 (1993) 409–423 (constant $(64/9)^{1/3}$).

**Why it matters here.** It is the source of the constant in
$L_p[1/3, (64/9)^{1/3}] \approx \exp\!\big(1.923\,(\ln p)^{1/3}(\ln\ln p)^{2/3}\big)$, the number-field-sieve cost of
discrete logarithms in $\mathbb{F}_p^{*}$. That is the cost of the split circle ($k = 2$, $p \equiv 1 \bmod 4$) and
the formula behind the $k = 2$ column of the attack cost table (46.7 bits at 256-bit $p$, 138.7 at 3072-bit $p$,
without $o(1)$). The first NFS for discrete logs in prime fields, [[Gordon 1993]], had the larger constant
$3^{2/3} \approx 2.08$.

## Cited by
<!-- cited-by:start -->
- [[Attack cost table]]
- [[Gordon 1993]]
- [[Index calculus and NFS]]
- [[Open questions]]
- [[k=2 Circle]]
<!-- cited-by:end -->

[[00 Map of Content]]
