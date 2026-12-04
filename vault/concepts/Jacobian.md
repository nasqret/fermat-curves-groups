---
tags: [concept, abelian-variety, higher-genus]
aliases: ["Jacobian variety", "J(C)", "Pic^0", "divisor class group"]
status: verified
source: "FACTS.md § k ≥ 4 — no group on the curve"
---

# The Jacobian: the group that survives

For a smooth projective curve $C$ of genus $g$, the **Jacobian** $J(C)$ is the abelian variety of dimension $g$
whose points are degree-0 divisor classes, $J(C)(\overline{K}) = \mathrm{Pic}^0(C_{\overline K})$. Over a finite
field, $J(C)(\mathbb{F}_q)$ is a finite abelian group of order $\approx q^g$.

**Along the ladder.**
- $g = 1$: Abel–Jacobi $P \mapsto [P - O]$ is an isomorphism $E \cong J(E)$; the [[Chord-and-tangent law]] *is*
  divisor-class addition ($P + Q + R \sim 3O$ for collinear $P, Q, R$ when $O$ is a flex).
- $g \ge 2$: $C$ itself is not a group ([[Genus criterion for group laws]]), but $J(C)$ always is. For the
  [[Fermat family]] the group that survives for $k \ge 4$ is $J(C_k)$, of dimension $g = (k-1)(k-2)/2$.
- $k = 4$: $J(C_4) \sim E_1 \times E_1 \times E_3$ — it **splits into elliptic curves again**
  ([[Kani-Rosen splitting of the Fermat quartic]], [[k=4 Fermat quartic]]).
- $k = 5$: $\dim J(C_5) = 6$; decomposition not established in the repo ([[k=5 Fermat quintic]], [[Open questions]]).

**Point counts and Frobenius.** $\#C(\mathbb{F}_p) = p + 1 - \mathrm{tr}(\mathrm{Frob} \mid J)$; under an isogeny
$J \sim \prod A_i$ the traces add. This is exactly how the repo checks the quartic splitting:
$\#C_4(\mathbb{F}_p) = p + 1 - (2a_1 + a_3)$. Bounds: [[Hasse bound]].

**DLP in Jacobians.** $\rho$ costs $\approx q^{g/2}$; index calculus is better once $g \ge 3$: $\tilde O(q)$ for
non-hyperelliptic genus 3 (Diem; Diem–Thomé) vs $\rho$'s $q^{3/2}$ ([[Index calculus in higher genus]]). A split
Jacobian is weaker still: its DLP reduces to the factors. Pairings also live naturally on Jacobians
([[Frey-Rueck 1994]] is phrased for divisor class groups of curves).

**Code.** `src/fermatgroups/counting.py::quartic_jacobian_check`, `hyperelliptic_count`.

**Verified by:** `tests/test_groups.py::test_quartic_jacobian_splits`; `scripts/verify_facts.py`
(`quartic_kani_rosen_ok_up_to_397`).

**See also** (notes linking here): [[Discrete logarithm problem]] · [[Genus]] · [[Hurwitz bound]] · [[Index calculus and NFS]] · [[Infographic]] · [[MOV and Frey-Rueck]]

[[Kani-Rosen 1989]] · [[Algebraic group]] · [[00 Map of Content]]
