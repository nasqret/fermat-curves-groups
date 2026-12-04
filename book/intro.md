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

# Why elliptic curves are inevitable

**The Fermat family $x^k + y^k = 1$ as cryptographic groups.**

<!-- INFOGRAPHIC_LINK -->
Interactive companion: [the infographic](https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/)
(<a href="../infographic/index.html">local copy</a>).
Its final chapter, ["2026 twist"](https://bnaskrecki.faculty.wmi.amu.edu.pl/fermat/#twist) (<a href="../infographic/index.html#twist">local copy</a>), stages the
unrefereed 2026 claims of subexponential attacks on elliptic curves (see {ref}`the status of k = 3 <sec-k3-status>`).

This book accompanies the research repository
[nasqret/fermat-curves-groups](https://github.com/nasqret/fermat-curves-groups); its code is under the MIT license, its text and figures under CC BY 4.0.
Every chapter is an executable notebook. The code imports the small package `fermatgroups`
from `src/`, and every number on these pages is either quoted from `FACTS.md` /
`facts/facts.json` (the project's single source of truth) or recomputed when the book is built;
where both exist, the code asserts that they agree. Independently of this book, the PARI/GP script
`scripts/verify_pari.gp` cross-checks 18 claims of `FACTS.md` (run `gp -q scripts/verify_pari.gp`).

```{code-cell} ipython3
:tags: [hide-cell]

# Setup used by every chapter: find the repository root (the folder with
# src/fermatgroups), make the package importable, load facts/facts.json.
import sys, json, pathlib
sys.dont_write_bytecode = True               # no __pycache__ inside src/
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import Panel, figure, md_table
from fermatgroups.counting import genus
```

(sec-thesis)=
## The thesis

Fix a prime $p$ and consider the Fermat curves

$$
C_k:\; x^k + y^k = 1, \qquad \text{projectively}\quad X^k + Y^k = Z^k ,
$$

which are smooth over $\mathbb F_p$ whenever $p \nmid k$. A smooth plane curve of degree $k$ has genus

$$
g(C_k) = \frac{(k-1)(k-2)}{2}.
$$ (eq-genus)

```{code-cell} ipython3
rows = []
for k in range(1, 8):
    g = genus(k)
    assert g == FACTS["genus"][str(k)]       # the code agrees with facts.json
    rows.append((k, g, "yes" if g <= 1 else "no"))
md_table(["$k$", "genus $g(C_k)$", "can the curve itself be a group?"],
         rows, "ccc")
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      The genus {eq}`eq-genus` of $C_k$ grows quadratically. Only the points on or below the
      dashed line $g = 1$ (that is, $k \le 3$) can carry an algebraic group law.
    name: fig-genus-ladder
---
ks = list(range(1, 8))
gs = [genus(k) for k in ks]
P = Panel(560, 300, (0.5, 7.5), (-2, 16), title="Genus of xᵏ + yᵏ = 1",
          xlabel="degree k", ylabel="genus g")
P.ticks(xticks=ks, yticks=[0, 3, 6, 10, 15])
P.line([0.5, 7.5], [1, 1], kind="ref", title="g = 1")
P.text(7.45, 1, "g = 1", dy=-6, anchor="end", cls="lab")
grp = [(k, g) for k, g in zip(ks, gs) if g <= 1]
rest = [(k, g) for k, g in zip(ks, gs) if g > 1]
P.dots([k for k, _ in grp], [g for _, g in grp], c=1,
       titles=[f"k = {k}: genus {g}, a group" for k, g in grp])
P.dots([k for k, _ in rest], [g for _, g in rest], c=0,
       titles=[f"k = {k}: genus {g}, no group" for k, g in rest])
for k, g in zip(ks, gs):                      # below-right for g <= 1
    if g <= 1:
        P.text(k, g, str(g), dx=8, dy=16)
    else:
        P.text(k, g, str(g), dx=-8, dy=-8, anchor="end")
P.legend([(1, "group law on the curve (k ≤ 3)", "dot"),
          (0, "no group law (k ≥ 4)", "dot")])
figure(P, label="Genus of the Fermat curves for k = 1..7")
```

| $k$ | genus | the group | DLP | best known attack |
|:-:|:-:|:--|:--|:--|
| 1 | 0 | $C_1 \cong \mathbb G_a$, the additive group of $\mathbb F_p$ | trivial | one extended Euclid, $O(\log^2 p)$ bit operations |
| 2 | 0 | a one-dimensional torus: $\mathbb F_p^*$ or the norm-one subgroup of $\mathbb F_{p^2}^*$ | subexponential | index calculus / NFS: $L_p[1/3, (64/9)^{1/3}]$ (split case), $L_{p^2}[1/3]$ otherwise |
| 3 | 1 | the elliptic curve $X^3 + Y^3 = Z^3 \cong \{y^2 = x^3 - 432\}$ | exponential up to 2025; claimed subexponential in unrefereed 2026 preprints ({ref}`below <sec-k3-status>`) | Pollard $\rho$, about $\sqrt{\pi n/4}$ group operations with the negation map; still the best at every practical size |
| $\ge 4$ | $\ge 3$ | none on the curve; the Jacobian (dimension $g$) takes over | — | for $k = 4$ the Jacobian splits into elliptic curves |

```{important}
**Punchline.** A curve can carry an algebraic group law only if its genus is at most 1:

* genus 0: the group is $\mathbb G_a$ or a one-dimensional torus (the affine curve is $\mathbb P^1$ minus one or two points);
* genus 1: the whole projective curve is the group (an elliptic curve, once a point is chosen as identity).

Since $g(C_k) \le 1 \iff k \le 3$, the elliptic curve $k = 3$ is in this family simultaneously the
**last** curve that is a group and the **first** one for which, until 2026, no subexponential
discrete-logarithm algorithm was known. In this sense, *elliptic curves are inevitable*.
Unrefereed preprints of late 2026 claim subexponential algorithms for elliptic curves as well; if they
hold, the ordering of the family survives them (see {ref}`the status of k = 3 <sec-k3-status>`).
```

(sec-k3-status)=
## The status of $k = 3$ (as of 4 December 2026)

### The classical picture (refereed literature up to 2025)

For elliptic curves ($k = 3$) the best known **generic** algorithms for the discrete logarithm were
**exponential**: in a group of prime order $n$, Pollard $\rho$ {cite}`Pollard1978,Teske1998` needs
about $\sqrt{\pi n/2}$ steps for the plain walk and $\sqrt{\pi n/4}$ with the negation map.
Subexponential or even polynomial attacks existed only for *special* curves:

* small embedding degree, where the MOV / Frey–Rück pairing reduction {cite}`MOV1993,FreyRuck1994`
  moves the problem into a finite field;
* anomalous curves, $\#E = p$ (Smart {cite}`Smart1999`, Semaev, Satoh–Araki).

The Fermat cubic **is** such a special curve when $p \equiv 2 \pmod 3$: it is supersingular,
$\#E(\mathbb F_p) = p + 1$, its embedding degree is 2, and MOV moves the discrete logarithm into
$\mathbb F_{p^2}^*$, where it is subexponential. **Use $p \equiv 1 \pmod 3$ only.**
For $p \equiv 1 \pmod 3$ the curve has $j = 0$ and complex multiplication by $\mathbb Z[\omega]$:
walking on classes under the automorphism group of order 6 takes about $\sqrt{\pi n/12}$ steps, a
$\sqrt 6$ speed-up over plain $\rho$ ($\sqrt 3$ over $\rho$ with negation) that is still exponential; the
same automorphisms give GLV-style fast scalar multiplication {cite}`GLV2001`. (`pollard_rho` in this
repository is the plain walk, $\sqrt{\pi n/2}$.)

### The 2026 twist (preprints: unrefereed, not verified in this repository)

```{admonition} Subexponential claims for elliptic curves
:class: warning

Since October 2026, preprints claim discrete logarithms on elliptic curves over prime fields in
**subexponential** time. Akshima et al. {cite}`Akshima2026` claim expected time $2^{O(b/(\log b)^{1/4})}$
over $b$-bit prime fields; Kaarelson's README {cite}`Kaarelson2026` claims expected time $p^{2/m + o(1)}$
for every fixed $m$; Liu, Zhang and Ren {cite}`LiuZhangRen2026` claim deterministic time
$2^{O(b/\sqrt{\log\log b})}$, conditional on OpenAI's "Cauchy–Hermite Boolean tensor contraction
construction". The sources actually read for this project are the Akshima et al. PDF (v1.0, pages 1–7),
the abstract page of ePrint 2026/3020 and the README of the Kaarelson repository. Everything here is the
authors' claim; nothing in this repository checks it.

*What this does to the thesis:* asymptotically, genus 1 joins the subexponential club *on paper*.
The ordering of the family survives: the cubic is still by far the hardest of the three groups, and
Pollard $\rho$ still wins at every practical size. The claims, their sources and the authors' own
crossover estimates are in {ref}`sec-cubic-2026`.
```

(sec-map)=
## Map of the book

| chapter | curve | what is computed there |
|:--|:--|:--|
| {doc}`k1-line` | $x + y = 1$ | the group $\mathbb G_a$; its DLP solved by one extended Euclid, timed on primes of up to 3217 bits |
| {doc}`k2-circle` | $x^2 + y^2 = 1$ | angle addition and parallel chords; $\#C_2(\mathbb F_p) = p - \left(\frac{-1}{p}\right)$; the isomorphism with a torus; a complete index-calculus break |
| {doc}`k3-cubic` | $x^3 + y^3 = 1$ | chord-and-tangent and $R = bP - aQ$; the model $y^2 = x^3 - 432$; Gauss's count and $9 \mid \#E$; the supersingular case; Pollard $\rho$ timings; the Fermat-255 toy curve; the secp256k1 twist; the 2026 preprints |
| {doc}`k-ge-4` | $x^k + y^k = 1$, $k \ge 4$ | Bézout's $k - 2$ candidates; $\lvert\mathrm{Aut}\rvert = 6k^2$ against Hurwitz; why groups have genus $\le 1$; the Jacobian and the Kani–Rosen splitting of the Fermat quartic |
| {doc}`attacks-and-security` | all | the attack-cost table from `facts.json`, a plot of cost against key size, the NIST equivalence 128 ↔ 3072 ↔ 256 |
| {doc}`references` | | the sources |

## Conventions

* $p$ is a prime with $p \nmid k$, so that $C_k$ is smooth; the code examples use $p \ge 5$.
* Points of the cubic are projective triples normalised to $(x, y, 1)$ or $(x, 1, 0)$; the line and the circle are
  used in affine coordinates, exactly as in `src/fermatgroups/curves.py`.
* Costs are $\log_2$ of operation counts, indicative and without $o(1)$ terms (see {doc}`attacks-and-security`).
* Timings are measured on the machine that builds the book; they will differ elsewhere, the
  operation counts will not.
