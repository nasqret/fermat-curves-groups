---
tags: [concept, dlp, crypto]
aliases: ["DLP", "discrete log", "ECDLP", "Pohlig-Hellman"]
status: verified
source: "FACTS.md § Thesis (user's, refined); § Status of k = 3 (as of 4 December 2026)"
---

# Discrete logarithm problem

Given a cyclic group $\langle P \rangle$ of order $n$ and $Q \in \langle P \rangle$, find $x$ with $Q = xP$.
The security of a group in Diffie–Hellman-type cryptography rests on this problem being hard.

**What makes it easy or hard is the group, not the size.** Along the [[Fermat family]]:

| curve | group | best attack | cost class |
|---|---|---|---|
| [[k=1 Line]] | $\mathbb{G}_a(\mathbb{F}_p)$ | [[Extended Euclid attack]] | polynomial, $O(\log^2 p)$ |
| [[k=2 Circle]] | [[Torus]] $\subseteq \mathbb{F}_{p^{1\text{ or }2}}^{*}$ | [[Index calculus and NFS]] | subexponential: $L_p[1/3, 1.923]$ split, $L_{p^2}[1/3]$ non-split |
| [[k=3 Fermat cubic]] | $E(\mathbb{F}_p)$ | [[Pollard rho]] | exponential in the classical picture (refereed, up to 2025): $\sqrt{\pi n/2}$, or $\sqrt{\pi n/4}$ with negation; claimed in 2026: $2^{O(b/(\log b)^{1/4})}$, see [[The 2026 twist]] (unrefereed) |
| $k \ge 4$ | no group on the curve; [[Jacobian]] | [[Index calculus in higher genus]] | $\tilde O(q)$ for genus-3 plane quartics |

Numbers: [[Attack cost table]]. The $k = 3$ row follows `FACTS.md` § Status of $k = 3$: the classical picture first,
then the 2026 claims, which are unrefereed and, by the authors' own estimates, beat ρ only far beyond practical sizes.

**Generic tools** (work in any group):
- **Pohlig–Hellman**: reduces the DLP to the prime-power factors of $n$ — hence the requirement that $\#E/9$ be
  prime ([[Fermat-255]]) and the danger of small twist factors ([[secp256k1 twist]]).
- **Baby-step giant-step**: $O(\sqrt n)$ time and memory (`dlp.py::bsgs`).
- **Pollard ρ**: $O(\sqrt n)$ time, $O(1)$ memory; parallelisable ([[Pollard rho]]).

**Special structure that helps the attacker** on elliptic curves: small [[Embedding degree]]
([[MOV and Frey-Rueck]]), $\#E = p$ ([[Anomalous curves]]), extra automorphisms (only a constant:
[[Automorphism speed-up of rho]]).

> [!note] Outside FACTS.md
> Pohlig–Hellman and the $\Omega(\sqrt n)$ lower bound for *generic* algorithms (Shoup/Nechaev) are standard
> background. `FACTS.md` mentions the generic lower bound only to note that the 2026 algorithms do not contradict it:
> they compute on point coordinates ([[Akshima et al 2026]]).

**Code.** `src/fermatgroups/dlp.py` — `euclid_attack`, `bsgs`, `pollard_rho`, `circle_to_field`, `index_calculus`.

**Verified by:** `tests/test_groups.py::test_line_is_additive`, `tests/test_groups.py::test_index_calculus_breaks_circle`,
`tests/test_groups.py::test_pollard_rho_small`.

**See also** (notes linking here): [[GLV scalar multiplication]]

[[Glossary]] · [[00 Map of Content]]
