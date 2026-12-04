---
jupytext:
  text_representation:
    extension: .md
    format_name: myst
    format_version: 0.13
kernelspec:
  display_name: Python 3
  language: python
  name: python3
---

(ch-attacks)=
# Attacks and security levels

```{code-cell} ipython3
:tags: [hide-cell]

import sys, json, math, pathlib
sys.dont_write_bytecode = True
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import Panel, figure, md_table, sup
from fermatgroups import gauss_A, is_prime, next_prime
```

The three groups of the Fermat family fall to three very different algorithms. This chapter puts
their costs side by side, compares them with the standard security levels, and collects the special
attacks that matter for the one family member worth using, the cubic.

(sec-cost-model)=
## The cost model

Let $b$ be the number of bits of $p$. The table in `facts.json` uses the following indicative
formulas: $\log_2$ of an operation count, without $o(1)$ terms and constant factors. They show the
*shape* of each attack, not a precise price.

| curve | best known attack | $\log_2(\text{cost})$ | complexity class |
|:--|:--|:--|:--|
| $k = 1$, line | one extended Euclid | $2\log_2 b$, i.e. $O(\log^2 p)$ | polynomial |
| $k = 2$, circle | number field sieve in $\mathbb F_p^*$ (split case) {cite}`Schirokauer1993` | $1.923\,(b\ln 2)^{1/3}(\ln(b \ln 2))^{2/3} / \ln 2$ | subexponential, $L_p[1/3]$ |
| $k = 3$, cubic | Pollard $\rho$ with the negation map on $q \approx p/9$ | $\tfrac12 \log_2(\pi q/4) \approx b/2 - \tfrac12\log_2 9 + \tfrac12\log_2(\pi/4)$ | exponential |

The circle row is the split case $p \equiv 1 \pmod 4$; for $p \equiv 3 \pmod 4$ the logarithm lives in
$\mathbb F_{p^2}^*$ and costs $L_{p^2}[1/3]$. The cubic row is $\rho$, the best attack at every practical
size; the subexponential algorithms claimed in unrefereed 2026 preprints are discussed in
{ref}`sec-cubic-2026`. The code recomputes every entry of the table in `facts.json` from these formulas:

```{code-cell} ipython3
def euclid_bits(b):
    return 2 * math.log2(b)

def nfs_bits(b):                          # L_p[1/3, (64/9)^(1/3)] without o(1)
    ln_p = b * math.log(2)
    return 1.923 * ln_p ** (1 / 3) * math.log(ln_p) ** (2 / 3) / math.log(2)

def rho_bits(b):                          # sqrt(pi q / 4) with q = 2^b / 9
    return b / 2 - 0.5 * math.log2(9) + 0.5 * math.log2(math.pi / 4)

rows = []
for b, c in FACTS["attack_cost_log2"].items():
    b = int(b)
    model = tuple(round(f(b), 1) for f in (euclid_bits, nfs_bits, rho_bits))
    assert model == (c["k1_euclid"], c["k2_nfs"], c["k3_rho"])
    rows.append((b, c["k1_euclid"], c["k2_nfs"], c["k3_rho"]))
md_table(["bits of $p$", "$k=1$: Euclid", "$k=2$: NFS $L(1/3)$, split case",
          "$k=3$: $\\rho$ with negation, $q \\approx p/9$"], rows, "rrrr")
```

