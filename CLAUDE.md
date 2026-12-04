# CLAUDE.md

Read these first:
- `MEMORY.md`: durable facts;
- `PLAN.md`: status and next steps;
- `JOURNAL.md`: history;
- `FACTS.md`: the single source of truth for every number and claim.

## Rules for this repository

- **FACTS.md wins over every other document.** To change a fact:
  1. change it in FACTS.md first;
  2. run `make check`;
  3. sync `book/`, `tex/`, `vault/` and the infographic.
- **Keep the 2026 subexponential-ECDLP claims attributed and hedged.** They are unrefereed preprints; see FACTS.md, "The 2026 twist".
- **After changing the infographic:**
  1. run `make check-js`;
  2. screenshot a few `?t=` values in headless Chrome, at desktop width and at 360 px (use a 360 px iframe: see MEMORY.md);
  3. republish the artifact (see MEMORY.md);
  4. add an entry to JOURNAL.md;
  5. the public page is live: redeploy with `make deploy`, but only with the user's go-ahead, since approval for one upload does not cover the next.
- **Every formula is typeset by TeX.**
  - Write math as `$...$`. KaTeX typesets it on the page; the canvas draws LaTeX outlines from `infographic/texpaths.js`.
  - After changing a canvas formula, run `make tex`. `make check-js` fails until you do.
  - Never imitate math with Unicode super- or subscripts or an italic text font.
- **The infographic is meant for a public page** (/fermat on the user's homesite). Keep it free of third-party requests.
- **The repository is public** (the user's decision, 4 December 2026). Code is under MIT (`LICENSE`), text and figures under CC BY 4.0 (`LICENSE-CC-BY-4.0.txt`).
  - Do not change its visibility or licenses without the user's decision.
  - Everything committed is published: no secrets, no personal data.
- Never commit secrets.

## Commands

`make test | facts | pari | check-js | tex | katex | book | pdf | site | deploy | video | check | all | clean`

`check` runs `test`, `facts`, `pari` and `check-js` (which also checks that every canvas formula is typeset); `all` runs `check`, then builds the book and the PDF. `tex` retypesets the canvas formulas with LaTeX; `katex` refetches KaTeX.
