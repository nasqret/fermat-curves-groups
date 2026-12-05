---
tags: [project, plan]
aliases: ["plan", "next steps", "todo"]
status: sketch
source: "not in FACTS.md — working plan for the vault and the open checks"
---

# Plan

What is left to do, roughly in order. The research questions themselves are in [[Open questions]]; what has been done
is in the [[Journal]]. The project-wide plan is `PLAN.md` in the repository root; its open items 1–3 (read the 2026
papers in full, watch the crossover estimates, undisclosed attacks) are the first block below.

**Watch the 2026 claims** ([[The 2026 twist]])
- [ ] Read [[Akshima et al 2026]] beyond p. 7. Record whether the result depends on the unrefereed contraction
  algorithm ([[Boolean tensor contraction]]).
- [ ] Read the ePrint 2026/3020 PDF ([[Liu Zhang Ren 2026]]), and the Kaarelson paper once its ePrint appears
  ([[Kaarelson 2026]]). Compare the original repository with the fork read so far.
- [ ] Track refereeing: OpenAI's manuscript (under external review) and the three ECDLP preprints. Update the status
  section of `FACTS.md` first, then this vault.

**Compute**
- [ ] [[Fermat-255]]: factor the 234-bit composite $c$ in the quadratic twist order; compute the orders of the other
  four sextic [[Twists]].
- [ ] The checks proposed in [[Open questions]] §4 (`quintic_jacobian_check`, `sextic_jacobian_check`) and §5–6
  (ρ on $\mathbb{Z}/6$-classes, GLV, Hessian formulas).

**Keep in sync**
- [x] `infographic/index.html`: the page says 116 tests (fixed 4 December 2026).
- [x] `FACTS.md` § Attack cost table: the Euclid unit is "bit operations", as in § k = 1 (fixed 4 December 2026).
- [ ] After any change to `FACTS.md`, re-sync the vault: every note's `source` names a `FACTS.md` heading.
- [x] The rebuilt lab and the TeX typesetting are on the public page (redeployed 4 December 2026).
- [x] Re-render the video for X with `make video` (done on 4 December 2026: 101.4 s, 39 MiB).
- [x] Redeploy, and re-render the video, with the corrected genus caption (5 December 2026: genus $g \geq 2$
  has finitely many automorphisms; $96$ is the Fermat quartic's own count). The video is on the page too, linked from
  the footer.

[[Journal]] · [[00 Map of Content]]
