---
tags: [attack, dlp, k3, polynomial-time]
aliases: ["anomalous", "trace one", "Smart attack", "Semaev", "Satoh-Araki", "#E = p"]
status: verified
source: "FACTS.md § Status of k = 3 (as of 4 December 2026) — The classical picture (refereed literature up to 2025)"
---

# Anomalous curves (Smart / Semaev / Satoh–Araki)

**Definition.** $E/\mathbb{F}_p$ is **anomalous** if $\#E(\mathbb{F}_p) = p$, i.e. trace $t = 1$.

**Attack** ([[Smart 1999 trace one]]; independently Semaev and Satoh–Araki). Lift $E$ and the points to
$\mathbb{Q}_p$; the $p$-adic elliptic logarithm turns $Q = xP$ into a linear equation modulo $p$. The ECDLP is solved
in **polynomial time** — the group of order $p$ behaves like $\mathbb{G}_a(\mathbb{F}_p)$, i.e. like the
[[k=1 Line]] ([[Extended Euclid attack]]).

**The Fermat cubic is never anomalous** (for $p > 3$):
- $p \equiv 2 \pmod 3$: $\#E = p + 1 \ne p$ ([[Supersingular curve]]);
- $p \equiv 1 \pmod 3$: $9 \mid \#E$ ([[Flexes and 3-torsion]]), while $9 \nmid p$. Equivalently, $\#E = p$ would need
  $A = -1$, but $A \equiv 1 \pmod 3$ ([[Gauss count for the Fermat cubic]]).
(Short derivation from `FACTS.md` statements.) For a prime-order subgroup the relevant condition is $q = p$; that would
need $p \mid \#E$, and by the [[Hasse bound]] the only multiple of $p$ in $[p + 1 - 2\sqrt p,\ p + 1 + 2\sqrt p]$ is $p$
itself (for $p \ge 7$; for $p = 5$ the order is $6$ anyway), which was just excluded.

**Fermat-255**: `anomalous = false` ([[Fermat-255]]).

**General lesson** (`FACTS.md`, classical picture: refereed literature up to 2025): the only known
subexponential/polynomial attacks on elliptic curves needed special structure — small [[Embedding degree]]
([[MOV and Frey-Rueck]]) or anomaly (this note; Smart, Semaev, Satoh–Araki). Otherwise: [[Pollard rho]]. The 2026
preprints claim more, on paper ([[The 2026 twist]]).

**Code.** Not implemented (no $p$-adic lifting); the check for Fermat-255 is inline in `scripts/verify_facts.py`
(`"anomalous": q == pp`).

**Verified by:** `scripts/verify_facts.py` → `facts/facts.json` key `fermat255.anomalous = false`;
`tests/test_groups.py::test_closed_form_orders` (orders $p + 1$ or multiples of 9).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 16, Fermat-255 is not anomalous.

**See also** (notes linking here): [[Discrete logarithm problem]] · [[Infographic]] · [[k=3 Fermat cubic]]

[[SafeCurves]] · [[00 Map of Content]]
