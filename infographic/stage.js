/* stage.js: renders the fight at time t, runs the clock and the controls, keeps the fact card in sync. */
'use strict';
{
const { V, X, Y, px, clamp, lerp, prog, ease, alpha, kColour, seg, dot, label, arrow, curve, rig, drawFigure, burst, debris,
  speedLines, streaks, stamp, invert, surface, font, rng, rich, textWidth, texBox } = FX;
const S = SC, END = S.END;
const stage = document.getElementById('stage'), cv = document.getElementById('cv'), ctx = cv.getContext('2d');
V.ctx = ctx;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 1, H = 1, t = 0, playing = !reduce, speed = 1, last = performance.now(), onScreen = true;
if (reduce) t = 44.2;
const q = new URLSearchParams(location.search).get('t');
if (q !== null && !isNaN(+q)) { t = +q; playing = false; }
const col = c => V.C[c] || c;

/* ---------- small drawing helpers */
function orb(x, y, c, lab, t0, o = {}) {
  const u = ease.back(clamp((t - t0) / .25, 0, 1));
  if (u <= 0) return;
  const r = clamp(V.s * .05, 5, 10) * u;
  ctx.save(); ctx.globalAlpha = o.a ?? 1;
  dot(x, y, r * 1.9, alpha(c, .18)); dot(x, y, r, c, V.C.ink, 2.2);
  if (lab) label(lab, x, y, { dx: o.dx ?? 16, dy: o.dy ?? -15, col: V.C.ink, size: clamp(V.s * .085, 13, 22) });
  ctx.restore();
}
function ghost(x, y, lab, t0, ph) {
  const u = ease.out(clamp((t - t0) / .4, 0, 1));
  if (u <= 0) return;
  const r = clamp(V.s * .065, 7, 13), c = V.C.g2;
  ctx.save(); ctx.globalAlpha = .9 * u; ctx.setLineDash([4, 4]); ctx.lineDashOffset = -t * 20;
  dot(x, y + Math.sin(t * 4 + ph) * .015, r * 1.6, null, c, 2); ctx.setLineDash([]);
  label('$\\mathbb{C}$', x, y + Math.sin(t * 4 + ph) * .015, { size: r * 1.15, col: c, halo: false });
  label(lab, x, y, { dx: r * 2.3, dy: -r * 1.4, col: V.C.ink, size: clamp(V.s * .08, 12, 20) });
  ctx.restore();
}
function boxLines(lines, x, y, o = {}) {
  const size = clamp(V.s * .07, 11, 17), lh = size * 1.55;
  ctx.save(); ctx.globalAlpha = o.a ?? 1;
  const w = Math.max(...lines.map(s => textWidth(ctx, s, size))) + size * 1.2, h = lh * lines.length + size * .5;
  const sx = X(x) - w / 2, sy = Y(y) - h / 2;
  ctx.translate(sx + w / 2, sy + h / 2); ctx.rotate(o.rot || 0); ctx.translate(-(sx + w / 2), -(sy + h / 2));
  if (o.clip) { ctx.beginPath(); ctx.rect(sx - 4, o.clip > 0 ? sy - 4 : sy + h / 2, w + 8, h / 2 + 4); ctx.clip(); }
  ctx.fillStyle = V.C.paper; ctx.strokeStyle = o.border || V.C.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(sx, sy, w, h, 8); ctx.fill(); ctx.stroke();
  lines.forEach((s, i) => rich(ctx, s, sx + w / 2, sy + size * .25 + lh * (i + .5), size, { halo: false }));
  ctx.restore();
}
const lerpPt = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

/* ---------- the equation, typeset by LaTeX; the exponent slots (tag 1) are drawn here, so they can roll */
const EQ = '$x^{\\,\\slot{k}\\,}+y^{\\,\\slot{k}\\,}=1$'.slice(1, -1);
const DIGIT = { k: '$\\scriptstyle k$', 1: '$\\scriptstyle 1$', 2: '$\\scriptstyle 2$', 3: '$\\scriptstyle 3$', 4: '$\\scriptstyle 4$', 5: '$\\scriptstyle 5$' };
const gbox = g => { const b = TEXP.b[g[0]]; return [g[1] + b[0], g[2] + b[1], g[1] + b[2], g[2] + b[3]]; };
function digit(d, cx, cy, k, col) { // a script-size digit centred on (cx, cy)
  const f = texBox(DIGIT[d].slice(1, -1)); if (!f) return;
  const [x0, y0, x1, y1] = gbox(f[3][0]);
  ctx.save(); ctx.translate(cx - (x0 + x1) / 2 * k, cy - (y0 + y1) / 2 * k); ctx.scale(k, k);
  ctx.translate(f[3][0][1], f[3][0][2]); ctx.fillStyle = col; ctx.fill(FX.glyph(f[3][0][0])); ctx.restore();
}
function equation() {
  const f = texBox(EQ); if (!f) return;
  const em = V.s * .33, k = em / 1000, slot = gbox(f[3].find(g => g[3] === 1));
  // the first slot sits on SLOT, where the fighter's uppercuts land
  const ox = X(S.SLOT[0]) - (slot[0] + slot[2]) / 2 * k, oy = Y(S.SLOT[1]) - (slot[1] + slot[3]) / 2 * k;
  let roll = null; for (const r of S.ROLL) if (t >= r[0]) roll = r;
  const cur = roll ? roll[2] : 'k', age = roll ? t - roll[0] : 9;
  f[3].forEach((g, i) => {
    const u = ease.back(clamp((t - 1 - i * .13) / .22, 0, 1)); if (u <= 0) return;
    const [x0, y0, x1, y1] = gbox(g), cx = ox + (x0 + x1) / 2 * k, cy = oy + (y0 + y1) / 2 * k;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(u, u);
    if (!g[3]) {
      ctx.translate(-(x0 + x1) / 2 * k + g[1] * k, -(y0 + y1) / 2 * k + g[2] * k); ctx.scale(k, k);
      ctx.fillStyle = V.C.ink; ctx.fill(FX.glyph(g[0]));
    } else {
      const jig = age < .6 ? 1 + .45 * Math.exp(-age * 8) * Math.abs(Math.sin(age * 26)) : 1;
      ctx.scale(jig, jig);
      const w = em * .5, h = em * .58, kc = cur === 'k' ? V.C.ink : kColour(+cur);
      ctx.fillStyle = V.C.paper; ctx.strokeStyle = kc; ctx.lineWidth = Math.max(2, em * .022);
      ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, em * .07); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
      if (roll && age < .3) {
        const v = ease.out(age / .3), dir = (roll[1] === 'k' || +roll[2] > +roll[1]) ? 1 : -1;
        digit(roll[1], 0, -dir * v * h, k, V.C.ink); digit(roll[2], 0, dir * (1 - v) * h, k, kc);
      } else digit(cur, 0, 0, k, kc);
      ctx.restore();
    }
    ctx.restore();
  });
}

