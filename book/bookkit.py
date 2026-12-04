"""bookkit: small dependency-free helpers for the Fermat-curves book.

The Jupyter Book build executes the chapters in a kernel that has neither matplotlib nor
numpy, so figures are written directly as inline SVG (theme-aware through CSS variables:
they follow the book's light/dark switch) and tables are emitted as Markdown.
Nothing here does mathematics; all numbers come from ``fermatgroups`` or ``facts.json``.
"""
from __future__ import annotations

import html
import itertools
import math
import time

_ids = itertools.count(1)

# Palette: first three categorical slots of a validated colour-blind-safe palette
# (light and dark variants); text always uses the ink tokens, never a series colour.
STYLE = """<style>
.bk{--surface:#ffffff;--ink:#191919;--ink2:#666666;--grid:#e7e7e7;--axis:#c2c2c2;
--s1:#257de0;--s2:#f47230;--s3:#00b894;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
html[data-theme="dark"] .bk{--surface:#191919;--ink:#efefef;--ink2:#9c9c9c;--grid:#303030;
--axis:#474747;--s1:#338ced;--s2:#e76624;--s3:#00a888}
.bk .bg{fill:var(--surface)}
.bk .grid{stroke:var(--grid);stroke-width:1}
.bk .axis{stroke:var(--axis);stroke-width:1}
.bk .tick{fill:var(--ink2);font-size:11px;font-variant-numeric:tabular-nums}
.bk .lab{fill:var(--ink2);font-size:12px}
.bk .ttl{fill:var(--ink);font-size:13px;font-weight:600}
.bk .txt{fill:var(--ink);font-size:12px}
.bk .ln{fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bk .thin{fill:none;stroke-width:1.25;stroke-linecap:round}
.bk .ref{fill:none;stroke:var(--ink2);stroke-width:1.25;stroke-dasharray:5 4}
.bk .c0{stroke:var(--ink2)} .bk .c1{stroke:var(--s1)} .bk .c2{stroke:var(--s2)} .bk .c3{stroke:var(--s3)}
.bk .f0{fill:var(--ink2)} .bk .f1{fill:var(--s1)} .bk .f2{fill:var(--s2)} .bk .f3{fill:var(--s3)}
.bk .fi{fill:var(--ink)}
.bk .dot{stroke:var(--surface);stroke-width:2}
.bk .hollow{fill:var(--surface);stroke-width:2}
</style>"""


def _e(s) -> str:
    return html.escape(str(s), quote=True)


def _f(v: float) -> str:
    return f"{v:.2f}".rstrip("0").rstrip(".")


