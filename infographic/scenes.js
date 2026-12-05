/* scenes.js: the choreography. Keyframes for the fighter, props, events and captions, all indexed by time (s). */
'use strict';
window.SC = (() => {
const { POSE, ease, lerp, clamp, topY, hipH, runPose } = FX;
const END = 96;
const on = (k, x) => topY(k, x);
const rad = a => a * Math.PI / 180;
const CH = [
  { id: 'open', t: 0, sw: 0 }, { id: 'k1', t: 5.1, sw: 5.75 }, { id: 'k2', t: 15.2, sw: 15.8 }, { id: 'k3', t: 32.2, sw: 32.8 },
  { id: 'k4', t: 56.3, sw: 57 }, { id: 'k5', t: 67.9, sw: 68.5 }, { id: 'finale', t: 73.6, sw: 74.2 }, { id: 'twist', t: 83.9, sw: 84.4 }
];
Object.assign(POSE, {
  slashdn: [30, -10, -40, -30, 80, 55, -32, -32, 46, 12],
  pointdn: [0, -15, -12, -6, 48, 46, -7, -7, 7, 7],
  look: [-10, 30, -20, -10, 20, 10, -7, -7, 7, 7],
  shakeL: [0, -25, -14, -8, 14, 10, -7, -7, 7, 7],
  shakeR: [0, 25, -14, -8, 14, 10, -7, -7, 7, 7],
  stumble: [45, -10, 60, 90, 70, 100, -40, -40, 50, 10]
});

/* ---------- verified geometry (FACTS.md, scripts) */
const sq4 = a => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), r = (c ** 4 + s ** 4) ** -.25; return [r * c, r * s]; };
const circ = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const PT = {
  k1: { O: [0, 1], P: [.45, .55], Q: [.85, .15], S: [1.3, -.3] },
  k2: { O: [1, 0], P: circ(35), Q: circ(75), S: circ(110) },
  k3: { P: [-.15, 1.0011], Q: [.95, .5225], R: [-1.3793, 1.536], S: [1.536, -1.3793] },
  k4: { P: sq4(208), Q: sq4(322) },
  k5: { P: [-1.2, 1.2839], Q: [-.45, 1.0037] }
};
/* complex roots of x^k + (c + m x)^k = 1 on the line PQ (Durand-Kerner) */
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-300; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
function lineHits(k, P, Q) {
  const m = (Q[1] - P[1]) / (Q[0] - P[0]), c = P[1] - m * P[0], co = new Array(k + 1).fill(0);
  const binom = (n, r) => { let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return v; };
  co[k] += 1; for (let i = 0; i <= k; i++) co[i] += binom(k, i) * m ** i * c ** (k - i); co[0] -= 1;
  const a = co.map(v => v / co[k]);
  let z = Array.from({ length: k }, (_, i) => { let w = [1, 0]; for (let j = 0; j < i; j++) w = cm(w, [.4, .9]); return w; });
  for (let it = 0; it < 400; it++) z = z.map((zi, i) => {
    let num = [0, 0]; for (let j = k; j >= 0; j--) num = [cm(num, zi)[0] + a[j], cm(num, zi)[1]];
    let den = [1, 0]; z.forEach((zj, j) => { if (j !== i) den = cm(den, [zi[0] - zj[0], zi[1] - zj[1]]); });
    const q = cd(num, den); return [zi[0] - q[0], zi[1] - q[1]];
  });
  return z.filter(r => Math.abs(r[0] - P[0]) > 2e-3 && Math.abs(r[0] - Q[0]) > 2e-3 || Math.abs(r[1]) > 1e-6)
    .map(r => ({ x: r[0], y: c + m * r[0], im: r[1], real: Math.abs(r[1]) < 1e-7 }));
}
PT.k4.hits = lineHits(4, PT.k4.P, PT.k4.Q);
PT.k5.hits = lineHits(5, PT.k5.P, PT.k5.Q);

/* ---------- the curve exponent over time; morphs use an elastic ease so the curve wobbles like jelly */
const MORPH = [[15.8, 17.3, 1, 2, 'elastic'], [32.8, 34.6, 2, 3, 'elastic'], [57, 58.5, 3, 4, 'elastic'], [68.5, 69.8, 4, 5, 'elastic'], [74.2, 75.9, 5, 3, 'io']];
function kAt(t) {
  if (t < 6) return null;
  let k = 1;
  for (const [a, b, k0, k1, e] of MORPH) { if (t >= b) k = k1; else if (t >= a) return lerp(k0, k1, ease[e]((t - a) / (b - a))); }
  return k;
}
/* the digit shown in the equation's exponent slot: [time, from, to] rolls */
const ROLL = [[5.75, 'k', '1'], [15.8, '1', '2'], [32.8, '2', '3'], [57, '3', '4'], [68.5, '4', '5'], [74.2, '5', '4'], [74.55, '4', '3']];