/* ---------- the fighter, its scarf, trails and props */
function scarf(track, tt, Wf) {
  const n = [];
  for (let i = 1; i <= 7; i++) {
    const Wp = rig(S.evalTrack(track, tt - i * .03, false));
    n.push([Wp.neck[0] - Wf.face * .017 * i, Wp.neck[1] - .011 * i + .006 * Math.sin(tt * 8 + i)]);
  }
  return n;
}
function fighter(track, tt, a = 1) {
  const Wf = rig(S.evalTrack(track, tt));
  const Wp = rig(S.evalTrack(track, tt - .03, false)), v = Math.hypot(Wf.hip[0] - Wp.hip[0], Wf.hip[1] - Wp.hip[1]) / .03;
  if (v > 2.4 && !reduce) for (let j = 2; j >= 1; j--) drawFigure(rig(S.evalTrack(track, tt - j * .04, false)), V.C.ink, .13 * a * (3 - j));
  drawFigure(Wf, V.C.ink, a, scarf(track, tt, Wf));
  return Wf;
}
function partialFigure(Wf, u) {
  const lw = clamp(V.s * .021, 2.6, 6.5), parts = [[Wf.sh, Wf.eB, Wf.hB], [Wf.hip, Wf.kB, Wf.fB], [Wf.hip, Wf.neck], [Wf.hip, Wf.kF, Wf.fF], [Wf.sh, Wf.eF, Wf.hF]];
  ctx.save(); ctx.strokeStyle = V.C.ink; ctx.lineWidth = lw; ctx.lineCap = 'round';
  const hu = clamp(u / .2, 0, 1);
  if (hu > 0) { ctx.beginPath(); ctx.arc(X(Wf.head[0]), Y(Wf.head[1]), px(FX.L.head), -Math.PI / 2, -Math.PI / 2 + hu * Math.PI * 2); ctx.stroke(); if (hu >= 1) dot(Wf.head[0], Wf.head[1], px(FX.L.head), V.C.ink); }
  parts.forEach((pp, i) => {
    const v = clamp((u - .2 - i * .15) / .15, 0, 1); if (v <= 0) return;
    ctx.beginPath(); ctx.moveTo(X(pp[0][0]), Y(pp[0][1]));
    const segs = pp.length - 1, upto = v * segs;
    for (let j = 0; j < segs; j++) { const f = clamp(upto - j, 0, 1); if (f <= 0) break; const e = lerpPt(pp[j], pp[j + 1], f); ctx.lineTo(X(e[0]), Y(e[1])); }
    ctx.stroke();
  });
  ctx.restore();
}
function sword(Wf, broken) {
  const d = Wf.handDir, h = Wf.hF, L = broken ? .07 : .27;
  const tip = [h[0] + Math.cos(d) * L, h[1] + Math.sin(d) * L], g = [h[0] + Math.cos(d) * .03, h[1] + Math.sin(d) * .03], n = [-Math.sin(d) * .035, Math.cos(d) * .035];
  seg(h[0], h[1], tip[0], tip[1], clamp(V.s * .022, 3, 6), V.C.g0);
  seg(g[0] - n[0], g[1] - n[1], g[0] + n[0], g[1] + n[1], clamp(V.s * .02, 2.5, 5), V.C.ink);
  if (!broken) label('$\\div$', tip[0] - Math.cos(d) * .12, tip[1] - Math.sin(d) * .12, { size: clamp(V.s * .065, 9, 15), col: V.C.paper, halo: false });
}
function spearAt(c, ang, len) {
  const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
  seg(c[0] - dx, c[1] - dy, c[0] + dx, c[1] + dy, clamp(V.s * .02, 2.5, 5), V.C.ink);
  const tx = c[0] + dx, ty = c[1] + dy, a = Math.atan2(Y(ty) - Y(c[1]), X(tx) - X(c[0])), Lh = clamp(V.s * .09, 10, 20);
  ctx.beginPath(); ctx.moveTo(X(tx) + Math.cos(a) * Lh * .6, Y(ty) + Math.sin(a) * Lh * .6);
  ctx.lineTo(X(tx) - Math.cos(a - .5) * Lh * .5, Y(ty) - Math.sin(a - .5) * Lh * .5); ctx.lineTo(X(tx) - Math.cos(a + .5) * Lh * .5, Y(ty) - Math.sin(a + .5) * Lh * .5);
  ctx.closePath(); ctx.fillStyle = V.C.ink; ctx.fill();
}
/* a javelin thrown at t0 from the fighter's hand that lands at t1 lying exactly on the line through A and B */
function javelin(t0, t1, A, B, x0, x1, tEnd) {
  if (t < t0 - .45 || t >= tEnd) return;
  const m = (B[1] - A[1]) / (B[0] - A[0]), yy = x => A[1] + m * (x - A[0]), ang = Math.atan(m);
  const c1 = [(x0 + x1) / 2, yy((x0 + x1) / 2)], len1 = Math.hypot(x1 - x0, yy(x1) - yy(x0));
  const Wr = rig(S.evalTrack(S.F, Math.min(t, t0))), held = [Wr.hF[0], Wr.hF[1] + .02], hang = Wr.face > 0 ? .25 : Math.PI - .25;
  if (t < t0) { spearAt(held, hang, .5); return; }
  if (t < t1) {
    const u = ease.io((t - t0) / (t1 - t0)), c = lerpPt(held, c1, u);
    c[1] += .45 * 4 * u * (1 - u); spearAt(c, lerp(hang, ang, u), lerp(.5, len1, u * u)); return;
  }
  ctx.save(); ctx.setLineDash([6, 7]);
  seg(c1[0] - 6, yy(c1[0] - 6), c1[0] + 6, yy(c1[0] + 6), 1.5, alpha(V.C.ink, .35)); ctx.restore();
  spearAt(c1, ang, len1);
}

