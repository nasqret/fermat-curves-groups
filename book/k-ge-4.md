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

(ch-higher)=
# k ≥ 4: no group on the curve, the Jacobian takes over

```{code-cell} ipython3
:tags: [hide-cell]

import sys, json, math, pathlib, random, itertools
sys.dont_write_bytecode = True
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import Panel, figure, md_table, grouped
from fermatgroups import inv, is_prime
from fermatgroups.counting import (automorphism_bound, genus, line_hits,
                                   projective_count, quartic_jacobian_check)
```

From $k = 4$ on, the chord construction breaks down, and no other construction can replace it:
a curve of genus at least 2 is never an algebraic group. This chapter shows the failure
concretely (Bézout), explains the rigorous reason (genus and automorphisms), and follows
the group that does survive, the Jacobian. For the Fermat quartic the Jacobian splits into
elliptic curves again.

(sec-bezout)=
## Bézout: $k - 2$ candidates for "the third point"

A line meets a plane curve of degree $k$ in $k$ points over $\overline{\mathbb F}_p$, counted with
multiplicity (substitute a parametrisation of the line: the result has degree $k$). If two of them,
$P$ and $Q$, are given, $k - 2$ remain:

| $k$ | 2 | 3 | 4 | 5 | 6 |
|:--|:-:|:-:|:-:|:-:|:-:|
| points left on the line $PQ$ | 0 | **1** | 2 | 3 | 4 |

Only $k = 3$ leaves exactly one point, which is what makes $P, Q \mapsto R$ a well-defined binary
operation. Uniqueness has a second benefit: the leftover point is fixed by the Frobenius, so it is
automatically defined over $\mathbb F_p$. For $k \ge 4$ the leftovers form a set that the Frobenius may
permute, and there is no canonical way to pick one. Over $\mathbb F_{13}$ the line $x = 0$ meets the
Fermat quartic in four rational points, so for $P = (0, 1)$, $Q = (0, 5)$ there are two equally good
candidates; over $\mathbb F_{11}$ the same line meets the quintic in five.

```{code-cell} ipython3
quartic = line_hits(4, 13, (0, 1), (0, 5))
assert quartic == [(0, 1), (0, 5), (0, 8), (0, 12)]                  # FACTS.md
quintic = line_hits(5, 11, (0, 1), (0, 3))
assert len(quintic) == 5
print("x^4 + y^4 = 1 over F_13, line x = 0:", quartic)
print("x^5 + y^5 = 1 over F_11, line x = 0:", quintic)
```

### The real picture hides the problem

Over $\mathbb R$ the extra points are often complex, so the pictures can be misleading:

* the real **squircle** $x^4 + y^4 = 1$ bounds a convex region, so a real line meets it in at most 2
  points (along a line, $x^4 + y^4 - 1$ is a convex function of the parameter);
* a real line meets the real **quintic** $x^5 + y^5 = 1$ in at most 3 points: for a line $y = mx + c$,
  $g(x) = x^5 + (mx + c)^5 - 1$ has $g'(x) = 5\bigl(x^4 + m(mx + c)^4\bigr)$ with at most two real zeros,
  so by Rolle $g$ has at most three real roots (a vertical line $x = c$ meets the curve once).