/* ---------- fighter keyframes: K(t, x, ground y, pose, options). Options: e (ease into this key), arc, run, spd,
   rot, spin (extra full turns in the segment), face, sq (squash), hip (y is hip height). */
const K = (t, x, g, pose, o = {}) => ({ t, x, g, pose, ...o });
const SLOT = [-.46, 2.32], UPX = -.45, UPG = 1.69;
const F = [
  K(0, -1.75, 0, 'stand', { face: 1 }), K(3.3, -1.75, 0, 'stand'),
  K(3.45, -1.75, 0, 'shakeL'), K(3.6, -1.75, 0, 'shakeR'), K(3.75, -1.75, 0, 'shakeL'),
  K(3.9, -1.75, 0, 'stand', { sq: .84 }), K(4.02, -1.75, 0, 'stand', { sq: 1.1 }), K(4.2, -1.75, 0, 'look'),
  K(4.35, -1.75, 0, 'ready'), K(4.95, -.62, 0, 'ready', { run: true }), K(5.15, -.55, 0, 'crouch', { e: 'out' }),
  K(5.75, UPX, UPG, 'upper', { e: 'out' }), K(5.95, UPX + .01, UPG + .03, 'upper', { e: 'lin' }),
  K(6.25, -.4, 1.6, 'air', { e: 'out' }), K(6.75, -.35, on(1, -.35), 'land', { e: 'in' }), K(7.05, -.35, 1.35, 'stand'),
  // k = 1
  K(8.55, -.35, 1.35, 'stand'), K(8.85, -.05, 1.05, 'ready', { run: true }), K(9.05, -.05, 1.05, 'crouch'),
  K(9.25, -.05, 1.05, 'carry'), K(9.95, .3, .7, 'carry', { run: true }), K(10.1, .33, .67, 'carry'),
  K(10.25, .36, .64, 'slashdn', { e: 'out' }), K(10.8, .36, .64, 'stand'), K(11.1, .36, .64, 'swordup'),
  K(11.45, .4, .6, 'crouch'), K(11.85, 1.0, .95, 'slash', { e: 'out' }), K(12.35, 1.0, 0, 'land', { e: 'in' }),
  K(12.6, 1.0, 0, 'stand'), K(13.7, 1.0, 0, 'stand', { face: -1 }), K(14.9, -.43, 1.43, 'ready', { run: true }),
  K(15.05, -.43, 1.43, 'stand', { face: 1 }), K(15.3, UPX, 1.45, 'crouch'),
  K(15.8, UPX, UPG, 'upper', { e: 'out' }), K(15.95, UPX, UPG + .03, 'upper', { e: 'lin' }),
  K(16.35, -.4, 1.55, 'air', { e: 'out' }), K(16.95, -.4, on(2, -.4), 'land', { e: 'in' }), K(17.25, -.4, on(2, -.4), 'stand'),
  K(17.8, 0, 1, 'ready', { run: true }), K(18.0, 0, 1, 'stand'),
  // k = 2
  K(19.2, 0, 1, 'ready'), K(21.6, 0, 1, 'ready', { run: true, spd: 13 }), K(21.75, .12, 1.02, 'stumble'),
  K(22.35, 1.6, 0, 'land', { arc: .55, spin: -1, e: 'lin' }), K(22.6, 1.6, 0, 'stand', { face: -1 }),
  K(23.0, 1.6, 0, 'point'), K(23.35, 1.6, 0, 'push'), K(24.6, 1.5, 0, 'push'), K(25.0, 1.5, 0, 'stand'),
  K(26.7, 1.5, 0, 'stand'), K(27.0, 1.5, 0, 'summon'), K(29.4, 1.5, 0, 'summon'), K(29.7, 1.5, 0, 'stand'),
  K(31.6, 1.5, 0, 'stand'), K(31.95, 1.2, 0, 'ready', { run: true }), K(32.1, 1.15, 0, 'crouch'),
  K(32.8, -.47, UPG, 'upper', { e: 'out' }), K(32.9, -.49, UPG + .04, 'upper', { e: 'lin' }),
  K(34.3, -1.25, on(3, -1.25), 'land', { arc: .28, spin: 2, e: 'lin' }), K(34.7, -1.25, on(3, -1.25), 'crouch'),
  K(35.1, -1.25, on(3, -1.25), 'stand', { face: 1 }),
  // k = 3
  K(37.6, -1.25, on(3, -1.25), 'think'), K(38.2, -1.25, on(3, -1.25), 'stand', { face: -1 }),
  K(38.9, -1.75, on(3, -1.75), 'ready', { run: true }), K(39.05, -1.75, on(3, -1.75), 'stand', { face: 1 }),
  K(39.3, -1.75, on(3, -1.75), 'throwwind'), K(39.6, -1.75, on(3, -1.75), 'throwwind'),
  K(39.75, -1.7, on(3, -1.7), 'throwrel', { e: 'out' }), K(40.3, -1.7, on(3, -1.7), 'throwrel'),
  K(40.6, -1.7, on(3, -1.7), 'stand'), K(41.9, -1.62, on(3, -1.62), 'stand'), K(42.25, -1.62, on(3, -1.62), 'crouch'),
  K(42.5, -1.78, 2.06, 'tuck', { hip: true, e: 'out' }), K(42.75, -1.572, 1.654, 'kick', { hip: true, rot: -45, e: 'in' }),
  K(43.05, -1.6, 1.85, 'kick', { hip: true, rot: -45 }), K(43.4, -1.62, on(3, -1.62), 'land', { e: 'in' }),
  K(43.7, -1.62, on(3, -1.62), 'stand'), K(44.8, -1.62, on(3, -1.62), 'stand'), K(45.0, -1.62, on(3, -1.62), 'swordup'),
  K(45.6, -.6, on(3, -.6), 'swordup', { run: true }), K(45.75, -.6, on(3, -.6), 'swordup'),
  K(45.9, -.6, on(3, -.6), 'slashdn', { e: 'out' }), K(46.05, -.63, on(3, -.63), 'recoil'),
  K(46.5, -.75, on(3, -.75), 'recoil'), K(46.8, -.75, on(3, -.75), 'stand'), K(47.0, -.75, on(3, -.75), 'summon'),
  K(48.35, -.75, on(3, -.75), 'summon'), K(48.7, -.75, on(3, -.75), 'shrug'),
  K(49.2, -.2, -1.5, 'land', { arc: .2, e: 'in' }),
  // 49.2 - 51.95: the Pollard-rho loop, see rhoState()
  K(51.95, -.7, -1.06, 'ready'), K(52.15, -.7, -1.06, 'crouch'), K(52.5, -.7, -1.03, 'lie', { hip: true, rot: 90 }),
  K(53.0, -.7, -1.03, 'lie', { hip: true, rot: 90 }), K(53.5, -.7, -1.06, 'stand'), K(53.7, -.7, -1.06, 'victory'),
  K(55.0, -.7, -1.06, 'victory'), K(55.3, -.7, -1.06, 'think'), K(55.9, -.7, -1.06, 'think'), K(56.1, -.7, -1.06, 'crouch'),
  K(57.0, UPX, UPG, 'upper', { e: 'out', spin: 1 }), K(57.15, UPX, UPG + .03, 'upper', { e: 'lin' }),
  K(57.9, -.25, on(4, -.25), 'land', { e: 'in' }), K(58.15, -.25, on(4, -.25), 'stand'),
  // k = 4
  K(58.9, -.25, on(4, -.25), 'think'), K(59.3, -.25, on(4, -.25), 'stand'), K(59.5, -.25, on(4, -.25), 'throwwind'),
  K(59.9, -.25, on(4, -.25), 'throwwind'), K(60.05, -.22, on(4, -.22), 'throwrel', { e: 'out' }),
  K(60.6, -.22, on(4, -.22), 'throwrel'), K(60.9, -.22, on(4, -.22), 'stand'), K(61.3, -.22, on(4, -.22), 'think'),
  K(61.75, -.2, on(4, -.2), 'stand'),
  // 61.8 - 63.6: two clones argue, see CLONES
  K(63.6, -.2, on(4, -.2), 'dizzy'), K(64.4, -.2, on(4, -.2), 'stand'), K(64.6, -.2, on(4, -.2), 'crouch'),
  K(64.9, -.65, .06, 'punch', { hip: true, rot: -90, e: 'out' }), K(65.1, -.55, .38, 'tuck', { hip: true, rot: -40 }),
  K(65.4, -.15, .06, 'punch', { hip: true, rot: -90, e: 'out' }), K(65.6, -.05, .38, 'tuck', { hip: true, rot: -40 }),
  K(65.9, .35, .06, 'punch', { hip: true, rot: -90, e: 'out' }), K(66.6, .3, on(4, .3), 'land', { e: 'in' }),
  K(66.9, .3, on(4, .3), 'stand'), K(67.4, .3, on(4, .3), 'point'), K(67.9, .3, on(4, .3), 'shrug'),
  K(68.15, -.3, on(4, -.3), 'crouch', { run: true }),
  K(68.5, UPX, UPG, 'upper', { e: 'out', spin: 1 }), K(68.65, UPX, UPG + .03, 'upper', { e: 'lin' }),
  K(69.4, -.1, 1, 'land', { e: 'in' }), K(69.7, -.1, 1, 'stand'),
  // k = 5
  K(70.0, -.1, 1, 'stand', { face: -1 }), K(70.75, -1.85, on(5, -1.85), 'ready', { run: true }),
  K(70.9, -1.85, on(5, -1.85), 'stand', { face: 1 }), K(71.05, -1.85, on(5, -1.85), 'throwwind'),
  K(71.3, -1.82, on(5, -1.82), 'throwrel', { e: 'out' }), K(71.8, -1.82, on(5, -1.82), 'throwrel'),
  K(72.05, -1.85, on(5, -1.85), 'stand'),
  // 72.3 - 73.3: three clones, see CLONES
  K(73.3, -1.55, on(5, -1.55), 'dizzy'), K(73.95, -1.55, on(5, -1.55), 'crouch'),
  K(74.2, -.69, 2.073, 'kick', { e: 'out' }), K(74.45, -.75, 2.15, 'kick', { e: 'lin' }),
  K(75.3, -.1, on(3, -.1), 'land', { e: 'in', spin: -1 }), K(75.6, -.1, on(3, -.1), 'stand'),
  // finale
  K(76.0, -.1, on(3, -.1), 'stand', { face: 1 }), K(76.35, .05, on(3, .05), 'ready', { run: true }),
  K(76.6, .05, on(3, .05), 'hold'), K(77.0, .05, on(3, .05), 'stand'), K(80.3, .05, on(3, .05), 'stand'),
  K(80.6, .05, on(3, .05), 'victory'), K(84.35, .05, on(3, .05), 'victory'),
  // 2026 twist: a meteor marked 2^o(b) hits the cubic; the hero is blown back, watches the blue spread, shrugs,
  // then squares up to a figure in the shadows
  K(84.65, .05, on(3, .05), 'look', { e: 'out' }), K(85.2, .05, on(3, .05), 'look'),
  K(85.75, -1.05, on(3, -1.05), 'tuck', { arc: .5, spin: -1, e: 'lin' }), K(86.0, -1.05, on(3, -1.05), 'land', { e: 'in' }),
  K(86.4, -1.05, on(3, -1.05), 'stand', { face: 1 }), K(88.1, -1.05, on(3, -1.05), 'look'),
  K(88.9, -1.05, on(3, -1.05), 'shakeL'), K(89.15, -1.05, on(3, -1.05), 'shakeR'), K(89.4, -1.05, on(3, -1.05), 'shakeL'),
  K(89.65, -1.05, on(3, -1.05), 'stand'), K(92.0, -1.05, on(3, -1.05), 'stand'), K(92.3, -1.05, on(3, -1.05), 'shrug'),
  K(93.3, -1.05, on(3, -1.05), 'shrug'), K(93.6, -1.05, on(3, -1.05), 'stand'), K(94.0, -1.05, on(3, -1.05), 'ready', { e: 'out' }),
  K(END, -1.05, on(3, -1.05), 'ready')
];
// 2026: meteor path (from -> hit), the blue spreading along the curve (i0 -> i1), the shadow figure (s0)
const TWIST = { m0: 84.45, m1: 85.2, from: [3.05, 2.7], hit: [.55, topY(3, .55)], i0: 85.2, i1: 88.6, s0: 93.35 };
const HIDE = [[0, 2.1], [61.8, 63.6], [72.3, 73.3]];

