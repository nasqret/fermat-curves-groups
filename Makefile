# Fermat curves as cryptographic groups: verify and build everything.
PY ?= python3
export PATH := /Library/TeX/texbin:$(PATH)

.PHONY: all check test facts pari check-js book pdf clean

all: check book pdf

check: test facts pari check-js

test:
	$(PY) -m pytest -q

facts:
	$(PY) scripts/verify_facts.py

pari:
	gp -q scripts/verify_pari.gp

check-js:
	@for f in infographic/*.js; do node --check $$f || exit 1; done; echo "infographic JS: syntax ok"

book:
	jupyter-book build book/

pdf:
	cd tex && latexmk -pdf -interaction=nonstopmode -halt-on-error fermat-groups.tex

clean:
	jupyter-book clean book/
	cd tex && latexmk -c fermat-groups.tex
	rm -rf .pytest_cache src/fermatgroups/__pycache__ tests/__pycache__
