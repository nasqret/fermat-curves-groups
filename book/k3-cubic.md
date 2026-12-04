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

(ch-cubic)=
# k = 3: the Fermat cubic is an elliptic curve

```{code-cell} ipython3
:tags: [hide-cell]

import sys, json, math, pathlib, random, statistics, time
from fractions import Fraction
sys.dont_write_bytecode = True
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import Panel, figure, md_table, timed, grouped, pow2_label
from fermatgroups import (FermatCubic, Weierstrass, cubic_to_weierstrass,
                          gauss_A, inv, is_prime, legendre, next_prime,
                          primitive_cube_root, weierstrass_to_cubic)
from fermatgroups.field import sqrt_mod
from fermatgroups.counting import (affine_count, closed_form_group_order, genus,
                                   projective_count)
from fermatgroups.dlp import pollard_rho, random_point
```

The Fermat cubic $E : X^3 + Y^3 = Z^3$ is smooth for $p \ne 3$, so it has genus
$(3-1)(3-2)/2 = 1$: it is an **elliptic curve**. Its group law is the chord-and-tangent law,
and it can be written entirely in the curve's own coordinates. This chapter derives that law,
checks it against a Weierstrass model, counts points with Gauss's formula and then looks at the
discrete logarithm from both sides: the generic attack (Pollard $\rho$, exponential) and the
special weakness of $p \equiv 2 \pmod 3$ (MOV). Then come two 256-bit examples, a toy curve
"Fermat-255" and the observation that over the secp256k1 field the Fermat cubic **is** the
quadratic twist of secp256k1. The chapter ends with the 2026 twist: unrefereed preprints that claim
subexponential algorithms for elliptic curves over prime fields.

## The curve, its identity and its real picture

The identity is $O = (1 : -1 : 0)$, a point at infinity. It is a **flex**: the tangent there is
$X + Y = 0$, and on that line $X^3 + Y^3 - Z^3 = -Z^3$ has the triple root $Z = 0$. In the affine
picture $x^3 + y^3 = 1$ this tangent is the asymptote $x + y = 0$; since
$x + y = 1/(x^2 - xy + y^2) \to 0$, both ends of the real curve run into $O$ along it.

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      The real Fermat cubic $x^3 + y^3 = 1$, symmetric in the line $y = x$, with its asymptote
      $x + y = 0$ (the tangent at the identity $O = (1 : -1 : 0)$, a flex at infinity) and its two
      affine rational points $(1, 0)$ and $(0, 1)$.
    name: fig-real-cubic
---
def cbrt(v):
    return math.copysign(abs(v) ** (1 / 3), v)

def cubic_curve(x_min=-2.4, n=900):
    """Points of x^3 + y^3 = 1: one half sampled by x, the other by symmetry."""
    m = 2 ** (-1 / 3)                                  # the point on y = x
    xs = [x_min + (m - x_min) * j / n for j in range(n + 1)]
    half = [(x, cbrt(1 - x ** 3)) for x in xs]
    return half + [(y, x) for x, y in reversed(half)]

curve = cubic_curve()
F = Panel(420, 420, (-2.2, 2.2), (-2.2, 2.2), margin=(16, 16, 30, 16),
          frame=False, title="x³ + y³ = 1 over the reals")
F.axes_through_origin()
F.line([-2.2, 2.2], [2.2, -2.2], kind="ref", title="asymptote x + y = 0")
F.line([x for x, _ in curve], [y for _, y in curve], c=1)
F.dots([1, 0], [0, 1], c="i", titles=["(1, 0)", "(0, 1)"])
F.text(1, 0, "(1, 0)", dx=8, dy=16)
F.text(0, 1, "(0, 1)", dx=8, dy=-8)
F.text(-1.95, 1.95, "x + y = 0", dx=6, dy=-6, cls="lab")
F.text(1.7, -1.7, "towards O", dx=-6, dy=24, anchor="end", cls="lab")
figure(F, label="The real Fermat cubic and its asymptote")
```

(sec-cubic-chord)=
## Chord and tangent: $R = bP - aQ$

Because $O$ is a flex, the usual construction gives a group: **$P \oplus Q \oplus R = O$ exactly when
$P, Q, R$ are collinear** (counted with multiplicity), so $P \oplus Q = \ominus R$ where $R$ is the third
intersection of the line $PQ$ with $E$. On the Fermat cubic the third point has a closed form.

```{prf:proposition} The chord formula
:label: prop-chord

Let $P = (X_1 : Y_1 : Z_1) \neq Q = (X_2 : Y_2 : Z_2)$ be points of $E$ and put

$$
a = X_1^2 X_2 + Y_1^2 Y_2 - Z_1^2 Z_2, \qquad b = X_1 X_2^2 + Y_1 Y_2^2 - Z_1 Z_2^2 .
$$

Then the third intersection of the line $PQ$ with $E$ is $R = bP - aQ$, and $P \oplus Q = \ominus R$.
```

```{prf:proof}
With $F = X^3 + Y^3 - Z^3$, expand $F$ on the point $\lambda P + \mu Q$ of the line:

$$
F(\lambda P + \mu Q) = \lambda^3 F(P) + 3\lambda^2\mu\, a + 3\lambda\mu^2\, b + \mu^3 F(Q)
= 3\lambda\mu(\lambda a + \mu b),
$$

