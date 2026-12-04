---
tags: [attack, dlp, higher-genus, jacobian]
aliases: ["Gaudry index calculus", "Diem-Thomé", "higher genus index calculus", "O~(q) genus 3"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Index calculus in higher genus (Gaudry; Diem–Thomé)

For $g \ge 2$ the group attached to a curve is its [[Jacobian]], $\#J(\mathbb{F}_q) \approx q^g$. Generic
[[Pollard rho]] costs $\approx q^{g/2}$. Unlike elliptic curves, Jacobians of higher genus have a natural **factor
base**: divisors supported on rational points of the curve ($\approx q$ of them), and a reduced divisor class
"factors" when it splits into such points.

**Genus 3, plane quartics** (`FACTS.md`): even for a *generic* non-hyperelliptic genus-3 curve, index calculus
(Diem; [[Diem-Thome 2008]]) runs in
$$ \tilde O(q) \qquad\text{vs. } \rho\text{'s } q^{3/2}. $$
So genus-3 Jacobians lose a large constant fraction of their nominal security.

**Hyperelliptic curves.** Gaudry's algorithm and its large-prime variants; [[Gaudry-Thome-Theriault-Diem 2007]] is the
double-large-prime variation cited in `FACTS.md`. [[Akshima et al 2026]] (unrefereed) also claim their
subexponential algorithm for Jacobians of fixed-genus hyperelliptic curves ([[The 2026 twist]]).

> [!warning] Exponents from the literature (not stated in FACTS.md, not verified here)
> The double large prime variation of [[Gaudry-Thome-Theriault-Diem 2007]] runs in $\tilde O(q^{2 - 2/g})$ for fixed
> genus $g$ — better than ρ ($q^{g/2}$) once $g \ge 3$, and equal to it for $g = 2$ up to log factors.
> Gaudry's original algorithm (2000) is not in the `FACTS.md` reference list.

**For the Fermat family the question is moot at $k = 4$**: the Jacobian of the [[k=4 Fermat quartic]] splits
([[Kani-Rosen splitting of the Fermat quartic]]), so its DLP reduces to DLPs on elliptic curves of size $\approx p$ —
even easier than generic genus 3. For $k = 5$ (genus 6) neither the decomposition nor the attack is analysed in the
repo ([[k=5 Fermat quintic]], [[Open questions]]).

**Verified by:** not machine-checked (cited results). The splitting that makes the $k = 4$ case easy is tested:
`tests/test_groups.py::test_quartic_jacobian_splits`.

**See also** (notes linking here): [[Attack cost table]] · [[Discrete logarithm problem]] · [[Infographic]]

[[Index calculus and NFS]] · [[Genus]] · [[00 Map of Content]]