```{note}
Units are mixed and indicative: bit operations for Euclid, bit operations for the NFS model, group
operations for $\rho$. Without its $o(1)$ term the NFS model reaches $2^{128}$ near 2538 bits, not NIST's
3072 ({ref}`sec-nist`). The 2026 ECDLP preprints ({ref}`sec-cubic-2026`) are not in this table or in the
figure below: their bounds carry unknown constants, and their crossover with $\rho$ lies far beyond these
sizes.
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      Indicative attack cost ($\log_2$ of the operation count) against the size of $p$, from the formulas
      above; the markers are the rows of `facts.json` (hover for values). The dashed line is the 128-bit level;
      the hollow circles mark the NIST pairing of 128-bit security with a 256-bit elliptic curve and a 3072-bit
      finite field. The $\rho$ line leaves the plot near 520 bits and reaches 2046 at 4096 bits. The bounds
      claimed in the unrefereed 2026 ECDLP preprints are not plotted: their constants are unknown, and their
      crossover with $\rho$ lies far beyond these sizes.
    name: fig-attack-costs
---
bs = [2 ** (6 + j / 40) for j in range(241)]                 # 64 ... 4096 bits
facts_b = [int(b) for b in FACTS["attack_cost_log2"]]
F = Panel(660, 420, (64, 4096), (0, 260), xlog=True, margin=(52, 150, 30, 44),
          title="Best known attack against bits of p",
          xlabel="bits of p (log scale)", ylabel="log₂ of the attack cost")
F.ticks(xticks=[64, 128, 256, 512, 1024, 2048, 4096],
        yticks=list(range(0, 257, 32)))
F.line([64, 4096], [128, 128], kind="ref", title="128-bit security")
series = ((1, "k = 1: Euclid", euclid_bits, "k1_euclid"),
          (2, "k = 2: NFS, split case", nfs_bits, "k2_nfs"),
          (3, "k = 3: ρ with negation", rho_bits, "k3_rho"))
for c, name, f, key in series:
    F.line(bs, [f(b) for b in bs], c=c, title=name)
    pts = [(b, FACTS["attack_cost_log2"][str(b)][key]) for b in facts_b]
    pts = [(b, v) for b, v in pts if v <= 260]
    F.dots([b for b, _ in pts], [v for _, v in pts], c=c, r=4,
           titles=[f"{name}: {b}-bit p, 2^{v}" for b, v in pts])
F.dots([256, 3072], [128, 128], c=0, r=6, hollow=True,
       titles=["NIST: 256-bit elliptic curve ~ 128-bit security",
               "NIST: 3072-bit finite field ~ 128-bit security"])
F.text(4096, euclid_bits(4096), "k = 1: Euclid", dx=10, dy=4)
F.text(4096, nfs_bits(4096), "k = 2: NFS", dx=10, dy=4)
F.text(2 ** 9.03, 260, "k = 3: Pollard ρ", dx=8, dy=14)
F.text(4096, 128, "128-bit level", dx=10, dy=4, cls="lab")
F.text(256, 128, "256-bit EC", dx=-8, dy=-12, anchor="end", cls="lab")
F.text(3072, 128, "3072-bit field", dx=8, dy=26, cls="lab")
F.legend([(1, "k = 1: line, extended Euclid", "line"),
          (2, "k = 2: circle, NFS (split case)", "line"),
          (3, "k = 3: cubic, ρ with negation", "line")], x=380, y=84)
figure(F, label="Attack cost against key size for the three Fermat groups")
```

(sec-nist)=
## Security levels: 128 ↔ 3072 ↔ 256

NIST SP 800-57 {cite}`NIST80057` pairs **128-bit security** with a **3072-bit finite field** and a
**256-bit elliptic curve**. In the family this reads: the circle needs a 3072-bit prime (in the split
case $p \equiv 1 \pmod 4$), the cubic a 256-bit one, and the line cannot be made secure at any size. The uncorrected formulas put the
128-bit crossings at the sizes printed below; the $L(1/3)$ formula without its $o(1)$ term is only
indicative, and standard tables such as NIST's should be used for parameter choices.

```{code-cell} ipython3
def crossing(f, lo=64.0, hi=4096.0):
    for _ in range(100):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) < 128 else (lo, mid)
    return lo

print(f"the model reaches 2^128 at a {crossing(nfs_bits):.0f}-bit p for NFS",
      f"and a {crossing(rho_bits):.1f}-bit p for rho;")
print(f"Euclid never does: 2^{euclid_bits(10 ** 6):.1f} at a million bits")
```

(sec-special-attacks)=
## Special attacks on elliptic curves

In the refereed literature up to 2025, Pollard $\rho$ is the baseline for every elliptic curve, and a
curve is weaker than that only if it has extra structure; the Fermat cubic has some. The last row records
the unrefereed claims of 2026 ({ref}`sec-cubic-2026`).

| attack | applies when | cost | Fermat cubic |
|:--|:--|:--|:--|
| Pollard $\rho$ {cite}`Pollard1978,Teske1998` | always | $\approx \sqrt{\pi q/4}$ with negation, exponential | baseline; the automorphisms of order 6 give $\approx \sqrt{\pi q/12}$ |
| MOV / Frey–Rück {cite}`MOV1993,FreyRuck1994` | small embedding degree | subexponential in $\mathbb F_{p^k}^*$ | $p \equiv 2 \pmod 3$: supersingular, $k = 2$, **broken**; use $p \equiv 1 \pmod 3$ |
| Smart {cite}`Smart1999`, Semaev, Satoh–Araki | anomalous, $\#E = p$ | polynomial | never: $\#E = p + 1$ or $9 \mid \#E$, and $p$ is prime |
| Pohlig–Hellman | $\#E$ without a large prime factor | that of the largest prime factor | require $\#E = 9q$ with $q$ prime |
| invalid-point / twist attacks {cite}`SafeCurves` | inputs not validated | that of the twist's factors | the twist of secp256k1 **is** a Fermat cubic |
| GLV {cite}`GLV2001` (not an attack) | endomorphism $\omega$ | faster scalar multiplication | available for every $p \equiv 1 \pmod 3$ |
| 2026 preprints {cite}`Akshima2026,Kaarelson2026,LiuZhangRen2026` (unrefereed, not verified here) | claimed: elliptic curves over $\mathbb F_p$ | claimed subexponential, e.g. $2^{O(b/(\log b)^{1/4})}$ expected | no gain at practical sizes: the crossovers estimated by Akshima et al. and Kaarelson lie far beyond them |

