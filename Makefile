# Fermat curves as cryptographic groups: verify and build everything.
PY ?= python3
export PATH := /Library/TeX/texbin:$(PATH)

-include .deploy.mk

.PHONY: all check test facts pari check-js tex katex book pdf site deploy video clean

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
	@$(PY) scripts/typeset_tex.py --check

# Every formula is typeset by TeX. The animation's: LaTeX at build time, into infographic/texpaths.js (needs latex
# and dvisvgm; rerun after changing a $...$ formula in the canvas sources). The page's: KaTeX, self-hosted.
tex:
	$(PY) scripts/typeset_tex.py

katex:
	$(PY) -I scripts/fetch_katex.py

book:
	jupyter-book build book/

pdf:
	cd tex && latexmk -pdf -interaction=nonstopmode -halt-on-error fermat-groups.tex

# Upload bundle for the public page: the contents of dist/fermat/ go to <web root>/fermat/.
site: check-js
	rm -rf dist/fermat dist/fermat.zip    # keep dist/fermat-curve-fight.mp4 (make video)
	mkdir -p dist/fermat
	rsync -a --exclude '.DS_Store' infographic/ dist/fermat/
	@if [ -f dist/fermat-curve-fight.mp4 ]; then ln -f dist/fermat-curve-fight.mp4 dist/fermat/; \
	else echo "note: no dist/fermat-curve-fight.mp4 (make video), so the page's video link will not resolve"; fi
	cd dist && zip -qrX fermat.zip fermat
	@echo "built dist/fermat/ ($$(find dist/fermat -type f | wc -l | tr -d ' ') files) and dist/fermat.zip"

# Upload dist/fermat/ to the web server. DEPLOY (user@host:path/fermat/) comes from the untracked .deploy.mk.
# No --delete, so a wrong DEPLOY can never wipe a web root; the target must end in /fermat/.
deploy: site
	@case "$(DEPLOY)" in */fermat/) ;; *) echo "set DEPLOY := user@host:path/fermat/ in .deploy.mk"; exit 1;; esac
	rsync -rltp --exclude '.DS_Store' dist/fermat/ $(DEPLOY)
	@echo "deployed; a new folder can take a few minutes to appear on the web server (NFS)"

# MP4 for X: 1920 x 1080, 60 fps, H.264, title and end cards, rendered frame by frame -> dist/fermat-curve-fight.mp4
video:
	$(PY) scripts/export_video.py

clean:
	rm -rf dist
	jupyter-book clean book/
	cd tex && latexmk -c fermat-groups.tex
	rm -rf .pytest_cache src/fermatgroups/__pycache__ tests/__pycache__
