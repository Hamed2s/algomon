// 3D chart engine: builds a small candlestick scene and paints it on a 2D canvas
// with its own projection (no 3D library, to stay light on slow connections).
// scene(type, seed, n)      -> cached still scene (finished chart with its signal)
// scene(type, seed, n, a)   -> one frame of the live animation, a in [0, 1)

export const CHART_KINDS = ['trend', 'breakout', 'channel', 'oscillator', 'levels', 'bars', 'timer', 'equity', 'sessions', 'position', 'replay'];

export function kindIndex(kind) {
  const i = CHART_KINDS.indexOf(kind);
  return i < 0 ? 0 : i;
}

const CACHE = {};

export function scene(type, seed, n, a) {
  const live = a != null, key = type + '_' + seed + '_' + n;
  if (!live && CACHE[key]) return CACHE[key];
  if (!live) a = 1;
  let s = seed * 7919 + 13;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const r3 = Math.round(n * .3), F = [{ c: 1, ma: 1, r: r3, sig: 1 }, { c: 1, box: 1, r: r3, sig: 1 }, { c: 1, bands: 1, r: r3, sig: 2 }, { osc: 1 }, { c: 1, planes: 1, r: r3 }, { bars: 1 }, { c: 1, now: 1, tick: 1 }, { eq: 1 }, { c: 1, ses: 1, r: r3 }, { c: 1, pos: 1, r: r3 + 1 }, { c: 1, now: 2, r: n - 3 }][type] || { c: 1 };
  const drift = [.1, .08, 0, 0, -.03, 0, .05, 0, .03, .14, .04][type] || 0;
  const Op = [], Cl = [], Hi = [], Lo = [], Nz = [];
  let p = 0, mn = 1e9, mx = -1e9;
  for (let i = 0; i < n; i++) {
    const op = p; p += (rnd() - .5 + drift) * 1.2 - p * .07;
    const hi = Math.max(op, p) + rnd() * .35, lo = Math.min(op, p) - rnd() * .35;
    Op.push(op); Cl.push(p); Hi.push(hi); Lo.push(lo); Nz.push(rnd()); mn = Math.min(mn, lo); mx = Math.max(mx, hi);
  }
  const Y = (v) => ((v - mn) / (mx - mn || 1) - .5) * .95;
  const X = (i) => -1 + (i + .5) * 2 / n, bw = 2 / n * .6;
  const R = Math.max(0, Math.min(n - 2, F.r || 0)), pr = Math.min(1, a / .7), cur = n - R + pr * R, sig = a >= .7;
  const pulse = sig ? Math.abs(Math.sin((a - .7) / .3 * Math.PI * 3)) : 0;
  const nv = Math.min(n, Math.floor(cur) + 1), eC = Cl.slice(), eH = Hi.slice(), eL = Lo.slice(), c0 = Math.floor(cur);
  if (c0 < n) {
    const fr = cur - c0, e = 1 - (1 - fr) * (1 - fr), top = Math.max(Op[c0], Cl[c0]), bot = Math.min(Op[c0], Cl[c0]);
    eC[c0] = Op[c0] + (Cl[c0] - Op[c0]) * e;
    eH[c0] = Math.max(Op[c0], eC[c0]) + (Hi[c0] - top) * e; eL[c0] = Math.min(Op[c0], eC[c0]) - (bot - Lo[c0]) * e;
  }
  if (F.tick && live) { const i = n - 1, d = Math.sin(a * Math.PI * 6) * .4 * (Hi[i] - Lo[i]); eC[i] = Cl[i] + d; eH[i] = Math.max(Hi[i], eC[i]); eL[i] = Math.min(Lo[i], eC[i]); }
  const V = [], C = [], L = [];
  const quad = (q0, q1, q2, q3, ci) => { V.push(q0[0], q0[1], q0[2], q1[0], q1[1], q1[2], q2[0], q2[1], q2[2], q3[0], q3[1], q3[2]); C.push(ci); };
  const box = (x0, x1, y0, y1, z0, z1, ci) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], ci);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], ci);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], ci);
    quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], ci);
    quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], ci);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], ci);
  };
  const band = (ys, z0, z1, ci, m) => { for (let i = 0; i < m - 1; i++) quad([X(i), ys[i], z0], [X(i), ys[i], z1], [X(i + 1), ys[i + 1], z1], [X(i + 1), ys[i + 1], z0], ci); };
  const flat = (y, ci) => quad([-1.05, y, -.3], [1.05, y, -.3], [1.05, y, .3], [-1.05, y, .3], ci);
  const wall = (x, ci) => quad([x, -.6, -.3], [x, .6, -.3], [x, .6, .3], [x, -.6, .3], ci);
  const arrow = (x, y, up, ci) => {
    const d = up ? 1 : -1, w = .08, z = .04, bl = y - d * .1, st = bl - d * .09;
    quad([x - w, bl, z], [x + w, bl, z], [x, y, z], [x, y, z], ci); quad([x - w, bl, -z], [x + w, bl, -z], [x, y, -z], [x, y, -z], ci);
    quad([x - w, bl, -z], [x - w, bl, z], [x, y, z], [x, y, -z], ci); quad([x + w, bl, -z], [x + w, bl, z], [x, y, z], [x, y, -z], ci);
    box(x - .028, x + .028, Math.min(bl, st), Math.max(bl, st), -z, z, ci);
  };
  const sma = (k) => eC.map((_, i) => { let t = 0, m = 0; for (let j = Math.max(0, i - k + 1); j <= i; j++) { t += eC[j]; m++; } return Y(t / m); });
  if (F.c) for (let i = 0; i < nv; i++) {
    const y0 = Y(Math.min(Op[i], eC[i])), y1 = Math.max(Y(Math.max(Op[i], eC[i])), y0 + .025);
    box(X(i) - bw / 2, X(i) + bw / 2, y0, y1, -.09, .09, eC[i] >= Op[i] ? 0 : 1);
    const wl = Y(eL[i]), wh = Y(eH[i]);
    if (wh > y1 + .004) box(X(i) - bw * .08, X(i) + bw * .08, y1, wh, -.014, .014, 5);
    if (wl < y0 - .004) box(X(i) - bw * .08, X(i) + bw * .08, wl, y0, -.014, .014, 5);
  }
  if (F.ma) { band(sma(4), -.3, -.19, 2, nv); band(sma(9), .19, .3, 3, nv); }
  if (F.box) {
    const k = Math.max(3, Math.floor(n * .42)); let rl = 1e9, rh = -1e9;
    for (let i = 0; i < k; i++) { rl = Math.min(rl, Op[i], Cl[i]); rh = Math.max(rh, Op[i], Cl[i]); }
    box(X(0) - bw, X(k - 1) + bw, Y(rl), Y(rh), -.17, .17, 6); flat(Y(rh), sig ? 9 : 7);
  }
  if (F.bands) { const m = sma(5); band(m.map((v) => v + .26), -.22, .22, 3, nv); band(m.map((v) => v - .26), -.22, .22, 3, nv); band(m, -.05, .05, 2, nv); }
  if (F.planes) { flat(.3, 7); flat(-.02, 6); flat(-.36, sig ? 9 : 7); }
  if (F.ses) for (let g = 0; g < 3; g++) {
    const i0 = Math.floor(g * n / 3), i1 = Math.min(Math.floor((g + 1) * n / 3) - 1, nv - 1);
    if (i0 >= nv) break;
    let lo = 1e9, hi = -1e9;
    for (let i = i0; i <= i1; i++) { lo = Math.min(lo, Op[i], eC[i]); hi = Math.max(hi, Op[i], eC[i]); }
    box(X(i0) - bw * .8, X(i1) + bw * .8, Y(lo) - .04, Y(hi) + .04, -.16, .16, g === 2 && sig ? 9 : g === 1 ? 7 : 6);
  }
  if (F.pos) {
    const e = n - r3;
    if (nv > e) {
      const ey = Y(Cl[e]), x0 = X(e) - bw / 2, x1 = x0 + (X(n - 1) + bw - x0) * Math.min(1, (cur - e) / (r3 * .7));
      box(x0, x1, ey, ey + .3, -.13, .13, 6); box(x0, x1, ey - .16, ey, -.13, .13, sig ? 9 : 7);
      arrow(X(e), ey - .2 - pulse * .04, true, 8);
    }
  }
  if (F.now === 1) wall(X(n - 1) - bw + (live ? a : .75) * 2 * bw, 7);
  if (F.now === 2) wall(-1 + Math.min(n, cur + .3) * 2 / n, 7);
  if (F.sig && sig) {
    const i = n - 1, buy = F.sig === 1 || Y(eC[i]) < sma(5)[i];
    if (buy) arrow(X(i), Y(eL[i]) - .05 - pulse * .05, true, 8); else arrow(X(i), Y(eH[i]) + .05 + pulse * .05, false, 1);
  }
  if (F.osc) {
    const ph = live ? a * Math.PI * 2 : 0, v = [];
    for (let i = 0; i < n; i++) v.push(Math.sin(i * 6.2 / n + seed + ph) * .34 + (Nz[i] - .5) * .14);
    flat(0, 6);
    for (let i = 0; i < n; i++) box(X(i) - bw / 2, X(i) + bw / 2, Math.min(0, v[i]), Math.max(.02, v[i]), -.3, -.16, v[i] >= 0 ? 0 : 1);
    band(v.map((x, i) => (x + (v[i - 1] ?? x)) / 2 * 1.25), 0, .3, 2, n);
    if (v[n - 1] >= 0) arrow(X(n - 1), -.42, true, 8); else arrow(X(n - 1), .46, false, 1);
  }
  if (F.bars) {
    for (let i = 0; i < n; i++) {
      const h = .12 + (i / n) * .7 + Nz[i] * .22, g = live ? Math.max(0, Math.min(1, pr * (n + 1) - i)) : 1;
      box(X(i) - bw / 2, X(i) + bw / 2, -.55, -.55 + Math.max(.02, h * g), -.12, .12, i > n - 4 ? 10 : 3);
    }
    const ys = []; for (let i = 0; i < n; i++) ys.push(-.4 + (i / (n - 1)) * .9);
    band(ys, .18, .34, 2, n);
  }
  if (F.eq) {
    const ys = [], m = live ? Math.max(2, Math.ceil(pr * n)) : n; let e = -.4;
    for (let i = 0; i < n; i++) { e += (Nz[i] - .24) * .24; ys.push(Math.max(-.5, Math.min(.55, e))); }
    band(ys, -.25, .25, 2, m);
    for (let i = 0; i < m - 1; i++) quad([X(i), -.55, -.25], [X(i), ys[i], -.25], [X(i + 1), ys[i + 1], -.25], [X(i + 1), -.55, -.25], 3);
    for (let i = 2; i < m; i += 3) box(X(i) - bw / 2, X(i) + bw / 2, -.55, -.55 + .1 + Nz[i] * .2, .1, .25, i % 2 ? 1 : 0);
    if (sig) arrow(X(m - 1), ys[m - 1] + .08 + pulse * .04, true, 8);
  }
  for (let z = -.4; z <= .41; z += .2) L.push(-1.1, -.72, z, 1.1, -.72, z);
  for (let x = -1; x <= 1.01; x += .25) L.push(x, -.72, -.4, x, -.72, .4);
  const nq = C.length;
  const m = { pulse, V: new Float32Array(V), C, L: new Float32Array(L), T: new Float32Array(nq * 12), S: new Float32Array(nq * 8), D: new Float32Array(nq), K: new Array(nq), O: Array.from({ length: nq }, (_, i) => i) };
  if (!live) CACHE[key] = m;
  return m;
}

