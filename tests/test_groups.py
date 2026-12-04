import random

import pytest

from fermatgroups import (CircleGroup, FermatCubic, LineGroup, Weierstrass, cubic_to_weierstrass,
                          gauss_A, inv, is_prime, legendre, primitive_cube_root, weierstrass_to_cubic)
from fermatgroups.counting import (affine_count, automorphism_bound, closed_form_group_order, genus,
                                   line_hits, projective_count, quartic_jacobian_check)
from fermatgroups.dlp import euclid_attack, find_circle_test_prime, index_calculus, pollard_rho, random_point

SMALL = [p for p in range(5, 200) if is_prime(p)]


@pytest.mark.parametrize("p", SMALL)
def test_closed_form_orders(p):
    assert affine_count(1, p) == closed_form_group_order(1, p) == p
    assert affine_count(2, p) == closed_form_group_order(2, p) == p - legendre(-1, p)
    assert projective_count(3, p) == closed_form_group_order(3, p)
    if p % 3 == 1:
        assert projective_count(3, p) % 9 == 0          # full 3-torsion is rational
    else:
        assert projective_count(3, p) == p + 1           # supersingular


@pytest.mark.parametrize("p", [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43, 61, 67, 73])
def test_cubic_matches_weierstrass(p):
    C, W = FermatCubic(p), Weierstrass(p, (-432) % p)
    pts = C.points()
    phi = lambda P: cubic_to_weierstrass(P, p)
    for P in pts:
        assert weierstrass_to_cubic(phi(P), p) == P
        for Q in pts:
            assert phi(C.add(P, Q)) == W.add(phi(P), phi(Q))


@pytest.mark.parametrize("p", [7, 13, 31])
def test_cubic_group_axioms(p):
    C = FermatCubic(p)
    pts = C.points()
    O = C.identity
    for P in pts:
        assert C.add(P, O) == P and C.add(P, C.neg(P)) == O
        assert C.neg(P) == C.norm(P[1], P[0], P[2])      # reflection in y = x
    rng = random.Random(p)
    for _ in range(200):
        P, Q, R = (rng.choice(pts) for _ in range(3))
        assert C.add(C.add(P, Q), R) == C.add(P, C.add(Q, R))
        assert C.add(P, Q) == C.add(Q, P)
        assert C.omega_map(C.add(P, Q)) == C.add(C.omega_map(P), C.omega_map(Q))


def test_collinear_points_sum_to_identity():
    C = FermatCubic(31)
    pts = [P for P in C.points() if P[2] == 1]
    for P in pts[:12]:
        for Q in pts[:12]:
            if P != Q:
                R = C.third_point(P, Q)
                assert C.add(C.add(P, Q), R) == C.identity


@pytest.mark.parametrize("p", [7, 11, 13, 17, 29])
def test_circle(p):
    C = CircleGroup(p)
    pts = C.points()
    assert len(pts) == C.order()
    for P in pts:
        for Q in pts:
            assert C.on_curve(C.add(P, Q))
            if p % 4 == 1:
                assert C.to_field(C.add(P, Q)) == C.to_field(P) * C.to_field(Q) % p


def test_line_is_additive():
    G = LineGroup(101)
    for P in G.points():
        for Q in G.points()[:20]:
            assert G.on_curve(G.add(P, Q))
    P = (5, 97)
    for n in range(1, 101):
        assert euclid_attack(G, P, G.mul(n, P)) == n


@pytest.mark.parametrize("p", SMALL)
def test_quartic_jacobian_splits(p):
    assert quartic_jacobian_check(p)["ok"]


def test_genus_and_bezout():
    assert [genus(k) for k in range(1, 7)] == [0, 0, 1, 3, 6, 10]
    assert automorphism_bound(4) == (96, 168) and automorphism_bound(5) == (150, 420)
    # over F_13 a line can meet the quartic in 4 rational points: two candidates for "the third point"
    assert len(line_hits(4, 13, (0, 1), (0, 5))) == 4


def test_pollard_rho_small():
    """Cubic over p = 1 mod 3 with #E = 9q, q prime: rho recovers the log in the order-q subgroup."""
    from fermatgroups.field import next_prime
    rng = random.Random(3)
    p = 1_000_000
    while True:
        p = next_prime(p)
        if p % 3 == 1:
            N = p + 1 + gauss_A(p)
            if N % 9 == 0 and is_prime(N // 9):
                break
    C, q = FermatCubic(p), N // 9
    P = C.mul(9, random_point(C, rng))
    assert P != C.identity and C.mul(q, P) == C.identity
    x = rng.randrange(q)
    assert pollard_rho(C, P, C.mul(x, P), q)[0] == x


def test_index_calculus_breaks_circle():
    p, q = find_circle_test_prime(28, seed=1)
    gamma = 2
    while pow(gamma, (p - 1) // 2, p) == 1 or pow(gamma, (p - 1) // q, p) == 1:
        gamma += 1
    h = pow(gamma, 123456, p)
    x, _ = index_calculus(p, gamma, q, h, B=150)
    assert x == 123456 % q


def test_cube_roots_of_unity():
    p = 2 ** 255 + 1625
    w = primitive_cube_root(p)
    assert w != 1 and pow(w, 3, p) == 1
