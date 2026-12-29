'use strict';
/* ---------- Trees and plants ----------
   Bark is solid geometry. Leaves are pictures of real-looking branch clusters on cards that turn to
   the viewer, piled into crowns. Each kind has a near and a far version and is drawn instanced. */
const LEAF = { rain: [0, 0, 512, 512], jung: [512, 0, 512, 512], angs: [1024, 0, 512, 512], shrub: [1536, 0, 512, 512], palm: [0, 512, 1024, 256], banana: [0, 768, 1024, 256], grass: [1024, 512, 512, 512] };
for (const k in LEAF) { const r = LEAF[k]; LEAF[k] = [(r[0] + 3) / 2048, (r[1] + 3) / 1024, (r[2] - 6) / 2048, (r[3] - 6) / 1024]; }

class PlantGeo {
  constructor(seed) { this.V = []; this.I = []; this.n = 0; this.r = mulberry(seed); }
  v(p, n, w, u, c, ao, cx = 0, cy = 0) { this.V.push([p, n, w, u, c, ao, cx, cy]); return this.n++; }
  /* a bent, tapering tube of bark through points [x,y,z,radius] */
  trunk(pts, col = 0xb4b4b4, seg = 7, rep = 1.2) {
    let len = 0; const base = this.n, m = pts.length; for (let i = 0; i < m; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)]; if (i) len += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); const d = V3.norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), x = V3.norm(V3.cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), z = V3.cross(d, x); for (let k = 0; k <= seg; k++) { const t = k / seg * TAU, c = Math.cos(t), s = Math.sin(t), n = [x[0] * c + z[0] * s, x[1] * c + z[1] * s, x[2] * c + z[2] * s]; this.v([p[0] + n[0] * p[3], p[1] + n[1] * p[3], p[2] + n[2] * p[3]], n, 0, [k / seg * rep, len * .55], col, 1); } }
    for (let i = 0; i < m - 1; i++) for (let k = 0; k < seg; k++) { const o = base + i * (seg + 1) + k; this.I.push(o, o + 1, o + seg + 2, o, o + seg + 2, o + seg + 1); } return this;
  }
  /* one leaf cluster that faces the viewer */
  card(x, y, z, s, cell, n, ao, col, o = {}) { const L = LEAF[cell], a = o.rot === undefined ? (this.r() - .5) * 1.1 : o.rot, c = Math.cos(a), q = Math.sin(a), fl = this.r() < .5 ? -1 : 1, w = o.w === undefined ? .8 : o.w, sy = s * (o.sy || .9), i = this.n; for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const X = cx * s, Y = cy * sy; this.v([x, y, z], n, w, [L[0] + (cx * fl * .5 + .5) * L[2], L[1] + (.5 - cy * .5) * L[3]], col, ao, X * c - Y * q, X * q + Y * c); } this.I.push(i, i + 1, i + 2, i, i + 2, i + 3); return this; }
  /* a dome of clusters */
  crown(x, y, z, rx, ry, rz, num, s, cell, col, o = {}) {
    const lo = o.lo === undefined ? -.35 : o.lo; for (let i = 0; i < num; i++) { const t = (i + .5) / num, e = lerp(1, lo, t), a = i * 2.39996 + (this.r() - .5) * .5, h = Math.sqrt(Math.max(0, 1 - e * e)), k = .80 + this.r() * .18, n = V3.norm([Math.cos(a) * h / rx, (e + .18) / ry, Math.sin(a) * h / rz]), c = mixc(col, shadeC(col, .84 + this.r() * .3), .8); this.card(x + Math.cos(a) * h * rx * k, y + e * ry * k, z + Math.sin(a) * h * rz * k, s * (.85 + this.r() * .32), cell, n, clamp(lerp(.42, 1, (e - lo) / (1 - lo)) + (this.r() - .5) * .1, .3, .99), c, o); }
    if (o.core !== false) this.card(x, y - ry * .05, z, Math.max(rx, ry) * .82, cell, [0, 1, 0], .34, shadeC(col, .8), { ...o, w: .5 }); return this;
  }
  /* a drooping strip with a leaf picture along it */
  frond(x, y, z, yaw, len, wid, lift, droop, cell, col, seg = 5) {
    const L = LEAF[cell], cs = Math.cos(yaw), sn = Math.sin(yaw), P = []; let px = 0, py = 0; for (let i = 0; i <= seg; i++) { const t = i / seg; P.push([t * len * (1 - t * droop * .22), lift * t - droop * t * t * len * .62]); }
    const base = this.n; for (let i = 0; i <= seg; i++) { const t = i / seg, a = P[Math.max(0, i - 1)], b = P[Math.min(seg, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, n = [-dy / q * cs, dx / q, -dy / q * sn], w = wid * (cell === 'palm' ? 1 : .96), dip = cell === 'palm' ? -.16 * wid : .06 * wid; for (const s of [-1, 0, 1]) this.v([x + P[i][0] * cs - s * w * sn, y + P[i][1] + (s ? dip * 2 : 0), z + P[i][0] * sn + s * w * cs], V3.norm([n[0] - s * .35 * sn, n[1], n[2] + s * .35 * cs]), (cell === 'palm' ? .5 : .25) + t * (cell === 'palm' ? .5 : .75), [L[0] + t * L[2], L[1] + (s * .5 + .5) * L[3]], col, clamp(.55 + t * .5, 0, .99)); }
    for (let i = 0; i < seg; i++) for (const k of [0, 1]) { const o = base + i * 3 + k; this.I.push(o, o + 3, o + 4, o, o + 4, o + 1); } return this;
  }
  mesh() {
    const gl = GFX.gl, n = this.n, B = new ArrayBuffer(n * 32), f = new Float32Array(B), i8 = new Int8Array(B), u8 = new Uint8Array(B), u16 = new Uint16Array(B); let R = 0, H = 0;
    this.V.forEach(([p, nn, w, uv, c, ao, cx, cy], i) => { const o = i * 8, b = i * 32; f[o] = p[0]; f[o + 1] = p[1]; f[o + 2] = p[2]; for (let k = 0; k < 3; k++) i8[b + 12 + k] = clamp(Math.round(nn[k] * 127), -127, 127); i8[b + 15] = Math.round(w * 127); if (w > 0 || cx || cy) { u16[b / 2 + 8] = clamp(uv[0]) * 65535; u16[b / 2 + 9] = clamp(uv[1]) * 65535; } else { u16[b / 2 + 8] = clamp(uv[0] / 8) * 65535; u16[b / 2 + 9] = clamp(uv[1] / 8) * 65535; } const q = rgb(c); u8[b + 20] = q[0]; u8[b + 21] = q[1]; u8[b + 22] = q[2]; u8[b + 23] = ao >= 1 ? 255 : Math.min(253, Math.round(ao * 255)); f[o + 6] = cx; f[o + 7] = cy; R = Math.max(R, Math.hypot(p[0], p[2]) + Math.abs(cx)); H = Math.max(H, p[1] + Math.abs(cy)); });
    const vb = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.I), gl.STATIC_DRAW);
    return { vb, ib, n: this.I.length, tris: this.I.length / 3, R, H, type: gl.UNSIGNED_SHORT };
  }
}

