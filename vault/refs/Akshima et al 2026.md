---
tags: [ref, preprint, preprint-2026, ecdlp]
aliases: ["Akshima et al.", "Akshima, Bacho, Huang, Kiltz, Nishaburi, Nooripoor, Tittelbach, Wiedijk", "A Subexponential Time Algorithm for Elliptic Curve Discrete Logarithm", "bochum-crypto/subexponential-ecdl"]
status: verified
source: "FACTS.md § References; § Status of k = 3 (as of 4 December 2026) — The 2026 twist"
---

# Akshima et al. 2026

**Reference** (as listed in `FACTS.md`): Akshima, R. Bacho, Y.-H. Huang, E. Kiltz, A. Nishaburi, S. Nooripoor,
N. Tittelbach, E. Wiedijk, *A Subexponential Time Algorithm for Elliptic Curve Discrete Logarithm*, preprint v1.0,
2 Dec 2026 (v0.1 28 Oct 2026), https://github.com/bochum-crypto/subexponential-ecdl. Affiliations: Ruhr-Universität
Bochum; MPI-SP.

> [!warning] Unrefereed preprint, read only in part
> Read for this project: the v1.0 PDF, pp. 1–7. `status: verified` means only that this note matches what `FACTS.md`
> records from those pages. The algorithm, its analysis and the crossover estimate are not checked in this repo.

**Claims** (pp. 1–7, as recorded):
- A classical algorithm with **expected time $2^{O(b/(\log b)^{1/4})}$** for elliptic curves over $b$-bit prime fields,
  any cofactor; also for Jacobians of fixed-genus hyperelliptic curves ([[Index calculus in higher genus]]).
- Index calculus with randomly hashed factor bases; the relation search is encoded as a Boolean tensor network
  ([[Boolean tensor contraction]], [[Index calculus and NFS]]).
- The bound is $2^{o(b)}$, "though not $2^{O(b^{1-\varepsilon})}$". No contradiction with the generic lower bound,
  because the algorithm computes on point coordinates ([[Discrete logarithm problem]]).
- **Practical impact (§1.4):** estimated crossover with ρ at group orders $r \approx 2^{2^{10^{15}}}$
  ($\log_2 b \approx 10^{15}$) for one implementation; at the sizes used in practice "our analysis yields no
  improvement over [ρ]" ([[Pollard rho]]).
- Context: they also cite an independent refutation of ETH by Claude (Anthropic) and an alternative proof by Mazor and
  Pass ([[Exponential Time Hypothesis]]).

**Why it matters here.** This is the claim that moves the $k = 3$ rung from "exponential" to "subexponential on paper"
([[The 2026 twist]], [[k=3 Fermat cubic]]); "any cofactor" includes the Fermat cubic's cofactor 9. By the authors' own
estimate, groups of the size of [[Fermat-255]] stay at ρ's cost.

## Cited by
<!-- cited-by:start -->
- [[Attack cost table]]
- [[Boolean tensor contraction]]
- [[Discrete logarithm problem]]
- [[Exponential Time Hypothesis]]
- [[Fermat-255]]
- [[Index calculus and NFS]]
- [[Index calculus in higher genus]]
- [[Infographic]]
- [[Open questions]]
- [[Pollard rho]]
- [[The 2026 twist]]
- [[k=3 Fermat cubic]]
<!-- cited-by:end -->

[[00 Map of Content]]
