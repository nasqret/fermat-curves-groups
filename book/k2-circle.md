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

(ch-circle)=
# k = 2: the circle is a torus

```{code-cell} ipython3
:tags: [hide-cell]

import sys, json, math, pathlib, random, time
sys.dont_write_bytecode = True
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import Panel, figure, md_table, grouped
from fermatgroups import CircleGroup, inv, is_prime, legendre, sqrt_mod
from fermatgroups.field import Fp2
from fermatgroups.counting import affine_count, projective_count, genus
from fermatgroups.dlp import (circle_to_field, find_circle_test_prime,
                              index_calculus)
```

The circle $C_2 : x^2 + y^2 = 1$ still has genus 0, and it carries a group law that is
genuinely non-linear in the coordinates. But the group it produces is a **torus**: the
multiplicative group of a finite field, or a subgroup of one. That is where its discrete
logarithm can be attacked with index calculus, in subexponential time.

## Angle addition

Take $O = (1, 0)$ as identity and put

$$
(x_1, y_1) \oplus (x_2, y_2) = (x_1 x_2 - y_1 y_2,\; x_1 y_2 + x_2 y_1), \qquad \ominus (x, y) = (x, -y).
$$ (eq-circle-law)

Over $\mathbb R$ this is the addition formula for cosine and sine:
$(\cos\alpha, \sin\alpha) \oplus (\cos\beta, \sin\beta) = (\cos(\alpha+\beta), \sin(\alpha+\beta))$.
Equivalently, with $z = x + iy$ the law is multiplication of complex numbers of absolute value 1.
The formula makes sense over any field, and over $\mathbb F_p$ it is `CircleGroup.add`.

(sec-parallel-chords)=
## A geometric construction: parallel chords

```{prf:proposition} Parallel chords
:label: prop-parallel-chords

Work over a field $K$ of characteristic $\ne 2$ and let $P \ne Q$ be points of $C_2$.
The line through $O = (1, 0)$ parallel to the chord $PQ$ meets $C_2$ in exactly one more point,
and that point is $P \oplus Q$. For $P = Q$ the same holds with the tangent at $P$.
```

```{prf:proof}
Write points as $z = x + iy$ in the ring $K[i] = K[t]/(t^2+1)$ with conjugation $\bar z = x - iy$,
so that $C_2$ is $z\bar z = 1$, $\bar z = z^{-1}$ and $\oplus$ is multiplication. Put
$d = z_2 - z_1 \leftrightarrow (d_x, d_y)$ and $w = z_1 \bar z_2$. Then
$N := d\bar d = d_x^2 + d_y^2 = 2 - w - w^{-1}$, which vanishes only if $(w-1)^2 = 0$, that is
$z_1 = z_2$. Hence for $P \neq Q$ the point $O + s\,(d_x, d_y)$ lies on $C_2$ exactly when
$2 s d_x + s^2 N = 0$: either $s = 0$ (the point $O$) or $s = -2 d_x / N$. In complex notation
that second point is

$$
S = 1 - \frac{2 d_x\, d}{d \bar d} = 1 - \frac{(d + \bar d)}{\bar d} = -\frac{d}{\bar d},
\qquad\text{and}\qquad
\bar d = z_2^{-1} - z_1^{-1} = -\frac{d}{z_1 z_2},
$$

so $S = z_1 z_2 = P \oplus Q$. For $P = Q$ the tangent direction is $(-y, x)$, with $N = 1$,
and the same computation gives $z_1^2$.
```

The code below implements the construction literally (direction vector, second intersection)
and compares it with the angle-addition formula on **all** pairs of points over several primes,
including tangents ($P = Q$) and $P \oplus (\ominus P) = O$, where the parallel line is the tangent at $O$.

