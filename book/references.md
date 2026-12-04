# References

The reference list of `FACTS.md`, the project's single source of truth. Numbers in brackets in the
text point here.

```{bibliography}
:all:
```

## Sources inside the repository

* `FACTS.md` and `facts/facts.json`: every number quoted in this book; `facts.json` is written by
  `scripts/verify_facts.py`.
* `src/fermatgroups/`: `field.py` (Euclid, Legendre symbols, square roots, Cornacchia, `gauss_A`,
  $\mathbb F_{p^2}$), `curves.py` (the line, circle and cubic groups, the Weierstrass model),
  `counting.py` (genus, point counts, `quartic_jacobian_check`, `line_hits`, `automorphism_bound`),
  `dlp.py` (`euclid_attack`, Pollard $\rho$, index calculus).
* `tests/test_groups.py`: the test suite (116 tests) behind the same facts.
* `scripts/verify_pari.gp`: an independent cross-check of 18 claims of `FACTS.md` in PARI/GP, a code base
  separate from `src/fermatgroups`. Run `gp -q scripts/verify_pari.gp`; it prints one line per claim and
  ends with `ALL OK (18/18)`.

The three 2026 preprints in the list above (Akshima et al., Kaarelson, Liu–Zhang–Ren) are unrefereed and
are not verified in this repository; see {ref}`sec-cubic-2026`.
