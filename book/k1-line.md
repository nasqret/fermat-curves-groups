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

(ch-line)=
# k = 1: the line and the additive group

```{code-cell} ipython3
:tags: [hide-cell]

import sys, json, pathlib, random
sys.dont_write_bytecode = True
HERE = pathlib.Path.cwd()
ROOT = next(d for d in (HERE, *HERE.parents)
            if (d / "src" / "fermatgroups").is_dir())
for d in (ROOT / "src", ROOT / "book"):
    if str(d) not in sys.path:
        sys.path.insert(0, str(d))
FACTS = json.loads((ROOT / "facts" / "facts.json").read_text())

from bookkit import md_table, timed, grouped
from fermatgroups import LineGroup, is_prime
from fermatgroups.counting import affine_count, genus
from fermatgroups.dlp import euclid_attack
```

The first member of the family is a straight line. It is the simplest group one can write
on a curve, and it is exactly as insecure as it looks: its discrete logarithm is a single
modular division.

## The curve and its group law

The curve $C_1 : x + y = 1$ has projective closure $X + Y = Z$, a line, so it has genus 0;
it is $\mathbb P^1$ minus the single point at infinity $(1 : -1 : 0)$. Choose the identity
$O = (0, 1)$ and set

$$
(x_1, y_1) \oplus (x_2, y_2) = (x_1 + x_2,\; y_1 + y_2 - 1), \qquad
\ominus (x, y) = (-x,\; 2 - y).
$$ (eq-line-law)

As vectors, $P \oplus Q = P + Q - O$: the law is translation along the line. Every point is
$(t, 1 - t)$ for a unique $t \in \mathbb F_p$, and

$$
(t_1, 1 - t_1) \oplus (t_2, 1 - t_2) = (t_1 + t_2,\; 1 - t_1 - t_2),
$$

so $t \mapsto (t, 1 - t)$ is an isomorphism from the additive group $\mathbb G_a = (\mathbb F_p, +)$
onto $C_1(\mathbb F_p)$. In particular $\#C_1(\mathbb F_p) = p$.

```{code-cell} ipython3
G = LineGroup(101)
pts = G.points()
rng = random.Random(1)
for _ in range(2000):
    P, Q, R = (rng.choice(pts) for _ in range(3))
    S = G.add(P, Q)
    assert G.on_curve(S)
    assert G.add(S, R) == G.add(P, G.add(Q, R))          # associative
    assert S == G.add(Q, P)                              # commutative
    assert G.add(P, G.identity) == P                     # identity (0, 1)
    assert G.add(P, G.neg(P)) == G.identity              # inverse (-x, 2 - y)
    assert S[0] == (P[0] + Q[0]) % G.p                   # t = x adds: C_1 = G_a
assert genus(1) == 0
counts = {p: affine_count(1, p) for p in (5, 7, 11, 101, 1009)}
assert all(n == p for p, n in counts.items())
print("group axioms hold on 2000 random triples over F_101")
print("#C_1(F_p) for p = 5, 7, 11, 101, 1009:", list(counts.values()))
```

(sec-line-dlp)=
## The discrete logarithm: one extended Euclid

Scalar multiplication is multiplication of the coordinate: $n \cdot (t, 1 - t) = (nt, 1 - nt)$.
So if $Q = n \cdot P$ with $P = (t_P, 1 - t_P)$, $t_P \ne 0$, then

$$
n \equiv t_Q \cdot t_P^{-1} \pmod p ,
$$ (eq-euclid)

and the only work is one inversion modulo $p$ by the extended Euclidean algorithm:
$O(\log p)$ division steps and $O(\log^2 p)$ bit operations. This is `euclid_attack` in
`src/fermatgroups/dlp.py`.

```{code-cell} ipython3
G = LineGroup(1009)
P = (5, (1 - 5) % 1009)
Q = G.mul(777, P)
print("P =", P, "  Q = 777·P =", Q,
      "  euclid_attack(P, Q) =", euclid_attack(G, P, Q))
```

How fast is "fast"? Below, the attack recovers a random exponent modulo primes from 127 to
3217 bits. The Mersenne primes $2^e - 1$ are certified on the spot by the Lucas–Lehmer test;
the secp256k1 prime and the Fermat-255 prime (see {ref}`sec-cubic-secp` and
{ref}`sec-cubic-f255`) are read from `facts.json`.

```{code-cell} ipython3
def lucas_lehmer(e):
    """Lucas-Lehmer: for an odd prime e, 2^e - 1 is prime iff s_(e-2) = 0,
    where s_0 = 4 and s_(i+1) = s_i^2 - 2 (mod 2^e - 1)."""
    M, s = (1 << e) - 1, 4
    for _ in range(e - 2):
        s = (s * s - 2) % M
    return s == 0

def euclid_steps(a, b):
    """Number of division steps of Euclid's algorithm on (a, b)."""
    n = 0
    while b:
        a, b, n = b, a % b, n + 1
    return n

primes = {}
for e in (127, 521, 1279, 2203, 3217):
    assert lucas_lehmer(e)
    primes[f"$2^{{{e}}} - 1$ (Lucas–Lehmer)"] = (1 << e) - 1
for name, key in (("secp256k1 prime", "secp256k1"),
                  ("Fermat-255 prime", "fermat255")):
    p = int(FACTS[key]["p"])
    assert is_prime(p)
    primes[name] = p

rng = random.Random(2026)
rows = []
for name, p in sorted(primes.items(), key=lambda kv: kv[1]):
    G = LineGroup(p)
    t = rng.randrange(1, p)
    P = (t, (1 - t) % p)
    n = rng.randrange(p)
    Q = G.mul(n, P)
    m, sec = timed(euclid_attack, G, P, Q, repeat=25)
    assert m == n                              # the logarithm is recovered
    rows.append((name, p.bit_length(), euclid_steps(p, t),
                 f"{sec * 1e6:,.0f} µs"))
md_table(["prime $p$", "bits", "Euclid division steps", "time to recover $n$"],
         rows, "lrrr")
```

The number of division steps grows linearly with the bit length (Lamé's theorem), so the
bit cost is $O(\log^2 p)$. The hardest instance in the table, a 3217-bit prime, is larger than
the 3072-bit finite fields that NIST pairs with 128-bit security, and it still falls instantly
(last row). In the indicative cost model of {doc}`attacks-and-security`, `facts.json` records
$\log_2(\text{cost}) = 16$ for a 256-bit $p$ and $23.2$ for a 3072-bit $p$.

```{admonition} Lesson from k = 1
:class: tip

A group whose scalar multiplication is *linear in the coordinates* gives no security at all:
the coordinates themselves reveal the exponent. To hide $n$ we need a group law that is
non-linear in the coordinates. The next member of the family, the circle, has exactly that,
but it turns out to be multiplication in a finite field in disguise ({doc}`k2-circle`).
```