because $F(P) = F(Q) = 0$. The three roots $(\lambda : \mu)$ are $(1 : 0)$, $(0 : 1)$ and $(b : -a)$,
that is $P$, $Q$ and $bP - aQ$. ($a = b = 0$ would put the whole line inside $E$, impossible for an
irreducible cubic.)
```

The tangent case $P = Q$ is handled the same way with a second point $D$ on the tangent line
(`FermatCubic.third_point`). The identity in the proof is a polynomial identity, so it can be tested
at random points; the code below also checks collinearity, the group axioms and that `add` is
$\ominus R$.

```{code-cell} ipython3
p = 1009                                               # p = 1 (mod 3)
C = FermatCubic(p)
pts = C.points()
Fpoly = lambda V: (V[0] ** 3 + V[1] ** 3 - V[2] ** 3) % p
rng = random.Random(3)
for _ in range(2000):
    P, Q, S = rng.sample(pts, 3)
    a = (P[0] ** 2 * Q[0] + P[1] ** 2 * Q[1] - P[2] ** 2 * Q[2]) % p
    b = (P[0] * Q[0] ** 2 + P[1] * Q[1] ** 2 - P[2] * Q[2] ** 2) % p
    lam, mu = rng.randrange(p), rng.randrange(p)
    V = tuple((lam * u + mu * v) % p for u, v in zip(P, Q))
    assert Fpoly(V) == 3 * lam * mu * (lam * a + mu * b) % p  # restriction
    R = C.third_point(P, Q)
    det = (P[0] * (Q[1] * R[2] - Q[2] * R[1])
           - P[1] * (Q[0] * R[2] - Q[2] * R[0])
           + P[2] * (Q[0] * R[1] - Q[1] * R[0])) % p
    assert C.on_curve(R) and det == 0                    # R on E and on PQ
    assert C.add(P, Q) == C.neg(R)                       # P + Q = -R
    assert C.add(C.add(P, Q), S) == C.add(P, C.add(Q, S))  # associative
print(f"#E(F_{p}) = {len(pts)}")
print("chord formula, collinearity and associativity: 2000 random triples")
```

### A real example

The points $P = (-0.15,\, 1.0011)$ and $Q = (0.95,\, 0.5225)$ of `FACTS.md` lie on the real curve.
The formula gives the third point $R$, and $P \oplus Q$ is its mirror image in $y = x$
(see the next section).

```{code-cell} ipython3
P = (-0.15, cbrt(1 - (-0.15) ** 3), 1.0)
Q = (0.95, cbrt(1 - 0.95 ** 3), 1.0)
a = P[0] ** 2 * Q[0] + P[1] ** 2 * Q[1] - P[2] ** 2 * Q[2]
b = P[0] * Q[0] ** 2 + P[1] * Q[1] ** 2 - P[2] * Q[2] ** 2
X, Y, Z = (b * u - a * v for u, v in zip(P, Q))
R = (X / Z, Y / Z)
PQ = (R[1], R[0])                      # P + Q = -R, the mirror image of R
r4 = lambda T: tuple(round(c, 4) for c in T)
assert abs(R[0] ** 3 + R[1] ** 3 - 1) < 1e-12
# the four points quoted in FACTS.md:
assert r4(P[:2]) == (-0.15, 1.0011) and r4(Q[:2]) == (0.95, 0.5225)
assert r4(R) == (-1.3793, 1.5360) and r4(PQ) == (1.5360, -1.3793)
print("R =", r4(R), "  P + Q =", r4(PQ))
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      Chord and tangent on $x^3 + y^3 = 1$. The line through $P$ and $Q$ meets the cubic a third time
      at $R = bP - aQ$; reflecting $R$ in the line $y = x$ gives $P \oplus Q = \ominus R$.
    name: fig-chord
---
F = Panel(440, 440, (-1.9, 1.9), (-1.9, 1.9), margin=(16, 16, 30, 16),
          frame=False, title="P ⊕ Q on the Fermat cubic")
F.axes_through_origin()
F.line([-1.9, 1.9], [-1.9, 1.9], kind="ref", title="mirror line y = x")
F.line([x for x, _ in curve], [y for _, y in curve], c=1)
d = (Q[0] - R[0], Q[1] - R[1])
F.line([R[0] - 0.6 * d[0], Q[0] + 0.4 * d[0]],
       [R[1] - 0.6 * d[1], Q[1] + 0.4 * d[1]], c=0, kind="thin",
       title="the line PQ")
F.line([R[0], PQ[0]], [R[1], PQ[1]], c=2, kind="thin",
       title="reflection in y = x")
F.dots([P[0], Q[0]], [P[1], Q[1]], c="i",
       titles=[f"P = ({P[0]:.4f}, {P[1]:.4f})",
               f"Q = ({Q[0]:.4f}, {Q[1]:.4f})"])
F.dots([R[0]], [R[1]], c=0, titles=[f"R = ({R[0]:.4f}, {R[1]:.4f})"])
F.dots([PQ[0]], [PQ[1]], c=2, r=5.5,
       titles=[f"P ⊕ Q = ({PQ[0]:.4f}, {PQ[1]:.4f})"])
