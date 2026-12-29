'use strict';
/* ---------- Version 9.4: nobody walks through a wall ----------
   When a building is made, the small squares of its ground (an eighth of a tile) that are filled between knee and shoulder are
   written down, with the distance from every square to the nearest filled one. Rooms behind closed walls count as filled.
   Everybody who walks or stands asks this map: Way and Troop in life5.js, Man6 and the leaders in life6.js. */
const Nav = {
  R: 18, /* room a person needs to each side, in hundredths of a tile */
  T: [], near: new Map(), sig: new Map(), v: -1, w: null, gen: 1, rd: null, LIM: 1 << 17, miss: new Set(), made: 0, seen: 0, tm: 0,

  /* ---- one building in its own coordinates ---- */
  solid(L, tms) {
    const Y0 = .26, Y1 = 1.0, N = 8, TR = []; let x0 = 9e9, x1 = -9e9, z0 = 9e9, z1 = -9e9; for (const g of L) {
      if (!g || !g.I || !g.I.length) continue; const P = g.P, I = g.I, n = I.length; for (let i = 0; i < n; i += 3) {
        const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ya = P[a + 1], yb = P[b + 1], yc = P[c + 1]; if (ya < Y0 && yb < Y0 && yc < Y0 || ya > Y1 && yb > Y1 && yc > Y1) continue; let q = [P[a], ya, P[a + 2], P[b], yb, P[b + 2], P[c], yc, P[c + 2]];
        if (ya < Y0 || yb < Y0 || yc < Y0) q = this.cut(q, Y0, 1); if (ya > Y1 || yb > Y1 || yc > Y1) q = this.cut(q, Y1, -1); if (q.length < 6) continue; TR.push(q); for (let k = 0; k < q.length; k += 3) { if (q[k] < x0) x0 = q[k]; if (q[k] > x1) x1 = q[k]; if (q[k + 2] < z0) z0 = q[k + 2]; if (q[k + 2] > z1) z1 = q[k + 2]; } } }
    /* the painted lorries and boats that belong to a building: their outline */
    for (const t of tms || []) { const m = t.out && typeof TM !== 'undefined' && TM.m(t.n); if (!m || t.y + m.b[1][1] * (t.s || 1) < Y0 || t.y > Y1) continue; const s = t.s || 1, c = Math.cos(t.yaw), n = Math.sin(t.yaw), q = []; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const X = m.b[i][0] * s * .92, Z = m.b[j][2] * s * .92, x = t.x + X * c + Z * n, z = t.z - X * n + Z * c; q.push(x, .5, z); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } TR.push(q); }
    if (!TR.length) return null; const X0 = Math.floor(x0 * N) - N - 1, Z0 = Math.floor(z0 * N) - N - 1, nx = Math.ceil(x1 * N) + N + 1 - X0, nz = Math.ceil(z1 * N) + N + 1 - Z0; if (nx * nz > 4e5) return null; const O = new Uint8Array(nx * nz), put = (x, z) => { const i = Math.floor(x * N) - X0, j = Math.floor(z * N) - Z0; if (i >= 0 && j >= 0 && i < nx && j < nz) O[j * nx + i] = 1; };
    for (const q of TR) {
      const n = q.length / 3; let a0 = 9e9, a1 = -9e9, b0 = 9e9, b1 = -9e9; for (let k = 0; k < n; k++) { const i = k * 3, j = (k + 1) % n * 3, x = q[i], z = q[i + 2], X = q[j], Z = q[j + 2], m = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Z - z)) * N * 2) + 1; for (let s = 0; s <= m; s++) put(x + (X - x) * s / m, z + (Z - z) * s / m); if (x < a0) a0 = x; if (x > a1) a1 = x; if (z < b0) b0 = z; if (z > b1) b1 = z; }
      if (a1 - a0 < .13 || b1 - b0 < .13) continue; /* a flat piece also fills its middle */ for (let j = Math.ceil(b0 * N - .5); (j + .5) / N < b1; j++) for (let i = Math.ceil(a0 * N - .5); (i + .5) / N < a1; i++) { const x = (i + .5) / N, z = (j + .5) / N; let s0 = 0, ok = 1; for (let k = 0; k < n; k++) { const u = k * 3, w = (k + 1) % n * 3, cr = (q[w] - q[u]) * (z - q[u + 2]) - (q[w + 2] - q[u + 2]) * (x - q[u]); if (Math.abs(cr) < 1e-9) continue; const s = cr > 0 ? 1 : -1; if (!s0) s0 = s; else if (s !== s0) { ok = 0; break; } } if (ok && s0) put(x, z); }
    }
    /* what cannot be reached from outside is a room behind walls */
    const S = new Int32Array(nx * nz); let n = 0; const go = k => { if (!O[k]) { O[k] = 2; S[n++] = k; } }; for (let i = 0; i < nx; i++) { go(i); go((nz - 1) * nx + i); } for (let j = 0; j < nz; j++) { go(j * nx); go(j * nx + nx - 1); } while (n) { const k = S[--n], i = k % nx, j = k / nx | 0; if (i) go(k - 1); if (i < nx - 1) go(k + 1); if (j) go(k - nx); if (j < nz - 1) go(k + nx); }
    return { nx, nz, X0, Z0, D: this.dist(O, nx, nz) };
  },
  cut(q, y, s) { const o = [], n = q.length; for (let i = 0; i < n; i += 3) { const j = (i + 3) % n, da = (q[i + 1] - y) * s, db = (q[j + 1] - y) * s; if (da >= 0) o.push(q[i], q[i + 1], q[i + 2]); if (da > 0 && db < 0 || da < 0 && db > 0) { const t = da / (da - db); o.push(q[i] + (q[j] - q[i]) * t, y, q[i + 2] + (q[j + 2] - q[i + 2]) * t); } } return o; },
  /* hundredths of a tile to the nearest filled square. O: 2 is free ground */
  dist(O, nx, nz) {
    const A = new Uint16Array(nx * nz); for (let k = 0; k < A.length; k++) A[k] = O[k] === 2 ? 9999 : 0; const lo = (k, m, w) => { const v = A[m] + w; if (v < A[k]) A[k] = v; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (!A[k]) continue; if (i) lo(k, k - 1, 5); if (j) { lo(k, k - nx, 5); if (i) lo(k, k - nx - 1, 7); if (i < nx - 1) lo(k, k - nx + 1, 7); } }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; if (!A[k]) continue; if (i < nx - 1) lo(k, k + 1, 5); if (j < nz - 1) { lo(k, k + nx, 5); if (i < nx - 1) lo(k, k + nx + 1, 7); if (i) lo(k, k + nx - 1, 7); } }
    const D = new Uint8Array(nx * nz); for (let k = 0; k < D.length; k++) D[k] = clamp(Math.round(A[k] * 2.5 - 6.2), 0, 255); return D;
  },

  /* ---- the whole island ---- */
  sync() {
    if (this.v === RT.v && this.w === W) { if (this.made !== this.seen) this.news(); return; } this.seen = this.made; this.miss.clear(); Way.sync(); const N = this.near, T = this.T, old = this.sig, sig = new Map(), ch = []; if (this.w !== W || !this.rd) { this.w = W; T.length = 0; old.clear(); this.rd = new Uint8Array(MAP * MAP); this.own = ''; ch.push([0, 0, MAP, MAP]); } this.v = RT.v; N.clear();
    for (const b of S.blds) { if (b.t === 'jetty') continue; const mk = b.b < 1 ? 'c' : MOD.key(b), k = `${b.x}.${b.z}.${b.w}.${b.d}.${b.r}.${mk}.${b.en || 1}`, o = old.get(b.id); sig.set(b.id, { k, mk, x: b.x, z: b.z, w: b.w, d: b.d, no: o && o.k === k ? o.no : 0 }); if (!o || o.k !== k) { ch.push([b.x, b.z, b.x + b.w, b.z + b.d]); if (o) ch.push([o.x, o.z, o.x + o.w, o.z + o.d]); } for (let z = Math.max(0, b.z - 1); z < Math.min(MAP, b.z + b.d + 1); z++) for (let x = Math.max(0, b.x - 1); x < Math.min(MAP, b.x + b.w + 1); x++) { const m = z * MAP + x, L = N.get(m); if (L) L.push(b); else N.set(m, [b]); } }
    for (const [id, o] of old) if (!sig.has(id)) ch.push([o.x, o.z, o.x + o.w, o.z + o.d]); this.sig = sig;
    for (const [x0, z0, x1, z1] of ch) for (let z = Math.max(0, z0 - 1); z <= Math.min(MAP - 1, z1); z++) for (let x = Math.max(0, x0 - 1); x <= Math.min(MAP - 1, x1); x++) T[z * MAP + x] = undefined;
    /* on a square or a field people walk around the stands and tents */ for (const b of S.blds) this.stands(b);
    /* doors are looked at again where something changed close by */ const R = RT.road, Q = this.rd, own = S.zones.length + ''; if (own !== this.own) { this.own = own; ch.push([0, 0, MAP, MAP]); } let n = 0; for (let k = 0; k < Q.length; k++) if (Q[k] !== R[k]) { Q[k] = R[k]; if (n++ < 400) ch.push([k % MAP, k / MAP | 0, k % MAP + 1, (k / MAP | 0) + 1]); } if (n > 400) ch.push([0, 0, MAP, MAP]);
    if (ch.length) this.gates(ch);
  },
  stands(b) { if (b.b < 1 || b.t !== 'parade' && b.t !== 'field') return; for (let z = b.z; z < b.z + b.d; z++) for (let x = b.x; x < b.x + b.w; x++) if (this.at(x + .5, z + .5) < 38) Way.cost[z * MAP + x] = 69; },
  gates(ch) { this.gen++; for (const b of S.blds) if (b.gt && b.t !== 'jetty') for (const [x0, z0, x1, z1] of ch) if (b.x + b.w > x0 - 5 && b.x < x1 + 5 && b.z + b.d > z0 - 5 && b.z < z1 + 5) { b.gt = null; break; } },
  /* models that were not there yet when somebody walked by: until then a plain box stood for them */
  news() { this.seen = this.made; if (!this.miss.size) return; const R = new Set(); for (const k of this.miss) if (MOD.cache.has(k)) R.add(k); if (!R.size) return; for (const k of R) this.miss.delete(k); const ch = []; for (const o of this.sig.values()) if (o.no && R.has(o.mk)) { o.no = 0; ch.push([o.x, o.z, o.x + o.w, o.z + o.d]); for (let z = Math.max(0, o.z - 1); z <= Math.min(MAP - 1, o.z + o.d); z++) for (let x = Math.max(0, o.x - 1); x <= Math.min(MAP - 1, o.x + o.w); x++) this.T[z * MAP + x] = undefined; } if (ch.length) { this.gates(ch); let n = 0; for (const [id, o] of this.sig) if (R.has(o.mk)) { const b = RT.byId.get(id); if (b && (b.t === 'parade' || b.t === 'field')) { this.stands(b); n++; } } if (n) { Way.c.clear(); Way.ov = -1; } } },
  FREE: 1, SHUT: new Uint8Array(64),
  tile(k) {
    const x0 = k % MAP, z0 = k / MAP | 0, L = this.near.get(k), pier = Math.abs(x0 - JETTY.x) < 2 && z0 >= JETTY.z0 - 1; if (!L) return this.T[k] = Way.cost[k] || pier ? 1 : this.SHUT; if (RT.grid[k] < 0 && !Way.cost[k] && !pier) return this.T[k] = this.SHUT; const o = new Uint8Array(64).fill(255);
    for (const b of L) this.lay(b, x0, z0, o); return this.T[k] = o;
  },
  /* the squares of one tile as far as this building goes */
  lay(b, x0, z0, o) {
    if (b.b < 1) { const a = b.x + .12, c = b.x + b.w - .12, e = b.z + .12, f = b.z + b.d - .12; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = x0 + (i + .5) / 8, z = z0 + (j + .5) / 8, v = Math.min(255, Math.hypot(Math.max(0, a - x, x - c), Math.max(0, e - z, z - f)) * 100 | 0), k = j * 8 + i; if (v < o[k]) o[k] = v; } return; }
    const g = this.sig.get(b.id), M = MOD.cache.get(g ? g.mk : MOD.key(b)); if (!M) { if (g) { g.no = 1; this.miss.add(g.mk); } this.plain(b, x0, z0, o); return; } const m = M.nav; if (!m) return; const a = b.r * PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), D = HOUSED(b.t) && b.ds || []; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const x = x0 + (i + .5) / 8, z = z0 + (j + .5) / 8, X = x - b.cx, Z = z - b.cz, u = Math.floor((X * c - Z * s) * 8) - m.X0, w = Math.floor((X * s + Z * c) * 8) - m.Z0; if (u < 0 || w < 0 || u >= m.nx || w >= m.nz) continue; let v = m.D[w * m.nx + u]; if (v < 40) for (const d of D) { const f = (x - d.p[0]) * d.f[0] + (z - d.p[1]) * d.f[1], q = Math.abs((x - d.p[0]) * d.f[1] - (z - d.p[1]) * d.f[0]); if (q < .2 && f > -.16 && f < .30) { v = 40; break; } } const k = j * 8 + i; if (v < o[k]) o[k] = v; }
  },
  /* walls as plain boxes, from the measures of the house */
  plain(b, x0, z0, o) {
    if (!HOUSED(b.t)) return; const H = HS8[b.t], [w, d] = fpOf(b.t, b.E || 0), B = []; if (H && !b.tn && b.t !== 'hq') { const two = b.F > 1, W_ = two && H.W2 || H.W, X = !two || H.ends ? H.x || 0 : clamp((H.x || 0) - .40, -w / 2 + W_ / 2 + .06, w / 2 - W_ / 2 - .86), dl = Math.min(2.4, H.D - .3) / 2; B.push([X - W_ / 2 - .06, H.z - H.D / 2 - .06, X + W_ / 2 + .06, H.z + H.D / 2 + .06]); if (two) { B.push([X + W_ / 2, H.z - dl, X + W_ / 2 + .80, H.z + dl]); if (H.ends) B.push([X - W_ / 2 - .80, H.z - dl, X - W_ / 2, H.z + dl]); } } else { const q = doorsAt(b)[0]; B.push([-w / 2 + .35, -d / 2 + .35, w / 2 - .35, q && q.s === 0 ? q.z + .02 : d / 2 - .55]); }
    const a = b.r * PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const X = x0 + (i + .5) / 8 - b.cx, Z = z0 + (j + .5) / 8 - b.cz, u = X * c - Z * s, v = X * s + Z * c, k = j * 8 + i; let q = 255; for (const [p, e, f, h] of B) q = Math.min(q, Math.hypot(Math.max(0, p - u, u - f), Math.max(0, e - v, v - h)) * 100 | 0); if (q < 40) for (const D of b.ds || []) if (Math.hypot(X + b.cx - D.p[0], Z + b.cz - D.p[1]) < .26) { q = 40; break; } if (q < o[k]) o[k] = q; }
  },
  /* room around a point: 0 inside something, 255 wide open */
  at(x, z) { const k = (z | 0) * MAP + (x | 0); let t = this.T[k]; if (t === undefined) t = this.tile(k); return t === 1 ? 255 : t[((z * 8 | 0) & 7) * 8 + ((x * 8 | 0) & 7)]; },
  /* is the straight way free? */
  line(x0, z0, x1, z1, r = this.R - 3) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) * 9) || 1; for (let i = 0; i <= n; i++) { const t = i / n; if (this.at(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) < r) return false; } return true; },
  /* the nearest place with room enough to stand */
  free(x, z, r = 21, far = 2.2) { this.sync(); if (this.at(x, z) >= r) return [x, z]; let best = null, bd = far; for (let q = 1; q <= far * 8; q++) { if (q / 8 - .1 > bd) break; for (let i = -q; i <= q; i++) for (const [u, w] of [[i, -q], [i, q], [-q, i], [q, i]]) { const X = x + u / 8, Z = z + w / 8, d = Math.hypot(u, w) / 8; if (d < bd && this.at(X, Z) >= r) { bd = d; best = [X, Z]; } } } return best || [x, z]; },
  /* how far to the side of the middle line somebody may walk here */
  side(x, z, nx, nz, w) { const s = w < 0 ? -1 : 1, W_ = Math.abs(w); let a = 0; while (a < W_) { const b = Math.min(W_, a + .09); if (this.at(x + nx * b * s, z + nz * b * s) < this.R - 2) break; a = b; } return a * s; },

  /* how far a lorry can pull over to let people pass, without touching a house. It takes the side with more room */
  pull9(x, z, yaw, w, hw = 42) { this.sync(); const fx = Math.sin(yaw), fz = Math.cos(yaw), nx = fz, nz = -fx, go = s => { let a = 0; for (let b = .1; b <= w + .01; b += .1) { for (const u of [-1, -.5, 0, .5, 1]) if (this.at(x + fx * u + nx * b * s, z + fz * u + nz * b * s) < hw) return a; a = b; } return a; }, r = go(1); if (r > w - .05) return r; const l = go(-1); return l > r + .15 ? -l : r; },

  /* ---- the short way around things, square by square ---- */
  mem() { if (this.G) return; const n = this.LIM; this.G = new Float32Array(n); this.D8 = new Uint8Array(n); this.K = new Uint32Array(n); this.C2 = new Uint8Array(n); this.V = new Uint8Array(n); this.hk = new Float32Array(n * 2); this.hv = new Int32Array(n * 2); this.st = 0; const c = this.ct = new Float32Array(256); for (let v = 0; v < 256; v++) c[v] = v < 1 ? 70 : v < 8 ? 26 : v < this.R - 2 ? 9 : v < 26 ? 1.9 : v < 34 ? 1.3 : 1; },
  /* the squares of a piece of the island, side by side for the search */
  win(a0, b0, a1, b1, pad) {
    const I0 = Math.max(8, Math.floor((a0 - pad) * 8)), J0 = Math.max(8, Math.floor((b0 - pad) * 8)), nx = Math.min(MAP * 8 - 8, Math.ceil((a1 + pad) * 8)) - I0 + 1, nz = Math.min(MAP * 8 - 8, Math.ceil((b1 + pad) * 8)) - J0 + 1; if (nx < 2 || nz < 2 || nx * nz > this.LIM) return null; const V = this.V, T = this.T;
    for (let z = J0 >> 3; z <= (J0 + nz - 1) >> 3; z++) for (let x = I0 >> 3; x <= (I0 + nx - 1) >> 3; x++) { const m = z * MAP + x; let t = T[m]; if (t === undefined) t = this.tile(m); const j0 = Math.max(0, z * 8 - J0), j1 = Math.min(nz, z * 8 + 8 - J0), i0 = Math.max(0, x * 8 - I0), i1 = Math.min(nx, x * 8 + 8 - I0); if (t === 1) for (let j = j0; j < j1; j++) V.fill(255, j * nx + i0, j * nx + i1); else for (let j = j0; j < j1; j++) { let o = ((j + J0) & 7) * 8 + ((i0 + I0) & 7); for (let i = i0; i < i1; i++) V[j * nx + i] = t[o++]; } }
    return { I0, J0, nx, nz };
  },
  /* the search itself: from square a to square b, or (b below nought) to the best of E, or (no E) over the whole piece */
  run(w, a, b, E, ends) {
    const G = this.G, D8 = this.D8, K = this.K, V = this.V, st = ++this.st, dn = this.C2, hk = this.hk, hv = this.hv, ct = this.ct, cap = hk.length - 9, nx = w.nx, nz = w.nz, bx = b % nx, bz = b / nx | 0, aim = b >= 0; let n = 1, best = 1e9; w.hit = -1; w.at = -1; G[a] = 0; K[a] = st; D8[a] = 8; dn[a] = 0; hk[0] = 0; hv[0] = a; const DX = [1, 0, -1, 0, 1, 1, -1, -1], DZ = [0, 1, 0, -1, 1, -1, 1, -1];
    while (n) {
      const k = hv[0]; { const f = hk[--n], v = hv[n]; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= f) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = f; hv[i] = v; } if (dn[k]) continue; dn[k] = 1; const g = G[k]; if (aim) { if (k === b) { w.at = k; break; } } else if (E) { if (g >= best) break; const e = E.get(k); if (e !== undefined && g + ends[e][2] * 8 < best) { best = g + ends[e][2] * 8; w.hit = e; w.at = k; } } const x = k % nx, z = k / nx | 0;
      for (let q = 0; q < 8; q++) { const X = x + DX[q], Z = z + DZ[q]; if (X < 0 || Z < 0 || X >= nx || Z >= nz) continue; const m = Z * nx + X; if (K[m] === st) { if (dn[m]) continue; } else { dn[m] = 0; G[m] = 1e9; } const v = g + (q > 3 ? 1.414 : 1) * ct[V[m]]; if (v < G[m]) { K[m] = st; G[m] = v; D8[m] = q; if (n > cap) continue; let f = v; if (aim) { const dx = X > bx ? X - bx : bx - X, dz = Z > bz ? Z - bz : bz - Z; f += dx > dz ? dx + .414 * dz : dz + .414 * dx; } let i = n++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= f) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = f; hv[i] = m; } } }
    return w.at;
  },
  cell: (w, x, z) => clamp(Math.floor(z * 8) - w.J0, 0, w.nz - 1) * w.nx + clamp(Math.floor(x * 8) - w.I0, 0, w.nx - 1),
  /* from a point to a point; ends: instead of the second point a list of [x, z, extra], the one that is reached first counts */
  find(x0, z0, x1, z1, pad = 2.6, ends = null) {
    this.sync(); this.mem(); let a0 = Math.min(x0, x1), a1 = Math.max(x0, x1), b0 = Math.min(z0, z1), b1 = Math.max(z0, z1); if (ends) for (const e of ends) { a0 = Math.min(a0, e[0]); a1 = Math.max(a1, e[0]); b0 = Math.min(b0, e[1]); b1 = Math.max(b1, e[1]); } const w = this.win(a0, b0, a1, b1, pad); if (!w) return null;
    const bk = this.run(w, this.cell(w, x0, z0), ends ? -1 : this.cell(w, x1, z1), ends ? new Map(ends.map((e, i) => [this.cell(w, e[0], e[1]), i])) : null, ends); if (bk < 0) return null; const { P, mid } = this.back(w, this.D8, bk, this.V); P.reverse(); P[0] = [x0, z0]; const e = ends ? ends[w.hit] : [x1, z1]; if (P.length < 2) P.push([e[0], e[1]]); else P[P.length - 1] = [e[0], e[1]]; const o = this.pull(P); o.hit = w.hit; o.cost = this.G[bk] / 8; o.mid = mid; return o;
  },
  /* follow the arrows home. mid: the way goes through something, and not only at its ends */
  back(w, D8, k, V) { const P = [], nx = w.nx, S = [1, nx, -1, -nx, 1 + nx, 1 - nx, nx - 1, -nx - 1]; const L = [], v0 = V ? V[k] : 99; for (let g = 0; g < 4000; g++) { P.push([(k % nx + w.I0 + .5) / 8, ((k / nx | 0) + w.J0 + .5) / 8]); if (V && V[k] < 5) L.push(P.length); const q = D8[k]; if (q > 7) break; k -= S[q]; } const a = v0 < 12 ? 5 : 0, b = V && V[k] < 12 ? P.length - 5 : P.length; return { P, mid: L.some(i => i > a && i <= b) ? 1 : 0 }; },
  /* all ways between the free tile in front of a place (gate g) and any point of its ground, worked out once */
  flow(g, b) {
    if (g.fl !== undefined) return g.fl; this.sync(); this.mem(); const c = Way.pt(g.k), w = this.win(Math.min(b.x, c[0]), Math.min(b.z, c[1]), Math.max(b.x + b.w, c[0]), Math.max(b.z + b.d, c[1]), 2.2); if (!w) return g.fl = null; this.run(w, this.cell(w, c[0], c[1]), -1, null, null); const n = w.nx * w.nz, D = new Uint8Array(n), K = this.K, st = this.st; for (let i = 0; i < n; i++) D[i] = K[i] === st ? this.D8[i] : 9; w.D = D; w.c = c; return g.fl = w;
  },
  /* from a point on that ground to the free tile */
  from(g, b, x, z) {
    this.sync(); const c = Way.pt(g.k); if (this.line(x, z, c[0], c[1])) return [[x, z], c]; const w = this.flow(g, b); if (!w || x < b.x - 1 || z < b.z - 1 || x > b.x + b.w + 1 || z > b.z + b.d + 1) return null; let pre = null; if (this.at(x, z) < 12) { const q = this.free(x, z, 15, 1.3); if (q[0] !== x || q[1] !== z) { pre = [x, z]; [x, z] = q; } } const k = this.cell(w, x, z); if (w.D[k] > 8) return null; const { P } = this.back(w, w.D, k); P[0] = [x, z]; if (P.length < 2) P.push(c); else P[P.length - 1] = c; const Q = this.pull(P); return pre ? [pre, ...Q] : Q;
  },
  /* the same, and when it had to squeeze through something, a look further around */
  best(x0, z0, x1, z1) { let Q = this.find(x0, z0, x1, z1); for (const pad of [7, 14]) { if (Q && !Q.mid) break; const P = this.find(x0, z0, x1, z1, pad); if (P && (!Q || P.cost < Q.cost)) Q = P; } return Q; },
  /* tighten a way like a string, but never closer to a wall than it was */
  pull(P) {
    if (P.length < 3) return P; const n = P.length, V = P.map(p => this.at(p[0], p[1])), o = [P[0]]; const lim = 12; let i = 0; while (i < n - 1) { let j = i + 1, m = Math.min(V[i], V[j]); /* a piece that has to squeeze through something stays as it is */ for (let s = 2, e = j; m >= lim && s < 110; s += s < 8 ? 1 : 3) { const q = Math.min(n - 1, i + s); while (e < q) m = Math.min(m, V[++e]); if (m < lim) break; if (this.line(P[i][0], P[i][1], P[q][0], P[q][1], Math.min(m, this.R - 1))) j = q; else if (q - j > 14) break; if (q === n - 1) break; } o.push(P[j]); i = j; } return o;
  },
  /* somebody walks from here to there: straight if he can, else around. had: ways of others to the same end, he may join one */
  way(x0, z0, x1, z1, had) {
    this.sync(); const d = dist2(x0, z0, x1, z1); if (d < .04 || this.line(x0, z0, x1, z1)) return [[x0, z0], [x1, z1]]; if (d > 24) return Way.path([x0, z0], [x1, z1]);
    /* up from a chair and down on another one with one step */ let pre = null, post = null, P = null, bl = 1e9; if (this.at(x0, z0) < 12) { const q = this.free(x0, z0, 15, 1.3); if (q[0] !== x0 || q[1] !== z0) { pre = [x0, z0]; [x0, z0] = q; } } if (this.at(x1, z1) < 12) { const q = this.free(x1, z1, 15, 1.3); if (q[0] !== x1 || q[1] !== z1) { post = [x1, z1]; [x1, z1] = q; } } const end = Q => pre || post ? [...(pre ? [pre] : []), ...Q, ...(post ? [post] : [])] : Q; if ((pre || post) && this.line(x0, z0, x1, z1)) return end([[x0, z0], [x1, z1]]); if (had) for (const Q of had) { let r = 0; for (let i = Q.length - 1; i >= 0; i--) { if (i < Q.length - 1) r += dist2(Q[i][0], Q[i][1], Q[i + 1][0], Q[i + 1][1]); const l = r + dist2(x0, z0, Q[i][0], Q[i][1]); if (l < bl && this.line(x0, z0, Q[i][0], Q[i][1])) { bl = l; P = [[x0, z0], ...Q.slice(i)]; } } } if (P && bl < d * 1.7 + 1.5) return end(P);
    const Q = this.best(x0, z0, x1, z1); if (Q && had) had.push(Q); return end(Q || P || [[x0, z0], [x1, z1]]);
  },
  /* repair a long way: where a piece of it runs into something, it goes around */
  mend(P) { this.sync(); const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = o[o.length - 1], b = P[i]; if (dist2(a[0], a[1], b[0], b[1]) < .06) continue; if (this.line(a[0], a[1], b[0], b[1])) { o.push(b); continue; } const Q = this.best(a[0], a[1], b[0], b[1]); if (Q) o.push(...Q.slice(1)); else o.push(b); } return o; },
  /* round corners, only where there is room for it */
  soft(P) { for (let k = 0; k < 2; k++) { if (P.length < 3) return P; const o = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], l = dist2(a[0], a[1], b[0], b[1]) || .01, m = dist2(b[0], b[1], c[0], c[1]) || .01, u = 1 - Math.min(.3, .55 / l), w = Math.min(.3, .55 / m), p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], q = [lerp(b[0], c[0], w), lerp(b[1], c[1], w)]; if (this.line(p[0], p[1], q[0], q[1], Math.min(this.R, this.at(b[0], b[1])))) o.push(p, q); else o.push(b); } o.push(P[P.length - 1]); P = o; } return P; },
  /* room on both sides of a march, every quarter of a tile; it narrows and widens gently */
  room(W_) {
    if (W_.wl) return W_; this.sync(); const n = Math.ceil(W_.L * 4) + 1, A = new Float32Array(n), B = new Float32Array(n), o = {}; for (let i = 0; i < n; i++) { Way.at(W_, i / 4, o); const nx = o.dz || 0, nz = -(o.dx || 0), t = this.T[(o.z | 0) * MAP + (o.x | 0)]; if (t === 1 && this.T[((o.z + nz) | 0) * MAP + ((o.x + nx) | 0)] === 1 && this.T[((o.z - nz) | 0) * MAP + ((o.x - nx) | 0)] === 1) { A[i] = B[i] = 1.2; continue; } A[i] = this.side(o.x, o.z, nx, nz, 1.2); B[i] = -this.side(o.x, o.z, nx, nz, -1.2); }
    for (const Q of [A, B]) { for (let i = 1; i < n; i++) Q[i] = Math.min(Q[i], Q[i - 1] + .11); for (let i = n - 2; i >= 0; i--) Q[i] = Math.min(Q[i], Q[i + 1] + .11); } W_.wl = B; W_.wr = A; return W_;
  },
  fit(W_, s, w) { const n = W_.wr.length, i = clamp(Math.round(s * 4), 0, n - 1); return w > 0 ? Math.min(w, W_.wr[i], W_.wr[Math.min(n - 1, i + 1)]) : -Math.min(-w, W_.wl[i], W_.wl[Math.min(n - 1, i + 1)]); }
};
/* every model brings its map along */
{ const G0 = Arch.geo; Arch.geo = function (b, era) { const q = G0.call(this, b, era); this.q94 = q; return q; }; const M0 = Arch.make; Arch.make = function (b, era) { this.q94 = null; const m = M0.call(this, b, era), q = this.q94; this.q94 = null; Nav.made++; if (q && b.t !== 'jetty') try { m.nav = Nav.solid([q.g, q.r], m.tms); } catch (e) { console.warn('nav', b.t, e.message); } return m; }; }

