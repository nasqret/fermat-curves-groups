---
tags: [theorem, jacobian, k4, isogeny]
aliases: ["Kani-Rosen splitting", "J(C4) ~ E1 x E1 x E3", "Fermat quartic Jacobian splits"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# Kani–Rosen: the Jacobian of the Fermat quartic splits into elliptic curves

**Kani–Rosen theorem** ([[Kani-Rosen 1989]]). If a finite group $G$ acts on a curve $C$ and
$G = H_1 \cup \dots \cup H_t$ with $H_i \cap H_j = 1$ for $i \ne j$, then
$$ J(C)^{t-1} \times J(C/G)^{\lvert G\rvert} \sim J(C/H_1)^{\lvert H_1\rvert} \times \dots \times J(C/H_t)^{\lvert H_t\rvert}. $$
For the Klein four-group $V = \{1, \sigma_1, \sigma_2, \sigma_3\}$ with its three order-2 subgroups this gives
$J(C)^2 \times J(C/V)^4 \sim \prod_i J(C/\langle\sigma_i\rangle)^2$, and after cancelling squares (Poincaré complete
reducibility) $J(C) \times J(C/V)^2 \sim J(C/\langle\sigma_1\rangle) \times J(C/\langle\sigma_2\rangle) \times J(C/\langle\sigma_3\rangle)$.

**Application to $C_4 : x^4 + y^4 = 1$** ([[k=4 Fermat quartic]]), $V = \{(\pm x, \pm y)\}$:
- $C_4/V$: put $X = x^2$, $Y = y^2$ → the conic $X^2 + Y^2 = 1$ ([[k=2 Circle]]), genus 0, so $J(C_4/V) = 0$;
- $(x, y) \mapsto (x, -y)$: invariants $x$, $w = y^2$ → $E_1 : w^2 = 1 - x^4$;
- $(x, y) \mapsto (-x, y)$: symmetrically $w^2 = 1 - y^4$, again $E_1$;
- $(x, y) \mapsto (-x, -y)$: invariants $s = x^2$, $t = y^2$, $u = xy$ with $s^2 + t^2 = 1$, $u^2 = st$;
  parametrising the conic by $s = (1 - m^2)/(1 + m^2)$, $t = 2m/(1 + m^2)$ and setting $w = u(1 + m^2)$ gives
  $E_3 : w^2 = 2m - 2m^3$.

Hence
$$ J(C_4) \sim E_1 \times E_1 \times E_3, \qquad j(E_1) = j(E_3) = 1728, $$
an isogeny defined over $\mathbb{F}_p$ (the involutions are). Taking traces of Frobenius:
$$ \#C_4(\mathbb{F}_p) = p + 1 - (2a_1 + a_3), \qquad a_i = p + 1 - \#E_i(\mathbb{F}_p). $$

**Checked** for every prime $5 \le p \le 397$.

**Cryptographic consequence.** The [[Jacobian]] of the Fermat quartic — the only group left at $k = 4$ — is
(up to isogeny) a product of elliptic curves over $\mathbb{F}_p$: its DLP reduces to DLPs on the $E_i$, groups of size
$\approx p$, instead of a genuine genus-3 problem of size $\approx p^3$. The family thus falls **back to elliptic
curves** ([[Genus criterion for group laws]]). Generic genus-3 comparison: [[Index calculus in higher genus]].

> [!note] Observation
> For $p \equiv 3 \pmod 4$ both $j = 1728$ factors are supersingular, $a_1 = a_3 = 0$, and indeed
> $\#C_4(\mathbb{F}_p) = p + 1$ for every such $p$ in `facts/facts.json` ([[Supersingular curve]]).

**Code.** `src/fermatgroups/counting.py::quartic_jacobian_check` (computes $\#C$, $\#E_1$, $\#E_3$, the prediction,
and `#Jac` $= \#E_1^2\,\#E_3$), `hyperelliptic_count`.

**Verified by:** `tests/test_groups.py::test_quartic_jacobian_splits` (all primes $5 \le p < 200$);
`scripts/verify_facts.py` → `quartic_kani_rosen_ok_up_to_397 = true`.

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claims 8 and 9, the count for all primes $5 \le p < 1000$ and $j = 1728$.

**See also** (notes linking here): [[Infographic]]

[[Open questions]] (what happens for $k = 5, 6$) · [[00 Map of Content]]
