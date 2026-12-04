---
tags: [concept, complexity, preprint-2026]
aliases: ["ETH", "Exponential Time Hypothesis", "ETH refutation", "refutation of ETH"]
status: sketch
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The 2026 twist"
---

# Exponential Time Hypothesis (ETH)

> [!note] Background (standard, not stated in `FACTS.md`)
> ETH (Impagliazzo–Paturi, 2001) asserts that there is a $\delta > 0$ such that 3-SAT on $n$ variables cannot be
> solved in time $O(2^{\delta n})$; in particular no $2^{o(n)}$ algorithm exists. Counting the satisfying assignments
> of a formula is at least as hard as deciding whether one exists, and $n\log\log n/\sqrt{\log n} = o(n)$, so the
> counting algorithm below would refute ETH.

**The 2026 claims** (as `FACTS.md` records them; second-hand):
- **October 2026.** OpenAI announced an algorithm that counts the satisfying assignments of $k$-CNF formulas in time
  $2^{O(n\log\log n/\sqrt{\log n})}$, which would refute ETH; the manuscript is under external review. Its engine
  solves [[Boolean tensor contraction]] on networks with $s$ edges in time $2^{O(s/\sqrt{\log s})}$.
- [[Akshima et al 2026]] also cite an independent refutation of ETH by Claude (Anthropic) and an alternative proof by
  Mazor and Pass.
- No OpenAI, Anthropic or Mazor–Pass document is among the sources read for this project. Hence `status: sketch`.

**Why it matters here.** These claims are the spark of [[The 2026 twist]]. [[Akshima et al 2026]] encode the relation
search of elliptic-curve index calculus as a Boolean tensor network, and [[Liu Zhang Ren 2026]] is explicitly
conditional on OpenAI's contraction construction. Whether the Akshima et al. result depends on the unrefereed
contraction algorithm is not recorded in `FACTS.md` ([[Open questions]] §1).

**Verified by:** nothing in this repo; claims only.

**See also** (notes linking here): [[Infographic]]

[[The 2026 twist]] · [[Glossary]] · [[00 Map of Content]]
