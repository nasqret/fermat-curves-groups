"""The three Fermat curves that carry a group law: k = 1 (line), k = 2 (circle), k = 3 (cubic).

Every group here is written natively in the (x, y) coordinates of x^k + y^k = 1.
"""
from __future__ import annotations

from dataclasses import dataclass

from .field import inv, legendre, sqrt_mod


@dataclass(frozen=True)
class LineGroup:
    """k = 1: x + y = 1 with identity (0, 1). (x1,y1)+(x2,y2) = (x1+x2, y1+y2-1). Isomorphic to G_a."""
    p: int
    k = 1

    @property
    def identity(self):
        return (0, 1)

    def on_curve(self, P):
        return (P[0] + P[1] - 1) % self.p == 0

    def add(self, P, Q):
        p = self.p
        return ((P[0] + Q[0]) % p, (P[1] + Q[1] - 1) % p)

    def neg(self, P):
        p = self.p
        return ((-P[0]) % p, (2 - P[1]) % p)

    def mul(self, n, P):
        x = n * P[0] % self.p                       # it really is just multiplication of t = x
        return (x, (1 - x) % self.p)

    def points(self):
        return [(x, (1 - x) % self.p) for x in range(self.p)]

    def order(self):
        return self.p


@dataclass(frozen=True)
class CircleGroup:
    """k = 2: x^2 + y^2 = 1 with identity (1, 0); points add like angles:
    (x1,y1)+(x2,y2) = (x1 x2 - y1 y2, x1 y2 + x2 y1).
    p = 1 mod 4: isomorphic to F_p^*  via (x, y) -> x + i y  (i^2 = -1 in F_p);
    p = 3 mod 4: isomorphic to the norm-one subgroup of F_{p^2}^*, order p + 1."""
    p: int
    k = 2

    @property
    def identity(self):
        return (1, 0)

    def on_curve(self, P):
        return (P[0] ** 2 + P[1] ** 2 - 1) % self.p == 0

    def add(self, P, Q):
        p = self.p
        return ((P[0] * Q[0] - P[1] * Q[1]) % p, (P[0] * Q[1] + P[1] * Q[0]) % p)

    def neg(self, P):
        return (P[0], (-P[1]) % self.p)

    def mul(self, n, P):
        R, n = self.identity, n % self.order()
        while n:
            if n & 1:
                R = self.add(R, P)
            P = self.add(P, P)
            n >>= 1
        return R

    def points(self):
        p = self.p
        sq = {}
        for y in range(p):
            sq.setdefault(y * y % p, []).append(y)
        return [(x, y) for x in range(p) for y in sq.get((1 - x * x) % p, [])]

    def order(self):
        return self.p - legendre(-1, self.p)

    # transfer to a finite field: this is the whole attack surface of k = 2
    def to_field(self, P):
        p = self.p
        if p % 4 == 1:
            i = sqrt_mod(-1, p)
            return (P[0] + i * P[1]) % p           # element of F_p^*
        return (P[0] % p, P[1] % p)                  # x + i y in F_p[i], norm x^2 + y^2 = 1


INF = None  # marker not used; points at infinity are projective triples with Z = 0


