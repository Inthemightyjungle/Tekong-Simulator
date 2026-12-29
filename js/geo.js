'use strict';
/* ---------- Procedural mesh builder ----------
   Every model in the game is written with these shapes. Colours are per vertex,
   and bake() adds soft ambient occlusion by marching rays through a voxel copy. */
const KIND = { NORMAL: 0, WALL: 1, FLAG: 2, SCREEN: 3, WATER: 4, SPIN: 5, TRIM: 6, LINTEL: 7 };

/* most old model code names bright toy colours: this turns them into weathered paint, cloth and wood */
const realC = (() => { const M = new Map(Object.entries({ 0x7fae62: 0x4b573c, 0x34bdad: 0x46554f, 0xf7bd2f: 0x94803e, 0x4a9be8: 0x3f5468, 0xff9348: 0x8a5a38, 0xf2604c: 0x8c3a2e, 0x46b872: 0x46604a, 0x5aa9c9: 0x56646a, 0xf2a45c: 0x5f5544, 0xb08be0: 0x4a4f58, 0x46cfe6: 0x2f8296, 0x5ccbe0: 0x39584f, 0x2a9fc4: 0x1f5c70, 0xf6e9c8: 0xcabf9f, 0x4a90bd: 0x4a5a48, 0x9a70d8: 0x565468, 0x6fa0c0: 0x5f6b66, 0x7fb08a: 0x55604f, 0xd9a05a: 0x6b6f66, 0xe0604a: 0x7d3b2f }).map(([a, b]) => [+a, b])); return c => { let q = M.get(c); if (q !== undefined) return q; const [r, g, b] = rgbf(c), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; let s = mx ? d / mx : 0, v = mx; if (s < .13) v = Math.min(v * .86, .80); else if (h < 14 || h > 345) { s = Math.min(s * .68, .58); v *= .58; } else if (h < 44) { s = Math.min(s * .66, .44); v *= .62; } else if (h < 68) { s = Math.min(s * .52, .38); v *= .66; } else if (h < 160) { h = lerp(h, 88, .55); s = Math.min(s * .52, .34); v *= .54; } else if (h < 200) { s = Math.min(s * .28, .20); v *= .62; } else if (h < 255) { s = Math.min(s * .42, .30); v *= .58; } else { s = Math.min(s * .22, .16); v *= .60; } const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))); }; q = (f(5) << 16) | (f(3) << 8) | f(1); M.set(c, q); return q; }; })();