class Panel:
    """One set of axes. Coordinates are data coordinates; log axes are base 2."""

    def __init__(self, w, h, xlim, ylim, *, xlog=False, ylog=False, margin=(52, 18, 30, 44),
                 title=None, xlabel=None, ylabel=None, frame=True):
        self.w, self.h = w, h
        self.ml, self.mr, self.mt, self.mb = margin
        self.xlim, self.ylim, self.xlog, self.ylog = xlim, ylim, xlog, ylog
        self.title, self.xlabel, self.ylabel, self.frame = title, xlabel, ylabel, frame
        self.under: list[str] = []      # grid and axes
        self.body: list[str] = []       # clipped data marks
        self.over: list[str] = []       # unclipped labels, legend, markers
        self.cid = f"bkclip{next(_ids)}"

    # -- transforms
    def _t(self, v, log):
        return math.log2(v) if log else v

    def sx(self, x):
        a, b = (self._t(v, self.xlog) for v in self.xlim)
        return self.ml + (self._t(x, self.xlog) - a) / (b - a) * (self.w - self.ml - self.mr)

    def sy(self, y):
        a, b = (self._t(v, self.ylog) for v in self.ylim)
        return self.h - self.mb - (self._t(y, self.ylog) - a) / (b - a) * (self.h - self.mt - self.mb)

    # -- chrome
    def ticks(self, xticks=(), yticks=(), xfmt=str, yfmt=str, grid=True):
        x0, x1 = self.sx(self.xlim[0]), self.sx(self.xlim[1])
        y0, y1 = self.sy(self.ylim[0]), self.sy(self.ylim[1])
        for t in xticks:
            X = self.sx(t)
            if grid:
                self.under.append(f'<line class="grid" x1="{_f(X)}" y1="{_f(y0)}" x2="{_f(X)}" y2="{_f(y1)}"/>')
            self.over.append(f'<text class="tick" x="{_f(X)}" y="{_f(y0 + 15)}" text-anchor="middle">{_e(xfmt(t))}</text>')
        for t in yticks:
            Y = self.sy(t)
            if grid:
                self.under.append(f'<line class="grid" x1="{_f(x0)}" y1="{_f(Y)}" x2="{_f(x1)}" y2="{_f(Y)}"/>')
            self.over.append(f'<text class="tick" x="{_f(x0 - 6)}" y="{_f(Y + 4)}" text-anchor="end">{_e(yfmt(t))}</text>')
        return self

    def axes_through_origin(self):
        """Hairline x- and y-axes through (0, 0) (for the geometric pictures)."""
        if self.xlim[0] < 0 < self.xlim[1]:
            X = self.sx(0)
            self.under.append(f'<line class="axis" x1="{_f(X)}" y1="{_f(self.sy(self.ylim[0]))}" '
                              f'x2="{_f(X)}" y2="{_f(self.sy(self.ylim[1]))}"/>')
        if self.ylim[0] < 0 < self.ylim[1]:
            Y = self.sy(0)
            self.under.append(f'<line class="axis" x1="{_f(self.sx(self.xlim[0]))}" y1="{_f(Y)}" '
                              f'x2="{_f(self.sx(self.xlim[1]))}" y2="{_f(Y)}"/>')
        return self

    # -- marks
    def line(self, xs, ys, c=1, kind="ln", title=None):
        """Polyline; a None in xs or ys breaks the line."""
        d, pen = [], "M"
        for x, y in zip(xs, ys):
            if x is None or y is None:
                pen = "M"
                continue
            d.append(f"{pen}{_f(self.sx(x))} {_f(self.sy(y))}")
            pen = "L"
        cls = "ref" if kind == "ref" else f"{kind} c{c}"
        tip = f"<title>{_e(title)}</title>" if title else ""
        self.body.append(f'<path class="{cls}" d="{" ".join(d)}">{tip}</path>')
        return self

    def dots(self, xs, ys, c=1, r=4.5, titles=None, hollow=False, clip=False):
        out = self.body if clip else self.over
        titles = titles or [None] * len(xs)
        for x, y, t in zip(xs, ys, titles):
            tip = f"<title>{_e(t)}</title>" if t else ""
            cls = f"hollow c{c}" if hollow else f"dot f{c}"
            out.append(f'<circle class="{cls}" cx="{_f(self.sx(x))}" cy="{_f(self.sy(y))}" r="{r}">{tip}</circle>')
        return self

    def text(self, x, y, s, dx=0, dy=0, anchor="start", cls="txt"):
        self.over.append(f'<text class="{cls}" x="{_f(self.sx(x) + dx)}" y="{_f(self.sy(y) + dy)}" '
                         f'text-anchor="{anchor}">{_e(s)}</text>')
        return self

    def legend(self, entries, x=None, y=None):
        """entries: (colour slot, label, 'line' | 'dot' | 'ref'); position in pixels inside the panel."""
        x = self.ml + 10 if x is None else x
        y = self.mt + 12 if y is None else y
        for i, (c, label, kind) in enumerate(entries):
            Y = y + 18 * i
            if kind == "dot":
                self.over.append(f'<circle class="dot f{c}" cx="{x + 9}" cy="{Y - 4}" r="4.5"/>')
            elif kind == "ref":
                self.over.append(f'<line class="ref" x1="{x}" y1="{Y - 4}" x2="{x + 18}" y2="{Y - 4}"/>')
            else:
                self.over.append(f'<line class="ln c{c}" x1="{x}" y1="{Y - 4}" x2="{x + 18}" y2="{Y - 4}"/>')
            self.over.append(f'<text class="lab" x="{x + 26}" y="{Y}">{_e(label)}</text>')
        return self

    # -- output
    def render(self, ox=0, oy=0) -> str:
        x0, x1 = self.sx(self.xlim[0]), self.sx(self.xlim[1])
        y0, y1 = self.sy(self.ylim[0]), self.sy(self.ylim[1])
        parts = [f'<g transform="translate({_f(ox)},{_f(oy)})">',
                 f'<clipPath id="{self.cid}"><rect x="{_f(x0)}" y="{_f(y1)}" width="{_f(x1 - x0)}" '
                 f'height="{_f(y0 - y1)}"/></clipPath>', *self.under]
        if self.frame:
            parts.append(f'<line class="axis" x1="{_f(x0)}" y1="{_f(y0)}" x2="{_f(x1)}" y2="{_f(y0)}"/>')
            parts.append(f'<line class="axis" x1="{_f(x0)}" y1="{_f(y0)}" x2="{_f(x0)}" y2="{_f(y1)}"/>')
        parts.append(f'<g clip-path="url(#{self.cid})">{"".join(self.body)}</g>')
        parts += self.over
        if self.title:
            parts.append(f'<text class="ttl" x="{_f(x0)}" y="{_f(self.mt - 10)}">{_e(self.title)}</text>')
        if self.xlabel:
            parts.append(f'<text class="lab" x="{_f((x0 + x1) / 2)}" y="{_f(self.h - 6)}" '
                         f'text-anchor="middle">{_e(self.xlabel)}</text>')
        if self.ylabel:
            parts.append(f'<text class="lab" transform="translate(14,{_f((y0 + y1) / 2)}) rotate(-90)" '
                         f'text-anchor="middle">{_e(self.ylabel)}</text>')
        parts.append("</g>")
        return "".join(parts)


