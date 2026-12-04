---
tags: [project, open-questions, research]
aliases: ["open problems", "todo research", "not verified"]
status: sketch
source: "not in FACTS.md — open items and consistency notes collected while building the vault"
---

# Open questions

> [!warning] Everything on this page is open or unverified
> The questions here are not answered by `FACTS.md`, the tests, `scripts/verify_facts.py` or `scripts/verify_pari.gp`.
> Facts quoted as starting points name their source. "Expected" means "what standard theory suggests", not a result of
> this project.

## 1. After the 2026 twist (added 4 December 2026)
The 2026 preprints claim subexponential ECDLP over prime fields ([[The 2026 twist]]). They are unrefereed and not
verified in this repo.
- **Does the crossover move to practical sizes?** [[Akshima et al 2026]] estimate the crossover with ρ at group orders
  $r \approx 2^{2^{10^{15}}}$ for one implementation. The [[Kaarelson 2026]] README moved from
  $\log_2\log_2 p \gtrsim 5\cdot 10^{11}$ (version 1) to $6.3\cdot 10^{7}$ (version 2); a 256-bit curve sits at
  $\log_2\log_2 p \approx 8$. Which constants dominate, and how far can they fall?
- **Does anything hit genus 1 at real sizes** (fields of 256 to 521 bits)? Neither the refereed literature up to 2025
  nor, by their own estimates, the 2026 preprints beat [[Pollard rho]] there on general curves. Undisclosed attacks
  are not assessable.
- **Dependencies.** Does the Akshima et al. result rest on OpenAI's contraction algorithm (under external review), as
  [[Liu Zhang Ren 2026]] explicitly does? `FACTS.md` does not record it ([[Boolean tensor contraction]],
  [[Exponential Time Hypothesis]]).
