/* lab.js: genus ladder, finite-field lab, attack race chart and fact cards.
   Text with $...$ formulas goes through TX.html (KaTeX, tex.js). */
'use strict';
{
const $ = id => document.getElementById(id);
const tx = s => TX.html(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- ladder */
const RUNGS = [
  { k: 1, n: 'the line', g: 0, c: 'var(--g0)', grp: '$\\mathbb{G}_a$: points add like numbers', pts: '$\\#C(\\mathbb{F}_p) = p$', att: 'Euclid: one modular inversion', v: 'TRIVIAL' },
  { k: 2, n: 'the circle', g: 0, c: 'var(--g0)', grp: 'a torus inside $\\mathbb{F}_p^\\times$ or $\\mathbb{F}_{p^2}^\\times$', pts: '$p - \\left(\\frac{-1}{p}\\right)$', att: 'index calculus, NFS: $L_p[1/3]$ ($L_{p^2}[1/3]$ if $p \\equiv 3 \\pmod 4$)', v: 'SUBEXPONENTIAL' },
  { k: 3, n: 'the Fermat cubic', g: 1, c: 'var(--g1)', grp: 'the curve itself (elliptic)', pts: '$p + 1 + A$; $9 \\mid \\#E$ when $p \\equiv 1 \\pmod 3$', att: 'Pollard $\\rho$: about $\\sqrt{n}$ (2026 preprints: $2^{o(b)}$, on paper)', v: 'EXPONENTIAL?' },
  { k: 4, n: 'the quartic', g: 3, c: 'var(--g2)', grp: 'none on the curve; Jacobian of dimension $3$', pts: 'a line meets it 4 times', att: 'Jacobian splits into elliptic curves', v: 'NO GROUP' },
  { k: 5, n: 'the quintic', g: 6, c: 'var(--g2)', grp: 'none on the curve; Jacobian of dimension $6$', pts: 'a line meets it 5 times', att: 'only 150 symmetries', v: 'NO GROUP' }
];
function curvePath(k, sc, R = 1.9) {
  let d = '', pen = false;
  for (let i = 0; i <= 720; i++) {
    const th = -Math.PI + i * Math.PI / 360, r = FX.rad(k, th);
    if (r < 6) { const x = r * Math.cos(th), y = r * Math.sin(th); d += `${pen ? 'L' : 'M'}${((x + R) * sc).toFixed(1)} ${((R - y) * sc).toFixed(1)}`; pen = true; } else pen = false;
  }
  return d;
}
$('ladder').innerHTML = RUNGS.map(r => tx(`<article class="rung" style="--c:${r.c}">
<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 50H100M50 0V100" stroke="var(--grid2)" stroke-width=".6"/><path d="${curvePath(r.k, 100 / 3.8)}" fill="none" stroke="${r.c}" stroke-width="3" stroke-linecap="round"/></svg>
<h3>${r.k === 1 ? '$x + y = 1$' : `$x^${r.k} + y^${r.k} = 1$`}</h3><span class="g">genus $${r.g}$ · ${r.n}</span>
<p><b>Group:</b> ${r.grp}</p><p><b>Points:</b> ${r.pts}</p><p><b>Best attack:</b> ${r.att}</p><div class="v">${r.v}</div></article>`)).join('');

/* ---------- finite-field lab: the points of x^k + y^k = 1 over F_p, the line through two of them, the group law */
const md = (a, p) => ((a % p) + p) % p;
const pw = (b, e, p) => { let r = 1; b = md(b, p); while (e > 0) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; };
const iv = (a, p) => pw(a, p - 2, p);
function norm([X, Y, Z], p) { // affine points as [x, y, 1], points at infinity as [x, 1, 0]
  X = md(X, p); Y = md(Y, p); Z = md(Z, p);
  if (Z) { const z = iv(Z, p); return [X * z % p, Y * z % p, 1]; }
  const y = iv(Y, p); return [X * y % p, 1, 0];
}
const eq = (A, B) => !!A && !!B && A[0] === B[0] && A[1] === B[1] && A[2] === B[2];
function third(P, Q, p) { // third point of the line PQ (the tangent if P = Q) on X^3 + Y^3 = Z^3: R = bP - aQ
  if (!eq(P, Q)) {
    const a = md(P[0] * P[0] % p * Q[0] + P[1] * P[1] % p * Q[1] - P[2] * P[2] % p * Q[2], p);
    const b = md(P[0] * Q[0] % p * Q[0] + P[1] * Q[1] % p * Q[1] - P[2] * Q[2] % p * Q[2], p);
    return norm([b * P[0] - a * Q[0], b * P[1] - a * Q[1], b * P[2] - a * Q[2]], p);
  }
  const L = [P[0] * P[0] % p, P[1] * P[1] % p, md(-P[2] * P[2], p)];
  let D = null;
  for (const V of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
    const d = [md(L[1] * V[2] - L[2] * V[1], p), md(L[2] * V[0] - L[0] * V[2], p), md(L[0] * V[1] - L[1] * V[0], p)];
    const cr = [md(d[1] * P[2] - d[2] * P[1], p), md(d[2] * P[0] - d[0] * P[2], p), md(d[0] * P[1] - d[1] * P[0], p)];
    if ((d[0] || d[1] || d[2]) && (cr[0] || cr[1] || cr[2])) { D = d; break; }
  }
  const FD = md(pw(D[0], 3, p) + pw(D[1], 3, p) - pw(D[2], 3, p), p), b = md(P[0] * D[0] % p * D[0] + P[1] * D[1] % p * D[1] - P[2] * D[2] % p * D[2], p);
  return norm([FD * P[0] - 3 * b * D[0], FD * P[1] - 3 * b * D[1], FD * P[2] - 3 * b * D[2]], p);
}
const GROUP = {
  1: { O: p => [0, 1, 1], add: (P, Q, p) => [md(P[0] + Q[0], p), md(P[1] + Q[1] - 1, p), 1] },
  2: { O: p => [1, 0, 1], add: (P, Q, p) => [md(P[0] * Q[0] - P[1] * Q[1], p), md(P[0] * Q[1] + P[1] * Q[0], p), 1] },
  3: { O: p => norm([1, -1, 0], p), add: (P, Q, p) => { const R = third(P, Q, p); return norm([R[1], R[0], R[2]], p); } }
};
const curvePts = (k, p) => { const o = []; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (md(pw(x, k, p) + pw(y, k, p) - 1, p) === 0) o.push([x, y, 1]); return o; };
const infPts = (k, p) => { const r = []; for (let s = 0; s < p; s++) if (md(pw(s, k, p) + 1, p) === 0) r.push(norm([1, s, 0], p)); return r; };
// the direction of the line PQ, or of the tangent at P when Q = P: (y^(k-1), -x^(k-1)) is orthogonal to the gradient
const dirOf = (P, Q, k, p) => eq(P, Q) ? [pw(P[1], k - 1, p), md(-pw(P[0], k - 1, p), p)] : [md(Q[0] - P[0], p), md(Q[1] - P[1], p)];
// the shortest integer vector (u, v) parallel to d mod p (Gauss reduction): the drawn line then wraps as few times as possible
function shortDir([dx, dy], p) {
  if (md(dx, p) === 0) return [0, 1];
  const m = md(dy, p) * iv(dx, p) % p, dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  let a = [1, m], b = [0, p];
  for (;;) {
    if (dot(b, b) < dot(a, a)) [a, b] = [b, a];
    const q = Math.round(dot(a, b) / dot(a, a)); if (!q) break;
    b = [b[0] - q * a[0], b[1] - q * a[1]];
  }
  return a[0] < 0 || (a[0] === 0 && a[1] < 0) ? [-a[0], -a[1]] : a;
}
// the line through P with direction d, drawn in the square [-1/2, p - 1/2]^2: parallel segments, wrapped mod p
function stripes(P, d, p) {
  const [u, v] = shortDir(d, p), lo = -.5, hi = p - .5, c0 = u * P[1] - v * P[0];
  const cs = [[lo, lo], [lo, hi], [hi, lo], [hi, hi]].map(([x, y]) => u * y - v * x), n0 = Math.ceil((Math.min(...cs) - c0) / p), n1 = Math.floor((Math.max(...cs) - c0) / p);
  const segs = [], L2 = u * u + v * v;
  for (let n = n0; n <= n1; n++) {
    const c = c0 + n * p, bx = -v * c / L2, by = u * c / L2; let t0 = -Infinity, t1 = Infinity;
    for (const [b, w] of [[bx, u], [by, v]]) {
      if (w === 0) { if (b < lo || b > hi) { t0 = 1; t1 = 0; } continue; }
      const a = (lo - b) / w, z = (hi - b) / w; t0 = Math.max(t0, Math.min(a, z)); t1 = Math.min(t1, Math.max(a, z));
    }
    if (t1 - t0 > 1e-9) segs.push([bx + u * t0, by + v * t0, bx + u * t1, by + v * t1]);
  }
  return { segs, uv: [u, v] };
}
const onLine = (A, P, d, p) => md((A[0] - P[0]) * d[1] - (A[1] - P[1]) * d[0], p) === 0;
const linePts = (P, d, p) => Array.from({ length: p }, (_, s) => [md(P[0] + s * d[0], p), md(P[1] + s * d[1], p), 1]);
const signed = (a, p) => a > p / 2 ? a - p : a;
const fmt = (P, p) => !P ? '' : P[2] ? `(${P[0]}, ${P[1]})` : `(1 : ${signed(iv(P[0], p), p)} : 0)`; // a point at infinity [x, 1, 0] = (1 : 1/x : 0)
function lineEq(P, d, p) {
  if (md(d[0], p) === 0) return `x = ${P[0]}`;
  const m = md(d[1], p) * iv(d[0], p) % p, c = md(P[1] - m * P[0], p);
  const mx = m === 0 ? '' : m === 1 ? 'x' : `${m}x`;
  return `y = ${mx}${c ? (mx ? ' + ' : '') + c : mx ? '' : '0'}`;
}

const PRIMES = [7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103];
const lab = { k: 3, p: 31, P: null, Q: null, hover: null, drag: null, moved: false, walk: null, timer: 0 };
let G = null; // geometry of the current (k, p): points, layout, scale
const fig = $('labfig'), svg = $('labsvg'), gStatic = $('labstatic'), gDyn = $('labdyn'), ovStatic = $('labovs'), ovDyn = $('labovd'), out = $('labout');
const pSlider = $('labp'), pOut = $('labpv'), walkB = $('labwalk');
const kColour = k => k <= 2 ? 'var(--g0)' : k === 3 ? 'var(--g1)' : 'var(--g2)';

function geometry() {
  const { k, p } = lab, pts = curvePts(k, p), O3 = GROUP[3].O(p), inf = infPts(k, p).sort((A, B) => eq(A, O3) - eq(B, O3)), ML = 1.6 + p * .06, MB = 1.3 + p * .05, MR = .7;
  const MT = k === 3 ? 2.6 + p * .07 : .7, W = ML + p + MR, H = MT + p + MB;
  const sx = x => ML + .5 + x, sy = y => MT + p - .5 - y;
  const infX = i => sx(p - 1) - (inf.length - 1 - i) * Math.max(3, 88 / G.ppu), infY = MT * .42;
  const pos = P => P[2] ? [sx(P[0]), sy(P[1])] : [infX(inf.findIndex(Q => eq(Q, P))), infY];
  G = { k, p, pts, inf: k === 3 ? inf : [], infAll: inf, ML, MB, MR, MT, W, H, sx, sy, pos, infY, ppu: 10 };
}
const pct = ([x, y]) => `left:${(x / G.W * 100).toFixed(3)}%;top:${(y / G.H * 100).toFixed(3)}%`;
const lbl = (P, html, cls = 'pl', dir = 'ne') => { // a KaTeX label at a corner of the point P, flipped to stay inside
  const [x, y] = G.pos(P), u = 1 / G.ppu, gap = G.r * 1.7 + 3 * u;
  let e = dir.includes('e'), n = dir.includes('n');
  if (e && x > G.W - 46 * u) e = false; else if (!e && x < G.ML + 40 * u) e = true;
  if (n && y < 24 * u) n = false; else if (!n && y > G.H - 24 * u) n = true;
  return `<span class="${cls} a-${n ? 'n' : 's'}${e ? 'e' : 'w'}" style="${pct([x + (e ? gap : -gap), y + (n ? -gap : gap)])}">${tx(html)}</span>`;
};

function drawStatic() {
  const { k, p, pts, inf, ML, MT, W, H, sx, sy } = G, r = G.r, c = kColour(k);
  fig.style.aspectRatio = `${W} / ${H}`;
  out.style.setProperty('--c', c);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const minor = G.ppu >= 5, step = p > 60 ? 10 : 5;
  let d1 = '', d5 = '';
  for (let i = 0; i < p; i++) { const s = `M${sx(i)} ${sy(-.5)}V${sy(p - .5)}M${sx(-.5)} ${sy(i)}H${sx(p - .5)}`; if (i % step === 0) d5 += s; else if (minor) d1 += s; }
  let h = `<rect x="${ML}" y="${MT}" width="${p}" height="${p}" fill="var(--paper)" stroke="var(--line)" vector-effect="non-scaling-stroke"/>`;
  h += `<path d="${d1}" stroke="var(--grid)" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="${d5}" stroke="var(--grid2)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  if (k === 3) h += `<path d="M${ML} ${MT - .35}H${W - G.MR}" stroke="var(--line)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`;
  if (k === 1) for (const s of stripes([0, 1, 1], [1, -1], p).segs) h += `<path d="M${sx(s[0])} ${sy(s[1])}L${sx(s[2])} ${sy(s[3])}" stroke="${c}" stroke-opacity=".35" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
  h += pts.map(P => `<circle cx="${sx(P[0])}" cy="${sy(P[1])}" r="${r}" fill="${c}"/>`).join('');
  h += inf.map(P => { const [x, y] = G.pos(P); return `<circle cx="${x}" cy="${y}" r="${r * 1.25}" fill="var(--paper)" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }).join('');
  gStatic.innerHTML = h;
  let o = '';
  for (let i = 0; i < p; i += step) o += `<span class="tk" style="${pct([sx(i), sy(-.5) + G.MB * .45])}">${i}</span><span class="tk" style="${pct([sx(-.5) - G.ML * .42, sy(i)])}">${i}</span>`;
  if (k === 3) {
    o += `<span class="tk inf" style="${pct([ML + .3, G.infY])}">at infinity</span>`;
    inf.forEach(P => { const [x, y] = G.pos(P); o += `<span class="tk a-s" style="${pct([x, y + G.r * 1.25 + 4 / G.ppu])}">${tx(eq(P, GROUP[3].O(p)) ? '$O$' : `$${fmt(P, p)}$`)}</span>`; });
  }
  ovStatic.innerHTML = o;
}

