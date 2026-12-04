---
tags: [concept, complexity, algorithm, preprint-2026]
aliases: ["tensor network contraction", "Boolean tensor network", "Cauchy–Hermite construction", "Cauchy–Hermite Boolean tensor contraction construction"]
status: sketch
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The 2026 twist"
---

# Boolean tensor contraction

**Claims** (as `FACTS.md` records them):
- The engine of OpenAI's $k$-CNF counting algorithm (October 2026, manuscript under external review) solves Boolean
  tensor contraction on networks with $s$ edges in time $2^{O(s/\sqrt{\log s})}$. This is second-hand: no OpenAI
  document was read ([[Exponential Time Hypothesis]]).
- [[Akshima et al 2026]] encode the relation search of their elliptic-curve index calculus as a Boolean tensor network.
- [[Liu Zhang Ren 2026]] is conditional on OpenAI's "Cauchy–Hermite Boolean tensor contraction construction".

> [!note] Background (standard, not stated in `FACTS.md`)
> A tensor network is a graph whose vertices carry tensors and whose edges are shared indices. Contracting it means
> summing the product of all tensor entries over every assignment of the edge indices. With Boolean (two-valued)
> indices the direct sum has $2^s$ terms for $s$ edges, so a $2^{O(s/\sqrt{\log s})}$ algorithm runs in $2^{o(s)}$.
> Counting the satisfying assignments of a CNF formula is such a contraction (one tensor per clause, copy tensors for
> the variables), which is how a contraction algorithm becomes a counting algorithm.

**Why it matters here.** It is the common engine behind the 2026 claims ([[The 2026 twist]]). If the contraction
algorithm does not survive review, [[Liu Zhang Ren 2026]] loses its premise. What it would mean for
[[Akshima et al 2026]] is not recorded ([[Open questions]] §1).

**Verified by:** nothing in this repo; claims only.

**See also** (notes linking here): [[Infographic]]

[[The 2026 twist]] · [[Index calculus and NFS]] · [[00 Map of Content]]
