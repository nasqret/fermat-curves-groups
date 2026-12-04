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
  5. if the public page is live, run `make site` and tell the user to re-upload `dist/fermat/`.
- **The infographic is meant for a public page** (/fermat on the user's homesite). Keep it free of third-party requests.
- **The repository is public** (the user's decision, 4 December 2026). Code is under MIT (`LICENSE`), text and figures under CC BY 4.0 (`LICENSE-CC-BY-4.0.txt`).
  - Do not change its visibility or licenses without the user's decision.
  - Everything committed is published: no secrets, no personal data.
- Never commit secrets.

## Commands

`make test | facts | pari | check-js | book | pdf | site | check | all | clean`

`check` runs `test`, `facts`, `pari` and `check-js`; `all` runs `check`, then builds the book and the PDF.