class SVGFigure:
    """Panels laid out in a row; rich display = inline SVG (hover a marker for its value)."""

    def __init__(self, panels, label="figure", gap=12):
        self.panels, self.label, self.gap = list(panels), label, gap

    def _repr_html_(self) -> str:
        W = sum(p.w for p in self.panels) + self.gap * (len(self.panels) - 1)
        H = max(p.h for p in self.panels)
        body, ox = [], 0
        for p in self.panels:
            body.append(p.render(ox, 0))
            ox += p.w + self.gap
        return (f'<div class="bk-figure" style="overflow-x:auto">'
                f'<svg class="bk" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" '
                f'style="max-width:100%;height:auto" role="img" aria-label="{_e(self.label)}">'
                f'{STYLE}<title>{_e(self.label)}</title><rect class="bg" width="{W}" height="{H}"/>'
                f'{"".join(body)}</svg></div>')


def figure(*panels, label="figure", gap=12) -> SVGFigure:
    return SVGFigure(panels, label=label, gap=gap)


class Markdown:
    """Minimal stand-in for IPython.display.Markdown (rendered as MyST by the book)."""

    def __init__(self, text: str):
        self.text = text

    def _repr_markdown_(self) -> str:
        return self.text


def md_table(headers, rows, align=None) -> Markdown:
    """A Markdown pipe table; align is a string of 'l', 'r', 'c' per column."""
    align = align or "r" * len(headers)
    rule = {"l": ":--", "r": "--:", "c": ":-:"}
    lines = ["| " + " | ".join(str(h) for h in headers) + " |",
             "|" + "|".join(rule[a] for a in align) + "|"]
    lines += ["| " + " | ".join(str(c) for c in row) + " |" for row in rows]
    return Markdown("\n".join(lines))


def timed(f, *args, repeat=1, **kw):
    """(result, seconds per call) for f(*args, **kw), best of `repeat` runs."""
    best, res = math.inf, None
    for _ in range(repeat):
        t0 = time.perf_counter()
        res = f(*args, **kw)
        best = min(best, time.perf_counter() - t0)
    return res, best


def grouped(n: int) -> str:
    """Integer with thin-space digit grouping, e.g. 22 932."""
    return f"{n:,}".replace(",", " ")


_SUP = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")


def sup(n) -> str:
    """An integer written in superscript digits, e.g. sup(14) == '¹⁴'."""
    return str(n).translate(_SUP)


def pow2_label(v) -> str:
    """Axis label for a power of two, e.g. 2^14 written with a superscript."""
    return "2" + sup(round(math.log2(v)))