const c4 = PT.k4.hits.filter(h => !h.real), c5 = PT.k5.hits.filter(h => !h.real);
const CLONES = [
  [K(61.8, -.2, on(4, -.2), 'stand', { face: -1 }), K(62.15, -.55, on(4, -.55), 'pointdn', { face: 1, e: 'out' }),
   K(62.55, -.38, on(4, -.38), 'ready', { run: true }), K(62.75, -.38, on(4, -.38), 'windup'), K(62.9, -.36, on(4, -.36), 'punch', { e: 'out' }),
   K(63.05, -.38, on(4, -.38), 'ready'), K(63.2, -.45, on(4, -.45), 'recoil'), K(63.33, -.4, on(4, -.4), 'windup'),
   K(63.45, -.33, on(4, -.33), 'punch', { e: 'out' }), K(63.6, -.2, 1.1, 'tuck', { e: 'in' })],
  [K(61.8, -.2, on(4, -.2), 'stand', { face: 1 }), K(62.15, .15, on(4, .15), 'pointdn', { face: -1, e: 'out' }),
   K(62.55, -.02, on(4, -.02), 'ready', { run: true }), K(62.9, -.02, on(4, -.02), 'ready'), K(63.05, .06, on(4, .06), 'recoil'),
   K(63.1, .02, on(4, .02), 'windup'), K(63.2, -.03, on(4, -.03), 'punch', { e: 'out' }), K(63.33, 0, on(4, 0), 'windup'),
   K(63.45, -.07, on(4, -.07), 'punch', { e: 'out' }), K(63.6, -.2, 1.1, 'tuck', { e: 'in' })],
  [K(72.3, -1.85, on(5, -1.85), 'stand', { face: 1 }), K(72.6, -1.85, on(5, -1.85), 'pointdn'), K(73.3, -1.55, 2.0, 'tuck', { arc: .2, spin: 1, e: 'lin' })],
  [K(72.3, -1.85, on(5, -1.85), 'stand', { face: 1 }), K(72.6, -1.55, on(5, -1.55), 'pointdn', { e: 'out' }), K(73.3, -1.55, 2.0, 'tuck', { arc: .25, spin: -1, e: 'lin' })],
  [K(72.3, -1.85, on(5, -1.85), 'stand', { face: 1 }), K(72.6, -1.25, on(5, -1.25), 'pointdn', { e: 'out' }), K(73.3, -1.55, 2.0, 'tuck', { arc: .3, spin: 1, e: 'lin' })]
];