/* ---- places on open ground: a seat is a seat, but nobody kneels, stands or lies inside a wall. A patrol goes around the sandbags ---- */
{ const M0 = Spots.make, P0 = Spots.place, SEAT = new Set(['sit', 'eat', 'listen', 'type']); Spots.make = function (b, act) {
    const L = M0.call(this, b, act); if (HOUSED(b.t) || b.t === 'jetty') return L; Nav.sync(); const used = []; for (const s of L) { if (s.mv || s.ins) continue; if (b.t === 'canteen') { if (s.clip === 'talk') s.clip = 'sit'; continue; } if (SEAT.has(s.clip) || Nav.at(s.x, s.z) > 9) continue; let q = null, bd = 1e9; for (let r = 1; r < 14; r++) { for (let i = -r; i <= r; i++) for (const [u, w] of [[i, -r], [i, r], [-r, i], [r, i]]) { const X = s.x + u / 8, Z = s.z + w / 8, d = Math.hypot(u, w); if (d < bd && Nav.at(X, Z) > 14 && !used.some(e => Math.abs(e[0] - X) < .3 && Math.abs(e[1] - Z) < .3)) { bd = d; q = [X, Z]; } } if (q) break; } if (q) { used.push(q); s.x = q[0]; s.z = q[1]; } }
    return L; };
  Spots.place = function (b, s) {
    if (s.mv !== 'patrol' || !b) return P0.call(this, b, s); const K = b.id + '.' + Nav.gen; let W_ = this.pw && this.pw.get(K); if (!W_) { if (!this.pw || this.pw.size > 40) this.pw = new Map(); Nav.sync(); const P = []; for (let i = 0; i <= 28; i++) { const q = i / 28 * TAU, p = toWorld(b, Math.cos(q) * s.w * .46 * .82, Math.sin(q) * s.d * .46 * .82); P.push(i === 28 ? P[0] : Nav.free(p[0], p[1], 30, 2.6)); } W_ = Nav.room(Way.measure(Nav.soft(Nav.mend(P)))); this.pw.set(b.id + '.' + Nav.gen, W_); }
    const o = ((s.o % 1) + 1) % 1, e = this.oo = this.oo || {}, at = o * W_.L; Way.at(W_, at, e); const lw = Nav.fit(W_, at, (s.r - .82) * 5); s.x = e.x + (e.dz || 0) * lw; s.z = e.z - (e.dx || 0) * lw; s.Y = s.y; s.yaw = Math.atan2(e.dx || 0, e.dz || 1); s.now = s.clip; return s; }; }