```{code-cell} ipython3
def real_hits_on(k, slope=-0.5, intercept=1.0, lo=-3.0, hi=3.0, n=6000):
    """Real points of x^k + y^k = 1 on y = slope*x + intercept.

    Sign changes on a fine grid, refined by bisection."""
    f = lambda x: x ** k + (slope * x + intercept) ** k - 1
    xs = [lo + (hi - lo) * j / n for j in range(n + 1)]
    roots = []
    for a, b in zip(xs, xs[1:]):
        if f(a) == 0:
            roots.append(a)
        elif f(a) * f(b) < 0:
            for _ in range(100):
                m = (a + b) / 2
                a, b = (m, b) if (f(m) > 0) == (f(a) > 0) else (a, m)
            roots.append((a + b) / 2)
    return [(x, slope * x + intercept) for x in roots]

hits4, hits5 = real_hits_on(4), real_hits_on(5)
assert len(hits4) == 2 and len(hits5) == 3
for k, hs in ((4, hits4), (5, hits5)):
    print(f"y = 1 - x/2 meets x^{k} + y^{k} = 1 in {len(hs)} real points:\n   ",
          ", ".join(f"({x:.4f}, {y:.4f})" for x, y in hs))
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      The line $y = 1 - x/2$ meets the real quartic in 2 points and the real quintic in 3; the remaining
      $4 - 2$ and $5 - 3$ intersections are complex. Over $\mathbb R$ one never *sees* several candidates
      for a third point on the quartic, but over $\mathbb C$, or over $\mathbb F_p$ as above, they are there.
    name: fig-bezout-real
---
def superellipse(k, n=720):
    """|x|^k + |y|^k = 1 for even k, as a closed curve."""
    pts = []
    for j in range(n + 1):
        t = 2 * math.pi * j / n
        c, s = math.cos(t), math.sin(t)
        pts.append((math.copysign(abs(c) ** (2 / k), c),
                    math.copysign(abs(s) ** (2 / k), s)))
    return pts

def odd_curve(k, x_min=-2.6, n=900):
    """x^k + y^k = 1 for odd k: half by x, half by the symmetry x <-> y."""
    m = 2 ** (-1 / k)
    xs = [x_min + (m - x_min) * j / n for j in range(n + 1)]
    root = lambda v: math.copysign(abs(v) ** (1 / k), v)
    half = [(x, root(1 - x ** k)) for x in xs]
    return half + [(y, x) for x, y in reversed(half)]

panels = []
for k, curve, hs in ((4, superellipse(4), hits4), (5, odd_curve(5), hits5)):
    e = "⁴" if k == 4 else "⁵"
    F = Panel(330, 330, (-2.3, 2.3), (-2.3, 2.3), margin=(12, 12, 30, 12),
              frame=False, title=f"x{e} + y{e} = 1: {len(hs)} real hits")
    F.axes_through_origin()
    F.line([x for x, _ in curve], [y for _, y in curve], c=1)
    F.line([-2.3, 2.3], [1 + 1.15, 1 - 1.15], c=0, kind="thin",
           title="y = 1 - x/2")
    F.dots([x for x, _ in hs], [y for _, y in hs], c=2,
           titles=[f"({x:.4f}, {y:.4f})" for x, y in hs])
    panels.append(F)
figure(*panels, label="A line meeting the real quartic and quintic", gap=16)
```

(sec-genus-criterion)=
## Why no group law: genus and automorphisms

```{prf:theorem} Algebraic groups have genus at most 1
:label: thm-genus-criterion

Let $C$ be a smooth projective curve over a perfect field, such as $\mathbb F_p$ or $\mathbb Q$. If $C$
is an algebraic group, then $g(C) = 1$; if a dense open subset of $C$ is a connected one-dimensional
algebraic group, then $g(C) \le 1$, and $g(C) = 0$ unless the group is the whole curve. In particular, for $k \ge 4$ no group law on $C_k$ (or on an open part of it) is given by
rational functions.
```

```{prf:proof}
*First proof (automorphisms).* If $C$, or a dense open part $U$ of it, were a group, every translation
$x \mapsto x + a$ would be an automorphism of $U$, hence a birational self-map of $C$, hence an
automorphism of $C$ (on a smooth projective curve, birational self-maps are automorphisms). There are
infinitely many of them, one for each point of $U$ over an algebraic closure. But a curve of genus $g \ge 2$ has a **finite** automorphism group: in characteristic 0
Hurwitz's bound gives $\lvert \mathrm{Aut}(C) \rvert \le 84(g - 1)$, and finiteness holds in every
characteristic.

*Second proof (canonical class).* A group variety is homogeneous: translating one tangent vector around
trivialises the tangent bundle. For a projective curve this forces $\deg K = 2g - 2 = 0$, so $g = 1$. A
non-complete one-dimensional group is affine; over a perfect field it is a form of $\mathbb G_a$ or
$\mathbb G_m$, whose smooth completion is a curve of genus 0. (Over imperfect fields there are forms of
$\mathbb G_a$ whose completion has positive genus, which is why the field is assumed perfect.)
```

The Fermat curves illustrate the first proof well: they are *very* symmetric, but only finitely so.
For $k \ge 4$ their automorphism group over $\mathbb C$ is $(\mathbb Z/k)^2 \rtimes S_3$, of order $6k^2$:
scale $X$ and $Y$ by $k$-th roots of unity and permute the coordinates of $X^k + Y^k + W^k = 0$, $W = \eta Z$
with $\eta^k = -1$. The code builds these $6k^2$ maps over a suitable $\mathbb F_p$, checks that they are distinct
permutations of $C_k(\mathbb F_p)$ and closed under composition, and compares with Hurwitz's bound:

