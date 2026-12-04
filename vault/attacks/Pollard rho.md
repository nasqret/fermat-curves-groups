---
tags: [attack, dlp, k3, exponential, generic]
aliases: ["Pollard rho", "rho", "r-adding walk", "Teske walk", "sqrt(pi n/4)"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# Pollard ρ and $r$-adding walks ($k = 3$)

**Idea** ([[Pollard 1978]]). Walk pseudo-randomly in $\langle P \rangle$ (order $n$) through points
$X_i = a_iP + b_iQ$ with known $a_i, b_i$; a collision $X_i = X_j$ gives
$(a_i - a_j)P = (b_j - b_i)Q$, hence $\log_P Q = (a_i - a_j)(b_j - b_i)^{-1} \bmod n$ when $b_i \ne b_j$.
Birthday paradox: a collision after $O(\sqrt n)$ steps, with $O(1)$ memory (cycle finding) — and it parallelises.

**Constants** (`FACTS.md`).
- Plain walk: $\approx \sqrt{\pi n/2}$ steps — what `pollard_rho` in this repo does.
- With the negation map (classes $\{\pm P\}$, available on every elliptic curve): $\approx \sqrt{\pi n/4}$ — the figure
  behind the ρ column of the [[Attack cost table]].
- With classes under $\mathrm{Aut}(E, O) \cong \mathbb{Z}/6$ ($p \equiv 1 \bmod 3$): $\approx \sqrt{\pi n/12}$, a $\sqrt 6$
  speed-up over plain ρ and $\sqrt 3$ over ρ with negation ([[Automorphism speed-up of rho]]).
All of these are **exponential** in $\log n$. In the classical picture (refereed literature up to 2025) ρ was the best
known attack on general elliptic curves, and no subexponential one was known ([[k=3 Fermat cubic]]).

**After the 2026 preprints** ([[The 2026 twist]]; unrefereed, not verified in this repo). Subexponential algorithms are
now claimed, but by the authors' own estimates ρ still wins at every practical size: [[Akshima et al 2026]] put the
crossover at group orders $r \approx 2^{2^{10^{15}}}$, the [[Kaarelson 2026]] README at
$\log_2\log_2 p \gtrsim 6.3\cdot 10^7$. ρ also stays the best *generic* algorithm: the 2026 algorithms compute on
point coordinates, so they do not contradict the generic lower bound (`FACTS.md`).

**$r$-adding walks** ([[Teske 1998]]). Partition the group into $r$ classes by a hash of the point; step
$X \mapsto X + M_i$ with precomputed $M_i = c_iP + d_iQ$. With $r \approx 20$ the walk behaves close to random, unlike
Pollard's original 3-way walk. The repo uses $r = 20$ with Floyd cycle detection (tortoise and hare).

**Measured** (`FACTS.md`): on the Fermat cubic, $q$ = 16…29 bits: 624 … 22 932 steps ($\approx \sqrt q$), $\le 0.2$ s.

**Cost at scale.** $\log_2$ cost $\approx b/2 - \tfrac12\log_2 9 + \tfrac12\log_2(\pi/4)$ for $q \approx p/9$:
126.2 at 256-bit $p$, 1534.2 at 3072-bit $p$ ([[Attack cost table]], [[Fermat-255]]).

**When ρ is not the end.** Special curves fall faster: small [[Embedding degree]] ([[MOV and Frey-Rueck]]),
$\#E = p$ ([[Anomalous curves]]). In genus $\ge 3$ index calculus wins ([[Index calculus in higher genus]]).

**Implementation.** `pollard_rho` is the plain walk, $\sqrt{\pi n/2}$ (`FACTS.md`): it uses neither the negation nor
the $\omega$-map. The returned step count is the number of tortoise steps of Floyd's method; each costs three group
additions (one for the tortoise, two for the hare).

**Code.** `src/fermatgroups/dlp.py::pollard_rho`, `random_point`, `bsgs` (baseline).

**Verified by:** `tests/test_groups.py::test_pollard_rho_small` (first $p > 10^6$, $p \equiv 1 \bmod 3$, with $\#E/9$
prime; recovers a random log in the order-$q$ subgroup); `scripts/verify_facts.py` (column `k3_rho`).

**See also** (notes linking here): [[Index calculus and NFS]] · [[Negation as reflection]] · [[Open questions]] · [[secp256k1 twist]]

[[Discrete logarithm problem]] · [[Infographic]] (scene k=3) · [[00 Map of Content]]