function prep(T) {
  let face = 1;
  for (const k of T) {
    face = k.face ?? face; k.face = face;
    k.P = typeof k.pose === 'string' ? POSE[k.pose] : k.pose;
    if (k.hip) k.g = k.g - hipH(k.P);
    k.rot = k.rot || 0;
  }
  return T;
}
prep(F); CLONES.forEach(prep);

/* the Pollard-rho walk: a tail into a loop, run like a loop-the-loop; the walk slows down as it tires */
const RHO = { c: [-.7, -.62], r: .44, s0: [-.2, -1.5], t0: 49.2, t1: 51.95 };
RHO.b = [RHO.c[0] + RHO.r, RHO.c[1]];
RHO.tail = Math.hypot(RHO.b[0] - RHO.s0[0], RHO.b[1] - RHO.s0[1]);
RHO.total = RHO.tail + 2.75 * 2 * Math.PI * RHO.r;
function rhoPoint(s) {
  if (s <= RHO.tail) { const u = s / RHO.tail, a = Math.atan2(RHO.b[1] - RHO.s0[1], RHO.b[0] - RHO.s0[0]); return [lerp(RHO.s0[0], RHO.b[0], u), lerp(RHO.s0[1], RHO.b[1], u), a]; }
  const al = (s - RHO.tail) / RHO.r;
  return [RHO.c[0] + RHO.r * Math.cos(al), RHO.c[1] + RHO.r * Math.sin(al), al + Math.PI / 2];
}
const rhoS = t => RHO.total * (1 - (1 - clamp((t - RHO.t0) / (RHO.t1 - RHO.t0), 0, 1)) ** 1.45);
function rhoState(t) {
  const s = rhoS(t), [x, y, a] = rhoPoint(s), p = runPose(s / .3 * Math.PI * 2), h = hipH(p);
  const up = [-Math.sin(a), Math.cos(a)];
  return { x: x + up[0] * h, g: y + up[1] * h - h, rot: a * 180 / Math.PI, face: 1, pose: p, sq: 1 };
}

