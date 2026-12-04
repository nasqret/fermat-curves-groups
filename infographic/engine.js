/* engine.js: drawing engine for the Fermat curve fight. No dependencies.
   Every function draws the state at time t, so the timeline can be scrubbed freely. */
'use strict';
window.FX = (() => {
const TAU = Math.PI * 2, D = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, u) => a + (b - a) * u;
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ease = {
  lin: u => u,
  io: u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2,
  out: u => 1 - (1 - u) ** 3,
  in: u => u * u * u,
  back: u => { const c = 1.70158; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; },
  elastic: u => u <= 0 ? 0 : u >= 1 ? 1 : 2 ** (-10 * u) * Math.sin((u * 10 - .75) * TAU / 3) + 1
};
function rng(seed) { let s = (seed * 9301 + 49297) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }

/* ---------- the curves. Real locus of x^k + y^k = 1 in polar form r(theta).
   For non-integer k the shape interpolates between the even type |x|^k+|y|^k=1 and the odd type
   sgn(x)|x|^k+sgn(y)|y|^k=1: only for the eye, every integer k is exact. */
function gk(v, k) { const a = Math.abs(v) ** k, we = Math.cos(Math.PI * k / 2) ** 2; return a * (we + (1 - we) * Math.sign(v)); }
function rad(k, th) { const S = gk(Math.cos(th), k) + gk(Math.sin(th), k); return S > 1e-12 ? S ** (-1 / k) : Infinity; }
const rroot = (v, n) => Math.sign(v) * Math.abs(v) ** (1 / n);
function topY(k, x) { if (k % 2) return rroot(1 - x ** k, k); const v = 1 - Math.abs(x) ** k; return v >= 0 ? v ** (1 / k) : 0; }

/* ---------- view: world units, y up. Base frame shows x in [-2.65, 2.65], y in [-1.72, 2.62]. */
const V = { W: 1, H: 1, s: 1, cx: 0, cy: .45, ctx: null, C: {} };
function setView(W, H, cam) { V.W = W; V.H = H; V.s = Math.min(W / 5.3, H / 4.35) * cam.z; V.cx = cam.x; V.cy = cam.y; }
const X = x => V.W / 2 + (x - V.cx) * V.s;
const Y = y => V.H / 2 - (y - V.cy) * V.s;
const px = u => u * V.s;

function readColours(el) {
  const probe = document.createElement('span');
  el.appendChild(probe);
  for (const n of ['bg', 'paper', 'grid', 'grid2', 'ink', 'mute', 'g0', 'g1', 'g2', 'panel']) {
    probe.style.color = `var(--${n})`;
    V.C[n] = getComputedStyle(probe).color;
  }
  probe.remove();
}
function alpha(col, a) { const m = col.match(/[\d.]+/g); return m ? `rgba(${m[0]},${m[1]},${m[2]},${a})` : col; }
function kColour(k) {
  const C = V.C;
  if (k < 2.5) return C.g0;
  if (k < 3.5) return C.g1;
  return C.g2;
}

/* ---------- primitives */
function seg(x1, y1, x2, y2, w, col) { const c = V.ctx; c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(X(x2), Y(y2)); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function dot(x, y, r, fill, stroke, w) { const c = V.ctx; c.beginPath(); c.arc(X(x), Y(y), r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = w || 2; c.strokeStyle = stroke; c.stroke(); } }
function font(size, kind) {
  if (kind === 'bang') return `${size}px Bangers, Impact, sans-serif`;
  if (kind === 'math') return `italic ${size}px KaTeX_Math, "Latin Modern Math", serif`; // only if a formula is missing
  return `600 ${size}px Inter, system-ui, sans-serif`;
}

/* ---------- mathematics: LaTeX typeset every formula at build time (texpaths.js, `make tex`); drawn as outlines.
   Strings mix text and $...$ formulas; a formula's em is TEXS times the text size, as KaTeX sets it on the page. */
const TEXS = 1.21, glyphs = [], missing = new Set();
const glyph = i => glyphs[i] || (glyphs[i] = new Path2D(window.TEXP.g[i]));
function texBox(s) {
  const f = window.TEXP && window.TEXP.f[s];
  if (!f && !missing.has(s)) { missing.add(s); console.warn(`texpaths.js has no formula ${s}: run make tex`); }
  return f;
}
// one formula, em = size px, baseline-left at (x, y); o: col, halo (px), haloCol, skip (tag to leave out)
function tex(c, s, x, y, size, o = {}) {
  const f = texBox(s);
  if (!f) { c.save(); c.font = font(size, 'math'); c.fillStyle = o.col || V.C.ink; c.fillText(s, x, y); c.restore(); return; }
  const k = size / 1000;
  c.save(); c.translate(x, y); c.scale(k, k);
  const each = (g, r) => {
    for (const [gi, gx, gy, tag] of f[3]) if (tag !== o.skip) { c.translate(gx, gy); g(glyph(gi)); c.translate(-gx, -gy); }
    for (const q of f[4]) r(q);
  };
  if (o.halo) {
    c.lineJoin = 'round'; c.lineWidth = 2 * o.halo / k; c.strokeStyle = o.haloCol || V.C.paper;
    each(p => c.stroke(p), q => c.strokeRect(...q));
  }
  c.fillStyle = o.col || V.C.ink;
  each(p => c.fill(p), q => c.fillRect(...q));
  c.restore();
}
// split "text $math$ text" into measured runs
function runs(c, str, size, kind) {
  const out = []; let w = 0;
  c.save(); c.font = font(size, kind);
  str.split('$').forEach((p, i) => {
    if (!p) return;
    if (i % 2) { const f = texBox(p), ms = size * TEXS, pw = f ? f[0] * ms / 1000 : c.measureText(p).width; out.push({ m: p, w: pw, ms, f }); w += pw; }
    else { const m = c.measureText(p); out.push({ t: p, w: m.width, mid: m.fontBoundingBoxAscent !== undefined ? (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 : size * .36 }); w += m.width; }
  });
  c.restore();
  return { out, w };
}
const textWidth = (c, str, size, kind = 'ui') => runs(c, str, size, kind).w;
// draw mixed text at (x, y) in px; o: align (left | center | right), base ('middle' | 'alphabetic'), kind, col, halo
function rich(c, str, x, y, size, o = {}) {
  const kind = o.kind || 'ui', { out, w } = runs(c, str, size, kind), col = o.col || V.C.ink;
  let bx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, by = y;
  if ((o.base || 'middle') === 'middle') {
    const t = out.find(r => r.t && r.t.trim()), m = out.find(r => r.m && r.f);
    by += t ? t.mid : m ? (m.f[1] - m.f[2]) / 2 * m.ms / 1000 : size * .36;
  }
  c.save(); c.font = font(size, kind); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const halo = o.halo === false ? 0 : o.halo ?? Math.max(1.5, size * .11);
  for (const r of out) {
    if (r.m) tex(c, r.m, bx, by, r.ms, { col, halo, haloCol: o.haloCol });
    else {
      if (halo) { c.lineWidth = 2 * halo; c.strokeStyle = o.haloCol || V.C.paper; c.strokeText(r.t, bx, by); }
      c.fillStyle = col; c.fillText(r.t, bx, by);
    }
    bx += r.w;
  }
  c.restore();
  return w;
}
// a label at world point (x, y), or at screen px with sx: false; dx, dy shift it in px
function label(str, x, y, o = {}) {
  const c = V.ctx, size = o.size || clamp(V.s * .075, 12, 20);
  c.save(); c.globalAlpha = o.a ?? 1;
  const sx = (o.sx ?? true) ? X(x) : x, sy = (o.sx ?? true) ? Y(y) : y;
  rich(c, str, sx + (o.dx || 0), sy + (o.dy || 0), size, { kind: o.kind, align: o.align || 'center', col: o.col, halo: o.halo === false ? false : Math.max(1.5, size * .11) });
  c.restore();
}
function arrow(x1, y1, x2, y2, col, w) {
  seg(x1, y1, x2, y2, w, col);
  const a = Math.atan2(Y(y2) - Y(y1), X(x2) - X(x1)), L = Math.max(10, w * 3.4), c = V.ctx;
  c.beginPath(); c.moveTo(X(x2), Y(y2));
  c.lineTo(X(x2) - L * Math.cos(a - .42), Y(y2) - L * Math.sin(a - .42));
  c.lineTo(X(x2) - L * Math.cos(a + .42), Y(y2) - L * Math.sin(a + .42));
  c.closePath(); c.fillStyle = col; c.fill();
}

/* ---------- graph paper and axes */
function paper(t, axesU) {
  const c = V.ctx, C = V.C;
  c.fillStyle = C.paper; c.fillRect(0, 0, V.W, V.H);
  const x0 = V.cx - V.W / 2 / V.s, x1 = V.cx + V.W / 2 / V.s, y0 = V.cy - V.H / 2 / V.s, y1 = V.cy + V.H / 2 / V.s;
  c.lineWidth = 1;
  for (let g = Math.floor(x0 * 5); g <= x1 * 5; g++) { c.strokeStyle = g % 5 ? C.grid : C.grid2; c.beginPath(); c.moveTo(X(g / 5), 0); c.lineTo(X(g / 5), V.H); c.stroke(); }
  for (let g = Math.floor(y0 * 5); g <= y1 * 5; g++) { c.strokeStyle = g % 5 ? C.grid : C.grid2; c.beginPath(); c.moveTo(0, Y(g / 5)); c.lineTo(V.W, Y(g / 5)); c.stroke(); }
  if (axesU > 0) {
    const ax = lerp(x0, x1, axesU), ay = lerp(y0, y1, axesU);
    seg(x0, 0, ax, 0, 1.6, alpha(C.ink, .55)); seg(0, y0, 0, ay, 1.6, alpha(C.ink, .55));
  }
}

/* ---------- curve stroke; a0/a1 restrict the polar angle for draw-on effects */
function curve(k, col, w, o = {}) {
  const c = V.ctx, N = 1100, R = 60, a0 = o.a0 ?? -Math.PI, a1 = o.a1 ?? Math.PI;
  c.beginPath(); let pen = false;
  for (let i = 0; i <= N; i++) {
    const th = a0 + (a1 - a0) * i / N, r = rad(k, th);
    if (r < R) { const sx = X(r * Math.cos(th)), sy = Y(r * Math.sin(th)); if (pen) c.lineTo(sx, sy); else c.moveTo(sx, sy); pen = true; } else pen = false;
  }
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.glow) { c.lineWidth = w * 4.2; c.strokeStyle = alpha(col, .16); c.stroke(); }
  c.lineWidth = w; c.strokeStyle = col; c.setLineDash(o.dash || []); c.stroke(); c.setLineDash([]);
}

/* ---------- the fighter: an original stick figure with a scarf.
   Pose = [lean, head, upperArmBack, foreArmBack, upperArmFront, foreArmFront, thighB, shinB, thighF, shinF] in degrees;
   limb angles are absolute, 0 = pointing down, positive = rotated toward the facing direction. */
const L = { head: .058, neck: .02, torso: .16, ua: .098, fa: .098, th: .114, sh: .114 };
const POSE = {
  stand: [0, 0, -14, -8, 14, 10, -7, -7, 7, 7],
  ready: [8, 5, -30, 40, 35, 95, -18, -22, 22, 8],
  crouch: [28, -12, -40, 10, 40, 70, 62, -25, 88, -12],
  air: [10, 10, -120, -150, 150, 175, 40, -35, 75, -10],
  tuck: [35, 20, 60, 120, 80, 140, 110, 0, 130, 10],
  upper: [-12, 28, -45, 35, 172, 178, -25, -45, 35, 5],
  windup: [-6, 0, 70, 110, -50, 70, -18, -18, 22, 12],
  punch: [18, 0, -35, 60, 92, 92, -35, -35, 42, 2],
  kickwind: [12, 0, -55, -10, 55, 85, 0, 0, -55, -115],
  kick: [-28, 10, 70, 95, -45, -15, -4, -4, 105, 102],
  throwwind: [-16, 6, 70, 82, -100, -150, -28, -28, 26, 16],
  throwrel: [26, -5, -40, -20, 125, 105, -38, -38, 38, 20],
  summon: [-6, 18, 158, 172, 162, 176, -12, -12, 12, 12],
  point: [2, 0, -12, -6, 90, 92, -7, -7, 7, 7],
  think: [6, 12, -12, 25, 25, 155, -7, -7, 7, 7],
  shrug: [0, 16, -25, -95, 25, 95, -8, -8, 8, 8],
  push: [22, -4, 80, 90, 85, 92, -35, -35, 38, 10],
  flung: [0, 30, -125, -160, 125, 160, -40, -70, 40, 75],
  lie: [0, 0, 25, 35, -20, -5, 0, 0, 4, 4],
  land: [24, -10, -70, -100, 80, 105, 60, -22, 82, -10],
  victory: [-6, 22, -30, 25, 168, 176, -14, -14, 14, 14],
  slash: [28, -6, -40, -30, 112, 122, -32, -32, 46, 12],
  swordup: [-6, 10, 150, 205, 150, 205, -20, -20, 22, 12],
  recoil: [-30, 25, -70, -120, -30, 20, -25, -45, 20, 40],
  hold: [10, 0, 60, 90, 62, 92, -8, -8, 8, 8],
  carry: [12, 0, 40, 120, 45, 125, -20, -10, 30, 10],
  dizzy: [-8, -20, -20, -10, 20, 10, -10, -10, 10, 10]
};
function hipH(p) { return Math.max(L.th * Math.cos(p[6] * D) + L.sh * Math.cos(p[7] * D), L.th * Math.cos(p[8] * D) + L.sh * Math.cos(p[9] * D), .07); }
function runPose(ph) {
  // thigh swings +-42 deg; the knee folds while the leg swings forward, straightens while it pushes
  const leg = q => { const th = 42 * Math.sin(q); return [th, th - 14 - 78 * Math.max(0, Math.cos(q))]; };
  const arm = q => { const ua = 48 * Math.sin(q); return [ua, ua + 82]; };
  const [tb, sb] = leg(ph), [tf, sf] = leg(ph + Math.PI), [ub, fb] = arm(ph + Math.PI), [uf, ff] = arm(ph);
  return [16, -4, ub, fb, uf, ff, tb, sb, tf, sf];
}
// world coordinates of all joints for a state {x, g (ground y), rot, face, pose, sq}
function rig(st) {
  const f = st.face || 1, p = st.pose, r = (st.rot || 0) * D, sq = st.sq || 1;
  const h = hipH(p) + (st.lift || 0);
  const dir = a => [f * Math.sin(a * D), -Math.cos(a * D)];
  const up = [f * Math.sin(p[0] * D), Math.cos(p[0] * D)];
  const J = {};
  J.hip = [0, h];
  J.neck = [up[0] * L.torso, h + up[1] * L.torso];
  const ha = (p[0] + p[1]) * D, hr = L.neck + L.head;
  J.head = [J.neck[0] + f * Math.sin(ha) * hr, J.neck[1] + Math.cos(ha) * hr];
  const sh = [J.neck[0] - up[0] * .014, J.neck[1] - up[1] * .014];
  const limb = (o, a1, a2, l1, l2) => { const d1 = dir(a1), m = [o[0] + d1[0] * l1, o[1] + d1[1] * l1], d2 = dir(a2); return [m, [m[0] + d2[0] * l2, m[1] + d2[1] * l2]]; };
  [J.eB, J.hB] = limb(sh, p[2], p[3], L.ua, L.fa);
  [J.eF, J.hF] = limb(sh, p[4], p[5], L.ua, L.fa);
  [J.kB, J.fB] = limb(J.hip, p[6], p[7], L.th, L.sh);
  [J.kF, J.fF] = limb(J.hip, p[8], p[9], L.th, L.sh);
  J.sh = sh;
  const cr = Math.cos(r), sr = Math.sin(r), W = {};
  for (const k in J) {
    let [x, y] = J[k];
    y = y * sq; x = x / Math.sqrt(sq);
    const dx = x, dy = y - h * sq;
    W[k] = [st.x + dx * cr - dy * sr, st.g + h * sq + dx * sr + dy * cr];
  }
  W.face = f; W.handDir = Math.atan2(W.hF[1] - W.eF[1], W.hF[0] - W.eF[0]);
  return W;
}
function drawFigure(W, col, a = 1, scarf) {
  const c = V.ctx, lw = clamp(V.s * .021, 2.6, 6.5);
  c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  if (scarf) drawScarf(scarf, W);
  c.strokeStyle = col; c.lineWidth = lw;
  const path = pts => { c.beginPath(); c.moveTo(X(pts[0][0]), Y(pts[0][1])); for (const q of pts.slice(1)) c.lineTo(X(q[0]), Y(q[1])); c.stroke(); };
  path([W.sh, W.eB, W.hB]); path([W.hip, W.kB, W.fB]);
  path([W.hip, W.neck]); path([W.hip, W.kF, W.fF]); path([W.sh, W.eF, W.hF]);
  dot(W.head[0], W.head[1], px(L.head), col);
  c.restore();
}
function drawScarf(nodes, W) {
  const c = V.ctx, n = nodes.length;
  c.fillStyle = V.C.g1;
  c.beginPath();
  const base = [W.neck[0], W.neck[1] - .006];
  const pts = [base, ...nodes];
  const wid = i => px(.019) * (1 - i / (n + 1.5));
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(Y(b[1]) - Y(a[1])), ny = X(b[0]) - X(a[0]); const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
    left.push([X(pts[i][0]) + nx * wid(i), Y(pts[i][1]) + ny * wid(i)]); right.push([X(pts[i][0]) - nx * wid(i), Y(pts[i][1]) - ny * wid(i)]);
  }
  c.moveTo(left[0][0], left[0][1]); for (const q of left) c.lineTo(q[0], q[1]); for (const q of right.reverse()) c.lineTo(q[0], q[1]);
  c.closePath(); c.fill();
}

/* ---------- effects */
function burst(x, y, age, size, col) {
  if (age < 0 || age > .32) return;
  const c = V.ctx, u = age / .32, R = px(size) * (0.5 + ease.out(u) * .9), n = 12, rnd = rng(Math.round(x * 997 + y * 131));
  c.save(); c.globalAlpha = 1 - u * u; c.translate(X(x), Y(y));
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? R * .38 : R * (.7 + rnd() * .5); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2.5; c.strokeStyle = V.C.ink; c.stroke();
  c.restore();
  ring(x, y, age, size * 1.3);
}
function ring(x, y, age, size) {
  if (age < 0 || age > .45) return;
  const c = V.ctx, u = age / .45;
  c.beginPath(); c.arc(X(x), Y(y), px(size) * (.3 + u * 1.3), 0, TAU); c.lineWidth = 5 * (1 - u) + .5; c.strokeStyle = alpha(V.C.ink, 1 - u); c.stroke();
}
function debris(x, y, age, seed, col, n = 12, spd = 2.2) {
  if (age < 0 || age > 1.1) return;
  const c = V.ctx, r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, v = spd * (.4 + r()), vx = Math.cos(a) * v, vy = Math.sin(a) * v + 1.2;
    const xx = x + vx * age, yy = y + vy * age - 4.5 * age * age, rot = r() * 6 + age * 9 * (r() - .5);
    c.save(); c.translate(X(xx), Y(yy)); c.rotate(rot); c.globalAlpha = clamp(1.3 - age * 1.2, 0, 1);
    c.fillStyle = i % 3 ? V.C.ink : col; const s = px(.012 + r() * .02); c.fillRect(-s, -s / 3, s * 2, s * .66);
    c.restore();
  }
}
function speedLines(t, fx, fy, a, seed) {
  if (a <= 0) return;
  const c = V.ctx, r = rng(seed), n = 34, R0 = Math.min(V.W, V.H) * .28, R1 = Math.hypot(V.W, V.H);
  c.save(); c.globalAlpha = a * .55; c.strokeStyle = V.C.ink;
  for (let i = 0; i < n; i++) {
    const ang = r() * TAU, off = (t * 3 + r()) % 1, r0 = R0 + off * R0 * .8;
    c.lineWidth = 1 + r() * 2.5; c.beginPath();
    c.moveTo(fx + Math.cos(ang) * r0, fy + Math.sin(ang) * r0); c.lineTo(fx + Math.cos(ang) * R1, fy + Math.sin(ang) * R1); c.stroke();
  }
  c.restore();
}
function streaks(t, a, dir, seed) {
  if (a <= 0) return;
  const c = V.ctx, r = rng(seed);
  c.save(); c.globalAlpha = a * .45; c.strokeStyle = V.C.ink;
  for (let i = 0; i < 18; i++) {
    const y = r() * V.H, len = V.W * (.12 + r() * .25), x = ((r() * V.W - t * V.W * 2.2 * dir) % (V.W * 1.3) + V.W * 1.3) % (V.W * 1.3) - V.W * .15;
    c.lineWidth = 1 + r() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * dir, y); c.stroke();
  }
  c.restore();
}
function stamp(text, cx, cy, age, dur, col, rot = -6, size) {
  if (age < 0 || age > dur) return;
  const c = V.ctx, S = size || clamp(V.H * .12, 26, 86);
  const sc = age < .22 ? lerp(2.6, 1, ease.back(age / .22)) : 1, fade = clamp((dur - age) / .25, 0, 1);
  c.save(); c.translate(cx, cy); c.rotate(rot * D); c.scale(sc, sc); c.globalAlpha = fade;
  c.font = font(S, 'bang'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = S * .2; c.strokeStyle = V.C.ink; c.strokeText(text, 0, 0);
  c.lineWidth = S * .08; c.strokeStyle = V.C.paper; c.strokeText(text, 0, 0);
  c.fillStyle = col; c.fillText(text, 0, 0);
  c.restore();
}
function invert() {
  const c = V.ctx; c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, V.W, V.H); c.restore();
}
// a closed surface of genus g drawn as a blob with g "smile" holes; used to show genus as holes
function surface(cx, cy, w, h, g, col, holesShown, a = 1) {
  const c = V.ctx;
  c.save(); c.globalAlpha = a;
  c.beginPath(); c.ellipse(X(cx), Y(cy), px(w / 2), px(h / 2), 0, 0, TAU);
  c.fillStyle = alpha(col, .14); c.fill(); c.lineWidth = 3; c.strokeStyle = col; c.stroke();
  const n = Math.min(g, holesShown);
  for (let i = 0; i < n; i++) {
    const cols = g > 3 ? Math.ceil(g / 2) : g, row = g > 3 ? Math.floor(i / cols) : 0, ci = g > 3 ? i % cols : i;
    const rows = g > 3 ? 2 : 1;
    const hx = cx + (ci - (cols - 1) / 2) * (w * .78 / cols), hy = cy + (row - (rows - 1) / 2) * h * .36;
    const hw = Math.min(w * .6 / cols, h * .5) * .5;
    c.beginPath(); c.moveTo(X(hx - hw), Y(hy + .01)); c.quadraticCurveTo(X(hx), Y(hy - hw * .7), X(hx + hw), Y(hy + .01));
    c.lineWidth = 3; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.moveTo(X(hx - hw * .7), Y(hy - hw * .2)); c.quadraticCurveTo(X(hx), Y(hy + hw * .35), X(hx + hw * .7), Y(hy - hw * .2)); c.stroke();
  }
  c.restore();
}

return { TAU, D, clamp, lerp, prog, ease, rng, gk, rad, rroot, topY, V, setView, X, Y, px, readColours, alpha, kColour,
  seg, dot, label, arrow, paper, curve, L, POSE, hipH, runPose, rig, drawFigure, burst, ring, debris, speedLines, streaks, stamp, invert, surface, font,
  TEXS, glyph, texBox, tex, rich, textWidth, missing };
})();
