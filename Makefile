# Fermat curves as cryptographic groups: verify and build everything.
PY ?= python3
export PATH := /Library/TeX/texbin:$(PATH)

.PHONY: all check test facts pari check-js book pdf site clean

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

# Upload bundle for the public page: the contents of dist/fermat/ go to <web root>/fermat/.
site: check-js
	rm -rf dist
	mkdir -p dist/fermat
	rsync -a --exclude '.DS_Store' infographic/ dist/fermat/
	cd dist && zip -qrX fermat.zip fermat
	@echo "built dist/fermat/ ($$(find dist/fermat -type f | wc -l | tr -d ' ') files) and dist/fermat.zip"

clean:
	rm -rf dist
	jupyter-book clean book/
	cd tex && latexmk -c fermat-groups.tex
	rm -rf .pytest_cache src/fermatgroups/__pycache__ tests/__pycache__