function evalTrack(T, t, life = true) {
  if (T === F && t >= RHO.t0 && t < RHO.t1) return rhoState(t);
  let i = 1;
  while (i < T.length && T[i].t <= t) i++;
  if (i >= T.length) { const z = T[T.length - 1]; return { x: z.x, g: z.g, rot: z.rot, face: z.face, pose: z.P.slice(), sq: z.sq || 1 }; }
  const a = T[i - 1], b = T[i];
  if (t < a.t) return { x: a.x, g: a.g, rot: a.rot, face: a.face, pose: a.P.slice(), sq: a.sq || 1 };
  const raw = (t - a.t) / (b.t - a.t), u = ease[b.e || 'io'](raw), ux = b.arc ? raw : u;
  let pose = a.P.map((v, j) => lerp(v, b.P[j], u));
  if (b.run) {
    const ph = b.spd ? (t - a.t) * b.spd : Math.abs(lerp(a.x, b.x, ux) - a.x) / .3 * Math.PI * 2;
    const w = Math.min(1, (t - a.t) / .07, (b.t - t) / .07);
    pose = pose.map((v, j) => lerp(v, runPose(ph)[j], w));
  } else if (life) {
    const br = Math.sin(t * 2.6);
    pose[0] += 1.2 * br; pose[2] -= 2 * br; pose[4] += 2 * br;
  }
  return {
    x: lerp(a.x, b.x, ux), g: lerp(a.g, b.g, ux) + (b.arc ? 4 * b.arc * raw * (1 - raw) : 0),
    rot: lerp(a.rot, b.rot, u) + (b.spin || 0) * 360 * u, face: raw < .5 ? a.face : b.face,
    pose, sq: lerp(a.sq || 1, b.sq || 1, u)
  };
}
const visible = t => !HIDE.some(([a, b]) => t >= a && t < b);