/* ---------- one frame */
function frame() {
  const C = V.C;
  let sx = 0, sy = 0, inv = false;
  for (const e of S.IMP) {
    const age = t - e[0];
    if (age < 0 || age > .7) continue;
    if (!reduce && e[6]) { const a = e[6] * .07 * Math.exp(-age * 7); sx += a * Math.sin(age * 93 + e[0]); sy += a * Math.cos(age * 71 + e[0] * 3); }
    if (!reduce && e[5] && age < .07) inv = true;
  }
  const cam = S.camAt(t);
  FX.setView(W, H, { x: cam.x + sx, y: cam.y + sy, z: cam.z });
  FX.paper(t, ease.io(prog(t, .2, 1.2)));
  const k = S.kAt(t);

  // k = 3 decorations under the curve: asymptote and the mirror y = x
  if (t > 36.2 && t < 57) { ctx.save(); ctx.setLineDash([3, 8]); seg(-4, 4, 4, -4, 1.4, alpha(C.ink, .3)); ctx.restore(); }
  if (t > 41 && t < 45.3) {
    const u = ease.io(prog(t, 41, 41.5)), a = 1 - prog(t, 44.9, 45.3), e1 = lerp(-1.7, 2.45, u);
    ctx.save(); ctx.globalAlpha = a; seg(-1.7, -1.7, e1, e1, px(.06), alpha(C.g0, .16)); seg(-1.7, -1.7, e1, e1, 2, C.g0);
    if (u >= 1) { // left of the line and below the corner tag: the line never runs through it
      const ls = clamp(V.s * .07, 11, 16);
      label('mirror $y = x$', 1.55, 1.55, { kind: 'ui', size: ls, col: C.g0, align: 'right', dx: -(ls * .7 + 8) });
    }
    ctx.restore();
  }
  // k = 4: the curve inflates into a surface and gets three holes punched in
  if (t > 64.4 && t < 68.5 && k) {
    const u = ease.out(prog(t, 64.4, 64.8));
    ctx.save(); ctx.globalAlpha = .9 * u; ctx.beginPath();
    for (let i = 0; i <= 360; i += 3) { const r = FX.rad(4, i * Math.PI / 180) * (1 + .04 * u); ctx.lineTo(X(r * Math.cos(i * Math.PI / 180)), Y(r * Math.sin(i * Math.PI / 180))); }
    ctx.fillStyle = alpha(C.g2, .16); ctx.fill(); ctx.restore();
    [[64.9, -.5], [65.4, 0], [65.9, .5]].forEach(([th, hx]) => {
      if (t < th) return; const hw = .17 * ease.back(prog(t, th, th + .2));
      ctx.lineWidth = 3; ctx.strokeStyle = C.g2;
      ctx.beginPath(); ctx.moveTo(X(hx - hw), Y(-.1)); ctx.quadraticCurveTo(X(hx), Y(-.1 - hw * .8), X(hx + hw), Y(-.1)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(hx - hw * .7), Y(-.14)); ctx.quadraticCurveTo(X(hx), Y(-.1 + hw * .35), X(hx + hw * .7), Y(-.14)); ctx.stroke();
      label(String([64.9, 65.4, 65.9].indexOf(th) + 1), hx, .14, { kind: 'bang', size: clamp(V.s * .14, 16, 34), col: C.g2, a: 1 - prog(t, th + .5, th + .9) });
    });
  }

  // the curve
  if (k !== null) {
    const kc = kColour(k), w = clamp(V.s * .03, 2.6, 6.5);
    const rev = ease.out(prog(t, 6.0, 6.32)), o = {};
    if (rev < 1) { o.a0 = Math.PI / 4 - rev * (Math.PI / 2 + .02); o.a1 = Math.PI / 4 + rev * (Math.PI / 2 + .02); }
    o.glow = k > 2.75 && k < 3.25;
    const wk = w * (t > 76 && t < S.TWIST.i0 ? 1 + .15 * Math.sin(t * 5) : 1);
    if (t <= S.TWIST.i0) curve(k, kc, wk, o);
    else { // 2026: blue spreads out from the impact along the cubic (red outside the disk, blue inside)
      const u = ease.io(prog(t, S.TWIST.i0, S.TWIST.i1)), [ix, iy] = S.TWIST.hit, r = Math.max(1, u * Math.hypot(W, H));
      ctx.save(); ctx.beginPath(); ctx.rect(-W, -H, 3 * W, 3 * H); ctx.arc(X(ix), Y(iy), r, 0, Math.PI * 2); ctx.clip('evenodd'); curve(k, kc, wk, o); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(X(ix), Y(iy), r, 0, Math.PI * 2); ctx.clip(); curve(k, C.g0, wk, o); ctx.restore();
      if (u < 1) { ctx.save(); ctx.globalAlpha = .3 * (1 - u); ctx.strokeStyle = C.g0; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(ix), Y(iy), r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    }
  }
  // k = 2: the wheel's ticks
  if (t > 19 && t < 22.2 && k) {
    const ph = -2.6 * (ease.in(prog(t, 19, 19.6)) * .3 + Math.max(0, Math.min(t, 21.6) - 19.3)) - (t > 21.6 ? .05 * Math.sin((t - 21.6) * 30) * Math.exp(-(t - 21.6) * 6) : 0);
    for (let i = 0; i < 16; i++) { const a = ph + i * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); seg(c * .9, s * .9, c * 1.1, s * 1.1, 2.4, alpha(C.g0, .7)); }
    if (t > 19.3 && t < 21.5) streaks(t, Math.min(1, (t - 19.3) * 3, (21.5 - t) * 3), -1, 7);
  }
  // k = 2: cracks from the small primes
  if (t > 27.3 && t < 32.8) S.RAIN.forEach((r, i) => {
    if (t < r.t) return; const R = rng(i + 11), [cx, cy] = S.circ(r.a), len = .25 + R() * .2, n = 4;
    ctx.beginPath(); ctx.moveTo(X(cx), Y(cy));
    for (let j = 1; j <= n; j++) { const f = j / n * len * ease.out(prog(t, r.t, r.t + .15)), jx = (R() - .5) * .07; ctx.lineTo(X(cx * (1 - f) + jx * -cy), Y(cy * (1 - f) + jx * cx)); }
    ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.stroke();
  });

  // ---- constructions and points per chapter
  const P1 = S.PT.k1, P2 = S.PT.k2, P3 = S.PT.k3, P4 = S.PT.k4, P5 = S.PT.k5;
  if (t > 8.2 && t < 15.8) { // k = 1: the vector O -> Q, carried to P
    const vec = [P1.Q[0] - P1.O[0], P1.Q[1] - P1.O[1]];
    let tail = P1.O, grow = ease.out(prog(t, 8.2, 8.6));
    if (t > 9.2 && t < 10.1) { const Wf = rig(S.evalTrack(S.F, t)); tail = [(Wf.hF[0] + Wf.hB[0]) / 2 - vec[0] * .5, (Wf.hF[1] + Wf.hB[1]) / 2 - vec[1] * .5]; }
    else if (t >= 10.1) { const Wf = rig(S.evalTrack(S.F, 10.1)), h = [(Wf.hF[0] + Wf.hB[0]) / 2 - vec[0] * .5, (Wf.hF[1] + Wf.hB[1]) / 2 - vec[1] * .5]; tail = lerpPt(h, P1.P, ease.in(prog(t, 10.1, 10.25))); }
    const off = t < 9.2 || t >= 10.25 ? .075 : 0;
    arrow(tail[0] + off, tail[1] + off, tail[0] + off + vec[0] * grow, tail[1] + off + vec[1] * grow, clamp(V.s * .022, 2.6, 5), C.ink);
  }
  if (t > 7.3 && t < 15.8) { orb(...P1.O, C.g0, '$O$', 7.3, { dx: -16 }); orb(...P1.P, C.g0, '$P$', 7.6); orb(...P1.Q, C.g0, '$Q$', 7.9); if (t > 10.25) orb(...P1.S, C.g0, '$P+Q$', 10.25, { dx: 30 }); }
  if (t > 10.9 && t < 15.8) { // k = 1: the discrete log puzzle, sliced
    const puzzle = ['$p = 101,\\ P = (7, 95)$', '$nP = (57, 45),\\ n = {?}$'];
    if (t < 11.85) boxLines(puzzle, 1.55, 1.25, { a: prog(t, 10.9, 11.1) });
    else if (t < 12.4) { const u = prog(t, 11.85, 12.4); boxLines(puzzle, 1.55 + u * .4, 1.25 + u * .5, { clip: 1, rot: u * .4, a: 1 - u }); boxLines(puzzle, 1.55 + u * .5, 1.25 - u * .6, { clip: -1, rot: -u * .5, a: 1 - u }); }
    if (t > 11.95) boxLines(['$n = 57 \\cdot 7^{-1} = 57 \\cdot 29$', '$\\equiv 37 \\pmod{101}$'], 1.55, 1.25, { a: prog(t, 11.95, 12.15), border: C.g0 });
  }
  if (t > 22.6 && t < 32.8) { // k = 2: chord PQ, its parallel through O, and P+Q
    const d0 = [P2.Q[0] - P2.P[0], P2.Q[1] - P2.P[1]], dl = Math.hypot(...d0), d = [d0[0] / dl, d0[1] / dl], n = [-d[1], d[0]];
    const cPQ = n[0] * P2.P[0] + n[1] * P2.P[1], cO = n[0] * P2.O[0] + n[1] * P2.O[1];
    seg(P2.P[0] - d[0] * .25, P2.P[1] - d[1] * .25, P2.Q[0] + d[0] * .25, P2.Q[1] + d[1] * .25, 2, alpha(C.ink, .8));
    if (t > 23.4) {
      const c = lerp(cPQ, cO, ease.io(prog(t, 23.4, 24.6)));
      ctx.save(); ctx.setLineDash([7, 6]); seg(n[0] * c - d[0] * 5, n[1] * c - d[1] * 5, n[0] * c + d[0] * 5, n[1] * c + d[1] * 5, 2, C.g0); ctx.restore();
      if (t > 24.6 && t < 25.0) { const sp = lerpPt(P2.O, P2.S, ease.in(prog(t, 24.6, 25))); dot(sp[0], sp[1], 6, C.g0, C.ink, 2); }
    }
  }
  if (t > 22 && t < 32.8) { orb(...P2.O, C.g0, '$O$', 22, { dx: 16, dy: 14 }); orb(...P2.P, C.g0, '$P$', 22.2); orb(...P2.Q, C.g0, '$Q$', 22.4); if (t > 25) orb(...P2.S, C.g0, '$P+Q$', 25, { dx: -34 }); }
  if (t > 36.2 && t < 57) { // k = 3: both arms run into O at infinity
    const a = ease.out(prog(t, 36.2, 36.7));
    ctx.save(); ctx.globalAlpha = a;
    arrow(-2.15, FX.topY(3, -2.15), -2.4, FX.topY(3, -2.15) + .25, C.g1, 2.5); label('to $O$', -1.9, 2.45, { kind: 'ui', size: clamp(V.s * .065, 11, 15), col: C.g1 });
    arrow(1.5, FX.topY(3, 1.5), 1.72, FX.topY(3, 1.5) - .22, C.g1, 2.5); label('to $O$', 2.0, -1.45, { kind: 'ui', size: clamp(V.s * .065, 11, 15), col: C.g1 });
    ctx.restore();
  }
  javelin(39.75, 40.35, P3.P, P3.Q, -1.65, 1.25, 57);
  if (t > 37.8 && t < 57) {
    orb(...P3.P, C.g1, '$P$', 37.8, { dy: 18 }); orb(...P3.Q, C.g1, '$Q$', 37.8, { dy: 18 });
    if (t > 40.35) orb(...P3.R, C.g1, '$R$', 40.35, { a: t > 42.75 ? .35 : 1, dx: 18, dy: 16 });
    if (t > 42.75 && t < 43.8) {
      const u = ease.io(prog(t, 42.75, 43.8)), p = lerpPt(P3.R, P3.S, u);
      for (let j = 1; j < 6; j++) { const q = lerpPt(P3.R, P3.S, Math.max(0, u - j * .03)); dot(q[0], q[1], 6 - j, alpha(C.g1, .5 - j * .08)); }
      dot(p[0], p[1], clamp(V.s * .05, 5, 10), C.g1, C.ink, 2.2);
      if (Math.abs(u - .5) < .06) FX.ring(.0785, .0785, (u - .44) * 4, .25);
    }
    if (t > 43.8) orb(...P3.S, C.g1, '$P+Q=-R$', 43.8, { dx: -70, dy: 10 });
  }
  // k = 3: the Pollard rho walk
  if (t > 49.2 && t < 54) {
    const s1 = S.rhoS(Math.min(t, S.RHO.t1)), a = 1 - prog(t, 53.4, 54);
    ctx.save(); ctx.globalAlpha = a;
    for (let s = 0, i = 0; s < s1; s += .07, i++) { const [x, y] = S.rhoPoint(s); dot(x, y, i % 6 ? 2.2 : 3.6, i % 6 ? alpha(C.g1, .75) : C.ink); }
    if (s1 > S.RHO.tail + 2 * Math.PI * S.RHO.r) label('collision', S.RHO.b[0] + .32, S.RHO.b[1], { kind: 'ui', size: clamp(V.s * .065, 11, 15), col: C.g1 });
    const steps = Math.round(126 * ease.in(prog(t, 49.2, 51.95)));
    boxLines(['steps $\\approx 2^{' + steps + '}$'], S.RHO.c[0], S.RHO.c[1] + S.RHO.r + .28, { border: C.g1 }); // FAMILIES in typeset_tex.py
    ctx.restore();
  }
  // k = 4 and k = 5: the line through P and Q and its extra hits
  if (t > 59.2 && t < 68.5) {
    const d = [P4.Q[0] - P4.P[0], P4.Q[1] - P4.P[1]], dl = Math.hypot(...d);
    javelin(60.05, 60.75, P4.P, P4.Q, P4.P[0] - .35 * d[0] / dl, P4.Q[0] + .35 * d[0] / dl, 68.5);
    orb(...P4.P, C.g2, '$P$', 59.2, { dy: 18 }); orb(...P4.Q, C.g2, '$Q$', 59.2, { dy: 18 });
    if (t > 61.2) ghostPair(P4, 61.2, ['$R_1$', '$R_2$']);
  } else if (t > 59.4 && t < 60.05) javelin(60.05, 60.75, P4.P, P4.Q, -1, 1, 68.5);
  if (t > 70.8 && t < 74.2) {
    javelin(71.3, 71.85, P5.P, P5.Q, -1.45, 1.25, 74.2);
    orb(...P5.P, C.g2, '$P$', 70.8, { dy: 18 }); orb(...P5.Q, C.g2, '$Q$', 70.8, { dy: 18 });
    const r1 = P5.hits.find(h => h.real); if (t > 71.85 && r1) orb(r1.x, r1.y, C.g2, '$R_1$', 71.85, { dy: 18 });
    if (t > 72.1) ghostPair(P5, 72.1, ['$R_2$', '$R_3$']);
  } else if (t > 71.05 && t < 71.3) javelin(71.3, 71.85, P5.P, P5.Q, -1.45, 1.25, 74.2);

  // k = 2 primes raining down; k = 3 primes bouncing off
  S.RAIN.forEach(r => {
    const age = t - (r.t - .4); if (age < 0 || age > .45) return;
    const [hx, hy] = S.circ(r.a), y = lerp(3.0, hy, ease.in(clamp(age / .4, 0, 1)));
    label(r.p, hx, y + .08, { kind: 'bang', size: clamp(V.s * .13, 15, 30), col: C.g0, a: age < .4 ? 1 : 1 - (age - .4) / .05 });
  });
  S.BOUNCE.forEach((b, i) => {
    const age = t - (b.t - .35); if (age < 0 || age > 1.2) return;
    const hy = S.on(3, b.x); let x = b.x, y;
    if (age < .35) y = lerp(3.0, hy, ease.in(age / .35)); else { const u = age - .35, vx = (i % 2 ? 1 : -1) * (.8 + i * .1); x = b.x + vx * u; y = hy + 2.4 * u - 5 * u * u; }
    label(b.p, x, y + .08, { kind: 'bang', size: clamp(V.s * .12, 14, 28), col: C.g0, a: 1 - prog(age, .8, 1.2) });
  });

  equation();

  // genus legend: sphere, torus, three holes, six holes
  if (t > 66.2 && t < 74.4) {
    const a = ease.out(prog(t, 66.2, 66.6)) * (1 - prog(t, 74.2, 74.4)), x = 1.95, lab = s => ({ kind: 'ui', size: clamp(V.s * .06, 11, 15), col: C.ink, a });
    ctx.save(); ctx.globalAlpha = a;
    dot(x, 1.45, px(.2), alpha(C.g0, .15), C.g0, 3); ctx.beginPath(); ctx.ellipse(X(x), Y(1.45), px(.2), px(.06), 0, 0, Math.PI); ctx.strokeStyle = C.g0; ctx.lineWidth = 2; ctx.stroke();
    label('$k = 1, 2$: $g = 0$', x, 1.15, lab()); surface(x, .75, .8, .42, 1, C.g1, 1); label('$k = 3$: $g = 1$', x, .45, lab());
    surface(x, .05, .86, .42, 3, C.g2, 3); label('$k = 4$: $g = 3$', x, -.25, lab());
    if (t > 73) { const hs = Math.floor(prog(t, 73, 73.9) * 6.99); surface(x, -.7, .9, .5, 6, C.g2, hs); label('$k = 5$: $g = 6$', x, -1.05, lab()); }
    ctx.restore();
  }
  // finale flag
  if (t > 76.6 && t < S.TWIST.m1) {
    const u = ease.back(prog(t, 76.6, 76.9)), bx = .22, by = S.on(3, .22);
    seg(bx, by, bx, by + .45 * u, 3, C.ink);
    ctx.beginPath(); ctx.moveTo(X(bx), Y(by + .45 * u)); ctx.lineTo(X(bx + .3 * u + .02 * Math.sin(t * 6)), Y(by + .37 * u)); ctx.lineTo(X(bx), Y(by + .29 * u)); ctx.closePath(); ctx.fillStyle = C.g1; ctx.fill();
    if (u > .9) label('$g = 1$', bx + .12, by + .37, { size: clamp(V.s * .042, 8, 11), col: C.paper, halo: false });
  }

  // 2026: a meteor marked 2^o(b) falls on the cubic
  if (t > S.TWIST.m0 && t < S.TWIST.m1) {
    const u = ease.in(prog(t, S.TWIST.m0, S.TWIST.m1)), [ax, ay] = S.TWIST.from, [hx, hy] = S.TWIST.hit, v = Math.max(0, u - .22);
    const x = lerp(ax, hx, u), y = lerp(ay, hy, u), tx = lerp(ax, hx, v), ty = lerp(ay, hy, v), sz = clamp(V.s * .3, 26, 64);
    ctx.save(); ctx.lineCap = 'round';
    for (const [lw, a] of [[px(.24), .22], [px(.09), .55]]) { ctx.strokeStyle = alpha(C.g0, a); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(tx), Y(ty)); ctx.lineTo(X(x), Y(y)); ctx.stroke(); }
    ctx.restore();
    label('$\\boldsymbol{2^{o(b)}}$', x + sz * .25 / V.s, y + sz * .1 / V.s, { size: sz * .9, col: C.g0 });
  }

  // ---- the fighter
  if (S.visible(t) && t >= 2.1) {
    if (t < 3.3) partialFigure(rig(S.evalTrack(S.F, t)), (t - 2.1) / 1.2);
    else {
      const Wf = fighter(S.F, t);
      if ((t > 11.0 && t < 13.6) || (t > 45.0 && t < 46.8)) sword(Wf, t > 45.9);
      if (t > 52.4 && t < 53.1) label('z z', Wf.head[0] - .1, Wf.head[1] + .18, { kind: 'bang', size: clamp(V.s * .09, 12, 22), col: C.mute });
      if ((t > 63.6 && t < 64.3) || (t > 73.3 && t < 73.9)) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; label('✦', Wf.head[0] + Math.cos(a) * .1, Wf.head[1] + .08 + Math.sin(a) * .03, { kind: 'ui', size: 12, col: C.g1 }); }
    }
  }
  if (t > 45.9 && t < 47) { // the broken blade flies off
    const u = t - 45.9, Wb = rig(S.evalTrack(S.F, 45.9)), h = Wb.hF, d = Wb.handDir, x = h[0] + Math.cos(d) * .18 + 1.1 * u, y = h[1] + Math.sin(d) * .18 + 2.2 * u - 5 * u * u, a = u * 14;
    seg(x - Math.cos(a) * .09, y - Math.sin(a) * .09, x + Math.cos(a) * .09, y + Math.sin(a) * .09, clamp(V.s * .022, 3, 6), C.g0);
    if (u < .5) label('CLANG', -.1, 1.45, { kind: 'bang', size: clamp(V.s * .14, 16, 34), col: C.ink, a: 1 - u * 2 });
  }
  S.CLONES.forEach((tr, i) => {
    const t0 = tr[0].t, t1 = tr[tr.length - 1].t; if (t < t0 || t >= t1) return;
    const Wc = fighter(tr, t, 1);
    if (t - t0 > .3 && t - t0 < .9) label('?', Wc.head[0], Wc.head[1] + .15, { kind: 'bang', size: clamp(V.s * .12, 14, 28), col: C.g2 });
  });
  // 2026: someone in the shadows, for attacks that stay undisclosed (placed in screen space, near the right edge)
  if (t > S.TWIST.s0) {
    const u = ease.out(prog(t, S.TWIST.s0, S.TWIST.s0 + .9)), fl = .82 + .18 * Math.sin(t * 23) * Math.sin(t * 7.3);
    const pose = FX.POSE.stand.slice(), br = Math.sin(t * 2.1); pose[0] += 1.5 * br; pose[2] -= 2 * br; pose[4] += 2 * br;
    const Ws = rig({ x: V.cx + (.86 * W - W / 2) / V.s, g: .95, rot: 0, face: -1, pose, sq: 1 });
    const hx = X(Ws.hip[0]), hy = Y(Ws.hip[1]), R = V.s * .85, grd = ctx.createRadialGradient(hx, hy, 0, hx, hy, R);
    grd.addColorStop(0, alpha(C.ink, .22 * u)); grd.addColorStop(1, alpha(C.ink, 0));
    ctx.save(); ctx.fillStyle = grd; ctx.fillRect(hx - R, hy - R, 2 * R, 2 * R); ctx.restore();
    drawFigure(Ws, C.ink, u * fl);
    ctx.save(); ctx.globalAlpha = u; for (const dx of [-.014, -.04]) dot(Ws.head[0] + dx, Ws.head[1] + .012, clamp(px(.012), 1.3, 3), C.g1); ctx.restore();
    label('?', Ws.head[0], Ws.head[1] + .24, { kind: 'bang', size: clamp(V.s * .13, 14, 30), col: C.ink, a: u });
  }

  // ---- effects
  S.IMP.forEach((e, i) => {
    const age = t - e[0]; if (age < 0 || age > 1.1) return;
    burst(e[1], e[2], age, e[3], col(e[4])); if (!reduce) debris(e[1], e[2], age, i * 31 + 7, col(e[4]), Math.round(e[3] * 34), 1.4 + e[3] * 3);
  });
  if (!reduce) S.SPEED.forEach(([a, b]) => { if (t > a && t < b + .1) speedLines(t, X(S.SLOT[0]), Y(S.SLOT[1]), Math.min(1, (t - a) * 5, (b + .1 - t) * 10), Math.round(a * 10)); });

  // summary lines (finale), in screen space: stacked above the caption, left of the cubic's lower branch.
  // Short texts when the long ones do not fit, then the font shrinks to fit (never below 9 px).
  if (t >= S.SUMMARY[0][0] && t < 84.5) {
    const fade = 1 - prog(t, 84.2, 84.5), x0 = 14, room = X(.9) - 8 - x0 - 16, capH = clamp(W / 50, 11, 16) * 2.1;
    let fs = clamp(W / 58, 11, 17);
    const widest = j => Math.max(...S.SUMMARY.map(r => textWidth(ctx, r[j], fs)));
    const j = widest(2) <= room ? 2 : 3;
    fs = Math.max(9, Math.min(fs, fs * room / widest(j)));
    S.SUMMARY.forEach((r, i) => {
      if (t < r[0]) return;
      const u = ease.out(prog(t, r[0], r[0] + .35)), sx = x0 - (1 - u) * 30, sy = H - capH - 22 - (S.SUMMARY.length - 1 - i) * fs * 1.9;
      ctx.save(); ctx.globalAlpha = u * fade; ctx.fillStyle = col(r[1]); ctx.beginPath(); ctx.arc(sx + 5, sy, clamp(fs * .32, 3, 6), 0, Math.PI * 2); ctx.fill(); ctx.restore();
      label(r[j], sx + 16, sy, { kind: 'ui', align: 'left', size: fs, a: u * fade, sx: false });
    });
  }
  // stamps and captions in screen space
  S.STAMPS.forEach(([t0, t1, s, c, fx, fy, r, f]) => stamp(s, fx * W, fy * H, t - t0, t1 - t0, col(c), r, clamp(H * .12, 26, 86) * f * Math.min(1, W / 620)));
  const cap = S.CAP.find(([a, b]) => t >= a && t < b);
  if (cap) {
    let size = clamp(W / 50, 11, 16);
    const u = clamp((t - cap[0]) / .18, 0, 1) * clamp((cap[1] - t) / .18, 0, 1), tw = textWidth(ctx, cap[2], size);
    if (tw > W - 20 - size * 1.4) size *= (W - 20 - size * 1.4) / tw;            // shrink to fit narrow stages
    const ms = cap[2].split('$').filter((_, i) => i % 2).map(m => texBox(m)).filter(Boolean);
    const up = Math.max(size * .75, ...ms.map(f => f[1] * size * FX.TEXS / 1000)), dn = Math.max(size * .25, ...ms.map(f => f[2] * size * FX.TEXS / 1000));
    const bw = Math.min(textWidth(ctx, cap[2], size) + size * 1.4, W - 20), bh = Math.max(size * 2.1, up + dn + size * .9);
    ctx.save(); ctx.globalAlpha = u;
    ctx.fillStyle = alpha(C.paper, .94); ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(10, H - bh - 10, bw, bh, 6); ctx.fill(); ctx.stroke();
    rich(ctx, cap[2], 10 + size * .7, H - 10 - bh / 2 + (up - dn) / 2, size, { align: 'left', base: 'alphabetic', halo: false });
    ctx.restore();
  }
  const kk = k === null ? 0 : Math.round(k);
  if (kk) {
    const size = clamp(W / 52, 11, 15);
    rich(ctx, CORNER[kk], W - 12, 12 + size * .6, size, { align: 'right', col: kColour(kk), halo: Math.max(2, size * .3) });
  }
  if (inv) invert();
}
const CORNER = ['', '$k = 1$, genus $0$', '$k = 2$, genus $0$', '$k = 3$, genus $1$', '$k = 4$, genus $3$', '$k = 5$, genus $6$'];
function ghostPair(PTk, t0, labs) {
  PTk.hits.filter(h => !h.real).slice(0, 1).forEach(h => {
    const d = [PTk.Q[0] - PTk.P[0], PTk.Q[1] - PTk.P[1]], dl = Math.hypot(...d), n = [-d[1] / dl, d[0] / dl], off = .24 * ease.out(prog(t, t0, t0 + .4));
    ctx.save(); ctx.setLineDash([3, 5]); seg(h.x + n[0] * off, h.y + n[1] * off, h.x - n[0] * off, h.y - n[1] * off, 1.5, alpha(V.C.g2, .7)); ctx.restore();
    dot(h.x, h.y, 3, V.C.g2);
    ghost(h.x + n[0] * off, h.y + n[1] * off, labs[0], t0, 0); ghost(h.x - n[0] * off, h.y - n[1] * off, labs[1], t0, 2);
  });
}

