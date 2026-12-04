---
tags: [concept, dlp, k3, ecdlp, preprint-2026]
aliases: ["2026 twist", "plot twist", "2026 preprints", "subexponential ECDLP claims", "status of k = 3"]
status: sketch
source: "FACTS.md § Status of k = 3 (as of 4 December 2026)"
---

# The 2026 twist: subexponential ECDLP, on paper

*Status as of 4 December 2026, following `FACTS.md` § Status of $k = 3$.*

> [!warning] Unrefereed preprints, not verified in this repo
> Steps 1–4 of the story below are claims, recorded as `FACTS.md` records them; step 5 and the thesis section are
> `FACTS.md`'s own assessment. Sources actually
> read: the [[Akshima et al 2026]] PDF (v1.0, pp. 1–7); only the abstract page of ePrint 2026/3020
> ([[Liu Zhang Ren 2026]]; its PDF refused automated access); only the README of the [[Kaarelson 2026]] repository.
> No algorithm was run or checked here. The note is `sketch` because step 1 is second-hand: no OpenAI, Anthropic or
> Mazor–Pass document was read.

## Before: the classical picture (refereed literature up to 2025)
- For $k = 3$ the best known generic DLP algorithms were **exponential**: [[Pollard rho]], $\approx\sqrt{\pi n/2}$
  steps for the plain walk, $\sqrt{\pi n/4}$ with the negation map.
- Subexponential or polynomial attacks existed only for special curves: small [[Embedding degree]]
  ([[MOV and Frey-Rueck]]) and anomalous $\#E = p$ ([[Anomalous curves]]: Smart, Semaev, Satoh–Araki).
- The Fermat cubic is such a special curve when $p \equiv 2 \pmod 3$ ([[Supersingular curve]]). For
  $p \equiv 1 \pmod 3$ its order-6 automorphism group gives $\approx\sqrt{\pi n/12}$, still exponential
  ([[Automorphism speed-up of rho]]).

## The story, in order
1. **October 2026, the spark.** OpenAI announced an algorithm that counts the satisfying assignments of $k$-CNF
   formulas in time $2^{O(n\log\log n/\sqrt{\log n})}$, which would refute the [[Exponential Time Hypothesis]]
   (manuscript under external review). Its engine solves [[Boolean tensor contraction]] on networks with $s$ edges in
   time $2^{O(s/\sqrt{\log s})}$. Akshima et al. also cite an independent refutation of ETH by Claude (Anthropic) and an
   alternative proof by Mazor and Pass.
2. **28 October 2026 (v0.1) → 2 December 2026 (v1.0): [[Akshima et al 2026]].** A classical algorithm for elliptic
   curves over $b$-bit prime fields, any cofactor (also Jacobians of fixed-genus hyperelliptic curves), in expected time
   $$ 2^{O(b/(\log b)^{1/4})}. $$
   Method: index calculus with randomly hashed factor bases; the relation search is encoded as a Boolean tensor
   network. This is $2^{o(b)}$, "though not $2^{O(b^{1-\varepsilon})}$". It does not contradict the generic lower
   bound, because the algorithm computes on point coordinates. **Practical impact (their §1.4):** the estimated
   crossover with ρ is at group orders $r \approx 2^{2^{10^{15}}}$ ($\log_2 b \approx 10^{15}$) for one implementation;
   at the sizes used in practice "our analysis yields no improvement over [ρ]".
3. **[[Kaarelson 2026]]** (per its README). A Las Vegas algorithm for **every** elliptic curve over $\mathbb{F}_p$,
   expected time $p^{2/m + o(1)}$ for every fixed $m$ (Semaev index calculus with a fast decomposition step). It beats
   ρ only once $\log_2\log_2 p \gtrsim 5\cdot 10^{11}$ (version 1), $6.3\cdot 10^{7}$ (version 2). The Lean
   formalization covers the decomposition step, not the discrete-log theorem.
4. **[[Liu Zhang Ren 2026]]** (IACR ePrint 2026/3020, received 24 November 2026, since revised). **Deterministic**,
   worst-case time $2^{O(b/\sqrt{\log\log b})} = p^{o(1)}$, space $2^{O(b/(\log b)^{1/4})}$, for prime-order elliptic
   curves over $\mathbb{F}_p$ ($p > 3$) and for $\mathbb{F}_p^{*}$. **Conditional** on OpenAI's "Cauchy–Hermite
   Boolean tensor contraction construction".
5. **Undisclosed attacks** (the user's "or even worse"): not assessable. Recorded as a possibility, not a fact.

## What this does to the thesis (`FACTS.md`)
- Asymptotically, genus 1 joins the subexponential club *on paper*, as the user's draft said. The ladder becomes
  $k = 1$ polynomial; $k = 2$ $L_p[1/3]$ (heuristic NFS), i.e. $2^{O(b^{1/3}(\log b)^{2/3})}$; $k = 3$
  $2^{O(b/(\log b)^{1/4})}$ (claimed).
- The ordering survives: the cubic is still by far the hardest of the three, and ρ still wins at every practical size.
- The first version of `FACTS.md` "corrected" the user to "exponential only". That reflected the literature up to
  mid-2026 and is superseded.
- The [[Attack cost table]] leaves the 2026 bounds out: they carry unknown constants, and their crossover with ρ lies
  far beyond the table's sizes.

## What it means for the Fermat cubic (derived from the claims above)
- [[Akshima et al 2026]] (any cofactor) and [[Kaarelson 2026]] (every curve over $\mathbb{F}_p$) cover the
  [[k=3 Fermat cubic]] as stated. [[Liu Zhang Ren 2026]] covers prime-order curves only, and the Fermat cubic never has
  prime order ($9 \mid \#E$ for $p \equiv 1 \pmod 3$, $\#E = p + 1$ even for $p \equiv 2$).
- The practical advice is unchanged: $p \equiv 1 \pmod 3$ with $\#E/9$ prime, as for [[Fermat-255]]. Its 252-bit
  subgroup is far below every crossover above.

> [!note] For scale (derived arithmetic, not in `FACTS.md`)
> A 256-bit group has $b = 256$, so $\log_2 b = 8$, and $\log_2\log_2 p \approx 8$ for a 255-bit $p$. The
> Akshima et al. crossover needs $\log_2 b \approx 10^{15}$; Kaarelson's version 2 needs
> $\log_2\log_2 p \gtrsim 6.3\cdot 10^7$. For fixed $m$, Kaarelson's exponent $2/m$ is below ρ's $1/2$ once $m \ge 5$.

**Open questions** raised by the twist: [[Open questions]] §1. **In the animation:** the final chapter `#twist` of
the [[Infographic]].

**Verified by:** nothing in this repo; these are the authors' claims. The classical picture above is the one the rest
of the vault verifies (see [[Pollard rho]], [[MOV and Frey-Rueck]], [[Anomalous curves]]).

**See also** (notes linking here): [[GLV scalar multiplication]] · [[Genus criterion for group laws]] · [[Index calculus and NFS]] · [[Index calculus in higher genus]] · [[Pollard 1978]]

[[k=3 Fermat cubic]] · [[Discrete logarithm problem]] · [[00 Map of Content]]
