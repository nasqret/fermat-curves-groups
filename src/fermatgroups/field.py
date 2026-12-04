"""Arithmetic in F_p and F_{p^2}: extended Euclid, square roots, primality, Cornacchia."""
from __future__ import annotations

import random


def egcd(a: int, b: int) -> tuple[int, int, int]:
    """Extended Euclid: return (g, x, y) with a*x + b*y = g = gcd(a, b)."""
    x0, y0, x1, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0


def inv(a: int, p: int) -> int:
    """Inverse of a modulo p by the extended Euclidean algorithm."""
    g, x, _ = egcd(a % p, p)
    if g != 1:
        raise ZeroDivisionError(f"{a} is not invertible mod {p}")
    return x % p


def legendre(a: int, p: int) -> int:
    """Legendre symbol (a|p) for an odd prime p, as -1, 0 or 1."""
    a %= p
    if a == 0:
        return 0
    return 1 if pow(a, (p - 1) // 2, p) == 1 else -1


def sqrt_mod(a: int, p: int) -> int | None:
    """A square root of a mod p (Tonelli-Shanks), or None if a is a non-residue."""
    a %= p
    if a == 0:
        return 0
    if p == 2:
        return a
    if legendre(a, p) != 1:
        return None
    if p % 4 == 3:
        return pow(a, (p + 1) // 4, p)
    q, s = p - 1, 0
    while q % 2 == 0:
        q, s = q // 2, s + 1
    z = 2
    while legendre(z, p) != -1:
        z += 1
    m, c, t, r = s, pow(z, q, p), pow(a, q, p), pow(a, (q + 1) // 2, p)
    while t != 1:
        i, t2 = 0, t
        while t2 != 1:
            t2, i = t2 * t2 % p, i + 1
        b = pow(c, 1 << (m - i - 1), p)
        m, c, t, r = i, b * b % p, t * b * b % p, r * b % p
    return r


_SMALL = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71]


def is_prime(n: int, rounds: int = 24) -> bool:
    """Miller-Rabin; deterministic below 3.3e24, probabilistic (error < 4^-rounds) above."""
    if n < 2:
        return False
    for q in _SMALL:
        if n % q == 0:
            return n == q
    d, s = n - 1, 0
    while d % 2 == 0:
        d, s = d // 2, s + 1
    bases = _SMALL[:13]
    if n >= 3_317_044_064_679_887_385_961_981:
        rng = random.Random(n)
        bases = bases + [rng.randrange(2, n - 1) for _ in range(rounds)]
    for a in bases:
        x = pow(a, d, n)
        if x in (1, n - 1):
            continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True


def next_prime(n: int) -> int:
    n += 1
    while not is_prime(n):
        n += 1
    return n


def isqrt(n: int) -> int:
    import math
    return math.isqrt(n)


def cornacchia(d: int, m: int) -> tuple[int, int] | None:
    """Solve x^2 + d*y^2 = m (m prime, gcd(d, m) = 1); return (x, y) or None."""
    r0 = sqrt_mod(-d, m)
    if r0 is None:
        return None
    if r0 <= m // 2:
        r0 = m - r0
    a, b = m, r0
    limit = isqrt(m)
    while b > limit:
        a, b = b, a % b
    rest = m - b * b
    if rest % d:
        return None
    c = rest // d
    y = isqrt(c)
    if y * y != c:
        return None
    return b, y


def gauss_A(p: int) -> int:
    """For p = 1 mod 3 return the unique A with 4p = A^2 + 27 B^2 and A = 1 (mod 3)."""
    if p % 3 != 1:
        raise ValueError("need p = 1 (mod 3)")
    x, y = cornacchia(3, p)               # p = x^2 + 3 y^2, so 4p = (2x)^2 + 3(2y)^2
    for (u, v) in [(2 * x, 2 * y), (x + 3 * y, x - y), (x - 3 * y, x + y)]:
        if v % 3 == 0:                    # 4p = u^2 + 3 v^2 with 3 | v  ->  u^2 + 27 (v/3)^2
            assert u * u + 27 * (v // 3) ** 2 == 4 * p
            return u if u % 3 == 1 else -u
    raise AssertionError("no representation with 3 | v")


class Fp2:
    """F_{p^2} = F_p[i]/(i^2 + 1) for p = 3 mod 4. Elements are pairs (a, b) = a + b i."""

    def __init__(self, p: int):
        if p % 4 != 3:
            raise ValueError("Fp2 model needs p = 3 mod 4")
        self.p = p

    def mul(self, u, v):
        p = self.p
        return ((u[0] * v[0] - u[1] * v[1]) % p, (u[0] * v[1] + u[1] * v[0]) % p)

    def pow(self, u, n):
        r = (1, 0)
        while n:
            if n & 1:
                r = self.mul(r, u)
            u = self.mul(u, u)
            n >>= 1
        return r