/* ---------- events */
const IMP = [ // t, x, y, size, colour, invert, shake
  [5.75, ...SLOT, .35, 'g1', 1, 1], [6.05, .5, .5, .3, 'g0', 0, .6], [6.75, -.35, 1.35, .12, 'ink', 0, .2],
  [10.25, 1.3, -.3, .25, 'g0', 0, .45], [11.85, 1.45, 1.22, .3, 'g0', 1, .6], [15.8, ...SLOT, .35, 'g0', 1, 1],
  [16.95, -.4, .92, .12, 'ink', 0, .2], [22.35, 1.6, 0, .12, 'ink', 0, .25], [25.0, ...PT.k2.S, .2, 'g0', 0, .3],
  [32.8, ...SLOT, .38, 'g1', 1, 1.2], [32.87, -.75, -.75, .5, 'g0', 0, .9], [34.3, -1.25, 1.43, .12, 'ink', 0, .25],
  [40.35, ...PT.k3.R, .32, 'g1', 1, .7], [40.37, ...PT.k3.P, .14, 'g1', 0, 0], [40.39, ...PT.k3.Q, .14, 'g1', 0, 0],
  [42.75, ...PT.k3.R, .25, 'g1', 0, .4], [43.8, ...PT.k3.S, .3, 'g1', 0, .5], [45.9, -.38, 1.03, .3, 'ink', 1, .5],
  [52.15, -.7, -1.06, .12, 'ink', 0, .2], [57, ...SLOT, .38, 'g2', 1, 1.2], [57.9, -.25, 1, .12, 'ink', 0, .2],
  [60.75, -.03, -.62, .25, 'g2', 0, .45], [63.6, -.2, 1.25, .45, 'g2', 1, .7],
  [64.9, -.5, -.12, .25, 'g2', 0, .4], [65.4, 0, -.12, .25, 'g2', 0, .4], [65.9, .5, -.12, .25, 'g2', 0, .4],
  [68.5, ...SLOT, .38, 'g2', 1, 1.2], [68.55, -.8, -.8, .45, 'g2', 0, .8], [69.4, -.1, 1, .12, 'ink', 0, .2],
  [71.85, .9957, .4636, .28, 'g2', 0, .5], [73.3, -1.55, 2.0, .45, 'g2', 1, .7], [74.2, ...SLOT, .45, 'g1', 1, 1.4],
  [75.3, -.1, 1, .12, 'ink', 0, .25], [76.6, .2, 1, .15, 'g1', 0, .3],
  [85.2, .55, topY(3, .55), .55, 'g0', 1, 1.5], [86.0, -1.05, topY(3, -1.05), .12, 'ink', 0, .25]
];
const PRIMES = ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31', '37'];
const RAIN = PRIMES.map((p, i) => ({ p, t: 27.35 + i * .18, a: [100, 62, 138, 30, 158, 82, 120, 12, 170, 46, 145, 92][i] }));
const BOUNCE = PRIMES.slice(0, 8).map((p, i) => ({ p, t: 47.25 + i * .14, x: [-1.3, -.4, .2, -1.0, .5, -.1, .75, -1.6][i] }));
RAIN.forEach(r => IMP.push([r.t, ...circ(r.a), .12, 'g0', 0, .15]));
BOUNCE.forEach(b => IMP.push([b.t, b.x, on(3, b.x), .1, 'g1', 0, .08]));