class Geo {
  constructor(seed = 7) {
    this.P = []; this.N = []; this.C = []; this.M = []; this.F = []; this.I = []; this.nv = 0; this.fl = 0; this.runs = [];
    this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.st = []; this.sol = []; this.r = mulberry(seed);
    this.emi = 0; this.gloss = 0; this.wind = 0; this.kind = 0; this.tex = 0; this.real = 1; this.tess = 0; this.solid = true; this.jit = 0;
    this.slots = []; this.lights = []; this.signs = []; this.puffs = []; this.fans = []; this.posts = {}; this.tms = [];
  }
  /* transform stack */
  push() { this.st.push(this.m.slice()); return this; }
  pop() { this.m = this.st.pop(); return this; }
  t(x, y, z) { const m = this.m; m[3] += m[0] * x + m[1] * y + m[2] * z; m[7] += m[4] * x + m[5] * y + m[6] * z; m[11] += m[8] * x + m[9] * y + m[10] * z; return this; }
  ry(a) { const c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 12; i += 4) { const x = m[i], z = m[i + 2]; m[i] = x * c - z * s; m[i + 2] = x * s + z * c; } return this; }
  rx(a) { const c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 12; i += 4) { const y = m[i + 1], z = m[i + 2]; m[i + 1] = y * c + z * s; m[i + 2] = -y * s + z * c; } return this; }
  rz(a) { const c = Math.cos(a), s = Math.sin(a), m = this.m; for (let i = 0; i < 12; i += 4) { const x = m[i], y = m[i + 1]; m[i] = x * c + y * s; m[i + 1] = -x * s + y * c; } return this; }
  sc(x, y = x, z = x) { const m = this.m; for (let i = 0; i < 12; i += 4) { m[i] *= x; m[i + 1] *= y; m[i + 2] *= z; } return this; }
  at(x, y, z, ry, fn) { this.push(); this.t(x, y, z); if (ry) this.ry(ry); fn(this); this.pop(); return this; }
  /* material switches that restore themselves */
  mat(o, fn) { const s = {}; for (const k in o) { s[k] = this[k]; this[k] = o[k]; } fn(this); Object.assign(this, s); return this; }
  /* surface texture by name, e.g. g.tx('BOARD', () => ...) */
  tx(n, fn) { return this.mat({ tex: n ? TEX[n] + 1 : 0 }, fn); }
  pt(x, y, z) { const m = this.m; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
  dir(x, y, z) { const m = this.m; return V3.norm([m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]); }
  yawNow() { return Math.atan2(this.m[2], this.m[10]); }
  col(c) { let a = rgb(this.real ? realC(c) : c); if (this.jit) { const k = 1 + (this.r() - .5) * 2 * this.jit; a = a.map(v => clamp(v * k, 0, 255)); } return a; }
  v(p, n, c) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); this.C.push(Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2]), 255); this.M.push(Math.round(this.emi * 255), Math.round(this.gloss * 255), Math.round(this.wind * 255), this.kind + 8 * this.tex); this.F.push(this.fl); return this.nv++; }
  /* triangles added from now on belong to layer l: 0 outside, 1.. inside of floor l-1 */
  layer(l) { this.runs.push([this.I.length, l]); return this; }
  /* world-space triangle / quad (already transformed) */
  triW(a, b, c, col) { const n = V3.norm(V3.cross(V3.sub(b, a), V3.sub(c, a))); const i = this.v(a, n, col); this.v(b, n, col); this.v(c, n, col); this.I.push(i, i + 1, i + 2); }
  quadW(a, b, c, d, col) {
    const n = V3.norm(V3.cross(V3.sub(c, a), V3.sub(d, b)));
    let nu = 1, nv = 1; if (this.tess) { nu = Math.max(1, Math.min(24, Math.ceil(V3.len(V3.sub(b, a)) / this.tess))); nv = Math.max(1, Math.min(24, Math.ceil(V3.len(V3.sub(d, a)) / this.tess))); }
    const base = this.nv;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, w = j / nv; this.v(V3.lerp(V3.lerp(a, b, u), V3.lerp(d, c, u), w), n, col); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = base + j * (nu + 1) + i; this.I.push(o, o + 1, o + nu + 2, o, o + nu + 2, o + nu + 1); }
  }
  tri(a, b, c, col) { this.triW(this.pt(...a), this.pt(...b), this.pt(...c), this.col(col)); return this; }
  quad(a, b, c, d, col) { this.quadW(this.pt(...a), this.pt(...b), this.pt(...c), this.pt(...d), this.col(col)); return this; }
  two(a, b, c, d, col) { this.quad(a, b, c, d, col); this.quad(d, c, b, a, col); return this; }
  addSolid(cx, cy, cz, hx, hy, hz) { if (this.solid) this.sol.push({ m: this.m.slice(), c: [cx, cy, cz], h: [hx, hy, hz] }); }
  /* box: x,z are the centre, y is the bottom. b = bevel */
  box(x, y, z, w, h, d, col, b = 0) {
    const X = w / 2, Z = d / 2, c = this.col(col); this.addSolid(x, y + h / 2, z, X, h / 2, Z);
    const q = (a, b2, c2, d2, k) => this.quadW(this.pt(...a), this.pt(...b2), this.pt(...c2), this.pt(...d2), k ? c.map(v => v * k) : c);
    if (!b) {
      const x0 = x - X, x1 = x + X, y0 = y, y1 = y + h, z0 = z - Z, z1 = z + Z;
      q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
      q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
      q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
      q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
      q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
      if (y0 > .02) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
      return this;
    }
    b = Math.min(b, X * .9, Z * .9, h * .45); const lt = 1.07;
    const xs = [x - X, x + X], zs = [z - Z, z + Z], ys = [y, y + h];
    /* faces */
    q([xs[0] + b, ys[1], zs[1] - b], [xs[1] - b, ys[1], zs[1] - b], [xs[1] - b, ys[1], zs[0] + b], [xs[0] + b, ys[1], zs[0] + b]);
    q([xs[0] + b, ys[0] + b, zs[1]], [xs[1] - b, ys[0] + b, zs[1]], [xs[1] - b, ys[1] - b, zs[1]], [xs[0] + b, ys[1] - b, zs[1]]);
    q([xs[1] - b, ys[0] + b, zs[0]], [xs[0] + b, ys[0] + b, zs[0]], [xs[0] + b, ys[1] - b, zs[0]], [xs[1] - b, ys[1] - b, zs[0]]);
    q([xs[1], ys[0] + b, zs[1] - b], [xs[1], ys[0] + b, zs[0] + b], [xs[1], ys[1] - b, zs[0] + b], [xs[1], ys[1] - b, zs[1] - b]);
    q([xs[0], ys[0] + b, zs[0] + b], [xs[0], ys[0] + b, zs[1] - b], [xs[0], ys[1] - b, zs[1] - b], [xs[0], ys[1] - b, zs[0] + b]);
    if (y > .02) q([xs[0] + b, ys[0], zs[0] + b], [xs[1] - b, ys[0], zs[0] + b], [xs[1] - b, ys[0], zs[1] - b], [xs[0] + b, ys[0], zs[1] - b]);
    /* top and bottom edges */
    for (const s of [1, 0]) {
      if (!s && y <= .02) continue; const Y = ys[s], Yi = s ? Y - b : Y + b, k = s ? lt : .94;
      const e = [[[xs[0] + b, Yi, zs[1]], [xs[1] - b, Yi, zs[1]], [xs[1] - b, Y, zs[1] - b], [xs[0] + b, Y, zs[1] - b]], [[xs[1] - b, Yi, zs[0]], [xs[0] + b, Yi, zs[0]], [xs[0] + b, Y, zs[0] + b], [xs[1] - b, Y, zs[0] + b]],
      [[xs[1], Yi, zs[1] - b], [xs[1], Yi, zs[0] + b], [xs[1] - b, Y, zs[0] + b], [xs[1] - b, Y, zs[1] - b]], [[xs[0], Yi, zs[0] + b], [xs[0], Yi, zs[1] - b], [xs[0] + b, Y, zs[1] - b], [xs[0] + b, Y, zs[0] + b]]];
      for (const f of e) s ? q(...f, k) : q(f[1], f[0], f[3], f[2], k);
    }
    /* upright edges */
    const u = [[[xs[1] - b, zs[1]], [xs[1], zs[1] - b]], [[xs[1], zs[0] + b], [xs[1] - b, zs[0]]], [[xs[0] + b, zs[0]], [xs[0], zs[0] + b]], [[xs[0], zs[1] - b], [xs[0] + b, zs[1]]]];
    for (const [a, d2] of u) q([a[0], ys[0] + b, a[1]], [d2[0], ys[0] + b, d2[1]], [d2[0], ys[1] - b, d2[1]], [a[0], ys[1] - b, a[1]], 1.03);
    /* corners */
    const cc = c.map(v => v * lt);
    for (const [i, a, d2] of [[0, [xs[1] - b, zs[1]], [xs[1], zs[1] - b]], [1, [xs[1], zs[0] + b], [xs[1] - b, zs[0]]], [2, [xs[0] + b, zs[0]], [xs[0], zs[0] + b]], [3, [xs[0], zs[1] - b], [xs[0] + b, zs[1]]]]) {
      const tx = i < 2 ? xs[1] - b : xs[0] + b, tz = i === 0 || i === 3 ? zs[1] - b : zs[0] + b;
      this.triW(this.pt(a[0], ys[1] - b, a[1]), this.pt(d2[0], ys[1] - b, d2[1]), this.pt(tx, ys[1], tz), cc);
      if (y > .02) this.triW(this.pt(d2[0], ys[0] + b, d2[1]), this.pt(a[0], ys[0] + b, a[1]), this.pt(tx, ys[0], tz), c);
    }
    return this;
  }

  /* soft box: cheap bevel for small parts, truly round when seg is 2 or more */
  rbox(x, y, z, w, h, d, r, col, seg = 2) { if (seg > 1) return this.round(x, y, z, w, h, d, r, col, seg); const m = Math.min(w, h, d); return m < .115 ? this.box(x, y, z, w, h, d, col) : this.box(x, y, z, w, h, d, col, Math.min(r, m * .3)); }
  /* box with truly round edges and smooth normals; y is the bottom */
  round(x, y, z, w, h, d, r, col, seg = 2) {
    const X = w / 2, Y = h / 2, Z = d / 2; r = Math.min(r, X, Y, Z); const c = this.col(col), cy = y + Y; this.addSolid(x, cy, z, X * .9, Y * .9, Z * .9);
    const ax = H => { const a = []; for (let i = 0; i <= seg; i++) a.push(-H + r * (1 - Math.cos(i / seg * PI / 2))); if (H - r > .0005) for (let i = seg; i >= 0; i--) a.push(H - r * (1 - Math.cos(i / seg * PI / 2))); else for (let i = seg - 1; i >= 0; i--) a.push(H - r * (1 - Math.cos(i / seg * PI / 2))); return a; };
    const A = [ax(X), ax(Y), ax(Z)], H = [X, Y, Z];
    for (let f = 0; f < 3; f++) for (const s of [1, -1]) {
      const u = (f + 1) % 3, v = (f + 2) % 3, U = A[u], V = A[v], base = this.nv;
      for (const b of V) for (const a of U) { const p = [0, 0, 0]; p[f] = s * H[f]; p[u] = a; p[v] = b; const q = p.map((k, i) => clamp(k, -(H[i] - r), H[i] - r)), n = V3.norm([p[0] - q[0], p[1] - q[1], p[2] - q[2]]); this.v(this.pt(x + q[0] + n[0] * r, cy + q[1] + n[1] * r, z + q[2] + n[2] * r), this.dir(n[0], n[1], n[2]), c); }
      const nu = U.length; for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < nu - 1; i++) { const o = base + j * nu + i; s > 0 ? this.I.push(o, o + 1, o + nu + 1, o, o + nu + 1, o + nu) : this.I.push(o, o + nu + 1, o + 1, o, o + nu, o + nu + 1); }
    }
    return this;
  }
  /* turned shape: profile is [[radius, y], ...] from bottom to top */
  lathe(x, y, z, prof, col, n = 12, sx = 1, sz = 1) {
    const cols = Array.isArray(col) ? col : null, base = this.nv, m = prof.length; for (let j = 0; j < m; j++) { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(m - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], c = this.col(cols ? cols[Math.min(j, cols.length - 1)] : col); for (let i = 0; i <= n; i++) { const t = i / n * TAU, cs = Math.cos(t), sn = Math.sin(t); this.v(this.pt(x + cs * prof[j][0] * sx, y + prof[j][1], z + sn * prof[j][0] * sz), this.dir(cs * dy / sx, -dr, sn * dy / sz), c); } }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const o = base + j * (n + 1) + i; this.I.push(o, o + n + 1, o + n + 2, o, o + n + 2, o + 1); }
    const R = Math.max(...prof.map(p => p[0])); this.addSolid(x, y + (prof[0][1] + prof[m - 1][1]) / 2, z, R * .75 * sx, Math.abs(prof[m - 1][1] - prof[0][1]) / 2, R * .75 * sz); return this;
  }
  /* upright cylinder / cone, y is the bottom */
  cyl(x, y, z, r0, r1, h, col, n = 10, cap = 3) {
    const c = this.col(col), ring = (r, Y) => { const a = []; for (let i = 0; i < n; i++) { const t = i / n * TAU; a.push([x + Math.cos(t) * r, Y, z + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); } return a; };
    this.addSolid(x, y + h / 2, z, Math.max(r0, r1) * .8, h / 2, Math.max(r0, r1) * .8);
    const A = ring(r0, y), B = ring(r1, y + h), sl = (r0 - r1) / (h || 1), base = this.nv;
    for (let i = 0; i < n; i++) { const nn = this.dir(A[i][3], sl, A[i][4]); this.v(this.pt(A[i][0], A[i][1], A[i][2]), nn, c); this.v(this.pt(B[i][0], B[i][1], B[i][2]), nn, c); }
    for (let i = 0; i < n; i++) { const a = base + i * 2, b = base + ((i + 1) % n) * 2; this.I.push(a, a + 1, b + 1, a, b + 1, b); }
    if (cap & 1 && r1 > .001) { const nn = this.dir(0, 1, 0), o = this.v(this.pt(x, y + h, z), nn, c); for (let i = 0; i < n; i++) this.v(this.pt(B[i][0], B[i][1], B[i][2]), nn, c); for (let i = 0; i < n; i++) this.I.push(o, o + 1 + (i + 1) % n, o + 1 + i); }
    if (cap & 2 && r0 > .001 && y > .02) { const nn = this.dir(0, -1, 0), o = this.v(this.pt(x, y, z), nn, c); for (let i = 0; i < n; i++) this.v(this.pt(A[i][0], A[i][1], A[i][2]), nn, c); for (let i = 0; i < n; i++) this.I.push(o, o + 1 + i, o + 1 + (i + 1) % n); }
    return this;
  }
  /* rod between two points */
  rod(a, b, r, col, n = 6) {
    const d = V3.sub(b, a), L = V3.len(d); this.push(); this.t(...a);
    const yaw = Math.atan2(d[0], d[2]), pit = Math.acos(clamp(d[1] / (L || 1), -1, 1)); this.ry(yaw); this.rx(pit);
    this.cyl(0, 0, 0, r, r, L, col, n); this.pop(); return this;
  }
  /* blob: a lumpy ball, used for leaves, bushes, rocks, cushions */
  ball(x, y, z, rx, ry, rz, col, o = {}) {
    const { sub = 1, lump = 0, flat = false, grad = 0, seed = 0 } = o, base = Geo.ico(sub), c = this.col(col), P = [];
    if (o.solid !== false) this.addSolid(x, y, z, rx * .7, ry * .7, rz * .7);
    for (const p of base.v) { const k = 1 + lump * ((hash2(Math.round(p[0] * 97) + seed * 31, Math.round(p[1] * 89 + p[2] * 53)) - .5) * 2); P.push([x + p[0] * rx * k, y + p[1] * ry * k, z + p[2] * rz * k, p]); }
    const shade = p => { const k = grad ? 1 + grad * p[1] : 1; return c.map(v => clamp(v * k, 0, 255)); };
    if (flat) for (const [a, b, d] of base.f) { const A = this.pt(...P[a]), B = this.pt(...P[b]), D = this.pt(...P[d]), n = V3.norm(V3.cross(V3.sub(B, A), V3.sub(D, A))), i = this.v(A, n, shade(P[a][3])); this.v(B, n, shade(P[b][3])); this.v(D, n, shade(P[d][3])); this.I.push(i, i + 1, i + 2); }
    else { const i0 = this.nv; for (const p of P) this.v(this.pt(p[0], p[1], p[2]), this.dir(p[3][0] / rx, p[3][1] / ry, p[3][2] / rz), shade(p[3])); for (const [a, b, d] of base.f) this.I.push(i0 + a, i0 + b, i0 + d); }
    return this;
  }
  static ico(sub) {
    Geo._ico = Geo._ico || {}; if (Geo._ico[sub]) return Geo._ico[sub];
    const t = (1 + Math.sqrt(5)) / 2; let v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(V3.norm);
    let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let s = 0; s < sub; s++) { const mid = {}, nf = []; const M = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] === undefined) { mid[k] = v.length; v.push(V3.norm(V3.mul(V3.add(v[a], v[b]), .5))); } return mid[k]; }; for (const [a, b, c] of f) { const x = M(a, b), y = M(b, c), z = M(c, a); nf.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); } f = nf; }
    return Geo._ico[sub] = { v, f };
  }
  /* extrude a flat polygon [[x,z],...] upwards, any winding */
  prism(poly, y, h, col, side = col) {
    let ar = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; ar += p[0] * q[1] - q[0] * p[1]; }); if (ar < 0) poly = poly.slice().reverse();
    const n = poly.length, c = this.col(col);
    let cx = 0, cz = 0; poly.forEach(p => { cx += p[0] / n; cz += p[1] / n; });
    const nn = this.dir(0, 1, 0), o = this.v(this.pt(cx, y + h, cz), nn, c); for (const p of poly) this.v(this.pt(p[0], y + h, p[1]), nn, c);
    for (let i = 0; i < n; i++) this.I.push(o, o + 1 + (i + 1) % n, o + 1 + i);
    if (h) for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; this.quad([b[0], y, b[1]], [a[0], y, a[1]], [a[0], y + h, a[1]], [b[0], y + h, b[1]], side); }
    return this;
  }
  /* cloth that waves in the wind; pole edge at x=0 */
  cloth(x, y, z, w, h, col, seg = 6) {
    const k = this.kind, wd = this.wind; this.kind = KIND.FLAG;
    for (let i = 0; i < seg; i++) for (const s of [0, 1]) {
      const a = i / seg, b = (i + 1) / seg, c = this.col(typeof col === 'function' ? col(i / seg) : col), n = this.dir(0, 0, s ? 1 : -1);
      const V = (u, yy) => { this.wind = u; return this.v(this.pt(x + u * w, yy, z), n, c); };
      const i0 = V(a, y); V(b, y); V(b, y + h); V(a, y + h); s ? this.I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3) : this.I.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2);
    }
    this.kind = k; this.wind = wd; return this;
  }
  /* markers read by the simulation */
  /* a painted model standing here (see tm.js); out: also seen when the house is closed */
  tm(n, x, y, z, yaw = 0, o = {}) { const p = this.pt(x, y, z); this.tms.push({ n, x: p[0], y: p[1], z: p[2], yaw: yaw + this.yawNow(), ...o }); return this; }
  slot(type, x, y, z, yaw = 0, o = {}) { const p = this.pt(x, y, z); this.slots.push({ type, x: p[0], y: p[1], z: p[2], yaw: yaw + this.yawNow(), ...o }); return this; }
  light(x, y, z, r = 5, col = 0xffc978, k = 1) { const p = this.pt(x, y, z); this.lights.push({ x: p[0], y: p[1], z: p[2], r, col, k }); return this; }
  sign(text, x, y, z, w, h, yaw = 0, style = 'board') { const p = this.pt(x, y, z); this.signs.push({ text, x: p[0], y: p[1], z: p[2], w, h, yaw: yaw + this.yawNow(), style, f: this.fl || 0 }); return this; }
  puff(type, x, y, z, rate = 1) { const p = this.pt(x, y, z); this.puffs.push({ type, x: p[0], y: p[1], z: p[2], rate }); return this; }
  fan(x, y, z) { const p = this.pt(x, y, z); this.fans.push(p); return this; }
  bounds() { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < this.P.length; i += 3) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], this.P[i + k]); b[k] = Math.max(b[k], this.P[i + k]); } return [a, b]; }

  /* ambient occlusion, stored in the colour's alpha */
  bake(strength = 1, vs = .17) {
    if (!this.nv) return this;
    const [lo, hi] = this.bounds(), pad = .6, ox = lo[0] - pad, oz = lo[2] - pad, nx = Math.ceil((hi[0] - lo[0] + pad * 2) / vs), ny = Math.ceil((Math.min(hi[1], 9) + .4) / vs), nz = Math.ceil((hi[2] - lo[2] + pad * 2) / vs);
    const V = new Uint8Array(nx * ny * nz);
    for (const s of this.sol) {
      const m = s.m, h = s.h, c = [m[0] * s.c[0] + m[1] * s.c[1] + m[2] * s.c[2] + m[3], m[4] * s.c[0] + m[5] * s.c[1] + m[6] * s.c[2] + m[7], m[8] * s.c[0] + m[9] * s.c[1] + m[10] * s.c[2] + m[11]];
      const ex = i => Math.abs(m[i]) * h[0] + Math.abs(m[i + 1]) * h[1] + Math.abs(m[i + 2]) * h[2], e = [ex(0), ex(4), ex(8)];
      const lx = m[0] * m[0] + m[4] * m[4] + m[8] * m[8], ly = m[1] * m[1] + m[5] * m[5] + m[9] * m[9], lz = m[2] * m[2] + m[6] * m[6] + m[10] * m[10], g = vs * .42;
      const x0 = Math.max(0, Math.floor((c[0] - e[0] - ox) / vs)), x1 = Math.min(nx - 1, Math.floor((c[0] + e[0] - ox) / vs)), y0 = Math.max(0, Math.floor((c[1] - e[1]) / vs)), y1 = Math.min(ny - 1, Math.floor((c[1] + e[1]) / vs)), z0 = Math.max(0, Math.floor((c[2] - e[2] - oz) / vs)), z1 = Math.min(nz - 1, Math.floor((c[2] + e[2] - oz) / vs));
      for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = ox + (x + .5) * vs - c[0], py = (y + .5) * vs - c[1], pz = oz + (z + .5) * vs - c[2];
        if (Math.abs((px * m[0] + py * m[4] + pz * m[8]) / lx) <= h[0] + g && Math.abs((px * m[1] + py * m[5] + pz * m[9]) / ly) <= h[1] + g * .6 && Math.abs((px * m[2] + py * m[6] + pz * m[10]) / lz) <= h[2] + g) V[(z * ny + y) * nx + x] = 1;
      }
    }
    if (!Geo.rays) { Geo.rays = []; for (let i = 0; i < 30; i++) { const y = 1 - 2 * (i + .5) / 30, r = Math.sqrt(1 - y * y), a = i * 2.39996; Geo.rays.push([Math.cos(a) * r, y, Math.sin(a) * r]); } }
    const steps = [.16, .32, .5, .72, 1, 1.35, 1.8], cache = new Map();
    for (let i = 0; i < this.nv; i++) {
      const p = i * 3, n0 = this.N[p], n1 = this.N[p + 1], n2 = this.N[p + 2], X = this.P[p] + n0 * .14, Y = this.P[p + 1] + n1 * .14, Z = this.P[p + 2] + n2 * .14;
      const key = (((Math.round(X * 14) + 1024) * 256 + Math.round(Y * 14) + 32) * 2048 + Math.round(Z * 14) + 1024) * 343 + (Math.round(n0 * 3) + 3) * 49 + (Math.round(n1 * 3) + 3) * 7 + Math.round(n2 * 3) + 3; let ao = cache.get(key);
      if (ao === undefined) {
        let occ = 0, sum = 0;
        for (const d of Geo.rays) {
          const w = d[0] * n0 + d[1] * n1 + d[2] * n2; if (w < .08) continue; sum += w;
          for (const s of steps) {
            const yy = Y + d[1] * s; if (yy < 0) { occ += w * (1 - s / 2.2) * .8; break; }
            const xi = Math.floor((X + d[0] * s - ox) / vs), yi = Math.floor(yy / vs), zi = Math.floor((Z + d[2] * s - oz) / vs);
            if (xi < 0 || zi < 0 || xi >= nx || zi >= nz || yi >= ny) break;
            if (V[(zi * ny + yi) * nx + xi]) { occ += w * (1 - s / 2.2); break; }
          }
        }
        ao = clamp(1 - occ / (sum || 1) * 1.15 * strength, .22, 1); cache.set(key, ao);
      }
      this.C[i * 4 + 3] = ao * 255;
    }
    return this;
  }
}