```{code-cell} ipython3
def parallel_chord_sum(C, P, Q):
    """Second point of C_2 on the line through O = (1, 0) parallel to PQ."""
    p = C.p
    if P == Q:
        dx, dy = (-P[1]) % p, P[0]            # tangent direction at P
    else:
        dx, dy = (Q[0] - P[0]) % p, (Q[1] - P[1]) % p
    N = (dx * dx + dy * dy) % p               # never 0, by the proof
    s = -2 * dx * inv(N, p) % p               # O + s(dx, dy): second hit
    return ((1 + s * dx) % p, s * dy % p)

pairs = 0
for p in (13, 17, 19, 23, 29, 31, 37, 41):
    C = CircleGroup(p)
    pts = C.points()
    for P in pts:
        for Q in pts:
            assert parallel_chord_sum(C, P, Q) == C.add(P, Q)
            pairs += 1
print(f"parallel chords = angle addition on all {grouped(pairs)} pairs")
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      The parallel-chord construction over $\mathbb R$ with $P$ at $50^\circ$ and $Q$ at $110^\circ$.
      The line through $O = (1, 0)$ parallel to $PQ$ meets the circle again at $P \oplus Q$, at $160^\circ$.
    name: fig-parallel-chords
---
def unit(deg):
    a = math.radians(deg)
    return (math.cos(a), math.sin(a))

O, P, Q = (1.0, 0.0), unit(50), unit(110)
dx, dy = Q[0] - P[0], Q[1] - P[1]
s = -2 * dx / (dx * dx + dy * dy)
S = (1 + s * dx, s * dy)                        # the construction ...
assert all(math.isclose(a, b, abs_tol=1e-12)    # ... is the angle sum
           for a, b in zip(S, unit(160)))

F = Panel(400, 400, (-1.35, 1.35), (-1.35, 1.35), margin=(16, 16, 30, 16),
          frame=False, title="x² + y² = 1 over the reals")
F.axes_through_origin()
ts = [2 * math.pi * j / 720 for j in range(721)]
F.line([math.cos(t) for t in ts], [math.sin(t) for t in ts], c=1)
ext = lambda A, B, a, b: ([A[0] + a * (B[0] - A[0]), A[0] + b * (B[0] - A[0])],
                          [A[1] + a * (B[1] - A[1]), A[1] + b * (B[1] - A[1])])
F.line(*ext(P, Q, -0.35, 1.35), c=0, kind="thin", title="chord PQ")
F.line(*ext(O, S, -0.12, 1.12), c=2, kind="thin",
       title="parallel line through O")
F.dots([O[0], P[0], Q[0]], [O[1], P[1], Q[1]], c="i",
       titles=[f"{n} = ({x:.4f}, {y:.4f})"
               for n, (x, y) in zip("OPQ", (O, P, Q))])
F.dots([S[0]], [S[1]], c=2, r=5.5, titles=[f"P ⊕ Q = ({S[0]:.4f}, {S[1]:.4f})"])
F.text(*O, "O = (1, 0)", dx=-8, dy=18, anchor="end")
F.text(*P, "P", dx=8, dy=-6)
F.text(*Q, "Q", dx=-8, dy=-8, anchor="end")
F.text(*S, "P ⊕ Q", dx=-10, dy=-8, anchor="end")
figure(F, label="Parallel-chord construction of the circle group law")
```

## Counting points

```{prf:proposition} Point count
:label: prop-circle-count

For an odd prime $p$, $\#C_2(\mathbb F_p) = p - \left(\frac{-1}{p}\right)$: that is $p - 1$ if
$p \equiv 1 \pmod 4$ and $p + 1$ if $p \equiv 3 \pmod 4$. The projective conic $X^2 + Y^2 = Z^2$
always has $p + 1$ points, $1 + \left(\frac{-1}{p}\right)$ of them at infinity.
```

```{prf:proof}
The line of slope $t$ through $(-1, 0)$ meets $C_2$ again at
$\left(\frac{1 - t^2}{1 + t^2}, \frac{2t}{1 + t^2}\right)$, and every point other than $(-1,0)$
arises from exactly one $t \in \mathbb F_p$ with $1 + t^2 \neq 0$. There are
$p - 1 - \left(\frac{-1}{p}\right)$ such $t$; adding $(-1, 0)$ gives the count. At infinity
$X^2 + Y^2 = 0$ has $1 + \left(\frac{-1}{p}\right)$ solutions $(1 : \pm i : 0)$.
```

This is the genus-0 phenomenon in miniature: the curve is a $\mathbb P^1$ in disguise, and the
group is what remains of $\mathbb P^1$ after removing the points at infinity
(one point for $\mathbb G_a$ in {doc}`k1-line`, a pair of points here).

```{code-cell} ipython3
small = [p for p in range(5, 60) if is_prime(p)]
rows = [(p, p % 4, legendre(-1, p), affine_count(2, p), projective_count(2, p))
        for p in small]
for p, _, chi, n, n_proj in rows:
    assert n == p - chi == len(CircleGroup(p).points()) and n_proj == p + 1

big = [p for p in range(5, 3000) if is_prime(p)]
assert all(affine_count(2, p) == p - legendre(-1, p) for p in big)
for p in small:                       # the parametrisation hits every point
    pts = {((1 - t * t) * inv(1 + t * t, p) % p, 2 * t * inv(1 + t * t, p) % p)
           for t in range(p) if (1 + t * t) % p}
    assert pts | {(p - 1, 0)} == set(CircleGroup(p).points())
print("#C_2(F_p) = p - (-1|p) verified by brute force for all "
      f"{len(big)} primes 5 <= p < 3000")
md_table(["$p$", "$p \\bmod 4$", "$\\left(\\frac{-1}{p}\\right)$",
          "$\\#C_2(\\mathbb F_p)$", "projective $X^2+Y^2=Z^2$"], rows, "rrrrr")
```

