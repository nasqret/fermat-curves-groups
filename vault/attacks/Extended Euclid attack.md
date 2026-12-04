---
tags: [attack, dlp, k1, polynomial-time]
aliases: ["Euclid attack", "euclid_attack", "one extended Euclid"]
status: verified
source: "FACTS.md § k = 1 — the line x + y = 1"
---

# Extended Euclid attack ($k = 1$)

**Setting.** The [[k=1 Line]] $x + y = 1$ with the law $(x_1, y_1) + (x_2, y_2) = (x_1 + x_2, y_1 + y_2 - 1)$ is
$\mathbb{G}_a(\mathbb{F}_p)$: the point $(t, 1 - t)$ "is" $t \in \mathbb{F}_p$, and $nP$ has coordinate $n\,t_P$.

**Attack.** Given $P$ and $Q = nP$,
$$ n \equiv t_Q \cdot t_P^{-1} \pmod p, $$
computed with **one extended Euclidean algorithm** (for $t_P^{-1}$) and one multiplication:
$O(\log^2 p)$ bit operations with schoolbook arithmetic. The [[Discrete logarithm problem]] in $\mathbb{G}_a$ is
not hard — no exponent is ever involved, scalar multiplication *is* field multiplication.

**Cost.** In the [[Attack cost table]] the column "k=1 Euclid" is $\log_2(b^2) = 2\log_2 b$ for a $b$-bit $p$:
16 at 256 bits, 23.2 at 3072 bits.

**Lesson for the ladder.** A group isomorphic to $(\mathbb{F}_p, +)$ by an *efficiently computable* map is useless
for DLP-based cryptography; the next rung, the [[k=2 Circle]], is isomorphic to a *multiplicative* group, and is
attacked the same way in spirit — transfer, then solve ([[Index calculus and NFS]]).

**Code.** `src/fermatgroups/dlp.py::euclid_attack` (returns `Q[0] * inv(P[0], p) % p`);
`src/fermatgroups/field.py::egcd`, `inv`; `src/fermatgroups/curves.py::LineGroup.mul`.

**Verified by:** `tests/test_groups.py::test_line_is_additive` (recovers every $n = 1, \dots, 100$ on $p = 101$ from
$P = (5, 97)$).

**See also** (notes linking here): [[Anomalous curves]]

[[Infographic]] (scene k=1) · [[00 Map of Content]]