export function draw(cv, m, ry, rx, dark, zoom) {
  const W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), pw = Math.round(W * dpr), ph = Math.round(H * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  const R = Math.min(W * .36, H * .6) * zoom, ox = W / 2, oy = H * .45;
  const { V, C, L, T, S, D, K, O } = m, nq = C.length;
  const P = dark
    ? [[38, 166, 154], [239, 83, 80], [238, 241, 246], [96, 116, 150], 0, [196, 204, 218], [190, 206, 232], [242, 163, 58], [92, 226, 196], [255, 184, 78], [242, 163, 58]]
    : [[22, 140, 126], [212, 60, 58], [28, 34, 44], [128, 146, 174], 0, [84, 94, 110], [90, 112, 150], [216, 132, 24], [0, 118, 100], [226, 136, 20], [216, 132, 24]];
  g.lineWidth = 1; g.strokeStyle = dark ? 'rgba(154,165,180,.2)' : 'rgba(86,96,112,.24)'; g.beginPath();
  for (let i = 0; i < L.length; i += 3) {
    const x = L[i], y = L[i + 1], z = L[i + 2];
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx, f = 3.4 / (3.4 - z2);
    if ((i / 3) % 2) g.lineTo(ox + x1 * R * f, oy - y1 * R * f); else g.moveTo(ox + x1 * R * f, oy - y1 * R * f);
  }
  g.stroke();
  for (let q = 0; q < nq; q++) {
    let d = 0;
    for (let k = 0; k < 4; k++) {
      const i = q * 12 + k * 3, x = V[i], y = V[i + 1], z = V[i + 2];
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx, f = 3.4 / (3.4 - z2);
      T[i] = x1; T[i + 1] = y1; T[i + 2] = z2;
      S[q * 8 + k * 2] = ox + x1 * R * f; S[q * 8 + k * 2 + 1] = oy - y1 * R * f; d += z2;
    }
    const i = q * 12;
    const ax = T[i + 3] - T[i], ay = T[i + 4] - T[i + 1], az = T[i + 5] - T[i + 2];
    const bx = T[i + 9] - T[i], by = T[i + 10] - T[i + 1], bz = T[i + 11] - T[i + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = Math.hypot(nx, ny, nz) || 1;
    const lam = Math.abs((nx * -.42 + ny * .68 + nz * .6) / l), b = P[C[q]], sh = .4 + .6 * lam;
    K[q] = 'rgb(' + ((b[0] * sh) | 0) + ',' + ((b[1] * sh) | 0) + ',' + ((b[2] * sh) | 0) + ')';
    D[q] = d;
  }
  O.sort((a, b) => D[a] - D[b]);
  g.lineJoin = 'round'; g.lineWidth = .7;
  for (let o = 0; o < nq; o++) {
    const q = O[o], a = q * 8, ci = C[q];
    g.beginPath(); g.moveTo(S[a], S[a + 1]); g.lineTo(S[a + 2], S[a + 3]); g.lineTo(S[a + 4], S[a + 5]); g.lineTo(S[a + 6], S[a + 7]); g.closePath();
    g.fillStyle = K[q];
    if (ci === 6 || ci === 7 || ci === 9) { g.globalAlpha = ci === 6 ? .12 : ci === 7 ? .3 : .45 + .3 * (m.pulse || 0); g.fill(); g.globalAlpha = 1; }
    else { g.strokeStyle = K[q]; g.fill(); g.stroke(); }
  }
}