(sec-circle-torus)=
## The circle is a torus

```{prf:proposition} The circle is a torus
:label: prop-circle-torus

Let $\varphi(x, y) = x + iy$.

1. If $p \equiv 1 \pmod 4$, choose $i \in \mathbb F_p$ with $i^2 = -1$. Then $\varphi$ is an isomorphism
   $C_2(\mathbb F_p) \to \mathbb F_p^*$ (the split torus $\mathbb G_m$), with inverse
   $z \mapsto \left(\frac{z + z^{-1}}{2}, \frac{z - z^{-1}}{2i}\right)$.
2. If $p \equiv 3 \pmod 4$, then $\varphi$ maps $C_2(\mathbb F_p)$ isomorphically onto the norm-one
   subgroup $\{z \in \mathbb F_{p^2}^* : z^{p+1} = 1\}$ of $\mathbb F_{p^2} = \mathbb F_p[i]$,
   a cyclic group of order $p + 1$ (the non-split torus).
```

```{prf:proof}
$\varphi$ turns {eq}`eq-circle-law` into multiplication, and $(x + iy)(x - iy) = x^2 + y^2 = 1$.
In case 1, $z = x + iy$ and $z^{-1} = x - iy$ recover $x$ and $y$. In case 2, $i^p = -i$, so the
Frobenius sends $x + iy$ to $x - iy$ and the norm is $z^{p+1} = x^2 + y^2$; the norm map
$\mathbb F_{p^2}^* \to \mathbb F_p^*$ is onto, so its kernel has $(p^2-1)/(p-1) = p+1$ elements,
which by {prf:ref}`prop-circle-count` is exactly $\#C_2(\mathbb F_p)$.
```

```{code-cell} ipython3
# split case, p = 29: phi is a bijection onto F_29^* and a homomorphism
p = 29
C, i = CircleGroup(p), sqrt_mod(-1, p)
pts = C.points()
image = {C.to_field(P) for P in pts}
assert image == set(range(1, p))
for P in pts:
    z = C.to_field(P)
    x = (z + inv(z, p)) * inv(2, p) % p
    y = (z - inv(z, p)) * inv(2 * i, p) % p
    assert (x, y) == P                                  # the inverse map
    for Q in pts:
        assert C.to_field(C.add(P, Q)) == C.to_field(P) * C.to_field(Q) % p

# non-split case, p = 31: the image is exactly the norm-one subgroup of F_961^*
p = 31
C, K = CircleGroup(p), Fp2(p)
pts = C.points()
norm_one = {(a, b) for a in range(p) for b in range(p)
            if (a, b) != (0, 0) and K.pow((a, b), p + 1) == (1, 0)}
assert {C.to_field(P) for P in pts} == norm_one and len(norm_one) == p + 1
for P in pts:
    for Q in pts:
        assert C.to_field(C.add(P, Q)) == K.mul(C.to_field(P), C.to_field(Q))
print("p = 29: C_2(F_p) = F_p^*;  p = 31: C_2(F_p) = norm-one subgroup",
      "of order", len(norm_one))
```

(sec-circle-dlp)=
## The discrete logarithm: index calculus

By {prf:ref}`prop-circle-torus` the discrete-logarithm problem on the circle **is** the discrete-logarithm
problem in $\mathbb F_p^*$ (for $p \equiv 1 \bmod 4$) or in $\mathbb F_{p^2}^*$ (for $p \equiv 3 \bmod 4$).
The first move of the attack is just $\varphi$ (`circle_to_field`). After that, *index calculus*
uses the fact that field elements, unlike abstract group elements, can be lifted to integers and
factored:

1. choose a factor base of small primes $\ell \le B$;
2. collect relations $\gamma^{r} \equiv \prod_\ell \ell^{e_\ell} \pmod p$ for random $r$, and solve the
   linear system $\sum_\ell e_\ell \log_\gamma \ell \equiv r$ modulo the group order;
3. find $s$ with $h\gamma^{s}$ smooth; then $\log_\gamma h = \sum_\ell e_\ell \log_\gamma \ell - s$.

