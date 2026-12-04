---
tags: [curve, genus-1, k3, elliptic]
aliases: ["y^2 = x^3 - 432", "Weierstrass form of the Fermat cubic", "j = 0 model"]
status: verified
source: "FACTS.md § k = 3 — the Fermat cubic X³ + Y³ = Z³ (elliptic curve)"
---

# Weierstrass model $y^2 = x^3 - 432$

The [[k=3 Fermat cubic]] is isomorphic (for $p > 3$) to a short Weierstrass curve with $j = 0$:
$$ x = \frac{12Z}{X + Y}, \qquad y = \frac{36(X - Y)}{X + Y} \qquad\Longrightarrow\qquad y^2 = x^3 - 432. $$
Inverse: $(x, y) \mapsto (u, v) = \left(\dfrac{36 + y}{6x},\ \dfrac{36 - y}{6x}\right)$; points with $x = 0$ go to
points at infinity of the cubic, and $O = (1 : -1 : 0)$ (the only point with $X + Y = 0$) goes to the Weierstrass
point at infinity.

*Derivation.* With $s = u + v$, $d = u - v$ on $u^3 + v^3 = 1$ one has $4(u^3 + v^3) = s^3 + 3sd^2$, so
$s^3 + 3sd^2 = 4$; substituting $x = 12/s$, $y = 36d/s$ gives exactly $y^2 = x^3 - 432$.

**Uses.**
- Cross-check of the group law: the map is a group isomorphism; `FermatCubic.add` is compared with textbook
  Weierstrass addition on all pairs of points.
- Sampling: `random_point` picks $x$, takes a square root of $x^3 - 432$ and maps back.
- [[Twists]]: $j = 0$ curves $y^2 = x^3 + b$ differ only by $b$ modulo sixth powers; $-432/7$ being a cube but not a
  square makes the Fermat cubic the quadratic twist of secp256k1 ([[secp256k1 twist]]).
- The order-3 automorphism $(X, Y, Z) \mapsto (\omega X, \omega Y, Z)$ becomes $(x, y) \mapsto (\omega^2 x, y)$
  ([[CM and the omega automorphism]]).
- Over $\mathbb{Q}$ the three rational points are $O$ and $(12, \pm 36)$ (images of $(1, 0)$ and $(0, 1)$;
  [[Rational points of the Fermat cubic]]).

**Checked on all pairs of points for 14 primes** — $p = 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43, 61, 67, 73$ —
as `FACTS.md` states.

**Code** (all functions: [[Code map]]). `src/fermatgroups/curves.py::cubic_to_weierstrass`, `weierstrass_to_cubic`, `Weierstrass.add`.

**Verified by:** `tests/test_groups.py::test_cubic_matches_weierstrass` (14 primes; round trip and homomorphism on all pairs).

**Cross-checked in PARI/GP:** `scripts/verify_pari.gp`, claim 1, the same minimal model over $\mathbb{Q}$ as $y^2 = x^3 - 432$, $j = 0$.

**See also** (notes linking here): [[GLV scalar multiplication]] · [[Negation as reflection]] · [[Open questions]] · [[Point at infinity]]

[[Hessian form]] · [[Silverman AEC]] · [[00 Map of Content]]
