"""Fermat curves x^k + y^k = 1 as groups: k = 1, 2, 3 carry a natural group law, k >= 4 do not."""
from .field import egcd, inv, legendre, sqrt_mod, is_prime, next_prime, cornacchia, gauss_A
from .curves import (LineGroup, CircleGroup, FermatCubic, Weierstrass,
                     cubic_to_weierstrass, weierstrass_to_cubic, primitive_cube_root)

__version__ = "0.1.0"