/* ---------- the fact card, controls and clock */
const card = document.getElementById('card'), chips = document.getElementById('chips'), range = document.getElementById('time'),
  clock = document.getElementById('clock'), playB = document.getElementById('play'), speedB = document.getElementById('speed');
let shown = '';
function syncUI() {
  const ch = S.chapterAt(t);
  if (ch.id !== shown) {
    shown = ch.id; const d = CARD[ch.id];
    card.style.setProperty('--c', d.c);
    card.innerHTML = TX.html(`<div class="k">${d.k}</div><span class="tag">${d.tag}</span><dl>${d.rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><div class="verdict">${d.v}</div><p class="note">${d.note}</p>`);
    chips.querySelectorAll('.chip').forEach(b => { const on = b.dataset.id === ch.id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    const b = chips.querySelector(`[data-id="${ch.id}"]`), cr = chips.getBoundingClientRect(), br = b.getBoundingClientRect(); // keep the active chip in view
    chips.scrollBy({ left: br.left + br.width / 2 - (cr.left + cr.width / 2), behavior: playing && !reduce ? 'smooth' : 'auto' });
  }
  range.value = t.toFixed(2);
  clock.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
}
chips.innerHTML = S.CH.map(c => `<button class="chip" role="tab" data-id="${c.id}">${TX.html(CARD[c.id].chip)}</button>`).join('');
const setPlay = p => { playing = p; playB.textContent = p ? 'Pause' : (t >= END ? 'Replay' : 'Play'); playB.setAttribute('aria-pressed', p); playB.setAttribute('aria-label', playB.textContent); };
const seek = v => { t = clamp(v, 0, END); syncUI(); };
chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const c = S.CH.find(h => h.id === b.dataset.id); seek(c.t); if (location.hash !== '#' + c.id) location.hash = c.id; if (!reduce) setPlay(true); });
playB.addEventListener('click', () => { if (t >= END) seek(0); setPlay(!playing); });
speedB.addEventListener('click', () => { speed = speed === 1 ? .5 : speed === .5 ? .25 : 1; speedB.textContent = speed === 1 ? '1×' : speed === .5 ? '½×' : '¼×'; });
range.max = END; range.addEventListener('input', () => seek(+range.value));
stage.tabIndex = 0;
stage.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); setPlay(!playing); } else if (e.key === 'ArrowRight') seek(t + 2); else if (e.key === 'ArrowLeft') seek(t - 2); });
stage.addEventListener('click', () => setPlay(!playing));
const fromHash = () => { const c = S.CH.find(h => '#' + h.id === location.hash); if (c && Math.abs(t - c.t) > .5) seek(c.t); };
addEventListener('hashchange', fromHash); fromHash();

function size() {
  const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const ro = new ResizeObserver(size); ro.observe(stage);
const io = new IntersectionObserver(es => { onScreen = es[0].isIntersecting; }); io.observe(stage);
const recolour = () => FX.readColours(stage);
const mo = new MutationObserver(recolour); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolour);
recolour(); size(); setPlay(playing); syncUI();
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (playing && onScreen) { t += dt * speed; if (t >= END) { t = END; setPlay(false); } syncUI(); }
  if (onScreen) { try { frame(); } catch (err) { console.error(err); } }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
if (document.fonts) document.fonts.load('40px Bangers').then(() => {}, () => {});
window.__stage = { seek: v => { seek(v); frame(); }, get t() { return t; } };
}
