"""Recompute every number quoted in the infographic, the book and the vault; write facts/facts.json."""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "src"))
from fermatgroups import gauss_A, inv, is_prime, legendre, next_prime, primitive_cube_root  # noqa: E402
from fermatgroups.counting import (automorphism_bound, closed_form_group_order, genus,  # noqa: E402
                                   projective_count, quartic_jacobian_check)

out = {}
out["genus"] = {k: genus(k) for k in range(1, 8)}
out["aut_vs_hurwitz"] = {k: automorphism_bound(k) for k in (4, 5, 6)}
small = [p for p in range(5, 120) if is_prime(p)]
out["orders_small_p"] = {p: {"k1": closed_form_group_order(1, p), "k2": closed_form_group_order(2, p),
                             "k3": closed_form_group_order(3, p), "k3_brute": projective_count(3, p),
                             "k4_projective": projective_count(4, p),
                             "k5_projective": None if p == 5 else projective_count(5, p)}  # p | k: curve degenerates
                         for p in small}
out["quartic_kani_rosen_ok_up_to_397"] = all(quartic_jacobian_check(p)["ok"] for p in range(5, 400) if is_prime(p))

# secp256k1 and the Fermat cubic over the same field
p = 2 ** 256 - 2 ** 32 - 977
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
t = p + 1 - n
A = gauss_A(p)
u = 7 * inv((-432) % p, p) % p
twist = {"p": str(p), "secp256k1_order": str(n), "trace_t": str(t), "fermat_A": str(A),
         "fermat_order": str(p + 1 + A), "fermat_is_quadratic_twist": A == t,
         "ratio_is_square": legendre(u, p) == 1, "ratio_is_cube": pow(u, (p - 1) // 3, p) == 1}
N = p + 1 + A
small_factors = {}
for q in [3, 13, 3319, 22639]:
    while N % q == 0:
        small_factors[q] = small_factors.get(q, 0) + 1
        N //= q
twist["fermat_order_small_factors"] = small_factors
twist["fermat_order_cofactor_bits"] = N.bit_length()
twist["fermat_order_cofactor_prime"] = is_prime(N)
out["secp256k1"] = twist

# Fermat-255 toy curve
pp = 2 ** 255
while True:
    pp = next_prime(pp)
    if pp % 3 == 1:
        NN = pp + 1 + gauss_A(pp)
        if NN % 9 == 0 and is_prime(NN // 9):
            break
q = NN // 9
emb_small = any(pow(pp, k, q) == 1 for k in range(1, 1001))
out["fermat255"] = {"p": str(pp), "p_minus_2^255": pp - 2 ** 255, "A": str(gauss_A(pp)), "order": str(NN),
                    "q": str(q), "q_bits": q.bit_length(), "anomalous": q == pp,
                    "embedding_degree_at_most_1000": emb_small, "omega": str(primitive_cube_root(pp))}

# security curves: log2 cost of the best attack against bits of p
def nfs_bits(b):  # L_p[1/3, (64/9)^(1/3)] without o(1)
    lp = b * math.log(2)
    return 1.923 * lp ** (1 / 3) * math.log(lp) ** (2 / 3) / math.log(2)
out["attack_cost_log2"] = {b: {"k1_euclid": round(2 * math.log2(b), 1), "k2_nfs": round(nfs_bits(b), 1),
                               "k3_rho": round(b / 2 - 0.5 * math.log2(9) + 0.5 * math.log2(math.pi / 4), 1)}
                           for b in (64, 128, 256, 512, 1024, 2048, 3072, 4096)}

path = pathlib.Path(__file__).resolve().parents[1] / "facts" / "facts.json"
path.write_text(json.dumps(out, indent=1, default=str))
print(json.dumps({k: out[k] for k in ("secp256k1", "fermat255")}, indent=1, default=str))
print("quartic check:", out["quartic_kani_rosen_ok_up_to_397"])
print("costs:", out["attack_cost_log2"][256], out["attack_cost_log2"][3072])
