/* lab.js: genus ladder, finite-field lab, attack race chart and fact cards. */
'use strict';
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';

/* ---------- ladder */
const RUNGS = [
  { k: 1, n: 'the line', g: 0, c: 'var(--g0)', grp: 'G<sub>a</sub>: points add like numbers', pts: '#C(F<sub>p</sub>) = p', att: 'Euclid: one modular inversion', v: 'TRIVIAL' },
  { k: 2, n: 'the circle', g: 0, c: 'var(--g0)', grp: 'a torus inside F<sub>p</sub><sup>*</sup> or F<sub>p²</sub><sup>*</sup>', pts: 'p − (−1 | p)', att: 'index calculus, NFS: L<sub>p</sub>[1/3] (L<sub>p²</sub>[1/3] if p ≡ 3 mod 4)', v: 'SUBEXPONENTIAL' },
  { k: 3, n: 'the Fermat cubic', g: 1, c: 'var(--g1)', grp: 'the curve itself (elliptic)', pts: 'p + 1 + A; 9 | #E when p ≡ 1 (mod 3)', att: 'Pollard ρ: about √n (2026 preprints: 2<sup>o(b)</sup>, on paper)', v: 'EXPONENTIAL?' },
  { k: 4, n: 'the quartic', g: 3, c: 'var(--g2)', grp: 'none on the curve; Jacobian of dimension 3', pts: 'a line meets it 4 times', att: 'Jacobian splits into elliptic curves', v: 'NO GROUP' },
  { k: 5, n: 'the quintic', g: 6, c: 'var(--g2)', grp: 'none on the curve; Jacobian of dimension 6', pts: 'a line meets it 5 times', att: 'only 150 symmetries', v: 'NO GROUP' }
];
function curvePath(k, sc, R = 1.9) {
  let d = '', pen = false;
  for (let i = 0; i <= 720; i++) {
    const th = -Math.PI + i * Math.PI / 360, r = FX.rad(k, th);
    if (r < 6) { const x = r * Math.cos(th), y = r * Math.sin(th); d += `${pen ? 'L' : 'M'}${((x + R) * sc).toFixed(1)} ${((R - y) * sc).toFixed(1)}`; pen = true; } else pen = false;
  }
  return d;
}
$('ladder').innerHTML = RUNGS.map(r => `<article class="rung" style="--c:${r.c}">
<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 50H100M50 0V100" stroke="var(--grid2)" stroke-width=".6"/><path d="${curvePath(r.k, 100 / 3.8)}" fill="none" stroke="${r.c}" stroke-width="3" stroke-linecap="round"/></svg>
<h3>${r.k === 1 ? 'x + y' : `x<sup>${r.k}</sup> + y<sup>${r.k}</sup>`} = 1</h3><span class="g">genus ${r.g} · ${r.n}</span>
<p><b>Group:</b> ${r.grp}</p><p><b>Points:</b> ${r.pts}</p><p><b>Best attack:</b> ${r.att}</p><div class="v">${r.v}</div></article>`).join('');