F.text(P[0], P[1], "P", dx=-4, dy=-10, anchor="end")
F.text(Q[0], Q[1], "Q", dx=8, dy=-8)
F.text(R[0], R[1], "R = bP − aQ", dx=8, dy=-10)
F.text(PQ[0], PQ[1], "P ⊕ Q = ⊖R", dx=-10, dy=4, anchor="end")
F.text(1.55, 1.55, "y = x", dx=8, dy=10, cls="lab")
figure(F, label="Chord-and-tangent addition on the Fermat cubic")
```

(sec-cubic-negation)=
## Negation is reflection in $y = x$

```{prf:proposition} Negation
:label: prop-negation

$\ominus (x, y) = (y, x)$: the inverse of a point is its mirror image in the line $y = x$.
```

```{prf:proof}
Since $O$ is a flex, $\ominus P$ is the third point of $E$ on the line $OP$. The lines through
$O = (1 : -1 : 0)$ are the lines $x + y = s$. On such a line
$x^3 + (s - x)^3 - 1 = 3s\,x^2 - 3s^2 x + (s^3 - 1)$ is quadratic in $x$ with root sum $s$, so
the second root next to $x_0$ is $s - x_0 = y_0$, and the third point is $(y_0, x_0)$.
(No affine point has $s = 0$, since $x^3 + (-x)^3 = 0 \neq 1$.)
```

```{code-cell} ipython3
for p in (7, 13, 31, 1009):
    C = FermatCubic(p)
    for P in C.points():
        mirror = C.norm(P[1], P[0], P[2])
        assert C.neg(P) == mirror and C.add(P, mirror) == C.identity
        if P != C.identity:
            assert C.third_point(P, C.identity) == mirror  # third pt on OP
print("negation = reflection in y = x on every point, p = 7, 13, 31, 1009")
```

(sec-cubic-weierstrass)=
## The Weierstrass model $y^2 = x^3 - 432$

```{prf:proposition} Weierstrass form
:label: prop-weierstrass

For $p \neq 2, 3$ the map $(X : Y : Z) \mapsto (x, y) = \left(\frac{12Z}{X + Y}, \frac{36(X - Y)}{X + Y}\right)$,
$O \mapsto \infty$, is an isomorphism of elliptic curves from $E$ onto $y^2 = x^3 - 432$ (so $j = 0$), with inverse
$(x, y) \mapsto \left(\frac{36 + y}{6x}, \frac{36 - y}{6x}\right)$.
```

```{prf:proof}
With $s = X + Y$ and $d = X - Y$ one has $X^3 + Y^3 = s\,(s^2 + 3d^2)/4$. On $E$ this equals $Z^3$, so
$x^3 = 1728 Z^3/s^3 = 432\,(s^2 + 3d^2)/s^2$ and $x^3 - 432 = 1296\,d^2/s^2 = y^2$. Only $O$ has $s = 0$.
Solving $x = 12Z/s$, $y = 36d/s$ gives the inverse: $36 + y = 72X/s$ and $6x = 72Z/s$. An isomorphism of
curves sending $O$ to $\infty$ is a group isomorphism.
```

```{code-cell} ipython3
# the 14 primes of test_cubic_matches_weierstrass in tests/test_groups.py
primes14 = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43, 61, 67, 73]
assert len(primes14) == 14 and all(is_prime(p) for p in primes14)
pairs = 0
for p in primes14:
    C, W = FermatCubic(p), Weierstrass(p, (-432) % p)
    phi = lambda P: cubic_to_weierstrass(P, p)
    pts = C.points()
    for P in pts:
        assert weierstrass_to_cubic(phi(P), p) == P           # inverse map
        for Q in pts:
            assert phi(C.add(P, Q)) == W.add(phi(P), phi(Q))  # homomorphism
            pairs += 1
print(f"phi(P + Q) = phi(P) + phi(Q) on all {grouped(pairs)} pairs of points")
print(f"for the 14 primes {primes14[0]}, ..., {primes14[-1]} of the test suite")
```

(sec-cubic-count)=
## Counting points: Gauss

```{prf:theorem} Gauss
:label: thm-gauss

If $p \equiv 2 \pmod 3$ then $\#E(\mathbb F_p) = p + 1$. If $p \equiv 1 \pmod 3$, write $4p = A^2 + 27B^2$
with $A \equiv 1 \pmod 3$ (this determines $A$); then $\#E(\mathbb F_p) = p + 1 + A$, and the affine curve
$x^3 + y^3 = 1$ has $p - 2 + A$ points.
```

```{prf:proof}
If $p \equiv 2 \pmod 3$, cubing is a bijection of $\mathbb F_p$, so every $x$ has exactly one $y$ with
$y^3 = 1 - x^3$: that is $p$ affine points, plus the single point $(1 : -1 : 0)$ at infinity. If
$p \equiv 1 \pmod 3$, the affine count is $p - 2 + 2\,\mathrm{Re}\,J(\chi, \chi)$ for a cubic character
$\chi$ and its Jacobi sum, and the normalisation $J \equiv -1 \pmod 3$ turns this into $p - 2 + A$
({cite}`IrelandRosen`, chapter 8); there are three points at infinity, $X^3 = -Y^3$.
```

The values $A$ come from `gauss_A`, which solves $p = x^2 + 3y^2$ by Cornacchia's algorithm.
Below, the closed form is compared with brute-force counts, first in a table and then for every
prime below 2000.

```{code-cell} ipython3
FACTS_TABLE = {7: 9, 13: 9, 19: 27, 31: 36, 37: 27,       # quoted in FACTS.md
               43: 36, 61: 63, 67: 63, 73: 81}