const Flora = {
  kinds: {
    /* rain tree: a wide umbrella on a few long limbs */
    rain(g, lo) { const T = 0xa8a090; g.trunk([[0, -.1, 0, .30], [0, .35, 0, .20], [.03, 1.25, .02, .16]], T, lo ? 5 : 9, 2); if (!lo) for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; g.trunk([[.03, 1.15, .02, .11], [Math.cos(a) * .7, 1.85, Math.sin(a) * .7, .075], [Math.cos(a) * 1.7, 2.45, Math.sin(a) * 1.7, .035]], T, 5, 1); } lo ? g.crown(0, 2.55, 0, 2.05, .62, 2.05, 8, 1.12, 'rain', 0xc4c79c, { lo: -.2 }) : g.crown(0, 2.5, 0, 2.3, .72, 2.3, 27, .86, 'rain', 0xc4c79c, { lo: -.3 }); },
    /* tall forest tree */
    jungle(g, lo) { const T = 0xb8b0a4; g.trunk([[0, -.1, 0, .22], [0, .5, 0, .14], [.06, 1.9, .03, .11], [.02, 3.0, 0, .06]], T, lo ? 4 : 7, 1.4); lo ? g.crown(0, 3.15, 0, .95, .92, .95, 5, 1.0, 'jung', 0xb4bc98, { lo: -.4 }) : (g.crown(0, 3.25, 0, 1.12, 1.0, 1.12, 13, .72, 'jung', 0xb4bc98, { lo: -.5 }), g.crown(.55, 2.35, .3, .55, .42, .55, 4, .5, 'jung', 0x9aa582, { core: false, lo: -.2 })); },
    /* middle-sized shade tree */
    round(g, lo) { const T = 0xa89c88; g.trunk([[0, -.1, 0, .19], [0, .4, 0, .12], [-.03, 1.4, .02, .09]], T, lo ? 4 : 7, 1.2); lo ? g.crown(0, 2.0, 0, .95, .85, .95, 5, .95, 'rain', 0xd2cf98) : g.crown(0, 1.98, 0, 1.12, .92, 1.12, 14, .70, 'rain', 0xd2cf98, { lo: -.5 }); },
    /* angsana in bloom */
    pink(g, lo) { const T = 0xa09684; g.trunk([[0, -.1, 0, .20], [0, .4, 0, .13], [.04, 1.3, 0, .10]], T, lo ? 4 : 7, 1.2); lo ? g.crown(0, 2.1, 0, 1.1, .8, 1.1, 5, 1.0, 'angs', 0x9ca67e) : g.crown(0, 2.05, 0, 1.3, .92, 1.3, 15, .74, 'angs', 0x9ca67e, { lo: -.45 }); },
    /* durian: a narrow cone */
    durian(g, lo) { const T = 0x9c9080; g.trunk([[0, -.1, 0, .18], [0, .5, 0, .12], [0, 2.8, 0, .05]], T, lo ? 4 : 6, 1.2); const L = lo ? [[1.6, .85, 3], [2.6, .6, 2], [3.3, .3, 1]] : [[1.35, .92, 6], [2.05, .78, 6], [2.75, .58, 4], [3.35, .32, 2]]; for (const [y, r, n] of L) g.crown(0, y, 0, r, .3, r, n, lo ? .85 : .56, 'jung', 0xc2b98c, { core: false, lo: -.2 }); if (!lo) g.card(0, 2.1, 0, .9, 'jung', [0, 1, 0], .36, 0x808a68, { sy: 1.4, rot: 0 }); },
    palm(g, lo) { const P = t => [Math.sin(t * 1.2) * .62, t * 3.1 - .1, 0, lerp(.115, .07, t) + (t < .08 ? .05 : 0)]; g.trunk([0, .08, .3, .55, .8, 1].map(P), 0xaea48f, lo ? 4 : 7, 1); const q = P(1), k = lo ? 7 : 13; for (let i = 0; i < k; i++) { const u = i % 3; g.frond(q[0], q[1], q[2], i / k * TAU + g.r() * .3, 1.45 + g.r() * .25, .30, [.62, .30, -.05][u], [.75, .9, 1.1][u], 'palm', mixc(0xffffc8, 0xffefb0, u / 4), lo ? 3 : 5); } if (!lo) for (let i = 0; i < 5; i++) { const a = i * 1.257; g.trunk([[q[0] + Math.cos(a) * .11, q[1] - .20, Math.sin(a) * .11, .06], [q[0] + Math.cos(a) * .13, q[1] - .10, Math.sin(a) * .13, .075], [q[0] + Math.cos(a) * .11, q[1] - .01, Math.sin(a) * .11, .03]], 0x9aa050, 6, .3); } },
    banana(g, lo) { for (const [x, z, h] of lo ? [[0, 0, .7]] : [[0, 0, .8], [.35, .2, .55], [-.25, .3, .45]]) { g.trunk([[x, -.05, z, .10], [x, h * .6, z, .07], [x, h, z, .045]], 0xc8d090, lo ? 4 : 6, .4); const k = lo ? 5 : 7; for (let i = 0; i < k; i++) g.frond(x, h - .06, z, i / k * TAU + x * 5 + g.r() * .4, .95 + g.r() * .25, .155, .85 - (i % 3) * .25, .85 + (i % 2) * .3, 'banana', mixc(0xb8bc98, 0xd0c890, g.r()), lo ? 3 : 5); } },
    mangrove(g, lo) { const T = 0x9a8c7c; for (let i = 0; i < (lo ? 4 : 7); i++) { const a = i / 7 * TAU * (lo ? 1.75 : 1); g.trunk([[Math.cos(a) * .55, -.55, Math.sin(a) * .55, .03], [Math.cos(a) * .36, .15, Math.sin(a) * .36, .035], [Math.cos(a) * .06, .55, Math.sin(a) * .06, .04]], T, 4, .5); } g.trunk([[0, .45, 0, .08], [.05, 1.2, 0, .05]], T, 5, .6); lo ? g.crown(0, 1.35, 0, .85, .5, .85, 4, .85, 'jung', 0xa0a67c) : g.crown(0, 1.35, 0, 1.0, .6, 1.0, 10, .58, 'jung', 0xa0a67c, { lo: -.4 }); },
    bush(g, lo) { lo ? g.crown(0, .30, 0, .36, .22, .36, 2, .46, 'jung', 0xb0ba8a, { w: .4 }) : g.crown(0, .30, 0, .46, .26, .46, 6, .38, 'jung', 0xb0ba8a, { w: .4, lo: -.2 }); },
    fern(g, lo) { for (let i = 0; i < (lo ? 1 : 3); i++) { const a = i * 2.1; g.card(Math.cos(a) * .14 * (lo ? 0 : 1), .34, Math.sin(a) * .14 * (lo ? 0 : 1), .40, 'grass', [0, 1, 0], .9, 0xb8bc90, { rot: 0, w: .5 }); } },
    flower(g, lo) { lo ? g.card(0, .26, 0, .38, 'shrub', [0, 1, 0], .85, 0xb8b8a0, { rot: 0, w: .3 }) : g.crown(0, .26, 0, .34, .18, .34, 4, .32, 'shrub', 0xb8b8a0, { w: .3, lo: 0 }); },
    frangi(g, lo) { const T = 0xc0b8a8; g.trunk([[0, -.05, 0, .09], [0, .55, 0, .07]], T, 6, .5); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; g.trunk([[0, .5, 0, .06], [Math.cos(a) * .3, .85, Math.sin(a) * .3, .045], [Math.cos(a) * .5, 1.2, Math.sin(a) * .5, .03]], T, 4, .4); } g.crown(0, 1.3, 0, .62, .32, .62, lo ? 4 : 9, lo ? .55 : .40, 'jung', 0xccd29c, { lo: -.2 }); },
    hedge(g, lo) { g.crown(0, .22, 0, .3, .16, .3, lo ? 2 : 4, .30, 'jung', 0xa8b484, { w: .15, lo: -.1 }); },
    tuft(g) { g.card(0, .15, 0, .19, 'grass', [0, 1, 0], .95, 0xb4bc88, { rot: 0, w: .5 }); }
  },
  M: {}, list: {}, height: { rain: 3.3, jungle: 4.3, round: 2.9, pink: 3, durian: 3.6, palm: 3.8, banana: 1.6, frangi: 1.6, mangrove: 1.9 },
  init() {
    const gl = GFX.gl; for (const k in this.kinds) { const mk = lo => { const g = new PlantGeo(k.length * 7 + (lo ? 50 : 0)); this.kinds[k](g, lo); const m = g.mesh(); m.inst = GFX.instBuf(lo ? 5200 : k === 'tuft' ? 2400 : 1100, 12); m.vaoI = this.vao(m); return m; }; this.M[k] = { hi: mk(false), lo: mk(true) }; } this.a2c = GFX.maxS > 1;
  },
  vao(m) {
    const gl = GFX.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); const A = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, 32, o); }; A(0, 3, gl.FLOAT, false, 0); A(1, 4, gl.BYTE, true, 12); A(2, 2, gl.UNSIGNED_SHORT, true, 16); A(3, 4, gl.UNSIGNED_BYTE, true, 20); A(7, 2, gl.FLOAT, false, 24); GFX.instAttr(m.inst); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null); return v;
  },
  begin() { for (const k in this.M) { this.M[k].hi.inst.n = 0; this.M[k].lo.inst.n = 0; } },
  add(k, x, y, z, yaw, s, sy, tr, tg, tb, al, sh, lo) { const m = this.M[k]; if (!m) return; const b = (lo ? m.lo : m.hi).inst; if (b.n >= b.max) return; const i = b.n++ * 12, f = b.f; f[i] = x; f[i + 1] = y; f[i + 2] = z; f[i + 3] = yaw; f[i + 4] = s; f[i + 5] = s * sy; f[i + 6] = s; f[i + 7] = sh; f[i + 8] = tr; f[i + 9] = tg; f[i + 10] = tb; f[i + 11] = al; },
  /* plants that belong to a building or a stage */
  addList(L, bx, by, bz, yaw, lo, sc = 1) { const c = Math.cos(yaw), s = Math.sin(yaw), e = Scene.shot && Scene.eye && Scene.eye[1] < 2.6 && Scene.eye; for (const p of L) if (!e || Math.hypot(bx + (p.x * c + p.z * s) * sc - e[0], bz + (-p.x * s + p.z * c) * sc - e[2]) > 1.5) this.add(p.k, bx + (p.x * c + p.z * s) * sc, by + p.y * sc, bz + (-p.x * s + p.z * c) * sc, yaw + p.r, p.s * sc, 1, 1, 1, 1, 1, 0, lo); },
  any() { for (const k in this.M) if (this.M[k].hi.inst.n || this.M[k].lo.inst.n) return true; return false; },
  flush() { for (const k in this.M) { GFX.flush(this.M[k].hi.inst); GFX.flush(this.M[k].lo.inst); } },
  draw(depth) {
    const gl = GFX.gl, u = GFX.use(depth ? 'floraD' : 'flora'), a = !depth && this.a2c && GFX.quality !== 'low'; if (u.uA2C) gl.uniform1f(u.uA2C, a ? 1 : 0); gl.disable(gl.CULL_FACE); if (a) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    for (const k in this.M) for (const m of [this.M[k].hi, this.M[k].lo]) if (m.inst.n) { gl.bindVertexArray(m.vaoI); gl.drawElementsInstanced(gl.TRIANGLES, m.n, m.type, 0, m.inst.n); Scene.draws++; Scene.tris += m.tris * m.inst.n; }
    if (a) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.CULL_FACE);
  }
};
/* inside a Geo model a plant is only a note: the drawing code adds the real plant */
const Plants = {}; for (const k of ['rain', 'jungle', 'round', 'pink', 'durian', 'palm', 'banana', 'mangrove', 'bush', 'fern', 'flower', 'frangi', 'hedge', 'tuft']) Plants[k] = g => { const p = g.pt(0, 0, 0), m = g.m, s = Math.hypot(m[0], m[4], m[8]); (g.plants = g.plants || []).push({ k, x: p[0], y: p[1], z: p[2], s, r: g.yawNow() }); };
Plants.rock = (g, lo) => { g.mat({ tex: TEX.ROCK + 1, real: 0 }, () => { g.ball(0, .12, 0, .46, .30, .4, 0x7e7a70, { sub: lo ? 1 : 2, lump: .16, grad: .12, seed: 21 }); if (!lo) { g.ball(.42, .06, .2, .22, .16, .2, 0x757168, { sub: 1, lump: .16, grad: .1, seed: 22 }); } }); };