function sumOf() { // P + Q in the group (k <= 3) and the construction's extra points
  const { k, p } = G, { P, Q } = lab;
  if (!P || !Q || k > 3) return null;
  if (k === 3) { const R = third(P, Q, p); return { R, S: norm([R[1], R[0], R[2]], p) }; }
  return { S: GROUP[k].add(P, Q, p) };
}
function drawDyn() {
  const { k, p, sx, sy, r } = G, { P, Q } = lab, c = kColour(k), u = 1 / G.ppu;
  let h = '', o = '', txt = '';
  const seg = (s, col, w, extra = '') => `<path d="M${sx(s[0])} ${sy(s[1])}L${sx(s[2])} ${sy(s[3])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" vector-effect="non-scaling-stroke" ${extra}/>`;
  const ring = (A, rad, col, w, extra = '') => { const [x, y] = G.pos(A); return `<circle cx="${x}" cy="${y}" r="${rad}" fill="none" stroke="${col}" stroke-width="${w}" vector-effect="non-scaling-stroke" ${extra}/>`; };
  const disc = (A, rad, col, extra = '') => { const [x, y] = G.pos(A); return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" ${extra}/>`; };
  const arrow = (A, B, col) => { // dashed, with a head that stops short of B
    const [x0, y0] = G.pos(A), [x1, y1] = G.pos(B), L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) return '';
    const ux = (x1 - x0) / L, uy = (y1 - y0) / L, e = r * 2.9, hx = x1 - ux * e, hy = y1 - uy * e, s = 7 * u;
    return `<path d="M${x0 + ux * r * 2.4} ${y0 + uy * r * 2.4}L${hx} ${hy}" stroke="${col}" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>` +
      `<path d="M${hx + ux * s} ${hy + uy * s}L${hx - uy * s * .55} ${hy + ux * s * .55}L${hx + uy * s * .55} ${hy - ux * s * .55}Z" fill="${col}"/>`;
  };
  const sum = sumOf();
  let across = 'nw';                                 // the label corner that points away from the line, not along it
  if (P && Q) {
    const d = dirOf(P, Q, k, p), L = stripes(P, d, p);
    across = L.uv[0] * L.uv[1] < 0 ? 'ne' : 'nw';
    if (k === 3 && sum) h += seg([-.5, -.5, p - .5, p - .5], 'var(--mute)', 1.2, 'stroke-dasharray="2 5" opacity=".8"');
    if (k === 2) { const O = GROUP[2].O(p), L2 = stripes(O, d, p); for (const s of L2.segs) h += seg(s, 'var(--g0)', 2.2, 'stroke-dasharray="7 5"'); }
    if (k !== 1) {
      for (const s of L.segs) h += seg(s, 'var(--paper)', 7) + seg(s, 'var(--ink)', 2.6);
      h += linePts(P, d, p).map(A => disc(A, Math.max(r * .42, 1.4 * u), 'var(--ink)')).join('');
    }
    if (k === 2) { const O = GROUP[2].O(p); h += ring(O, r * 1.9, 'var(--g0)', 2); o += lbl(O, '$O$'); }
    if (k === 3 && sum) {
      const { R, S } = sum;
      h += ring(R, r * 2.3, 'var(--ink)', 2, 'stroke-dasharray="3 3"') + arrow(R, S, 'var(--g1)') + disc(S, r * 1.7, 'var(--g1)') + ring(S, r * 2.8, 'var(--g1)', 2.5);
      o += lbl(R, '$R$', 'pl', across) + lbl(S, eq(S, GROUP[3].O(p)) ? '$P+Q=O$' : '$P+Q$');
    }
    if (k <= 2 && sum) { h += disc(sum.S, r * 1.7, c) + ring(sum.S, r * 2.8, c, 2.5); o += lbl(sum.S, '$P+Q$'); }
    if (k >= 4) {
      const hits = G.pts.filter(A => !eq(A, P) && !eq(A, Q) && onLine(A, P, d, p));
      hits.forEach((A, i) => { h += ring(A, r * 2.4, 'var(--g2)', 2.5); o += lbl(A, `$R_${i + 1}$`, 'pl', across); });
      lab.hits = hits;
    }
    lab.line = { d, L };
  } else lab.line = null;
  // multiples of P
  const W = lab.walk;
  if (W) {
    const n = W.shown;
    for (let i = 1; i < n; i++) {
      const [x0, y0] = G.pos(W.pts[i - 1]), [x1, y1] = G.pos(W.pts[i]), age = n - i;
      h += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="var(--ink)" stroke-width="${age < 2 ? 2 : 1.2}" opacity="${Math.max(.18, 1 - age * .12)}" vector-effect="non-scaling-stroke"/>`;
    }
    for (let i = 1; i < n; i++) h += disc(W.pts[i], r * .95, 'var(--ink)');
    if (n > 1) { const A = W.pts[n - 1]; h += ring(A, r * 2.2, 'var(--ink)', 2.5); o += lbl(A, eq(A, W.O) ? `$${n}P = O$` : `$${n}P$`); }
    for (let i = 1; i < Math.min(n - 1, 4); i++) o += lbl(W.pts[i], `$${i + 1}P$`, 'pl sm', 'se');
  }
  // P and Q, then the point under the pointer
  for (const [A, name] of [[P, 'P'], [Q, 'Q']]) if (A) { h += disc(A, r * 1.65, 'var(--ink)') + ring(A, r * 1.65, 'var(--paper)', 1.5); }
  if (P) o += lbl(P, P && Q && eq(P, Q) ? '$P = Q$' : '$P$', 'pl', across);
  if (Q && !eq(P, Q)) o += lbl(Q, '$Q$', 'pl', across);
  if (lab.hover && !lab.drag) { h += ring(lab.hover, r * 2.1, 'var(--ink)', 1.5); o += lbl(lab.hover, `$${fmt(lab.hover, p)}$`, 'pl tip', 'se'); }
  gDyn.innerHTML = h; ovDyn.innerHTML = o;
  out.innerHTML = tx(readout(sum));
}

function readout(sum) {
  const { k, p, pts, infAll } = G, { P, Q } = lab, g = (k - 1) * (k - 2) / 2, n = pts.length + G.inf.length;
  const head = k === 3 ? `$\\#E(\\mathbb{F}_{${p}}) = ${n}$` : `$\\#C(\\mathbb{F}_{${p}}) = ${k === 2 ? pts.length : n}$`;
  let sub = k === 3 ? `${pts.length} affine points and ${G.inf.length} at infinity; genus $1$: the curve is the group.`
    : k <= 2 ? `genus $0$; ${k === 1 ? 'the group is $\\mathbb{G}_a$, identity $O = (0, 1)$' : 'rotations, identity $O = (1, 0)$'}.`
    : `${pts.length} affine points and ${infAll.length} at infinity; genus $${g}$: no group law on the curve.`;
  if (k === 3) sub += p % 3 === 2 ? ` Here $p \\equiv 2 \\pmod 3$: $\\#E = p + 1$, supersingular, avoid.` : ` Here $p \\equiv 1 \\pmod 3$: $\\#E = p + 1 + A$, divisible by $9$.`;
  if (k === 2) sub += ` $\\#C = p - \\left(\\frac{-1}{p}\\right) = ${pts.length}$.`;
  const steps = [];
  if (!P) steps.push('Tap a point of the curve: that is $P$.');
  else if (!Q) steps.push(`$P = ${fmt(P, p)}$. Tap a second point $Q$, or $P$ again for the tangent.`);
  else {
    const d = lab.line.d, tang = eq(P, Q), lineTx = `$${lineEq(P, d, p)}$`;
    const through = tang ? `The tangent at $P = ${fmt(P, p)}$` : `The line through $P = ${fmt(P, p)}$ and $Q = ${fmt(Q, p)}$`;
    if (k === 1) steps.push(`The curve $x + y = 1$ is itself a line, and the group adds coordinates: $P + Q = (x_P + x_Q,\\ y_P + y_Q - 1) = ${fmt(sum.S, p)}$.`, `So $nP$ has $x = n\\,x_P$, and one division by $x_P$ returns $n$: Euclid.`);
    else {
      steps.push(`${through} is ${lineTx}. Over $\\mathbb{F}_p$ it wraps around the square: ${lab.line.L.segs.length === 1 ? 'here in one piece' : `here in ${lab.line.L.segs.length} parallel pieces`}, ${p} points in all.`);
      if (k === 2) steps.push(`The parallel line through $O = (1, 0)$ meets the circle once more: $P + Q = ${fmt(sum.S, p)}$. Angles add.`);
      if (k === 3) {
        const { R, S } = sum, O = GROUP[3].O(p);
        steps.push(R[2] ? `It meets the cubic exactly once more, at $R = ${fmt(R, p)}$: $3 = 2 + 1$.` : `Its third point is at infinity: $R = ${fmt(R, p)}${eq(R, O) ? ' = O' : ''}$.`);
        steps.push(eq(S, O) ? 'So $P + Q = -R = O$: $Q$ is $-P$, the mirror image of $P$.' : `Mirror it in $y = x$: $P + Q = -R = ${fmt(S, p)}$.`);
      }
      if (k >= 4) {
        const hs = lab.hits;
        steps.push(`Bézout: it meets the curve in ${k} points over $\\overline{\\mathbb{F}}_p$, so ${k - 2} are left. ${hs.length ? `In $\\mathbb{F}_p$: ${hs.map((A, i) => `$R_${i + 1} = ${fmt(A, p)}$`).join(', ')}.` : 'None of them lies in $\\mathbb{F}_p$ here.'}`);
        steps.push(hs.length >= 2 ? 'Which one would be $P + Q$? Nothing decides: no group law.' : 'Try other pairs: often several candidates appear, and nothing picks one.');
      }
    }
  }
  const W = lab.walk;
  if (W && W.shown > 1) {
    const n = W.shown, A = W.pts[n - 1];
    steps.push(eq(A, W.O) ? `Multiples of $P$: $${n}P = O$, so $P$ has order $${n}$${n === (k === 3 ? G.pts.length + G.inf.length : G.pts.length) ? ', the whole group' : ''}. ${k === 1 ? 'The steps are all the same: the march is predictable.' : k === 2 ? 'They look scattered, yet $x + iy$ turns them into powers in $\\mathbb{F}_p$ or $\\mathbb{F}_{p^2}$.' : 'They scatter, and no field structure hides behind them.'}`
      : `Multiples of $P$: $${n}P = ${fmt(A, p)}$.`);
  }
  const hint = P && Q ? '<p class="hint">Drag $P$ or $Q$ along the curve; tap another point to move $Q$.</p>' : '';
  return `<div class="big">${head}</div><p class="sub">${sub}</p><ol>${steps.filter(Boolean).map(s => `<li>${s}</li>`).join('')}</ol>${hint}`;
}

function setScale() { // px per unit and the point radius, from the figure's size on screen
  const w = svg.getBoundingClientRect().width;
  G.ppu = w > 0 ? w / G.W : 10;
  G.r = FX.clamp(G.ppu * .3, 2.6, 6.5) / G.ppu;
}
function redraw() { setScale(); drawStatic(); drawDyn(); }
function stopWalk() { clearTimeout(lab.timer); lab.walk = null; walkB.setAttribute('aria-pressed', 'false'); }
function startWalk() {
  const { k, p } = G, P = lab.P; if (!P || k > 3) return;
  const add = GROUP[k].add, O = GROUP[k].O(p), pts = [P];
  let A = P;
  while (!eq(A, O) && pts.length < 160) { A = add(A, P, p); pts.push(A); }
  lab.walk = { pts, O, shown: reduce ? pts.length : 1 };
  walkB.setAttribute('aria-pressed', 'true');
  const dt = FX.clamp(2600 / pts.length, 45, 380);
  const step = () => { if (!lab.walk) return; lab.walk.shown++; drawDyn(); if (lab.walk.shown < pts.length) lab.timer = setTimeout(step, dt); };
  drawDyn(); if (!reduce) lab.timer = setTimeout(step, dt);
}
function preset() { // a clear first picture: few line pieces, and every point of the construction distinct and affine
  const { k, p, pts } = G; let best = null, bestScore = Infinity;
  const edge = A => Math.min(A[0], A[1], p - 1 - A[0], p - 1 - A[1]) < 2 ? 1 : 0, O = k <= 3 ? GROUP[k].O(p) : null;
  const order = A => { if (k > 3) return 0; let B = A, n = 1; while (!eq(B, O) && n <= 200) { B = GROUP[k].add(B, A, p); n++; } return n; };
  const N = k === 3 ? pts.length + G.inf.length : pts.length, ords = pts.map(order);
  for (let i = 0; i < pts.length; i++) for (let j = 0; j < pts.length; j++) {
    if (i === j) continue;
    const P = pts[i], Q = pts[j], d = dirOf(P, Q, k, p), pieces = stripes(P, d, p).segs.length;
    if (eq(P, O) || eq(Q, O)) continue;
    let score = (pieces === 1 ? 3 : pieces <= 3 ? 0 : 2 * (pieces - 3)) + 2 * (edge(P) + edge(Q)) + (k <= 3 ? (ords[i] >= N / 2 ? -3 : ords[i] < 8 ? 3 : 0) : 0);
    let shown = [P, Q];
    if (k === 3) { const R = third(P, Q, p), S = norm([R[1], R[0], R[2]], p); if (!R[2] || !S[2] || eq(R, S) || eq(R, P) || eq(R, Q) || eq(S, P) || eq(S, Q)) continue; score += 2 * (edge(R) + edge(S)); shown = [P, Q, R, S]; }
    if (k <= 2) { const S = GROUP[k].add(P, Q, p); if (eq(S, P) || eq(S, Q) || eq(S, O)) continue; score += 2 * edge(S); shown = [P, Q, S]; }
    if (k >= 4) { const hs = pts.filter(A => !eq(A, P) && !eq(A, Q) && onLine(A, P, d, p)); if (!hs.length) continue; score -= 4 * Math.min(hs.length, 2); shown = [P, Q, ...hs]; }
    let near = Infinity; // spread the construction out, so that its labels do not collide
    for (let a = 0; a < shown.length; a++) for (let b = a + 1; b < shown.length; b++) near = Math.min(near, Math.hypot(shown[a][0] - shown[b][0], shown[a][1] - shown[b][1]));
    score += Math.max(0, p / 6 - near) * 1.2;
    if (score < bestScore) { bestScore = score; best = [P, Q]; }
  }
  [lab.P, lab.Q] = best || [pts[0] || null, pts[1] || null];
}
// the residue of p that decides the curve's structure: mod 4 for the circle, mod 3 for the cubic
function pLabel() {
  const { k, p } = lab, m = k === 2 ? 4 : k === 3 ? 3 : 0;
  pOut.innerHTML = tx(`$p = ${p}$` + (m ? ` <span class="pm">$\\equiv ${p % m} \\pmod ${m}$</span>` : ''));
}
function setK(k) {
  lab.k = k; stopWalk(); lab.hover = null;
  $('labk').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === k));
  walkB.disabled = k > 3; pLabel(); geometry(); preset(); redraw();
}
function setP(p) {
  lab.p = p; stopWalk(); lab.hover = null;
  pLabel(); geometry(); preset(); redraw();
}
// pointer: the nearest point of the curve (or at infinity, for k = 3) within reach
function toUnits(e) { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * G.W, (e.clientY - b.top) / b.height * G.H]; }
function nearest([x, y], reach = 1) {
  let best = null, bd = Infinity;
  for (const A of [...G.pts, ...G.inf]) { const [ax, ay] = G.pos(A), dd = Math.hypot(ax - x, ay - y); if (dd < bd) { bd = dd; best = A; } }
  return bd <= Math.max(1.3, 16 / G.ppu) * reach ? best : null;
}
const handleAt = e => { const A = nearest(toUnits(e), 1.2); return !A ? null : eq(A, lab.P) ? (eq(A, lab.Q) ? 'PQ' : 'P') : eq(A, lab.Q) ? 'Q' : null; };
svg.addEventListener('pointermove', e => {
  if (lab.drag) {
    const A = nearest(toUnits(e), 3);
    if (A && A[2] && !eq(A, lab[lab.drag[0]])) { for (const h of lab.drag) lab[h] = A; lab.moved = true; stopWalk(); drawDyn(); }
    return;
  }
  if (e.pointerType !== 'mouse') return;
  const A = nearest(toUnits(e));
  svg.style.cursor = handleAt(e) ? 'grab' : A ? 'pointer' : 'crosshair';
  if (!eq(A, lab.hover)) { lab.hover = A; drawDyn(); }
});
svg.addEventListener('pointerleave', () => { if (lab.hover) { lab.hover = null; drawDyn(); } });
svg.addEventListener('pointerdown', e => {
  lab.moved = false;                                 // a click after this press is a tap, unless it turns into a drag
  const hnd = handleAt(e); if (!hnd) return;
  lab.drag = hnd; lab.hover = null; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; drawDyn();
});
const endDrag = () => { if (lab.drag) { lab.drag = null; svg.style.cursor = ''; drawDyn(); } };
svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
svg.addEventListener('touchstart', e => { if (e.touches.length === 1 && handleAt(e.touches[0])) e.preventDefault(); }, { passive: false }); // drag P or Q without scrolling
svg.addEventListener('click', e => {
  if (lab.moved) { lab.moved = false; return; }
  const A = nearest(toUnits(e)); if (!A || !A[2]) return;
  stopWalk();
  if (!lab.P) lab.P = A;
  else if (!lab.Q) lab.Q = A;                                  // tapping P again gives the tangent
  else if (eq(A, lab.Q)) lab.Q = null;                         // tapping a chosen point lets it go
  else if (eq(A, lab.P)) [lab.P, lab.Q] = [lab.Q, null];
  else lab.Q = A;                                              // any other point becomes the new Q
  drawDyn();
});
$('labk').innerHTML = [1, 2, 3, 4, 5].map(k => `<button data-k="${k}" aria-pressed="${k === lab.k}" aria-label="k = ${k}">${tx(`$${k}$`)}</button>`).join('');
$('labk').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setK(+b.dataset.k); });
pSlider.max = PRIMES.length - 1; pSlider.value = PRIMES.indexOf(lab.p);
pSlider.addEventListener('input', () => setP(PRIMES[+pSlider.value]));
$('labrand').addEventListener('click', () => {
  const pts = G.pts; if (pts.length < 2) return; stopWalk();
  const a = pts[Math.floor(Math.random() * pts.length)]; let b = a; while (eq(a, b)) b = pts[Math.floor(Math.random() * pts.length)];
  lab.P = a; lab.Q = b; drawDyn();
});
walkB.addEventListener('click', () => { if (lab.walk) { stopWalk(); drawDyn(); } else startWalk(); });
$('labclear').addEventListener('click', () => { stopWalk(); lab.P = lab.Q = null; drawDyn(); });
new ResizeObserver(() => { const old = G.ppu; setScale(); if (Math.abs(G.ppu - old) > .01) redraw(); }).observe(fig);
setP(lab.p); setK(lab.k);