```{code-cell} ipython3
def fermat_points(k, p):
    roots = {}
    for t in range(p):
        roots.setdefault(pow(t, k, p), []).append(t)
    pts = [(x, y, 1) for x in range(p)
           for y in roots.get((1 - pow(x, k, p)) % p, [])]
    return pts + [(t, 1, 0) for t in roots.get(p - 1, [])]  # X^k = -Y^k

def normalise(V, p):
    X, Y, Z = (c % p for c in V)
    if Z:
        return (X * inv(Z, p) % p, Y * inv(Z, p) % p, 1)
    return (X * inv(Y, p) % p, 1, 0)

def explicit_automorphisms(k, p):
    """The 6k^2 maps (X, Y, W) -> sigma(zeta^a X, zeta^b Y, W), W = eta Z,
    as permutations of the points of C_k(F_p)."""
    zeta = next(z for z in range(2, p) if pow(z, k, p) == 1
                and all(pow(z, d, p) != 1 for d in range(1, k)))
    eta = next(e for e in range(1, p) if pow(e, k, p) == p - 1)
    pts = fermat_points(k, p)
    index = {P: i for i, P in enumerate(pts)}
    perms = set()
    maps = itertools.product(range(k), range(k),
                             itertools.permutations(range(3)))
    for a, b, sigma in maps:
        image = []
        for X, Y, Z in pts:
            v = (pow(zeta, a, p) * X, pow(zeta, b, p) * Y, eta * Z)
            w = [v[i] for i in sigma]
            image.append(index[normalise((w[0], w[1], w[2] * inv(eta, p)), p)])
        perms.add(tuple(image))
    assert all(tuple(s[i] for i in t) in perms          # closed: a group
               for s in perms for t in perms)
    return len(pts), len(perms)

rows = []
for k, p in ((4, 73), (5, 31), (6, 37)):
    n_pts, n_aut = explicit_automorphisms(k, p)
    six_k2, hurwitz = automorphism_bound(k)
    assert n_aut == six_k2 == 6 * k * k and six_k2 < hurwitz
    if str(k) in FACTS["aut_vs_hurwitz"]:
        assert [six_k2, hurwitz] == FACTS["aut_vs_hurwitz"][str(k)]
    rows.append((k, genus(k), p, n_pts, n_aut, hurwitz))
md_table(["$k$", "genus", "$p$", "$\\#C_k(\\mathbb F_p)$",
          "automorphisms built ($=6k^2$)", "Hurwitz $84(g-1)$"], rows, "rrrrrr")
```

```{note}
In characteristic $p$ the Hurwitz bound itself can fail: $x^{q+1} + y^{q+1} = 1$ over $\mathbb F_{q^2}$ is the
Hermitian curve, whose automorphism group is $\mathrm{PGU}(3, q)$. But the group is still finite, and
finiteness is all the first proof needs.
```

(sec-jacobian)=
## The group that survives: the Jacobian

Every curve has a group attached to it even when the curve itself is not one: the **Jacobian**
$J(C) = \mathrm{Pic}^0(C)$, the group of divisors of degree 0 modulo principal divisors. It is an abelian variety
of dimension $g$. For an elliptic curve, $P \mapsto [P - O]$ identifies $E$ with $J(E)$, and the chord rule
is the relation $P + Q + R \sim 3O$ for the three points cut out by a line. In genus $g \ge 2$ one adds
divisor classes instead of points, so the $k - 2$ ambiguity of {ref}`Bézout's count <sec-bezout>` never arises, and the price
is a group of dimension $g$ (about $p^g$ elements over $\mathbb F_p$).

For the Fermat quartic the Jacobian decomposes. The Klein four-group $\{(\pm x, \pm y)\}$ acts on $C_4$, and
the Kani–Rosen theorem {cite}`KaniRosen1989` relates $J(C_4)$ to the Jacobians of the quotients:

```{prf:theorem} Kani–Rosen splitting of the Fermat quartic
:label: thm-kani-rosen

$J(C_4) \sim E_1 \times E_1 \times E_3$ (isogeny over the base field), where
$E_1 : w^2 = 1 - x^4$ is the quotient by $(x, y) \mapsto (x, -y)$ (and, with $x$ and $y$ swapped, by
$(x, y) \mapsto (-x, y)$), and $E_3 : w^2 = 2m - 2m^3$ is the quotient by $(x, y) \mapsto (-x, -y)$.
Both have $j = 1728$. Consequently $\#C_4(\mathbb F_p) = p + 1 - (2a_1 + a_3)$, where
$a_i = p + 1 - \#E_i(\mathbb F_p)$.
```