rows = []
for p in [p for p in range(5, 100) if is_prime(p) and p % 3 == 1]:
    A = gauss_A(p)
    B = math.isqrt((4 * p - A * A) // 27)
    assert A * A + 27 * B * B == 4 * p and A % 3 == 1
    N = projective_count(3, p)
    assert N == p + 1 + A and affine_count(3, p) == p - 2 + A and N % 9 == 0
    assert FACTS_TABLE.get(p, N) == N
    rows.append((p, A, B, N, N // 9))

for p in [p for p in range(5, 2000) if is_prime(p)]:
    N = projective_count(3, p)
    assert N == closed_form_group_order(3, p)
    assert (N % 9 == 0) if p % 3 == 1 else (N == p + 1)
for p, row in FACTS["orders_small_p"].items():
    assert row["k3"] == row["k3_brute"] == projective_count(3, int(p))
print("Gauss's formula = brute force for every prime 5 <= p < 2000")
print("9 | #E whenever p = 1 (mod 3)")
md_table(["$p$", "$A$", "$B$", "$\\#E(\\mathbb F_p) = p+1+A$", "$\\#E / 9$"],
         rows, "rrrrr")
```

(sec-cubic-flexes)=
### Why $9 \mid \#E$: the nine flexes

The Hessian of $X^3 + Y^3 - Z^3$ is a constant multiple of $XYZ$, so the flexes of $E$ are its
points with $XYZ = 0$: $(0 : \zeta : 1)$, $(\zeta : 0 : 1)$ and $(-\zeta : 1 : 0)$ with $\zeta^3 = 1$.
Because $O$ is a flex, a point $P$ is a flex exactly when $3P = O$, so the flexes form the
3-torsion $E[3] \cong (\mathbb Z/3)^2$. For $p \equiv 1 \pmod 3$ all three cube roots of unity lie in
$\mathbb F_p$, all nine flexes are rational, and $(\mathbb Z/3)^2 \subseteq E(\mathbb F_p)$ forces $9 \mid \#E(\mathbb F_p)$.

```{code-cell} ipython3
for p in (7, 13, 19, 31, 37):
    C = FermatCubic(p)
    pts = C.points()
    flexes = sorted(P for P in pts if P[0] * P[1] * P[2] % p == 0)
    torsion3 = sorted(P for P in pts if C.mul(3, P) == C.identity)
    assert flexes == torsion3 and len(flexes) == 9
C7 = FermatCubic(7)
flex7 = sorted(P for P in C7.points() if P[0] * P[1] * P[2] % 7 == 0)
for i, name in enumerate("XYZ"):
    print(f"p = 7, the flexes with {name} = 0:", [P for P in flex7 if P[i] == 0])
```

(sec-cubic-supersingular)=
## The weak case $p \equiv 2 \pmod 3$: supersingular, MOV

```{admonition} Use p ≡ 1 (mod 3) only
:class: warning

For $p \equiv 2 \pmod 3$, {prf:ref}`thm-gauss` gives $\#E(\mathbb F_p) = p + 1$: the trace of Frobenius is 0
and $E$ is **supersingular**. Every subgroup order $r$ divides $p + 1$, hence $p^2 - 1$: the **embedding degree
is 2**. The Weil or Tate pairing then embeds $\langle P \rangle$ into $\mu_r \subset \mathbb F_{p^2}^*$
(MOV / Frey–Rück {cite}`MOV1993,FreyRuck1994`), and the discrete logarithm becomes a finite-field problem,
attackable by the subexponential methods of {doc}`k2-circle`.
```

```{code-cell} ipython3
def largest_prime_factor(n):
    f, d = 1, 2
    while d * d <= n:
        while n % d == 0:
            f, n = d, n // d
        d += 1
    return max(f, n)

def embedding_degree(p, r, kmax=1000):
    return next((k for k in range(1, kmax + 1) if pow(p, k, r) == 1), None)

rows = []
for p in [p for p in range(5, 2000) if is_prime(p) and p % 3 == 2]:
    N = projective_count(3, p)
    r = largest_prime_factor(N)
    assert N == p + 1 and embedding_degree(p, r) == 2
    if len(rows) < 8 or p in (1013, 1997):
        rows.append((p, N, r, embedding_degree(p, r)))
print("every prime p = 2 (mod 3) below 2000: #E = p + 1 and embedding degree 2")
md_table(["$p \\equiv 2 \\pmod 3$", "$\\#E = p + 1$",
          "largest prime $r \\mid \\#E$", "embedding degree"], rows, "rrrr")
```

(sec-cubic-aut)=
## Extra automorphisms: $\omega$, $\mathbb Z/6$ and GLV

For $p \equiv 1 \pmod 3$ pick $\omega \in \mathbb F_p$ with $\omega^3 = 1 \neq \omega$. The map
$(x, y) \mapsto (\omega x, \omega y)$ preserves $x^3 + y^3 = 1$ and fixes $O = (1 : -1 : 0)$, so it is a group
automorphism of order 3. Together with negation it generates $\mathrm{Aut}(E, O) \cong \mathbb Z/6$, as it must for
$j = 0$: $E$ has complex multiplication by $\mathbb Z[\omega]$. On a subgroup of prime order $q$ the map acts as
multiplication by an eigenvalue $\lambda$ with $\lambda^2 + \lambda + 1 \equiv 0 \pmod q$. Two consequences:

* **GLV** {cite}`GLV2001`: $kP = k_1 P + k_2 (\lambda P)$ with $k_1, k_2 \approx \sqrt q$ speeds up scalar multiplication;
* **$\rho$ on orbits**: running $\rho$ on the classes $\{\pm\omega^i P\}$ of size 6 takes about
  $\sqrt{\pi q/12}$ steps, a factor $\sqrt 6$ fewer than the plain walk ($\sqrt 3$ fewer than $\rho$ with
  negation), which leaves this attack exponential.

```{code-cell} ipython3
def cubic_with_prime_subgroup(bits):
    """Least prime p > 1.2 * 9 * 2^(bits-1), p = 1 (mod 3), #E = 9q, q prime."""
    p = int(1.2 * 9 * 2 ** (bits - 1))
    while True:
        p = next_prime(p)
        if p % 3 == 1:
            N = p + 1 + gauss_A(p)
            if N % 9 == 0 and is_prime(N // 9):
                return p, N // 9

p, q = cubic_with_prime_subgroup(20)
C, rng = FermatCubic(p), random.Random(6)
P = C.mul(9, random_point(C, rng))
assert P != C.identity and C.mul(q, P) == C.identity            # P has order q
for _ in range(300):
    U, V = random_point(C, rng), random_point(C, rng)
    assert C.omega_map(C.add(U, V)) == C.add(C.omega_map(U), C.omega_map(V))
tau = lambda T: C.neg(C.omega_map(T))                          # -omega
orbit = [P]
for _ in range(5):
    orbit.append(tau(orbit[-1]))
assert tau(orbit[-1]) == P and len(set(orbit)) == 6     # tau has order 6
s3 = sqrt_mod(-3, q)
lam = next(l for l in ((-1 + s3) * inv(2, q) % q, (-1 - s3) * inv(2, q) % q)
           if C.mul(l, P) == C.omega_map(P))
assert (lam * lam + lam + 1) % q == 0 and q % 3 == 1
print(f"p = {p}, #E = 9q with q = {q}; omega(P) = lambda*P for lambda = {lam}")
```

(sec-cubic-q)=
## Over $\mathbb Q$: Euler's case $n = 3$

The tangent to $E$ at $(1, 0)$ is the line $x = 1$, which meets $E$ only there ($y^3 = 0$), so $(1, 0)$ is
a flex and $3 \cdot (1, 0) = O$. The chord through $(1, 0)$ and $(0, 1)$ is $x + y = 1$, which passes through
$O$; hence $(1, 0) \oplus (0, 1) = O$. So $\{O, (1, 0), (0, 1)\}$ is a subgroup of order 3, and Euler's proof of
Fermat's Last Theorem for $n = 3$ says it is all of $E(\mathbb Q)$:

$$
E(\mathbb Q) = \{O,\ (1, 0),\ (0, 1)\} \cong \mathbb Z/3 \qquad (\text{rank } 0).
$$

The chord formula is defined over $\mathbb Z$, so the computation can be done exactly and then
reduced modulo any prime:

```{code-cell} ipython3
P1 = (Fraction(1), Fraction(0), Fraction(1))                 # (1, 0)
P2 = (Fraction(0), Fraction(1), Fraction(1))                 # (0, 1)
a = P1[0] ** 2 * P2[0] + P1[1] ** 2 * P2[1] - P1[2] ** 2 * P2[2]
b = P1[0] * P2[0] ** 2 + P1[1] * P2[1] ** 2 - P1[2] * P2[2] ** 2
R = tuple(b * u - a * v for u, v in zip(P1, P2))
print("third point on the chord through (1, 0) and (0, 1):",
      tuple(map(int, R)), "= O")
for p in [p for p in range(5, 500) if is_prime(p)]:
    C = FermatCubic(p)
    one_zero, zero_one = C.norm(1, 0, 1), C.norm(0, 1, 1)
    assert C.add(one_zero, zero_one) == C.identity
    assert C.mul(2, one_zero) == zero_one and C.mul(3, one_zero) == C.identity
```

(sec-cubic-rho)=
## The discrete logarithm: Pollard $\rho$

In the refereed literature up to 2025 no analogue of "lift to the integers and factor" was known for
elliptic curves, so for a well-chosen curve the best known algorithms were generic (for the claims of
late 2026 see {ref}`sec-cubic-2026`). Pollard's $\rho$ {cite}`Pollard1978` walks pseudo-randomly through
$\langle P \rangle$ until it repeats a point; with an $r$-adding walk {cite}`Teske1998` the walk behaves like
a random map, so a collision appears after about $\sqrt{q}$ steps. The expected count is about
$\sqrt{\pi q/2}$ for the plain walk, $\sqrt{\pi q/4}$ group operations with the negation map (the figure
used in `FACTS.md` and in the $k = 3$ column of `facts.json`), and $\sqrt{\pi q/12}$ on classes under all
six automorphisms. The implementation `pollard_rho` is the plain walk: Teske's 20-adding walk with
Floyd's cycle finding.

The experiment: for each size, take the least prime $p \equiv 1 \pmod 3$ above $1.2 \cdot 9 \cdot 2^{b-1}$ with
$\#E = 9q$ and $q$ prime (so $q$ has $b$ bits), a point $P$ of order $q$, a random secret $x$, and recover $x$
from $Q = xP$, three times with different walks.

```{code-cell} ipython3
rho_rows, rho_points = [], []
for bits in range(16, 33, 2):
    p, q = cubic_with_prime_subgroup(bits)
    C, rng = FermatCubic(p), random.Random(bits)
    P = C.mul(9, random_point(C, rng))
    assert C.mul(q, P) == C.identity
    steps_list, secs = [], []
    for seed in range(3):
        x = rng.randrange(q)
        Q = C.mul(x, P)
        (found, steps), sec = timed(pollard_rho, C, P, Q, q, seed=seed)
        assert found == x                        # the secret is recovered
        steps_list.append(steps)
        secs.append(sec)
        rho_points.append((q, steps))
    med = statistics.median(steps_list)
    rho_rows.append((q.bit_length(), p, q,
                     ", ".join(grouped(s) for s in steps_list),
                     f"{med / math.sqrt(q):.2f}", f"{max(secs):.2f} s"))
md_table(["bits of $q$", "$p$", "$q$", "steps (3 runs)",
          "median / $\\sqrt q$", "slowest run"], rho_rows, "rrrrrr")
```

```{code-cell} ipython3
---
tags: [hide-input]
mystnb:
  figure:
    caption: |
      Pollard $\rho$ on the Fermat cubic: steps until the collision against the size of the subgroup,
      both on base-2 logarithmic axes. The dashed line is $\sqrt q$; the least-squares slope of the
      measurements (printed above the plot) is close to $1/2$, the signature of an exponential-time attack:
      every extra bit of $q$ costs a factor $\sqrt 2$.
    name: fig-rho
---
lx = [math.log2(q) for q, _ in rho_points]
ly = [math.log2(s) for _, s in rho_points]
mx, my = statistics.fmean(lx), statistics.fmean(ly)
slope = (sum((u - mx) * (v - my) for u, v in zip(lx, ly))
         / sum((u - mx) ** 2 for u in lx))
assert 0.35 < slope < 0.65
print(f"least-squares slope of log(steps) against log(q): {slope:.3f}")

F = Panel(600, 380, (2 ** 14, 2 ** 34), (2 ** 6, 2 ** 19), xlog=True,
          ylog=True, title="Pollard ρ on x³ + y³ = 1: steps against q",
          xlabel="order q of the subgroup (log scale)",
          ylabel="steps until collision")
F.ticks(xticks=[2 ** k for k in range(14, 35, 4)],
        yticks=[2 ** k for k in range(6, 20, 2)],
        xfmt=pow2_label, yfmt=pow2_label)
F.line([2 ** 14, 2 ** 34], [2 ** 7, 2 ** 17], kind="ref", title="√q")
F.dots([q for q, _ in rho_points], [s for _, s in rho_points], c=1,
       titles=[f"q ≈ 2^{math.log2(q):.1f}: {s:,} steps" for q, s in rho_points])
F.text(2 ** 33.2, 2 ** 16.6, "√q", dx=0, dy=-10, anchor="end", cls="lab")
figure(F, label="Pollard rho steps against subgroup order")
```

Doubling the bit length of $q$ squares the work. At the sizes used in practice the extrapolation is
hopeless: for the 252-bit $q$ of Fermat-255 below, $\sqrt{\pi q/4}$ is about $2^{126}$ group operations
(the exact figure is printed in {ref}`sec-cubic-f255`).

(sec-cubic-f255)=
## Fermat-255: a toy named curve

`FACTS.md` defines **Fermat-255**: $p = 2^{255} + 1625$, the smallest prime above $2^{255}$ with
$p \equiv 1 \pmod 3$ and $\#E/9$ prime. It is a verified toy example, **not** a curve for production use.
The search is cheap enough to redo here.

```{code-cell} ipython3
f255 = FACTS["fermat255"]
p = 2 ** 255
while True:
    p = next_prime(p)
    if p % 3 == 1:
        N = p + 1 + gauss_A(p)
        if N % 9 == 0 and is_prime(N // 9):
            break
q, A = N // 9, gauss_A(p)
assert p - 2 ** 255 == f255["p_minus_2^255"] == 1625 and p == int(f255["p"])
assert A == int(f255["A"]) and N == int(f255["order"]) and q == int(f255["q"])
assert q.bit_length() == f255["q_bits"] == 252
assert N != p and q != p                                    # not anomalous
assert embedding_degree(p, q) is None                # embedding degree > 1000
assert primitive_cube_root(p) == int(f255["omega"])
C = FermatCubic(p)
G = C.mul(9, random_point(C, random.Random(255)))
assert G != C.identity and C.mul(q, G) == C.identity        # a point of order q
rho_bits = 0.5 * math.log2(math.pi * q / 4)
print(f"p = 2^255 + {p - 2 ** 255}\nA = {A}")
print(f"#E = 9q with q prime of {q.bit_length()} bits,\nq = {q}")
print("embedding degree > 1000, not anomalous;",
      f"rho: sqrt(pi q / 4) = 2^{rho_bits:.1f}")
```

The curve passes these checks, but its quadratic twist has order $7 \cdot 13 \cdot 103 \cdot 229 \cdot c$
with $c$ a composite 234-bit number (`FACTS.md`; recomputed in the audit of {ref}`sec-special-attacks`), so
twist security is not established; this matters for $x$-only arithmetic. The PARI/GP script
`scripts/verify_pari.gp` checks this and the other Fermat-255 claims independently of `fermatgroups`.

(sec-cubic-secp)=
## secp256k1 and the Fermat cubic: quadratic twins

secp256k1, the curve of Bitcoin {cite}`SEC2`, is $y^2 = x^3 + 7$ over $p = 2^{256} - 2^{32} - 977$, with a prime
number of points $n$ and trace $t = p + 1 - n$. It has $j = 0$, like $y^2 = x^3 - 432 \cong E$. Over
$\overline{\mathbb F}_p$ the two are the same curve; over $\mathbb F_p$, the curves $y^2 = x^3 + b$ and
$y^2 = x^3 + b'$ are isomorphic when $b'/b$ is a sixth power and are **quadratic twists** of each other when
$b'/b$ is a cube but not a square. The code checks that the second case holds, that Gauss's $A$ for this $p$ equals
$t$, and therefore that

$$
\#E_{\text{Fermat}}(\mathbb F_p) = p + 1 + t :
$$

over the secp256k1 field **the Fermat cubic is exactly the quadratic twist of secp256k1**.

```{code-cell} ipython3
s = FACTS["secp256k1"]
p = 2 ** 256 - 2 ** 32 - 977
n = int(s["secp256k1_order"])
assert p == int(s["p"]) and is_prime(p) and is_prime(n)
assert (n - p - 1) ** 2 <= 4 * p                            # Hasse interval

# n really is #E(F_p) for y^2 = x^3 + 7: a random point is killed by n, and the
# Hasse interval (width 4 sqrt p, much smaller than n) then forces #E = n.
W, rng = Weierstrass(p, 7), random.Random(256)
def wmul(k, T):
    acc = None
    while k:
        if k & 1:
            acc = W.add(acc, T)
        T, k = W.add(T, T), k >> 1
    return acc
while True:
    x0 = rng.randrange(p)
    y0 = sqrt_mod(x0 ** 3 + 7, p)
    if y0 is not None:
        break
assert wmul(n, (x0, y0)) is None

t = p + 1 - n
A = gauss_A(p)
u = 7 * inv(-432 % p, p) % p                       # ratio of the two b's
is_square, is_cube = legendre(u, p) == 1, pow(u, (p - 1) // 3, p) == 1
assert A == t == int(s["trace_t"]) and not is_square and is_cube
N = p + 1 + A                                               # #Fermat cubic
C = FermatCubic(p)
assert C.mul(N, random_point(C, rng)) == C.identity
assert N == int(s["fermat_order"])

cof, fac = N, {}
for r in (3, 13, 3319, 22639):
    while cof % r == 0:
        fac[r], cof = fac.get(r, 0) + 1, cof // r
assert fac == {int(k): v for k, v in s["fermat_order_small_factors"].items()}
assert is_prime(cof)
assert cof.bit_length() == s["fermat_order_cofactor_bits"] == 220
print(f"t = A = {t}")
print(f"7/(-432) is a cube: {is_cube}, a square: {is_square}",
      "-> quadratic twist")
print("#Fermat(F_p) = p + 1 + t = "
      + " * ".join(f"{r}^{e}" if e > 1 else str(r) for r, e in fac.items())
      + " * q220")
print(f"q220 is prime, with {cof.bit_length()} bits")
print("rho on q220: sqrt(pi q220 / 4) =",
      f"2^{0.5 * math.log2(math.pi * cof / 4):.1f}")
```

So $\#E_{\text{Fermat}}(\mathbb F_p) = 3^2 \cdot 13^2 \cdot 3319 \cdot 22639 \cdot q_{220}$, the well-known
**twist order of secp256k1**. This is what SafeCurves {cite}`SafeCurves` calls *twist security*: an implementation
that does not validate its inputs (for instance an $x$-only ladder fed an $x$ that is not on secp256k1) computes on
the twist, i.e. on the Fermat cubic, where the small factors of the order leak information about the secret.

(sec-cubic-2026)=
## The 2026 twist: subexponential claims

Everything above is the classical picture of the refereed literature up to 2025: for a well-chosen
elliptic curve the best known algorithms were generic and exponential, and the fast cases were special
curves (small embedding degree, as for $p \equiv 2 \pmod 3$; anomalous curves). Since October 2026 a
series of preprints claims more.

```{warning}
These are preprints: **unrefereed, and not verified in this repository**. The sources actually read for
this project are the Akshima et al. PDF (v1.0, pages 1–7), the abstract page of ePrint 2026/3020 (its
PDF refused automated access) and the README of the Kaarelson repository. Everything in this section is
*their* claim; no code in this book implements or tests these algorithms.
```

* **October 2026, the spark.** OpenAI announced an algorithm that counts the satisfying assignments of
  $k$-CNF formulas in time $2^{O(n \log\log n/\sqrt{\log n})}$, which would refute the Exponential Time
  Hypothesis (ETH); the manuscript is under external review. Its engine solves Boolean tensor contraction
  on networks with $s$ edges in time $2^{O(s/\sqrt{\log s})}$. Akshima et al. also cite an independent
  refutation of ETH by Claude (Anthropic) and an alternative proof by Mazor and Pass.
* **Akshima, Bacho, Huang, Kiltz, Nishaburi, Nooripoor, Tittelbach, Wiedijk** (Ruhr-Universität Bochum;
  MPI-SP), *A Subexponential Time Algorithm for Elliptic Curve Discrete Logarithm* {cite}`Akshima2026`,
  v0.1 of 28 October 2026, v1.0 of 2 December 2026. A classical algorithm with **expected time
  $2^{O(b/(\log b)^{1/4})}$** for elliptic curves over $b$-bit prime fields (any cofactor; also Jacobians
  of hyperelliptic curves of fixed genus): index calculus with randomly hashed factor bases, the relation
  search encoded as a Boolean tensor network. This is $2^{o(b)}$, "though not $2^{O(b^{1-\varepsilon})}$".
  It does not contradict the generic lower bound, because the algorithm computes on the coordinates of
  the points. *Practical impact* (their §1.4): for one implementation the estimated crossover with
  $\rho$ is at group orders $r \approx 2^{2^{10^{15}}}$ ($\log_2 b \approx 10^{15}$); at the sizes used in
  practice "our analysis yields no improvement over [$\rho$]".
* **Kaarelson**, *A Fast Algorithm for Elliptic-Curve Discrete Logarithms* {cite}`Kaarelson2026` (2026;
  ePrint identifier "to appear"). Per its README: a Las Vegas algorithm for **every** elliptic curve over
  $\mathbb F_p$, with expected time $p^{2/m + o(1)}$ for every fixed $m$ (Semaev's index calculus with a
  fast decomposition step). It beats $\rho$ only once $\log_2 \log_2 p \gtrsim 5 \cdot 10^{11}$
  (version 1), $6.3 \cdot 10^{7}$ (version 2). The Lean formalisation covers the decomposition step, not
  the discrete-logarithm theorem.
* **Liu, Zhang, Ren** (Zhejiang University), *A Deterministic Subexponential-time Algorithm for the
  Discrete Logarithm Problem* {cite}`LiuZhangRen2026`, IACR ePrint 2026/3020 (received 24 November 2026,
  since revised). **Deterministic**, worst-case time $2^{O(b/\sqrt{\log\log b})} = p^{o(1)}$, space
  $2^{O(b/(\log b)^{1/4})}$, for elliptic curves of prime order over $\mathbb F_p$ ($p > 3$) and for
  $\mathbb F_p^*$. **Conditional** on OpenAI's "Cauchy–Hermite Boolean tensor contraction construction".
* **Undisclosed attacks** (the "or even worse" of the project's original draft): not assessable; recorded
  as a possibility, not a fact.

For scale: the 256-bit fields of this chapter have $\log_2 b = \log_2 \log_2 p = 8$, against the
crossovers $\log_2 b \approx 10^{15}$ and $\log_2 \log_2 p \gtrsim 6.3 \cdot 10^7$ that the authors
themselves estimate.

### What this does to the thesis

* Asymptotically, genus 1 joins the subexponential club *on paper*, as the project's original draft
  said. The ladder of the family becomes: $k = 1$: polynomial; $k = 2$: $L_p[1/3]$ (heuristic NFS), i.e.
  $2^{O(b^{1/3}(\log b)^{2/3})}$; $k = 3$: $2^{O(b/(\log b)^{1/4})}$ (claimed).
* The ordering survives: the cubic is still by far the hardest of the three, and $\rho$ still wins at
  every practical size. The cost table and plot of {doc}`attacks-and-security` therefore keep $\rho$ for
  $k = 3$; the 2026 bounds are not plotted, because their constants are unknown and their crossover with
  $\rho$ lies far beyond the plotted sizes.
* The first version of `FACTS.md`, and of this book, "corrected" the original draft to "exponential
  only". That reflected the literature up to mid-2026 and is superseded by this section.

```{admonition} Summary for k = 3
:class: tip

The Fermat cubic is a genuine elliptic curve with a group law written in its own coordinates: chord and
tangent, $R = bP - aQ$, negation by reflection in $y = x$, isomorphic to $y^2 = x^3 - 432$. For
$p \equiv 1 \pmod 3$ with $\#E = 9q$ the best known attack in the refereed literature up to 2025 is generic and
exponential (Pollard $\rho$, here measured with slope $\approx 1/2$ in log–log); unrefereed 2026 preprints claim
subexponential algorithms, but $\rho$ still wins at every practical size. For $p \equiv 2 \pmod 3$ the curve is
supersingular and MOV-weak.
```
