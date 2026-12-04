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
  2. screenshot a few `?t=` values in headless Chrome, at desktop width and at 360 px;
  3. republish the artifact (see MEMORY.md);
  4. add an entry to JOURNAL.md.
- **Keep the repository private.** Do not change its visibility or add a license without the user's decision.
- Never commit secrets.

## Commands

`make test | facts | pari | check-js | book | pdf | check | all | clean`

`check` runs `test`, `facts`, `pari` and `check-js`; `all` runs `check`, then builds the book and the PDF.