The following audit runs these checks on three cubics: the toy curve Fermat-255, the Fermat cubic over the
secp256k1 field, and the first prime $p \equiv 2 \pmod 3$ above $2^{255}$.

```{code-cell} ipython3
def split_small(n, bound=10 ** 5):
    """Factor out primes below `bound`; return (factors, cofactor)."""
    fac, d = {}, 2
    while d < bound and d * d <= n:
        while n % d == 0:
            fac[d], n = fac.get(d, 0) + 1, n // d
        d += 1 if d == 2 else 2
    return fac, n

def show(fac, rest):
    parts = [f"{r}{sup(e)}" if e > 1 else str(r) for r, e in fac.items()]
    if rest > 1:
        kind = "p" if is_prime(rest) else "c"         # prime or composite
        parts.append(f"{kind}{rest.bit_length()}")
    return " · ".join(parts)

def audit(p):
    A = gauss_A(p) if p % 3 == 1 else 0
    N = p + 1 + A                                     # Gauss
    T = 2 * (p + 1) - N                               # quadratic twist
    fac, big = split_small(N)
    emb = next((k for k in range(1, 7) if pow(p, k, big) == 1), None)
    rho = "—"
    if is_prime(big):
        rho = f"$2^{{{0.5 * math.log2(math.pi * big / 4):.1f}}}$"
    return (f"{p % 3}", show(fac, big), "yes" if N == p else "no",
            f"{emb} (MOV)" if emb else "> 6", rho, show(*split_small(T)))

p_secp = 2 ** 256 - 2 ** 32 - 977
p_weak = next_prime(2 ** 255)
while p_weak % 3 != 2:
    p_weak = next_prime(p_weak)
cases = (("Fermat-255", int(FACTS["fermat255"]["p"])),
         ("secp256k1 field", p_secp),
         (f"2^255 + {p_weak - 2 ** 255}", p_weak))
rows = [(name,) + audit(p) for name, p in cases]
assert rows[0][2] == "3² · p252"
assert rows[1][2] == "3² · 13² · 3319 · 22639 · p220"
assert rows[1][6] == "p256" and rows[2][4] == "2 (MOV)"
assert rows[0][6] == "7 · 13 · 103 · 229 · c234"            # FACTS.md
md_table(["curve", "$p \\bmod 3$", "$\\#E$", "anomalous", "embedding degree",
          "$\\rho$ on largest prime", "quadratic twist order"], rows, "lcllccl")
```

In the factorisations, `p252` means a prime of 252 bits and `c234` a composite of 234 bits that is not
factored here. Three readings:

* **Fermat-255** passes the checks on the curve itself ($\#E = 9q$, not anomalous, large embedding degree),
  but its quadratic twist has order $7 \cdot 13 \cdot 103 \cdot 229 \cdot c_{234}$, with a composite remainder:
  twist security is not established. It is a toy, as `FACTS.md` says; `scripts/verify_pari.gp` checks
  this factorisation pattern independently in PARI/GP.
* Over the **secp256k1 field** the Fermat cubic has the small factors $3^2 \cdot 13^2 \cdot 3319 \cdot 22639$,
  and its quadratic twist is secp256k1 itself, of prime order ({ref}`sec-cubic-secp`).
* For $p \equiv 2 \pmod 3$ the curve is supersingular, $\#E = p + 1$ divides $p^2 - 1$, and the
  embedding degree 2 sends the discrete logarithm to $\mathbb F_{p^2}^*$.

(sec-summary)=
## Summary of the family

| $k$ | genus | group | best known attack | class | for 128-bit security |
|:-:|:-:|:--|:--|:--|:--|
| 1 | 0 | $\mathbb G_a$ | one extended Euclid | polynomial | impossible at any size |
| 2 | 0 | torus in $\mathbb F_p^*$ or $\mathbb F_{p^2}^*$ | index calculus / NFS | subexponential | $p \approx 3072$ bits if $p \equiv 1 \bmod 4$ |
| 3 | 1 | elliptic curve | Pollard $\rho$ (generic), the best at every practical size | exponential up to 2025; claimed $2^{O(b/(\log b)^{1/4})}$ in unrefereed 2026 preprints | $p \approx 256$ bits, $p \equiv 1 \bmod 3$, $\#E = 9q$ |
| $\ge 4$ | $\ge 3$ | none on the curve; Jacobian | splitting ($k = 4$), index calculus $\tilde O(q)$ in genus 3 | — | no gain over $k = 3$ |

```{important}
In the refereed literature up to 2025, the cost of the best attack jumps from polynomial ($k = 1$) to
subexponential ($k = 2$) to exponential ($k = 3$) exactly as the genus goes from 0 to 1, and then there is
no curve group left to improve on. If the unrefereed 2026 preprints hold, the last step becomes
subexponential on paper, $2^{O(b/(\log b)^{1/4})}$ against $L_p[1/3]$ for the circle, but the ordering
survives and $\rho$ still wins at every practical size. Within the Fermat family, as in practice,
**elliptic curves are inevitable**.
```