/* ---------- attack race */
const race = $('racesvg'), raceOv = $('raceov');
const nfs = b => { const l = b * Math.LN2; return 1.923 * Math.cbrt(l) * Math.log(l) ** (2 / 3) / Math.LN2; };
const SER = [
  { n: '$k = 3$: Pollard $\\rho \\approx \\sqrt{n}$', c: 'var(--g1)', f: b => b / 2 },
  { n: '$k = 2$: NFS, $L_p[1/3]$', c: 'var(--g0)', f: nfs },
  { n: '$k = 1$: Euclid', c: 'var(--g2)', f: b => 2 * Math.log2(b) }
];
function drawRace() {
  const Wd = race.clientWidth, Ht = race.clientHeight; if (!Wd) return;
  const m = { l: 46, r: Wd < 520 ? 12 : 170, t: 14, b: 38 }, x0 = 64, x1 = 3072, y1 = 260;
  const X = b => m.l + (b - x0) / (x1 - x0) * (Wd - m.l - m.r), Y = v => Ht - m.b - Math.min(v, y1) / y1 * (Ht - m.t - m.b);
  const at = (x, y, html, cls = '', style = '') => `<span class="${cls}" style="left:${x}px;top:${y}px;${style}">${tx(html)}</span>`;
  let h = '', o = '';
  for (const v of [0, 64, 128, 192, 256]) { h += `<path d="M${m.l} ${Y(v)}H${Wd - m.r}" stroke="var(--line)"/>`; o += at(m.l - 8, Y(v), String(v), 'tk r'); }
  for (const b of (Wd < 520 ? [256, 1024, 2048, 3072] : [256, 512, 1024, 1536, 2048, 2560, 3072])) o += at(X(b), Ht - m.b + 16, String(b), 'tk');
  o += at((m.l + Wd - m.r) / 2, Ht - 8, 'bits of $p$', 'ax');
  o += at(14, m.t + 30, '$\\log_2$ work', 'ax', 'transform:translate(-50%,-50%) rotate(-90deg)');
  h += `<path d="M${m.l} ${Y(128)}H${Wd - m.r}" stroke="var(--ink)" stroke-dasharray="5 5"/>`;
  SER.forEach((s, i) => {
    let d = '', lastB = x1;
    for (let b = x0; b <= x1; b += 8) { const v = s.f(b); d += `${d ? 'L' : 'M'}${X(b).toFixed(1)} ${Y(v).toFixed(1)}`; if (v > y1) { lastB = b; break; } }
    h += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="3.5" stroke-linecap="round"/>`;
    const lx = X(Math.min(lastB, x1)), ly = Y(Math.min(s.f(Math.min(lastB, x1)), y1));
    if (Wd >= 520) o += at(i === 0 ? lx + 8 : Wd - m.r + 8, i === 0 ? ly + 14 : ly, s.n, 'ser', `color:${s.c};transform:translate(0,-50%)`);
  });
  h += `<circle cx="${X(256)}" cy="${Y(128)}" r="6" fill="var(--g1)" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(3072)}" cy="${Y(128)}" r="6" fill="var(--g0)" stroke="var(--ink)" stroke-width="2"/>`;
  // labels where no curve runs: the dashed level above the line, right of the steep rho line and over the NFS curve
  o += at(X(640), Y(128) - 11, '128-bit security', 'note', 'transform:translate(0,-50%)');
  o += at(X(256) + 12, Y(128) + 12, '256-bit curve', 'note', 'transform:translate(0,-50%)');
  if (Wd >= 520) o += at(X(3072) + 12, Y(128) + 13, '3072-bit field', 'note', 'transform:translate(0,-50%)');
  else { // no right margin: under the dot, where the NFS curve has already climbed past the level
    h += `<path d="M${X(3072)} ${Y(128) + 7}V${Y(128) + 19}" stroke="var(--g0)" stroke-width="1.5"/>`;
    o += at(X(3072) + 6, Y(128) + 28, '3072-bit field', 'note', 'transform:translate(-100%,-50%)');
  }
  if (Wd < 520) SER.forEach((s, i) => { o += at(X(1050), m.t + 10 + i * 21, s.n, 'ser', `color:${s.c};transform:translate(0,-50%)`); });
  race.setAttribute('viewBox', `0 0 ${Wd} ${Ht}`);
  race.innerHTML = h; raceOv.innerHTML = o;
}
new ResizeObserver(drawRace).observe(race);

/* ---------- fact cards */
const FACTS = [
  ['var(--g1)', 'Bitcoin’s curve is its twist', 'Over the field of secp256k1, $p = 2^{256} - 2^{32} - 977$, the cubic has $p + 1 + t$ points where secp256k1 has $p + 1 - t$. It is exactly secp256k1’s quadratic twist ($-432/7$ is a cube but not a square). Its order is $3^2 \\cdot 13^2 \\cdot 3319 \\cdot 22639 \\cdot q$ with $q$ a 220-bit prime.', 'verify_facts.py → secp256k1'],
  ['var(--g0)', 'The supersingular trap', 'For $p \\equiv 2 \\pmod 3$ cubing is a bijection, so $\\#E = p + 1$. The curve is supersingular with embedding degree $2$: the MOV and Frey–Rück reductions move the discrete log into $\\mathbb{F}_{p^2}$, where index calculus works.', 'test_closed_form_orders'],
  ['var(--g1)', 'Symmetry you can see', 'Negation is the mirror $(x, y) \\mapsto (y, x)$; $(x, y) \\mapsto (\\omega x, \\omega y)$ with $\\omega^3 = 1$ is an automorphism of order $3$. Together they give $\\operatorname{Aut} \\cong \\mathbb{Z}/6$: a $\\sqrt{6}$ speed-up for $\\rho$, and GLV-style fast scalar multiplication. For $p \\equiv 1 \\pmod 3$ all nine flexes are rational, so $9 \\mid \\#E$: $p = 7, 19, 73$ give $9, 27, 81$.', 'test_cubic_group_axioms'],
  ['var(--g1)', 'Fermat-255, a toy named curve', '$p = 2^{255} + 1625$ is the first prime above $2^{255}$ with $p \\equiv 1 \\pmod 3$ and $\\#E/9$ prime: $\\#E = 9q$ with $q$ a 252-bit prime, not anomalous, embedding degree above 1000. A teaching example, not a vetted standard.', 'verify_facts.py → fermat255'],
  ['var(--g2)', 'Over $\\mathbb{Q}$ only three points', '$E(\\mathbb{Q}) = \\{O, (1, 0), (0, 1)\\} \\cong \\mathbb{Z}/3$. That statement is Euler’s case $n = 3$ of Fermat’s Last Theorem. Cryptography needs $\\mathbb{F}_p$, where the same equation has about $p$ points.', 'verify_pari.gp (torsion and rank of $y^2 = x^3 - 432$)'],
  ['var(--g2)', 'The quartic splits into elliptic curves', 'The Klein group $(\\pm x, \\pm y)$ acts on $x^4 + y^4 = 1$ and Kani–Rosen gives $\\operatorname{Jac} \\sim E_1 \\times E_1 \\times E_3$ with $E_1\\colon w^2 = 1 - x^4$, $E_3\\colon w^2 = 2m - 2m^3$. Checked: $\\#C(\\mathbb{F}_p) = p + 1 - (2a_1 + a_3)$ for every prime up to 397.', 'test_quartic_jacobian_splits'],
  ['var(--g0)', '2026: the wall cracks, on paper', 'After the claimed refutations of ETH (October 2026), Akshima et al. encode index calculus on elliptic curves as a Boolean tensor network: ECDLP over $b$-bit prime fields in expected time $2^{O(b/(\\log b)^{1/4})}$. Kaarelson claims $p^{2/m+o(1)}$; Liu, Zhang and Ren a deterministic version, conditional. Their own estimate puts the crossover with $\\rho$ near group orders $2^{2^{10^{15}}}$.', 'unrefereed preprints, not checked here (FACTS.md)', 'Source:', true]
];
const REPO = 'https://github.com/nasqret/fermat-curves-groups/blob/main/';
const srcLink = s => {
  const f = /verify_facts\.py/.test(s) ? 'scripts/verify_facts.py' : /verify_pari\.gp/.test(s) ? 'scripts/verify_pari.gp'
    : /^test_/.test(s) ? 'tests/test_groups.py' : /FACTS\.md/.test(s) ? 'FACTS.md' : '';
  return f ? `<a href="${REPO}${f}">${s}</a>` : s;
};
$('facts').innerHTML = FACTS.map(([c, h, p, s, by = 'Verified by', wide]) => tx(`<article class="fact${wide ? ' wide' : ''}" style="--c:${c}"><h3>${h}</h3><p>${p}</p><p class="src">${by} ${srcLink(s)}</p></article>`)).join('');
}