- **Cofactors.** Liu–Zhang–Ren claim prime-order curves; the Fermat cubic always has a cofactor ($9 \mid \#E$, or
  $\#E = p + 1$ even). Does the method extend to a prime-order subgroup?
- **Structure.** The $\mathbb{Z}/6$ automorphisms of the Fermat cubic buy ρ only a constant $\sqrt 6$
  ([[Automorphism speed-up of rho]]). Do they buy more against index-calculus methods like the 2026 ones?

## 2. Other families with the same genus ladder
Any family of *smooth plane curves of degree $k$* has the ladder $g = 0, 0, 1, 3, 6, \dots$ ([[Genus]]), so the
"groups stop at $k = 3$" statement ([[Genus criterion for group laws]]) is not special to Fermat. What *is* special is
the structure after the cut-off: CM, large automorphism groups, split Jacobians.
- Which other degree-$k$ families (e.g. Klein-type $x^{k-1}y + y^{k-1} + x = 0$, or the Hesse pencil for $k = 3$,
  [[Hessian form]]) have (a) a cubic member with cryptographically useful CM and (b) a quartic member whose
  [[Jacobian]] splits?
- Is there a family where the genus-3 member's Jacobian is *simple* and ordinary, so the $k = 4$ rung keeps a genuine
  genus-3 DLP (still subject to $\tilde O(q)$ index calculus, [[Index calculus in higher genus]])?

## 3. Twist security of Fermat-255
Starting point (`FACTS.md`, checked in `scripts/verify_pari.gp`, and again by trial division while writing this note):
the quadratic twist of [[Fermat-255]] has order $p + 1 - A = 7 \cdot 13 \cdot 103 \cdot 229 \cdot c$ with $c$ a
composite 234-bit number and no other prime factor below $10^6$. So twist security is not established; it matters for
$x$-only arithmetic. Open:
- Factor $c$: how large is its largest prime factor?
- The other four sextic [[Twists]]: a trace formula ($t \in \{\pm A, \pm(A \pm 9B)/2\}$) is recorded as a sketch in
  [[Twists]], not yet applied to Fermat-255.
- Compare with the [[SafeCurves]] criteria and with the known twist order of secp256k1 ([[secp256k1 twist]]).
- Rigidity of the choice "smallest prime $> 2^{255}$", cofactor handling, side channels.

## 4. Jacobian decomposition for $k = 5, 6$
- **$k = 5$ (genus 6).** Expected from the CM theory of Fermat Jacobians: $J(C_5)$ is isogenous over
  $\overline{\mathbb{Q}}$ to $A^3$ with $A$ a simple abelian surface with CM by $\mathbb{Q}(\zeta_5)$ (the Jacobian of
  $y^2 = x^5 + 1$), so **no elliptic factors**. Data point: in `facts/facts.json`,
  $\#C_5(\mathbb{F}_p) - (p+1) = 3, 33, -27, 3, -57, -87$ for $p = 11, 31, 41, 61, 71, 101$ — all divisible by 3,
  consistent with a cube, proving nothing. See [[k=5 Fermat quintic]].
- **$k = 6$ (genus 10).** $C_6$ covers $C_3$ and $C_2$ ([[Fermat family]]). Expected: all CM fields involved are
  $\mathbb{Q}$ or $\mathbb{Q}(\sqrt{-3})$, so $J(C_6)$ would be isogenous over $\overline{\mathbb{Q}}$ to a product of
  ten elliptic curves with CM by $\mathbb{Q}(\sqrt{-3})$ — the ladder would "fall back" to $j = 0$ curves, like
  $k = 4$ falls back to $j = 1728$.
- **How to verify** (suggested): a `quintic_jacobian_check` / `sextic_jacobian_check` in
  `src/fermatgroups/counting.py`, comparing $\#C_k(\mathbb{F}_p)$ with traces of explicit quotient curves
  ($v^k = u^a(1-u)^b$), exactly as `quartic_jacobian_check` does for [[Kani-Rosen splitting of the Fermat quartic]].
  Over $\mathbb{F}_p$ (not $\overline{\mathbb{Q}}$) the factors can be twists of each other — the check must allow for it.

## 5. Sharper cost model
- The $k = 2$ column of the [[Attack cost table]] drops $o(1)$ and covers only the split case. `FACTS.md` gives the
  non-split case as $L_{p^2}[1/3]$ without a constant: which NFS variant for $\mathbb{F}_{p^2}$ applies, and what does
  it cost at 3072 bits? ([[Index calculus and NFS]], [[Schirokauer 1993]])
- Measure the [[Automorphism speed-up of rho]] in code (classes under $\mathbb{Z}/6$, fruitless-cycle handling);
  `pollard_rho` currently walks on points.

## 6. Constructive side
- Implement [[GLV scalar multiplication]] with $[\omega]$ and benchmark against `FermatCubic.mul`.
- Implement the Hessian / Joye–Quisquater unified formulas ([[Hessian form]]) and compare with `third_point`.

## 7. Consistency notes
Resolved in `FACTS.md` (previously flagged here): the [[Weierstrass model]] test covers all 14 primes; the degenerate
$p = k = 5$ entry is `null` ([[Fermat family]]); the ρ constants $\sqrt{\pi n/2}$ / $\sqrt{\pi n/4}$ / $\sqrt{\pi n/12}$
are stated explicitly ([[Pollard rho]]); the NFS constant is credited to [[Schirokauer 1993]]; the non-split circle
costs $L_{p^2}[1/3]$; the real-quintic argument uses $g'$ ([[k=5 Fermat quintic]]); the header now counts 116 tests.

Resolved in the infographic v2: the $k = 2$ card and ladder rung give $L_{p^2}[1/3]$ for the non-split case; the
$k = 3$ rung says "9 | #E when p ≡ 1 (mod 3)"; the finale's genus $\ge 2$ line no longer says the Jacobian splits.

Resolved on 4 December 2026: the page now says 116 tests, and the Euclid unit is "bit operations" in `FACTS.md`, the
book and the LaTeX note, as in § k = 1.

Still open:
- [[Infographic]]: the remaining simplifications are listed in that note.

**See also** (notes linking here): [[Gordon 1993]]

[[Plan]] · [[00 Map of Content]]
