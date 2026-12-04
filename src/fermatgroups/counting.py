"""Point counts, genus and the k >= 4 obstruction, checked by brute force over small primes."""
from __future__ import annotations

from .field import gauss_A, legendre


def genus(k: int) -> int:
    """Genus of the smooth plane curve x^k + y^k = 1 (degree k): (k-1)(k-2)/2."""
    return (k - 1) * (k - 2) // 2


def affine_count(k: int, p: int) -> int:
    """#{(x, y) in F_p^2 : x^k + y^k = 1}."""
    powk = [pow(t, k, p) for t in range(p)]
    hist = {}
    for v in powk:
        hist[v] = hist.get(v, 0) + 1
    return sum(hist.get((1 - v) % p, 0) for v in powk)


def infinity_count(k: int, p: int) -> int:
    """Points at infinity of X^k + Y^k = Z^k: solutions t of t^k = -1 in F_p."""
    return sum(1 for t in range(p) if (pow(t, k, p) + 1) % p == 0)


def projective_count(k: int, p: int) -> int:
    return affine_count(k, p) + infinity_count(k, p)


def closed_form_group_order(k: int, p: int) -> int:
    """Order of the natural group for k = 1, 2, 3 (affine line, affine circle, projective cubic)."""
    if k == 1:
        return p
    if k == 2:
        return p - legendre(-1, p)
    if k == 3:
        return p + 1 if p % 3 == 2 else p + 1 + gauss_A(p)
    raise ValueError("no natural group for k >= 4")


def hyperelliptic_count(coeffs: list[int], p: int) -> int:
    """#points on the smooth projective model of w^2 = f(x), deg f in {3, 4} (coefficients low->high)."""
    f = lambda x: sum(c * pow(x, i, p) for i, c in enumerate(coeffs)) % p
    n = sum(1 + legendre(f(x), p) for x in range(p))
    deg = max(i for i, c in enumerate(coeffs) if c % p)
    if deg % 2 == 1:
        return n + 1
    return n + 1 + legendre(coeffs[deg], p)


def quartic_jacobian_check(p: int) -> dict:
    """Kani-Rosen: Jac(x^4+y^4=1) ~ E1 x E1 x E3 with
    E1: w^2 = 1 - x^4      (quotient by (x,y) -> (x,-y))
    E3: w^2 = 2m - 2m^3    (quotient by (x,y) -> (-x,-y)).
    Then #C(F_p) = p + 1 - (2 a1 + a3), a_i = p + 1 - #E_i(F_p)."""
    nC = projective_count(4, p)
    e1 = hyperelliptic_count([1, 0, 0, 0, -1], p)
    e3 = hyperelliptic_count([0, 2, 0, -2], p)
    a1, a3 = p + 1 - e1, p + 1 - e3
    return {"p": p, "#C": nC, "#E1": e1, "#E3": e3, "predicted": p + 1 - (2 * a1 + a3),
            "ok": nC == p + 1 - (2 * a1 + a3), "#Jac": e1 * e1 * e3}


def line_hits(k: int, p: int, P, Q) -> list:
    """All affine points of x^k + y^k = 1 over F_p on the line through P != Q (brute force)."""
    (x1, y1), (x2, y2) = P, Q
    dx, dy = (x2 - x1) % p, (y2 - y1) % p
    out = []
    for t in range(p):
        x, y = (x1 + t * dx) % p, (y1 + t * dy) % p
        if (pow(x, k, p) + pow(y, k, p) - 1) % p == 0:
            out.append((x, y))
    return out


def automorphism_bound(k: int) -> tuple[int, int]:
    """(|Aut(F_k)| over C for k >= 4 = 6 k^2, Hurwitz bound 84 (g - 1))."""
    g = genus(k)
    return 6 * k * k, 84 * (g - 1)