const SPEED = [[5.2, 5.75], [15.3, 15.8], [32.2, 32.8], [56.2, 57.0], [68.15, 68.5], [73.95, 74.2]];
const STAMPS = [ // t0, t1, text, colour, fx, fy, rot, size factor
  [12.4, 13.6, 'TRIVIAL', 'g0', .22, .42, -7, 1], [29.6, 31.5, 'SUBEXPONENTIAL', 'g0', .5, .26, -5, .78],
  [40.5, 41.4, '3 = 2 + 1', 'g1', .73, .26, 6, .8], [52.25, 53.6, 'EXPONENTIAL', 'g1', .6, .3, -6, .9],
  [61.95, 62.9, 'WHICH ONE?!', 'g2', .66, .28, 6, .85], [66.9, 68.3, 'NO GROUP', 'g2', .2, .3, -6, 1],
  [72.35, 73.2, 'THREE?!', 'g2', .3, .66, -5, .9], [80.6, 84.45, 'THE CUBIC SURVIVES', 'g1', .78, .3, -4, .8],
  [85.35, 86.9, 'PLOT TWIST', 'g0', .76, .3, -5, .9], [87.0, 89.6, 'SUBEXPONENTIAL?!', 'g0', .72, .3, -4, .72],
  [90.0, 91.9, 'ON PAPER', 'g2', .76, .3, 5, .85]
];
// captions: text with $...$ formulas, which LaTeX typesets at build time (make tex)
const CAP = [
  [.3, 2.1, '$x^k + y^k = 1$ over a finite field $\\mathbb{F}_p$'], [2.1, 5.6, 'which exponents give a group for cryptography?'],
  [7.1, 8.1, '$k = 1$: the line $x + y = 1$, genus $0$'], [8.1, 10.3, 'adding points = sliding along the line'],
  [10.3, 11.0, '$(x_1, y_1) + (x_2, y_2) = (x_1 + x_2,\\, y_1 + y_2 - 1)$'], [11.0, 12.0, 'discrete log: given $P$ and $nP$, find $n$'],
  [12.0, 13.7, '$n = t_Q\\, t_P^{-1} \\bmod p$: one extended Euclid'], [13.7, 15.8, 'trivial. Push the exponent.'],
  [16.0, 19.0, '$k = 2$: the circle, genus $0$'], [19.2, 21.8, 'points of the circle are rotations'],
  [22.0, 25.0, '$P + Q$: the line through $O$ parallel to $PQ$'], [25.0, 26.7, '$(x_1x_2 - y_1y_2,\\ x_1y_2 + x_2y_1)$: angles add'],
  [26.7, 28.2, '$(x, y) \\mapsto x + iy$: the circle sits inside $\\mathbb{F}_p^\\times$ or $\\mathbb{F}_{p^2}^\\times$'], [28.2, 29.9, 'index calculus: factor over small primes'],
  [29.9, 32.6, '128-bit security needs a 3072-bit $p$'], [32.8, 36.0, '$k = 3$: the circle bursts open'],
  [36.0, 37.8, 'genus $1$: both arms meet at one point $O$ at infinity'], [37.8, 40.4, 'throw a line through $P$ and $Q$'],
  [40.4, 41.2, 'it meets the cubic exactly once more: $3 = 2 + 1$'], [41.2, 42.7, 'negation is the mirror: $-(x, y) = (y, x)$'],
  [42.7, 44.9, '$P + Q + R = O$, so $P + Q = -R = (y_R, x_R)$'], [45.0, 46.8, 'no field to divide in: Euclid bounces off'],
  [46.9, 48.8, 'no small primes for points: index calculus bounces off'], [49.0, 52.0, 'Pollard $\\rho$: about $\\sqrt{n}$ random steps'],
  [52.0, 53.5, '256-bit curve: about $2^{126}$ steps. Exponential.'], [53.5, 55.5, 'only with $p \\equiv 1 \\pmod 3$: for $p \\equiv 2$ the cubic is supersingular'],
  [55.5, 57.0, 'more exponent, more security?'], [57.2, 59.4, '$k = 4$: the curve closes up, genus $3$'],
  [59.4, 61.0, 'a line through $P$ and $Q$'], [61.0, 62.6, 'has two more points $R_1, R_2$ (here complex)'],
  [62.6, 64.4, 'Bézout: $4 = 2 + 2$. No canonical third point, no group law'], [64.4, 66.3, 'genus $(k-1)(k-2)/2 = 3$ holes'],
  [66.3, 68.4, 'genus $g \\geq 2$: finitely many symmetries, but a group needs one per point'], [68.6, 70.8, '$k = 5$: genus $6$'],
  [70.8, 72.2, 'two points in, three candidates out'], [72.2, 73.9, 'the group survives only in the Jacobian'],
  [73.9, 76.0, 'back to the only exponent that works'], [76.0, 77.2, '$k = 3$: the elliptic curve'],
  [80.5, 84.35, '$g \\leq 1 \\iff k \\leq 3$, and genus $1$ is the hard one'],
  [84.45, 86.0, 'October 2026: claimed refutations of ETH'], [86.0, 88.0, 'late 2026: ECDLP in time $2^{o(b)}$ (Akshima et al.)'],
  [88.0, 90.0, 'more claims: Kaarelson; deterministic (ePrint 2026/3020)'], [90.0, 92.0, 'genus $1$ joins the subexponential club, on paper'],
  [92.0, 93.6, 'it beats $\\rho$ only past about $2^{2^{10^{15}}}$: no real key'], [93.6, END + 1, 'and attacks nobody has published? Unknown, by definition']
];
const SUMMARY = [
  [77.2, 'g0', 'genus $0$: a field in disguise, Euclid or index calculus', 'genus $0$: a field in disguise'],
  [78.2, 'g1', 'genus $1$: the curve is the group, only $\\sqrt{n}$ attacks', 'genus $1$: the group, $\\sqrt{n}$ attacks'],
  [79.2, 'g2', 'genus $g \\geq 2$: no group law on the curve, only the Jacobian', 'genus $g \\geq 2$: no group law']
];
const CAM = [ // t, x, y, zoom
  [0, 0, .45, 1], [5.25, 0, .45, 1], [5.7, -.25, 1.55, 1.28], [6.0, -.25, 1.5, 1.22], [6.6, 0, .45, 1],
  [15.3, 0, .45, 1], [15.75, -.25, 1.55, 1.28], [16.1, -.25, 1.5, 1.22], [16.8, 0, .45, 1],
  [32.3, 0, .45, 1], [32.75, -.25, 1.55, 1.28], [33.0, -.2, 1.3, 1.1], [34.0, 0, .45, 1],
  [48.8, 0, .45, 1], [49.5, -.35, -.05, 1.18], [53.2, -.35, -.05, 1.18], [53.9, 0, .45, 1],
  [56.4, 0, .45, 1], [56.95, -.25, 1.55, 1.25], [57.3, -.2, 1.4, 1.15], [58.0, 0, .45, 1],
  [64.3, 0, .45, 1], [64.7, 0, .25, 1.15], [66.3, 0, .25, 1.15], [66.9, 0, .45, 1],
  [68.1, 0, .45, 1], [68.45, -.25, 1.55, 1.25], [68.8, -.2, 1.3, 1.1], [69.6, 0, .45, 1],
  [73.95, 0, .45, 1], [74.2, -.3, 1.5, 1.2], [74.7, -.2, 1.2, 1.08], [75.5, 0, .45, 1],
  [80.3, 0, .45, 1], [81.6, .15, .55, 1.06], [84.4, .15, .55, 1.06], [85.1, .3, .75, 1.14], [85.3, .3, .75, 1.14],
  [86.1, 0, .45, 1], [END, 0, .45, 1]
];
function camAt(t) {
  let i = 1; while (i < CAM.length && CAM[i][0] <= t) i++;
  if (i >= CAM.length) { const c = CAM[CAM.length - 1]; return { x: c[1], y: c[2], z: c[3] }; }
  const a = CAM[i - 1], b = CAM[i], u = ease.io(clamp((t - a[0]) / (b[0] - a[0]), 0, 1));
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u) };
}
const chapterAt = t => { let c = CH[0]; for (const h of CH) if (t >= h.sw) c = h; return c; };

return { END, CH, PT, MORPH, kAt, ROLL, F, CLONES, HIDE, visible, evalTrack, RHO, rhoS, rhoPoint, IMP, RAIN, BOUNCE, PRIMES,
  SPEED, STAMPS, CAP, SUMMARY, camAt, chapterAt, SLOT, on, circ, lineHits, TWIST };
})();