@dataclass(frozen=True)
class FermatCubic:
    """k = 3: the projective curve X^3 + Y^3 = Z^3, an elliptic curve.

    identity  O = (1 : -1 : 0)          (a flex at infinity: both real branches run into it)
    negation  -(X : Y : Z) = (Y : X : Z) (reflection in the line y = x)
    P + Q + R = O  exactly when P, Q, R are collinear (chord-and-tangent law).
    Points are normalised triples: (x, y, 1) or (x, 1, 0).
    """
    p: int
    k = 3

    def norm(self, X, Y, Z):
        p = self.p
        X, Y, Z = X % p, Y % p, Z % p
        if Z:
            zi = inv(Z, p)
            return (X * zi % p, Y * zi % p, 1)
        if Y:
            yi = inv(Y, p)
            return (X * yi % p, 1, 0)
        raise ValueError("(0:0:0) is not a point")

    @property
    def identity(self):
        return self.norm(1, -1, 0)

    def on_curve(self, P):
        X, Y, Z = P
        return (X ** 3 + Y ** 3 - Z ** 3) % self.p == 0

    def neg(self, P):
        return self.norm(P[1], P[0], P[2])

    def third_point(self, P, Q):
        """Third intersection of the line PQ (tangent if P = Q) with X^3 + Y^3 = Z^3.

        On the line lam*P + mu*Q the cubic restricts to 3*lam*mu*(lam*a + mu*b) with
        a = X1^2 X2 + Y1^2 Y2 - Z1^2 Z2 and b = X1 X2^2 + Y1 Y2^2 - Z1 Z2^2, so R = b*P - a*Q.
        """
        p = self.p
        X1, Y1, Z1 = P
        if P != Q:
            X2, Y2, Z2 = Q
            a = (X1 * X1 * X2 + Y1 * Y1 * Y2 - Z1 * Z1 * Z2) % p
            b = (X1 * X2 * X2 + Y1 * Y2 * Y2 - Z1 * Z2 * Z2) % p
            return self.norm(b * X1 - a * X2, b * Y1 - a * Y2, b * Z1 - a * Z2)
        # tangent line  X1^2 X + Y1^2 Y - Z1^2 Z = 0 ; pick a second point D on it
        L = (X1 * X1 % p, Y1 * Y1 % p, (-Z1 * Z1) % p)
        for V in ((1, 0, 0), (0, 1, 0), (0, 0, 1)):
            D = ((L[1] * V[2] - L[2] * V[1]) % p, (L[2] * V[0] - L[0] * V[2]) % p,
                 (L[0] * V[1] - L[1] * V[0]) % p)
            cross = ((D[1] * Z1 - D[2] * Y1) % p, (D[2] * X1 - D[0] * Z1) % p, (D[0] * Y1 - D[1] * X1) % p)
            if any(D) and any(cross):
                break
        FD = (D[0] ** 3 + D[1] ** 3 - D[2] ** 3) % p
        b = (X1 * D[0] * D[0] + Y1 * D[1] * D[1] - Z1 * D[2] * D[2]) % p
        return self.norm(FD * X1 - 3 * b * D[0], FD * Y1 - 3 * b * D[1], FD * Z1 - 3 * b * D[2])

    def add(self, P, Q):
        """Chord-and-tangent: P + Q = -R where R is the third point on the line PQ."""
        return self.neg(self.third_point(P, Q))

    def double(self, P):
        return self.add(P, P)

    def mul(self, n, P):
        R = self.identity
        if n < 0:
            n, P = -n, self.neg(P)
        while n:
            if n & 1:
                R = self.add(R, P)
            P = self.double(P)
            n >>= 1
        return R

    def omega_map(self, P):
        """The order-3 automorphism (x, y) -> (w x, w y), w^3 = 1 (needs p = 1 mod 3)."""
        w = primitive_cube_root(self.p)
        return self.norm(P[0], P[1], P[2] * w * w % self.p)   # (X:Y:w^2 Z) = (wX : wY : Z)

    def points(self):
        p = self.p
        cubes = {}
        for t in range(p):
            cubes.setdefault(pow(t, 3, p), []).append(t)
        pts = [(x, y, 1) for x in range(p) for y in cubes.get((1 - pow(x, 3, p)) % p, [])]
        pts += [(x, 1, 0) for x in cubes.get(p - 1, [])]          # X^3 = -Y^3
        return pts


def primitive_cube_root(p: int) -> int:
    if p % 3 != 1:
        raise ValueError("no primitive cube root of unity in F_p unless p = 1 mod 3")
    g = 2
    while True:
        w = pow(g, (p - 1) // 3, p)
        if w != 1:
            return w
        g += 1


@dataclass(frozen=True)
class Weierstrass:
    """y^2 = x^3 + b over F_p (j = 0). Used to cross-check the Fermat cubic."""
    p: int
    b: int

    def add(self, P, Q):
        p = self.p
        if P is None:
            return Q
        if Q is None:
            return P
        if P[0] == Q[0] and (P[1] + Q[1]) % p == 0:
            return None
        if P == Q:
            lam = 3 * P[0] * P[0] * inv(2 * P[1], p) % p
        else:
            lam = (Q[1] - P[1]) * inv(Q[0] - P[0], p) % p
        x3 = (lam * lam - P[0] - Q[0]) % p
        return (x3, (lam * (P[0] - x3) - P[1]) % p)


def cubic_to_weierstrass(P, p: int):
    """(X:Y:Z) on X^3+Y^3=Z^3  ->  (x, y) on y^2 = x^3 - 432, via x = 12Z/(X+Y), y = 36(X-Y)/(X+Y)."""
    X, Y, Z = P
    s = (X + Y) % p
    if s == 0:
        return None                                   # only O = (1:-1:0) has X + Y = 0
    si = inv(s, p)
    return (12 * Z * si % p, 36 * (X - Y) * si % p)


def weierstrass_to_cubic(Q, p: int):
    """Inverse map: (x, y) -> (u, v) = ((36 + y)/(6x), (36 - y)/(6x)); x = 0 gives points at infinity."""
    if Q is None:
        return FermatCubic(p).identity
    x, y = Q
    if x % p == 0:
        return FermatCubic(p).norm((36 + y) % p, (36 - y) % p, 0)
    d = inv(6 * x, p)
    return (36 + y) * d % p, (36 - y) * d % p, 1
