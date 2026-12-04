"""Discrete-logarithm attacks matched to each curve.

k = 1  euclid_attack        one modular inversion: polynomial time
k = 2  circle_to_field + index_calculus   the circle is a torus inside a finite field: subexponential
k = 3  pollard_rho          generic square-root attack: exponential
"""
from __future__ import annotations

import math
import random

from .curves import CircleGroup, FermatCubic, LineGroup
from .field import inv, is_prime


# ---------------------------------------------------------------- k = 1
def euclid_attack(G: LineGroup, P, Q) -> int:
    """Q = n*P on x + y = 1. Points are (t, 1 - t) and n*P has t = n*t_P, so n = t_Q / t_P mod p."""
    return Q[0] * inv(P[0], G.p) % G.p


# ---------------------------------------------------------------- generic tools
def bsgs(mul, add, identity, P, Q, n: int, key=lambda X: X) -> int | None:
    """Baby-step giant-step for Q = x*P in a group of order n."""
    m = math.isqrt(n) + 1
    table, R = {}, identity
    for j in range(m):
        table.setdefault(key(R), j)
        R = add(R, P)
    step = mul(n - m % n, P)                      # -m*P
    G = Q
    for i in range(m + 1):
        j = table.get(key(G))
        if j is not None:
            return (i * m + j) % n
        G = add(G, step)
    return None


# ---------------------------------------------------------------- k = 3
def pollard_rho(E: FermatCubic, P, Q, n: int, seed: int = 1, r: int = 20) -> tuple[int, int]:
    """Pollard rho with an r-adding walk (Teske) for Q = x*P, P of prime order n.

    Returns (x, steps). Expected steps ~ sqrt(pi*n/2); exponential in log n.
    """
    rng = random.Random(seed)
    while True:
        coeffs = [(rng.randrange(n), rng.randrange(n)) for _ in range(r)]
        jumps = [E.add(E.mul(a, P), E.mul(b, Q)) for a, b in coeffs]

        def step(X, a, b):
            i = (X[0] * 31 + X[1] * 17 + X[2]) % r
            return E.add(X, jumps[i]), (a + coeffs[i][0]) % n, (b + coeffs[i][1]) % n

        a0, b0 = rng.randrange(n), rng.randrange(n)
        X = E.add(E.mul(a0, P), E.mul(b0, Q))
        T, aT, bT = X, a0, b0                       # tortoise
        H, aH, bH = X, a0, b0                       # hare
        steps = 0
        while True:
            T, aT, bT = step(T, aT, bT)
            H, aH, bH = step(*step(H, aH, bH))
            steps += 1
            if T == H:
                break
        if (bH - bT) % n:
            return (aT - aH) * inv(bH - bT, n) % n, steps


def random_point(E: FermatCubic, rng: random.Random):
    """A random point of the Fermat cubic: pick x on y^2 = x^3 - 432, take a square root, map back."""
    from .curves import weierstrass_to_cubic
    from .field import sqrt_mod
    p = E.p
    while True:
        x = rng.randrange(1, p)
        y = sqrt_mod(pow(x, 3, p) - 432, p)
        if y is not None:
            return weierstrass_to_cubic((x, y if rng.random() < 0.5 else (-y) % p), p)


# ---------------------------------------------------------------- k = 2
def circle_to_field(C: CircleGroup, P):
    """The attack's first move: (x, y) -> x + i y lands in F_p^* (p = 1 mod 4) or F_{p^2}^* (p = 3 mod 4)."""
    return C.to_field(P)


def _small_primes(B: int) -> list[int]:
    sieve = bytearray([1]) * (B + 1)
    sieve[:2] = b"\x00\x00"
    for i in range(2, math.isqrt(B) + 1):
        if sieve[i]:
            sieve[i * i::i] = bytearray(len(sieve[i * i::i]))
    return [i for i in range(B + 1) if sieve[i]]


def _factor_over(n: int, fb: list[int]) -> list[int] | None:
    exps = [0] * len(fb)
    for i, l in enumerate(fb):
        while n % l == 0:
            n //= l
            exps[i] += 1
        if n == 1:
            return exps
    return exps if n == 1 else None


def _solve_mod(rows: list[list[int]], rhs: list[int], q: int) -> list[int | None]:
    """Gaussian elimination over F_q (q prime). Returns a solution with None for undetermined unknowns."""
    m = len(rows[0])
    A = [r[:] + [b] for r, b in zip(rows, rhs)]
    piv_cols, row = [], 0
    for col in range(m):
        pr = next((i for i in range(row, len(A)) if A[i][col] % q), None)
        if pr is None:
            continue
        A[row], A[pr] = A[pr], A[row]
        iv = inv(A[row][col], q)
        A[row] = [v * iv % q for v in A[row]]
        for i in range(len(A)):
            if i != row and A[i][col] % q:
                f = A[i][col]
                A[i] = [(vi - f * vr) % q for vi, vr in zip(A[i], A[row])]
        piv_cols.append(col)
        row += 1
        if row == len(A):
            break
    sol: list[int | None] = [None] * m
    for i, col in enumerate(piv_cols):
        if all(A[i][c] % q == 0 for c in range(m) if c != col):
            sol[col] = A[i][m]
    return sol


def index_calculus(p: int, gamma: int, q: int, h: int, B: int = 200, seed: int = 0) -> tuple[int, dict]:
    """log_gamma(h) mod q in F_p^*, q a prime divisor of p - 1, by index calculus with primes <= B.

    Returns (x mod q, stats). This is the subexponential engine that breaks k = 2.
    """
    rng = random.Random(seed)
    fb = _small_primes(B)
    rows, rhs, trials = [], [], 0
    logs: list[int | None] = [None] * len(fb)
    while True:
        while len(rows) < len(fb) + 15:
            r = rng.randrange(1, p - 1)
            trials += 1
            e = _factor_over(pow(gamma, r, p), fb)
            if e is not None:
                rows.append(e)
                rhs.append(r % q)
        logs = _solve_mod(rows, rhs, q)
        # individual log: h * gamma^s smooth
        for _ in range(200000):
            s = rng.randrange(p - 1)
            trials += 1
            e = _factor_over(h * pow(gamma, s, p) % p, fb)
            if e is not None and all(logs[i] is not None for i, v in enumerate(e) if v):
                x = (sum(v * logs[i] for i, v in enumerate(e) if v) - s) % q
                return x, {"factor_base": len(fb), "relations": len(rows), "trials": trials}
        rows += rows[:5]  # give elimination more material and retry (rare)


def find_circle_test_prime(bits: int, seed: int = 0) -> tuple[int, int]:
    """p = 4q + 1 with p, q prime: the circle group has order p - 1 = 4q (split case)."""
    rng = random.Random(seed)
    while True:
        q = rng.getrandbits(bits - 2) | (1 << (bits - 3)) | 1
        if is_prime(q) and is_prime(4 * q + 1):
            return 4 * q + 1, q