/* ---------- finite-field arithmetic for the lab */
const md = (a, p) => ((a % p) + p) % p;
const pw = (b, e, p) => { let r = 1; b = md(b, p); while (e > 0) { if (e & 1) r = r * b % p; b = b * b % p; e >>= 1; } return r; };
const iv = (a, p) => pw(a, p - 2, p);
function norm([X, Y, Z], p) {
  X = md(X, p); Y = md(Y, p); Z = md(Z, p);
  if (Z) { const z = iv(Z, p); return [X * z % p, Y * z % p, 1]; }
  const y = iv(Y, p); return [X * y % p, 1, 0];
}
const eq = (A, B) => A[0] === B[0] && A[1] === B[1] && A[2] === B[2];
function third(P, Q, p) { // third point of the line PQ (tangent if P = Q) on X^3 + Y^3 = Z^3: R = bP - aQ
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
  1: { O: [0, 1, 1], add: (P, Q, p) => [md(P[0] + Q[0], p), md(P[1] + Q[1] - 1, p), 1] },
  2: { O: [1, 0, 1], add: (P, Q, p) => [md(P[0] * Q[0] - P[1] * Q[1], p), md(P[0] * Q[1] + P[1] * Q[0], p), 1] },
  3: { O: null, add: (P, Q, p) => { const R = third(P, Q, p); return norm([R[1], R[0], R[2]], p); } }
};
const PRIMES = [7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103];
const lab = { k: 3, p: 31, sel: [], walk: false };
$('labp').innerHTML = PRIMES.map(p => `<option value="${p}">${p} (≡ ${p % 3} mod 3, ${p % 4} mod 4)</option>`).join('');
$('labk').innerHTML = [1, 2, 3, 4, 5].map(k => `<button data-k="${k}" aria-pressed="${k === 3}" aria-label="k = ${k}">${k}</button>`).join('');
function curvePts(k, p) {
  const out = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (md(pw(x, k, p) + pw(y, k, p) - 1, p) === 0) out.push([x, y, 1]);
  return out;
}
const infPts = (k, p) => { const r = []; for (let s = 0; s < p; s++) if (md(pw(s, k, p) + 1, p) === 0) r.push(norm([1, s, 0], p)); return r; };
function lineCells(P, Q, p) {
  let dx = md(Q[0] - P[0], p), dy = md(Q[1] - P[1], p);
  const cells = [];
  for (let s = 0; s < p; s++) cells.push([md(P[0] + s * dx, p), md(P[1] + s * dy, p)]);
  return cells;
}
function draw() {
  const { k, p, sel } = lab, svg = $('labsvg'), pts = curvePts(k, p), inf = k === 3 ? infPts(3, p) : [];
  const g = k <= 2 ? 0 : k === 3 ? 1 : (k - 1) * (k - 2) / 2, c = g === 0 ? 'var(--g0)' : g === 1 ? 'var(--g1)' : 'var(--g2)';
  const top = k === 3 ? 2 : 0, S = p + top, cx = x => x + .5, cy = y => S - y - .5;
  const r = Math.max(.28, Math.min(.42, 12 / p));
  let h = `<rect x="0" y="0" width="${p}" height="${S}" fill="var(--paper)"/>`;
  const step = p > 40 ? 5 : 1;
  for (let i = 0; i <= p; i += step) h += `<path d="M${i} ${top}V${S}M0 ${S - i}H${p}" stroke="var(--grid)" stroke-width="${.04 * p / 31}"/>`;
  if (top) h += `<text x=".3" y="1.3" font-size="${p / 22}" fill="var(--mute)">at infinity</text>`;
  const out = $('labout');
  let txt = `<div class="big">${pts.length + inf.length} points</div><p><b>k = ${k}</b>, genus ${g}, p = ${p}: ${pts.length} affine points${k === 3 ? ` plus ${inf.length} at infinity` : ''}.`;
  const posOf = P => P[2] === 1 ? [cx(P[0]), cy(P[1])] : [p / 2 + (inf.findIndex(Q => eq(Q, P)) - (inf.length - 1) / 2) * 2.2, 1];
  let marks = '';
  if (sel.length === 2 && k <= 5) {
    const [P, Q] = sel;
    if (k === 2) {
      let d = !eq(P, Q) ? [Q[0] - P[0], Q[1] - P[1]] : [md(-P[1], p), P[0]];
      const O = GROUP[2].O, cells = lineCells(O, [O[0] + d[0], O[1] + d[1], 1], p);
      cells.forEach(([x, y]) => { marks += `<rect x="${x + .3}" y="${S - y - .7}" width=".4" height=".4" fill="var(--g0)" opacity=".45"/>`; });
      const R = GROUP[2].add(P, Q, p);
      marks += `<circle cx="${cx(R[0])}" cy="${cy(R[1])}" r="${r * 2.4}" fill="none" stroke="var(--g0)" stroke-width="${r * .6}"/>`;
      txt += `<br>Line through O = (1, 0) parallel to PQ meets the circle again at <b>P + Q = (${R[0]}, ${R[1]})</b>.`;
    } else if (k === 1) {
      const R = GROUP[1].add(P, Q, p);
      marks += `<circle cx="${cx(R[0])}" cy="${cy(R[1])}" r="${r * 2.4}" fill="none" stroke="var(--g0)" stroke-width="${r * .6}"/>`;
      txt += `<br>Every pair spans the curve itself. <b>P + Q = (${R[0]}, ${R[1]})</b>, and n·P has x = n·x<sub>P</sub>: Euclid reads n off.`;
    } else if (P[2] === 1 && Q[2] === 1 && !eq(P, Q)) {
      const cells = lineCells(P, Q, p);
      cells.forEach(([x, y]) => { marks += `<rect x="${x + .3}" y="${S - y - .7}" width=".4" height=".4" fill="var(--ink)" opacity=".28"/>`; });
      const hits = pts.filter(A => !eq(A, P) && !eq(A, Q) && cells.some(([x, y]) => x === A[0] && y === A[1]));
      hits.forEach(A => { marks += `<circle cx="${cx(A[0])}" cy="${cy(A[1])}" r="${r * 2.2}" fill="none" stroke="${c}" stroke-width="${r * .5}"/>`; });
      if (k === 3) {
        const R = third(P, Q, p), Sm = GROUP[3].add(P, Q, p), [rx, ry] = posOf(R), [sx, sy] = posOf(Sm);
        marks += `<circle cx="${rx}" cy="${ry}" r="${r * 2.4}" fill="none" stroke="var(--ink)" stroke-width="${r * .5}" stroke-dasharray="${r} ${r * .6}"/><circle cx="${sx}" cy="${sy}" r="${r * 2.6}" fill="none" stroke="var(--g1)" stroke-width="${r * .7}"/>`;
        txt += `<br>The line meets the cubic exactly once more, at <b>R = ${fmt(R)}</b>. Reflect in y = x: <b>P + Q = ${fmt(Sm)}</b>.`;
      } else {
        txt += `<br>Bézout: the line meets the curve in ${k} points over the algebraic closure, so ${k - 2} remain. Here <b>${hits.length}</b> of them ${hits.length === 1 ? 'is' : 'are'} rational${hits.length ? ': ' + hits.map(fmt).join(', ') : ''}. ${hits.length >= 2 ? 'Which one would be “P + Q”? Nothing decides.' : 'Change the pair or the prime to see several candidates.'}`;
      }
    } else txt += `<br>Pick two different affine points.`;
  }
  if (lab.walk && sel.length && k <= 3) {
    const Pw = sel[0], add = GROUP[k].add, O = k === 3 ? norm([1, -1, 0], p) : GROUP[k].O;
    let A = Pw, path = [], n = 1;
    while (n <= 80 && !eq(A, O)) { path.push(A); A = add(A, Pw, p); n++; }
    const xy = path.map(posOf);
    marks += `<polyline points="${xy.map(q => q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${.09 * p / 31}" opacity=".8"/>`;
    xy.slice(0, 6).forEach((q, i) => { marks += `<text x="${q[0] + .5}" y="${q[1] - .5}" font-size="${p / 26}" fill="var(--ink)">${i + 1}P</text>`; });
    txt += `<br>Multiples of P: ${eq(A, O) ? `order ${n}` : 'more than 80 steps'}. ${k === 1 ? 'They march in a straight, predictable line.' : k === 2 ? 'They look scattered, yet x + iy turns them into powers in F<sub>p</sub>.' : 'They scatter, and no field structure hides behind them.'}`;
  }
  pts.forEach(P => { const s = sel.some(A => eq(A, P)); h += `<circle cx="${cx(P[0])}" cy="${cy(P[1])}" r="${s ? r * 1.6 : r}" fill="${s ? 'var(--ink)' : c}"/>`; });
  inf.forEach(P => { const [x, y] = posOf(P), s = sel.some(A => eq(A, P)); h += `<circle cx="${x}" cy="${y}" r="${r * 1.3}" fill="${s ? 'var(--ink)' : 'var(--paper)'}" stroke="${c}" stroke-width="${r * .4}"/>`; });
  sel.forEach((P, i) => { const [x, y] = posOf(P); h += `<text x="${x + .7}" y="${y - .6}" font-size="${p / 20}" font-style="italic" font-family="STIX Two Text, serif" fill="var(--ink)">${'PQ'[i]}</text>`; });
  svg.setAttribute('viewBox', `0 0 ${p} ${S}`);
  svg.innerHTML = h + marks;
  if (k === 3) txt += `<br>Group order: ${pts.length + inf.length} ${p % 3 === 2 ? `= p + 1 (supersingular: avoid)` : `= p + 1 + A, divisible by 9`}.`;
  else if (k <= 2) txt += `<br>Group order: ${pts.length} ${k === 1 ? '= p' : `= p − (−1 | p)`}.`;
  else txt += `<br>Genus ${g}: no group law on the curve. Points at infinity: ${infPts(k, p).length}.`;
  out.style.setProperty('--c', c);
  out.innerHTML = txt + '</p>';
}
const fmt = P => P[2] === 1 ? `(${P[0]}, ${P[1]})` : `(${P[0]} : ${P[1]} : 0)`;
function preset() {
  const { k, p } = lab, pts = curvePts(k, p);
  lab.sel = pts.length >= 2 ? [pts[Math.floor(pts.length / 3)], pts[Math.floor(2 * pts.length / 3)]] : pts.slice(0, 1);
  if (k >= 4) { // look for a pair whose line has extra rational hits
    outer: for (const A of pts) for (const B of pts) {
      if (eq(A, B)) continue; const cells = lineCells(A, B, p);
      if (pts.filter(C => !eq(C, A) && !eq(C, B) && cells.some(([x, y]) => x === C[0] && y === C[1])).length >= 2) { lab.sel = [A, B]; break outer; }
    }
  }
}
$('labk').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lab.k = +b.dataset.k; $('labk').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); lab.walk = false; preset(); draw(); });
$('labp').addEventListener('change', e => { lab.p = +e.target.value; lab.walk = false; preset(); draw(); });
$('labrand').addEventListener('click', () => { const pts = curvePts(lab.k, lab.p); if (pts.length < 2) return; const a = pts[Math.floor(Math.random() * pts.length)]; let b = a; while (eq(a, b)) b = pts[Math.floor(Math.random() * pts.length)]; lab.sel = [a, b]; lab.walk = false; draw(); });
$('labwalk').addEventListener('click', () => { lab.walk = !lab.walk; draw(); });
$('labclear').addEventListener('click', () => { lab.sel = []; lab.walk = false; draw(); });
$('labsvg').addEventListener('click', e => {
  const svg = $('labsvg'), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM(); if (!m) return; const u = pt.matrixTransform(m.inverse());
  const { k, p } = lab, top = k === 3 ? 2 : 0, S = p + top, inf = k === 3 ? infPts(3, p) : [];
  const cand = curvePts(k, p).map(P => [P, Math.hypot(P[0] + .5 - u.x, S - P[1] - .5 - u.y)]);
  inf.forEach((P, i) => cand.push([P, Math.hypot(p / 2 + (i - (inf.length - 1) / 2) * 2.2 - u.x, 1 - u.y)]));
  cand.sort((a, b) => a[1] - b[1]);
  if (!cand.length || cand[0][1] > Math.max(2.5, p / 14)) return;
  const P = cand[0][0];
  lab.sel = lab.sel.length >= 2 ? [P] : [...lab.sel, P];
  draw();
});
$('labp').value = lab.p; preset(); draw();

