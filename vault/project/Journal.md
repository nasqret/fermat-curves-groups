---
tags: [project, journal]
aliases: ["journal", "vault journal", "changelog"]
status: sketch
source: "not in FACTS.md — dated record of changes to this vault"
---

# Journal (vault)

What changed in this vault, and why. The mathematics lives in the notes; the source of truth is `FACTS.md`.
(`status: sketch` only because a journal is not backed by `FACTS.md`.) The project-wide journal is `JOURNAL.md` in
the repository root; this note records only the vault.

## 4 December 2026

**Vault built.** 64 notes in `curves/`, `concepts/`, `theorems/`, `attacks/`, `project/`, `refs/`, plus
[[Fermat family.canvas]]. Every number was taken from `FACTS.md`, `facts/facts.json` and the code. Six doubtful items in
`FACTS.md` were flagged.

**First sync.** `FACTS.md` adopted those six corrections: the NFS constant is credited to [[Schirokauer 1993]]; the
non-split circle costs $L_{p^2}[1/3]$; the ρ constants are $\sqrt{\pi n/2}$, $\sqrt{\pi n/4}$, $\sqrt{\pi n/12}$; the
real-quintic argument uses $g'$; $p = k = 5$ is degenerate; the Weierstrass test covers 14 primes. The [[Infographic]]
note was checked against `infographic/scenes.js`, `stage.js` and `lab.js`.

**Second sync: the status of $k = 3$.** The user pointed out 2026 preprints that claim subexponential ECDLP over prime
fields. `FACTS.md` replaced its "Correction to the user's draft" with "Status of k = 3 (as of 4 December 2026)": the
classical picture (refereed literature up to 2025: exponential), then the 2026 claims (unrefereed, not verified in this
repo). In the vault:
- new notes [[The 2026 twist]], [[Exponential Time Hypothesis]], [[Boolean tensor contraction]],
  [[Akshima et al 2026]], [[Kaarelson 2026]], [[Liu Zhang Ren 2026]], plus this journal and the [[Plan]];
- every note that called $k = 3$ "only exponential" now separates the two pictures;
- `scripts/verify_pari.gp`, an independent PARI/GP check of 18 claims (re-run: ALL OK (18/18)), is in the
  [[Code map]] and in the "Verified by" lines of the notes it covers;
- the [[Fermat-255]] quadratic twist order is $7 \cdot 13 \cdot 103 \cdot 229 \cdot c$ with $c$ composite (234 bits),
  so twist security is not established;
- the infographic v2, with a final chapter "2026 twist" (`#twist`, 84.4–96 s), is published as a private artifact (link
  in [[Infographic]]).

[[Plan]] · [[Open questions]] · [[00 Map of Content]]