The quotient maps are explicit: $(x, y) \mapsto (x, y^2)$ onto $E_1$, and onto $E_3$
$(x, y) \mapsto (m, w)$ with $m = \frac{y^2}{1 + x^2}$, $w = xy\,(1 + m^2)$, which is invariant under
$(x, y) \mapsto (-x, -y)$. The point-count identity is checked by `quartic_jacobian_check`:

```{code-cell} ipython3
for p in [p for p in range(5, 200) if is_prime(p)]:     # the quotient maps
    for X, Y, Z in fermat_points(4, p):
        if Z == 0:
            continue
        assert (Y * Y) ** 2 % p == (1 - X ** 4) % p              # onto E_1
        if (1 + X * X) % p:
            m = Y * Y * inv(1 + X * X, p) % p
            w = X * Y * (1 + m * m) % p
            assert w * w % p == (2 * m - 2 * m ** 3) % p         # onto E_3

checked = [p for p in range(5, 1000) if is_prime(p)]
results = {p: quartic_jacobian_check(p) for p in checked}
assert all(r["ok"] for r in results.values())
assert FACTS["quartic_kani_rosen_ok_up_to_397"]
print("#C_4(F_p) = p + 1 - (2 a_1 + a_3) for all",
      f"{len(checked)} primes 5 <= p < 1000")
show = (5, 13, 17, 29, 41, 73, 97, 113, 397)
md_table(["$p$", "$\\#C_4(\\mathbb F_p)$", "$\\#E_1$", "$\\#E_3$",
          "$p+1-(2a_1+a_3)$", "$\\#J = \\#E_1^2\\,\\#E_3$"],
         [(p, r["#C"], r["#E1"], r["#E3"], r["predicted"], grouped(r["#Jac"]))
          for p, r in results.items() if p in show], "rrrrrr")
```

```{important}
The Jacobian of the Fermat quartic **splits into elliptic curves again**. Its discrete-logarithm problem
reduces, through the isogeny, to discrete logarithms on $E_1$ and $E_3$, groups of size about $p$, instead
of one group of size about $p^3$. Even the first curve after the elliptic one hands its cryptography back to
elliptic curves.
```

(sec-higher-genus-ic)=
## Index calculus in higher genus

Splitting is special to the very symmetric Fermat curves, but a second effect is general. Jacobians of
curves of higher genus admit **index calculus**: divisors can be decomposed into sums of points, which play the
role of the factor base. For a genus-3 non-hyperelliptic curve (a plane quartic) over $\mathbb F_q$, Diem's
algorithm and its refinement by Diem and Thomé {cite}`DiemThome2008` compute discrete logarithms in time
$\tilde O(q)$, whereas Pollard $\rho$ in a Jacobian of size about $q^3$ needs about $q^{3/2}$ operations. Small-genus
hyperelliptic Jacobians are attacked similarly with the double large prime variation {cite}`GTTD2007`. So
genus 3 is not only *not better* than genus 1: generically it is *worse*.

```{code-cell} ipython3
rows = []
for bits in (64, 85, 128):
    rows.append((bits, f"$2^{{{3 * bits}}}$", f"$2^{{{1.5 * bits:g}}}$",
                 f"$2^{{{bits}}}$"))
md_table(["bits of $q$", "$\\#J \\approx q^3$", "$\\rho$: $q^{3/2}$",
          "index calculus: $\\tilde O(q)$"], rows, "rrrr")
```

The exponents above ignore constants and logarithmic factors; they only show the shape of the comparison.

## Over $\mathbb Q$

For $g \ge 2$ Faltings' theorem says that $C(\mathbb Q)$ is finite, and for the Fermat curves Wiles's
theorem says that the only rational points are the trivial ones. For $k = 3$ the group $E(\mathbb Q)$ is
$\mathbb Z/3$ (Euler; see {ref}`the cubic over the rationals <sec-cubic-q>`). Over finite fields every curve has a perfectly good finite set of
points; what fails for $k \ge 4$ is not the supply of points but the existence of a group law on them.

```{admonition} Lesson from k ≥ 4
:class: tip

A group law on the curve needs genus $\le 1$, and in the Fermat family genus $\le 1$ means $k \le 3$.
Beyond that the natural group is the Jacobian, which for the Fermat quartic splits back into elliptic
curves and in general falls to index calculus faster than $\rho$. Elliptic curves are where the
family's cryptography ends up.
```
