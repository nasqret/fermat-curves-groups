---
tags: [ref, preprint, preprint-2026, ecdlp, eprint]
aliases: ["Liu–Zhang–Ren", "Liu, Zhang, Ren", "ePrint 2026/3020", "A Deterministic Subexponential-time Algorithm for the Discrete Logarithm Problem"]
status: verified
source: "FACTS.md § References; § Status of k = 3 (as of 4 December 2026) — The 2026 twist"
---

# Liu, Zhang, Ren 2026 (ePrint 2026/3020)

**Reference** (as listed in `FACTS.md`): S. Liu, B. Zhang, K. Ren, *A Deterministic Subexponential-time Algorithm for
the Discrete Logarithm Problem*, IACR ePrint 2026/3020, https://eprint.iacr.org/2026/3020. Zhejiang University;
received 24 Nov 2026, since revised.

> [!warning] Unrefereed; only the abstract was read
> Read for this project: the ePrint abstract page (the PDF refused automated access). `status: verified` means only
> that this note matches what `FACTS.md` records from that abstract.

**Claims** (abstract, as recorded):
- **Deterministic**, worst-case time $2^{O(b/\sqrt{\log\log b})} = p^{o(1)}$, space $2^{O(b/(\log b)^{1/4})}$.
- For prime-order elliptic curves over $\mathbb{F}_p$ ($p > 3$), and for $\mathbb{F}_p^{*}$.
- **Conditional** on OpenAI's "Cauchy–Hermite Boolean tensor contraction construction"
  ([[Boolean tensor contraction]], [[Exponential Time Hypothesis]]).

**Why it matters here** (derived from the claims above):
- The Fermat cubic never has prime order: $\#E = p + 1$ is even for $p \equiv 2 \pmod 3$, and $9 \mid \#E$ for
  $p \equiv 1 \pmod 3$ ([[Flexes and 3-torsion]]). The claim as recorded therefore covers it only if it extends to a
  prime-order subgroup with a cofactor, which the abstract (as recorded) does not say. secp256k1, of prime order, is
  covered as stated ([[secp256k1 twist]]).
- For $\mathbb{F}_p^{*}$ (the split [[k=2 Circle]]) the bound is asymptotically far above the heuristic
  $L_p[1/3]$ of NFS ([[Index calculus and NFS]]), so it does not change the $k = 2$ column; what it adds there is a
  deterministic worst-case bound.
- See [[The 2026 twist]] for the whole story.

## Cited by
<!-- cited-by:start -->
- [[Boolean tensor contraction]]
- [[Exponential Time Hypothesis]]
- [[Flexes and 3-torsion]]
- [[Glossary]]
- [[Index calculus and NFS]]
- [[Infographic]]
- [[Open questions]]
- [[The 2026 twist]]
- [[k=2 Circle]]
- [[k=3 Fermat cubic]]
- [[secp256k1 twist]]
<!-- cited-by:end -->

[[00 Map of Content]]