/* ---------- attack race */
const race = $('racesvg');
const nfs = b => { const l = b * Math.LN2; return 1.923 * Math.cbrt(l) * Math.log(l) ** (2 / 3) / Math.LN2; };
const SER = [
  { n: 'k = 3: Pollard ρ ≈ √n', c: 'var(--g1)', f: b => b / 2 },
  { n: 'k = 2: NFS, L(1/3)', c: 'var(--g0)', f: nfs },
  { n: 'k = 1: Euclid', c: 'var(--g2)', f: b => 2 * Math.log2(b) }
];
function drawRace() {
  const Wd = race.clientWidth, Ht = race.clientHeight; if (!Wd) return;
  const m = { l: 46, r: Wd < 520 ? 12 : 150, t: 14, b: 38 }, x0 = 64, x1 = 3072, y1 = 260;
  const X = b => m.l + (b - x0) / (x1 - x0) * (Wd - m.l - m.r), Y = v => Ht - m.b - Math.min(v, y1) / y1 * (Ht - m.t - m.b);
  let h = '';
  for (const v of [0, 64, 128, 192, 256]) h += `<path d="M${m.l} ${Y(v)}H${Wd - m.r}" stroke="var(--line)"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="13" fill="var(--mute)">${v}</text>`;
  for (const b of (Wd < 520 ? [256, 1024, 2048, 3072] : [256, 512, 1024, 1536, 2048, 2560, 3072])) h += `<text x="${X(b)}" y="${Ht - m.b + 20}" text-anchor="middle" font-size="13" fill="var(--mute)">${b}</text>`;
  h += `<text x="${(m.l + Wd - m.r) / 2}" y="${Ht - 4}" text-anchor="middle" font-size="13" fill="var(--mute)">bits of p</text>`;
  h += `<text x="12" y="${m.t + 2}" font-size="13" fill="var(--mute)" transform="rotate(-90 12 ${m.t + 2})" text-anchor="end">log₂ work</text>`;
  h += `<path d="M${m.l} ${Y(128)}H${Wd - m.r}" stroke="var(--ink)" stroke-dasharray="5 5"/>`;
  SER.forEach((s, i) => {
    let d = ''; let lastB = x1;
    for (let b = x0; b <= x1; b += 8) { const v = s.f(b); d += `${d ? 'L' : 'M'}${X(b).toFixed(1)} ${Y(v).toFixed(1)}`; if (v > y1) { lastB = b; break; } }
    h += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="3.5" stroke-linecap="round"/>`;
    const lx = X(Math.min(lastB, x1)), ly = Y(Math.min(s.f(Math.min(lastB, x1)), y1));
    if (Wd >= 520) h += `<text x="${i === 0 ? lx + 8 : Wd - m.r + 8}" y="${i === 0 ? ly + 14 : ly + 4}" font-size="14" font-weight="600" fill="${s.c}">${s.n}</text>`;
  });
  h += `<circle cx="${X(256)}" cy="${Y(128)}" r="6" fill="var(--g1)" stroke="var(--ink)" stroke-width="2"/><circle cx="${X(3072)}" cy="${Y(128)}" r="6" fill="var(--g0)" stroke="var(--ink)" stroke-width="2"/>`;
  h += `<text x="${X(256) + 10}" y="${Y(128) + 20}" font-size="13" fill="var(--ink)">256-bit curve = 128-bit security</text>`;
  h += `<text x="${X(3072) - 8}" y="${Y(128) - 10}" text-anchor="end" font-size="13" fill="var(--ink)">3072-bit field = 128-bit security</text>`;
  if (Wd < 520) h += SER.map((s, i) => `<text x="${m.l + 6}" y="${m.t + 14 + i * 18}" font-size="13" font-weight="600" fill="${s.c}">${s.n}</text>`).join('');
  race.innerHTML = h;
}
const rro = new ResizeObserver(drawRace); rro.observe(race);

/* ---------- fact cards */
const FACTS = [
  ['var(--g1)', 'Bitcoin’s curve is its twist', 'Over the field of secp256k1, p = 2²⁵⁶ − 2³² − 977, the cubic has p + 1 + t points where secp256k1 has p + 1 − t. It is exactly secp256k1’s quadratic twist (−432/7 is a cube but not a square). Its order is 3² · 13² · 3319 · 22639 · q with q a 220-bit prime.', 'verify_facts.py → secp256k1'],
  ['var(--g0)', 'The supersingular trap', 'For p ≡ 2 (mod 3) cubing is a bijection, so #E = p + 1. The curve is supersingular with embedding degree 2: the MOV and Frey–Rück reductions move the discrete log into F<sub>p²</sub>, where index calculus works.', 'test_closed_form_orders'],
  ['var(--g1)', 'Symmetry you can see', 'Negation is the mirror (x, y) ↦ (y, x); (x, y) ↦ (ωx, ωy) with ω³ = 1 is an automorphism of order 3. Together they give Aut = Z/6: a √6 speed-up for ρ, and GLV-style fast scalar multiplication. For p ≡ 1 (mod 3) all nine flexes are rational, so 9 divides #E: p = 7, 19, 73 give 9, 27, 81.', 'test_cubic_group_axioms'],
  ['var(--g1)', 'Fermat-255, a toy named curve', 'p = 2²⁵⁵ + 1625 is the first prime above 2²⁵⁵ with p ≡ 1 (mod 3) and #E/9 prime: #E = 9q with q a 252-bit prime, not anomalous, embedding degree above 1000. A teaching example, not a vetted standard.', 'verify_facts.py → fermat255'],
  ['var(--g2)', 'Over Q only three points', 'E(Q) = {O, (1, 0), (0, 1)} ≅ Z/3. That statement is Euler’s case n = 3 of Fermat’s Last Theorem. Cryptography needs F<sub>p</sub>, where the same equation has about p points.', 'verify_pari.gp (torsion and rank of y² = x³ − 432)'],
  ['var(--g2)', 'The quartic splits into elliptic curves', 'The Klein group (±x, ±y) acts on x⁴ + y⁴ = 1 and Kani–Rosen gives Jac ~ E₁ × E₁ × E₃ with E₁: w² = 1 − x⁴, E₃: w² = 2m − 2m³. Checked: #C(F<sub>p</sub>) = p + 1 − (2a₁ + a₃) for every prime up to 397.', 'test_quartic_jacobian_splits'],
  ['var(--g0)', '2026: the wall cracks, on paper', 'After the claimed refutations of ETH (October 2026), Akshima et al. encode index calculus on elliptic curves as a Boolean tensor network: ECDLP over b-bit prime fields in expected time 2<sup>O(b/(log b)<sup>1/4</sup>)</sup>. Kaarelson claims p<sup>2/m+o(1)</sup>; Liu, Zhang and Ren a deterministic version, conditional. Their own estimate puts the crossover with ρ near group orders 2<sup>2<sup>10<sup>15</sup></sup></sup>.', 'unrefereed preprints, not checked here (FACTS.md)', 'Source:', true]
];
const REPO = 'https://github.com/nasqret/fermat-curves-groups/blob/main/';
const srcLink = s => {
  const f = /verify_facts\.py/.test(s) ? 'scripts/verify_facts.py' : /verify_pari\.gp/.test(s) ? 'scripts/verify_pari.gp'
    : /^test_/.test(s) ? 'tests/test_groups.py' : /FACTS\.md/.test(s) ? 'FACTS.md' : '';
  return f ? `<a href="${REPO}${f}">${s}</a>` : s;
};
$('facts').innerHTML = FACTS.map(([c, h, p, s, by = 'Verified by', wide]) => `<article class="fact${wide ? ' wide' : ''}" style="--c:${c}"><h3>${h}</h3><p>${p}</p><p class="src">${by} ${srcLink(s)}</p></article>`).join('');
}