Below the complete attack runs on circles of 28, 32 and 36 bits with $p = 4q + 1$
(`find_circle_test_prime`, so $\#C_2(\mathbb F_p) = 4q$) and a factor base of the 35 primes up to 150:
pick a generator $G$ of the circle and a secret $n$, publish $Q = n \cdot G$, then recover $n$
by mapping to $\mathbb F_p^*$, computing $n \bmod q$ by index calculus and $n \bmod 4$ by brute force,
and combining by the Chinese remainder theorem.

```{code-cell} ipython3
def field_to_circle(z, p, i):
    """Inverse of (x, y) -> x + iy when p = 1 (mod 4)."""
    zi = inv(z, p)
    return ((z + zi) * inv(2, p) % p, (z - zi) * inv(2 * i, p) % p)

def break_circle(bits, seed=1, B=150):
    p, q = find_circle_test_prime(bits, seed=seed)   # p = 4q + 1
    C, i = CircleGroup(p), sqrt_mod(-1, p)
    gamma = 2                                        # a generator of F_p^*
    while (pow(gamma, (p - 1) // 2, p) == 1
           or pow(gamma, (p - 1) // q, p) == 1):
        gamma += 1
    G = field_to_circle(gamma, p, i)                 # ... and of the circle
    n = random.Random(seed).randrange(C.order())     # the secret
    Q = C.mul(n, G)                                  # the public point
    t0 = time.perf_counter()
    h = circle_to_field(C, Q)                        # 1. into F_p^*
    n_q, stats = index_calculus(p, gamma, q, h, B=B) # 2. n mod q
    n_4 = next(r for r in range(4)                   # 3. n mod 4
               if C.mul(q * r, G) == C.mul(q, Q))
    m = n_q + q * ((n_4 - n_q) * inv(q, 4) % 4)      # 4. CRT
    seconds = time.perf_counter() - t0
    assert C.mul(m, G) == Q and m == n               # secret recovered
    return p, q, stats, seconds

rows = []
for bits in (28, 32, 36):
    p, q, st, sec = break_circle(bits)
    rows.append((bits, p, q, st["factor_base"], st["relations"],
                 grouped(st["trials"]), f"{sec:.2f} s"))
md_table(["bits", "$p = 4q+1$", "$q$", "factor base", "relations",
          "smoothness trials", "time"], rows, "rrrrrrr")
```

The work is dominated by the search for smooth numbers. Optimising the factor base as $p$ grows
gives a subexponential running time. For large prime fields the best algorithm is the number field
sieve. Gordon's version {cite}`Gordon1993` runs in $L_p[1/3, 3^{2/3}]$ with $3^{2/3} \approx 2.08$;
Schirokauer {cite}`Schirokauer1993` lowered the constant to $(64/9)^{1/3}$:

$$
L_p\!\left[\tfrac13, \left(\tfrac{64}{9}\right)^{1/3}\right]
\approx \exp\!\left(1.923\,(\ln p)^{1/3} (\ln\ln p)^{2/3}\right).
$$ (eq-nfs)

Without the $o(1)$ term this gives about $2^{46.7}$ operations for a 256-bit $p$ and $2^{138.7}$
for a 3072-bit $p$ (`facts.json`; see {doc}`attacks-and-security`). Accordingly NIST SP 800-57
{cite}`NIST80057` asks for a $p$ of about 3072 bits for 128-bit security in $\mathbb F_p^*$,
which by {prf:ref}`prop-circle-torus` is the circle with $p \equiv 1 \pmod 4$.
For $p \equiv 3 \pmod 4$ the transferred problem lives in $\mathbb F_{p^2}^*$, so the relevant cost is
$L_{p^2}[1/3]$, from the variants of the number field sieve for $\mathbb F_{p^2}$: still subexponential.
The code in this repository (`index_calculus`, and `break_circle` above) implements and tests only
the split case $p \equiv 1 \pmod 4$.

```{admonition} Lesson from k = 2
:class: tip

Genus 0 curves are $\mathbb P^1$ with one or two points removed, so their groups are $\mathbb G_a$
or a one-dimensional torus, and every one-dimensional torus over $\mathbb F_p$ sits inside
$\mathbb F_p^*$ or $\mathbb F_{p^2}^*$. A finite field brings along the integers, unique factorisation
and smoothness, and that is all index calculus needs. To escape, the group law itself must
come from a curve that is **not** rational: genus 1, the Fermat cubic ({doc}`k3-cubic`).
```