/* those who come to a place where everybody moves join in where it makes sense: at the edge of the water, at the foot of the wall, on the way back beside
   the obstacles, at the nearest point of the track. Nobody walks over the water or through the wire to his turn */
Spots.join = function (b, sp, x, z) {
  const V = sp.filter(s => s && s.mv && s.mv !== 'stroll'); if (!b || !V.length) return; const at = (s, o) => { s.o = o; this.place(b, s); return dist2(s.x, s.z, x, z); }, K = V[0].mv; if (V.some(s => s.j9)) { for (const s of V) s.j9 = 0; }
  if (K === 'soc' || K === 'crawl') V.forEach((s, i) => { s.o = .985 - i * .018; s.rate = Spots.RATE[K] * (.94 + hash2(i, b.id) * .12); });
  else if (K === 'swim' || K === 'swim9') { const s = V[0], o0 = at(s, .01) < at(s, .49) ? 1 : .5; V.forEach((s, i) => { s.o = o0 - .012 - Math.floor(i / 3) * .034 - (i % 3) * .006; }); }
  else if (K === 'sea8') V.forEach((s, i) => { s.o = .992 - Math.floor(i / 5) * .034 - (i % 5) * .005; }); else if (K === 'climb' || K === 'wall8') V.forEach((s, i) => { s.o = .995 - (i % 5) * .012; });
  else if (K === 'track' || K === 'track9' || K === 'patrol') { const s = V[0], o0 = s.o; let q = 0, bd = 1e9; for (let i = 0; i < 48; i++) { const d = at(s, i / 48); if (d < bd) { bd = d; q = i / 48; } } s.o = o0; for (const e of V) e.o += q - o0; }
  for (const s of V) this.place(b, s);
};
