'use strict';
/* ---------- Version 8 roads: lanes that lie side by side grow together ----------
   Two make a road with two lanes, three a two-lane road and a single lane, four two roads side by side. Where roads meet there is a
   real junction: stop lines at a T, at a crossing and, between wide roads, a yellow box. Only wide roads carry traffic.
   And whoever has far to go rides on a lorry. */
const Lane8 = {
  T: new Map(), wide: 0,
  /* what every road tile is. o: 0 runs along x, 1 along z, 2 a junction. w: how many lanes lie side by side, i: which one */
  scan() {
    const R = RT.road, is = k => R[k] === 1 || R[k] === 2, G = new Map(), T = this.T = new Map(), cnt = (k, d) => { let c = 0, q = k + d; while (c < 14 && is(q)) { c++; q += d; } return c; }; for (const [k, t] of S.roads) if (t === 1 || t === 2) G.set(k, [cnt(k, -1), cnt(k, 1), cnt(k, -MAP), cnt(k, MAP)]); this.wide = 0;
    for (const [k, [l, r, u, d]] of G) {
      let lo = u, hi = d, le = l, ri = r; for (const s of [-1, 1]) for (let j = 1; j <= 2; j++) { if (j <= (s < 0 ? l : r)) { const q = G.get(k + s * j); if (q) { lo = Math.min(lo, q[2]); hi = Math.min(hi, q[3]); } } if (j <= (s < 0 ? u : d)) { const q = G.get(k + s * j * MAP); if (q) { le = Math.min(le, q[0]); ri = Math.min(ri, q[1]); } } }
      const wx = lo + hi + 1, lx = l + r + 1, wz = le + ri + 1, lz = u + d + 1, X = lx > wx && wx <= 4 && lx > 1, Z = lz > wz && wz <= 4 && lz > 1, up = u - lo, dn = d - hi, lf = l - le, rt = r - ri; let o = -1; if (X && Z) { const az = Math.max(up, dn), ax = Math.max(lf, rt); o = az < 2 && ax >= 2 ? 0 : ax < 2 && az >= 2 ? 1 : 2; } else if (X) o = 0; else if (Z) o = 1; if (o < 0) continue;
      if (o === 0) { T.set(k, { o, w: wx, i: lo }); if (wx > 1) this.wide++; } else if (o === 1) { T.set(k, { o, w: wz, i: le }); if (wz > 1) this.wide++; } else T.set(k, { o, w: Math.min(wx, wz), i: 0, wx, wz, a: [lf >= 2, rt >= 2, up >= 2, dn >= 2] });
    }
  },
  /* numbers for the painter: bit 0 direction, 1-2 line on the low side, 3-4 on the high side (1 broken, 2 double), 5 and 6 stop lines, 7 wide */
  paint(b) {
    this.scan(); const T = this.T; for (const [k, q] of T) {
      let c = 0; if (q.o === 2) { const n = q.a.filter(Boolean).length; if (n === 4 && q.wx > 1 && q.wz > 1) c = 255; } else {
        const { o, w, i } = q, D = o ? MAP : 1; c = o; if (w > 1) { c |= 128; if (i > 0) c |= (i % 2 ? 1 : 2) << 1; if (i < w - 1) c |= (i % 2 ? 2 : 1) << 3; }
        const stop = J => { if (!J || J.o !== 2) return false; const [l, r, u, d] = J.a, n = l + r + u + d; return n === 4 || n === 3 && (o ? !(u && d) : !(l && r)); }, even = i % 2 === 0; /* they drive on the left: to +x in the lane with the smaller z, to +z in the lane with the bigger x */
        if ((w === 1 || (o ? !even : even)) && stop(T.get(k + D))) c |= 64; if ((w === 1 || (o ? even : !even)) && stop(T.get(k - D))) c |= 32;
      } if (c) b[k * 4 + 3] = c;
    }
  },
  /* the middle of the right lane for somebody who drives from here in direction dx, dz */
  lane(x, z, dx, dz) { const q = this.T.get((z | 0) * MAP + (x | 0)); if (!q || q.o === 2 || q.w < 2) return null; const { o, w, i } = q, p = i >> 1; if (o === 0) { if (Math.abs(dx) < .5) return null; const L = Math.min(w - 1, p * 2 + (dx > 0 ? 0 : 1)); return [0, (z | 0) - i + L + .5 - z]; } if (Math.abs(dz) < .5) return null; const L = Math.min(w - 1, p * 2 + (dz > 0 ? 1 : 0)); return [(x | 0) - i + L + .5 - x, 0]; },
  wideAt(x, z) { const q = this.T.get((z | 0) * MAP + (x | 0)); return q ? q.w : 0; }
};

/* ---- drawing several lanes in one go ---- */
Object.assign(Road7, {
  n8: 1,
  /* the lanes beside a leg: on the side with more room */
  extra(l) {
    if (l.e8 && l.n8 === this.n8 && l.v8 === RT.v) return l.e8; const N = this.n8, P = l.p || [], own = new Set(P.map(([x, z]) => z * MAP + x)); let best = []; if (N > 1 && P.length > 1) { let bn = -1; for (const [sx, sz] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) { const o = new Map(); let bad = 0; const D = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; return [b[0] !== a[0] ? 1 : 0, b[1] !== a[1] ? 1 : 0]; }); P.forEach(([x, z], i) => { const [hx, hz] = D[i]; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { if (!a && !b || hx && !hz && a || hz && !hx && b) continue; const X = x + a * sx, Z = z + b * sz, k = Z * MAP + X; if (own.has(k) || o.has(k)) continue; if (View.paint && View.paint.t === 0 ? RT.road[k] : this.free(X, Z)) o.set(k, [X, Z]); else bad++; } }); const v = o.size - bad * 1.5; if (v > bn) { bn = v; best = [...o.values()]; } } } l.e8 = best; l.n8 = N; l.v8 = RT.v; return best;
  },
  all(l) { return l && l.p ? this.extra(l).length ? l.p.concat(this.extra(l)) : l.p : []; }
});
A.lanes = v => { Road7.n8 = +v; Road7.set = null; Sfx.play('tick'); UI.paintbar(); };

/* ---------- lorries for a long way ---------- */
const RIDE = 40, TRKL = 1.0;
const Ride8 = {
  L: [],
  /* is this way worth a lorry? Then it goes by road from door to door */
  road(g, t) {
    const A_ = g.b, B_ = t.b; if (!A_ || !B_ || A_ === B_ || g.w && g.mid || t.path || t.loop || S.demo || Show.on || this.L.length > 13 || !(A_.acc >= 0) || !(B_.acc >= 0) || A_.t === 'jetty' || B_.t === 'jetty' || Math.abs(A_.cx - B_.cx) + Math.abs(A_.cz - B_.cz) < RIDE - 8) return null; const R = Way.road(A_.acc, B_.acc); if (!R || R.length < RIDE) return null; const M = [R[0]]; for (let i = 1; i < R.length - 1; i++) if (R[i] - R[i - 1] !== R[i + 1] - R[i] || i % 9 === 0) M.push(R[i]); M.push(R[R.length - 1]); const ga = Way.gate(A_), gb = Way.gate(B_), P = [Way.pt(ga.k), ...M.map(Way.pt), Way.pt(gb.k)], o = []; for (const p of P) { const l = o[o.length - 1]; if (!l || dist2(l[0], l[1], p[0], p[1]) > .08) o.push(p); } return { path: Nav.mend(Way.soft(o)), ga, gb };
  },
  plan(T, g, t) {
    const W_ = g.w, o = {}; let a = -1, b = -1; for (let s = 0; s <= W_.L; s += .5) { Way.at(W_, s, o); const r = RT.road[(o.z | 0) * MAP + (o.x | 0)]; if (r === 1 || r === 2) { if (a < 0) a = s; b = s; } } if (a < 0 || b - a < 26) return null;
    let k = 0; for (const c of this.L) if (c.from === g.b && c.p === 0) k = Math.max(k, c.k + 1); const s0 = a + .5 + TRKL + k * 2.5; if (s0 > b - 16) return null; const c = { T, g, w: W_, from: g.b, k, s: s0, sp: 0, p: 0, sA: s0 - TRKL, sB: b - .4, al: 0, side: 0, kit: t.kit, dir: 1, t: 0 }; this.L.push(c); return c;
  },
  drop(c) { if (c.p < 3) { c.p = 3; c.t = 0; } },
  rows(g) { return Math.floor((g.i1 - g.i0 - 1) / g.files); },
  /* before the group moves: hold it while it sits on the lorry */
  before(g) { const c = g.ride; if (!c) return; if (c.w !== g.w) { this.drop(c); g.ride = null; return; } if (c.p === 0) { g.base = c.k ? .86 : 0; } else if (c.p === 1) { c.go = g.go; g.go = 0; } else g.base = .86; },
  after(T, g) {
    const c = g.ride; if (!c) return; if (c.p === 1) g.go = c.go; if (!g.w) { this.drop(c); g.ride = null; return; } const row = i => Math.floor((i - g.i0) / g.files) * ROW, out = c.sE - TRKL - .1; if (c.p === 0) { for (let i = g.i0; i < g.i1; i++) { const s = g.s - row(i); if (s > c.sA - .3) T.O[i] = Math.min(T.O[i], 1 - smooth(c.sA - .3, c.sA + .05, s)); if (s > c.sA) { T.X[i] = c.x || T.X[i]; T.Z[i] = c.z || T.Z[i]; } } if (g.s - this.rows(g) * ROW > c.sA + .1) { c.p = 1; c.t = 0; } } else if (c.p === 1) for (let i = g.i0; i < g.i1; i++) { T.O[i] = 0; T.X[i] = c.x; T.Z[i] = c.z; }
    else if (c.p === 2) { for (let i = g.i0; i < g.i1; i++) { const s = g.s - row(i); if (s < out + .4) T.O[i] = Math.min(T.O[i], smooth(out, out + .4, s)); if (s < out) { T.X[i] = c.x; T.Z[i] = c.z; } } if (g.s - this.rows(g) * ROW > out + .8) { this.drop(c); g.ride = null; } }
  },
  /* the lorries themselves */
  step(dt) {
    const o = this.o = this.o || {}; for (let n = this.L.length - 1; n >= 0; n--) {
      const c = this.L[n], wide = c.x !== undefined && Lane8.wideAt(c.x, c.z) > 1; c.t += dt; c.al = clamp(c.al + (c.p === 3 && c.t > 2.6 ? -dt * .9 : dt * 1.6)); if (c.p === 3 && c.al <= 0) { this.L.splice(n, 1); continue; } let v = 0; if (c.p === 1 || c.p === 3) { v = c.p === 3 ? 3 : wide ? 6.6 : 5; if (c.p === 1) v *= Math.min(1, (c.sB - c.s) / 3 + .1); if (c.x !== undefined && this.jam(c)) v = 0; if (v && c.x !== undefined) { const fx = Math.sin(c.yaw || 0), fz = Math.cos(c.yaw || 0); let meet = 0; for (const d of [1.5, 2.3, 3.1]) if (Life.crowd(c.x + fx * d, c.z + fz * d)) { meet = 1; break; } c.wait = meet ? (c.wait || 0) + dt : Math.max(0, (c.wait || 0) - dt); if (meet) { v = c.wait < 2.2 ? 0 : 1.6; if (!wide) c.side = damp(c.side, 1, 3, dt); } else if (!wide) c.side = damp(c.side, 0, 1.4, dt); } }
      c.sp = damp(c.sp, v, v > c.sp ? 1.7 : 7, dt); c.s += c.sp * dt * c.dir; if (c.p === 1 && (c.s >= c.sB - .3 || c.blk && c.sp < .05)) { c.p = 2; c.t = 0; c.sE = c.s; c.g.s = c.s - TRKL - .1; c.dir = 1; } if (c.p === 3 && c.t < .05) c.dir = -1; if (c.s < 0) c.s = 0;
      Way.at(c.w, c.s - .6, o); const ax = o.x, az = o.z; Way.at(c.w, c.s + .6, o); const yw = Math.atan2(o.x - ax, o.z - az) + (c.dir < 0 ? PI : 0), mx = (ax + o.x) / 2, mz = (az + o.z) / 2; c.yaw = c.yaw === undefined ? yw : c.yaw + angDiff(c.yaw, yw) * (1 - Math.exp(-dt * (c.p === 3 && c.t < 1.6 ? 3 : 8))); const q = Lane8.lane(mx, mz, Math.sin(yw), Math.cos(yw)), sw = q || c.side < .02 ? 0 : Nav.pull9(mx, mz, c.yaw, .92) * c.side; c.ox = damp(c.ox || 0, q ? q[0] : Math.cos(c.yaw) * sw, 3, dt); c.oz = damp(c.oz || 0, q ? q[1] : -Math.sin(c.yaw) * sw, 3, dt); c.x = mx + c.ox; c.z = mz + c.oz; c.rd = (c.rd || 0) + c.sp * dt;
    }
  },
  /* another lorry stands right in front */
  jam(c) { c.blk = 0; const fx = Math.sin(c.yaw || 0), fz = Math.cos(c.yaw || 0); for (const e of this.L) { if (e === c || e.x === undefined || e.p === 3 || e.al < .3) continue; const dx = e.x - c.x, dz = e.z - c.z, f = dx * fx + dz * fz; if (f > .2 && f < 2.7 && Math.abs(dx * fz - dz * fx) < .8 && Math.cos((e.yaw || 0) - c.yaw) > .3) { if (e.p === 2) c.blk = 1; return true; } } return false; },
  draw(M, wd) {
    const old = yr() < 1985, m = TM.m(old ? 'truck1' : 'truck2'); if (m && m.tm && this.L.length) TM.tex(m); for (const c of this.L) { if (c.x === undefined || c.al < .05) continue; M.push({ m, x: c.x, y: .02 + (c.sp > .2 ? Math.abs(Math.sin(c.rd * 5)) * .012 : 0), z: c.z, yaw: c.yaw, s: (old ? .74 : .60) * (.4 + .6 * c.al), rad: 3 }); dec(c.x - Scene.sunDir[0] * .2, c.z - Scene.sunDir[2] * .2, 1.2, 2.5, c.yaw, 4, 0x06080c, .5 * c.al * (1 - Scene.night * .5), .03); const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); if (wd > 0 && c.sp > 1.2 && RT.road[(c.z | 0) * MAP + (c.x | 0)] !== 2 && Math.random() < wd * 5 && Scene.vis(c.x, .5, c.z, 3)) View.part('dust', c.x - fx * 1.1, .12, c.z - fz * 1.1, -fx * .3, .3, -fz * .3, .9, .30); if (c.p < 2 && wd > 0 && Math.random() < wd * 1.6) View.part('dust', c.x - fx * 1.05, .2, c.z - fz * 1.05, 0, .35, 0, .8, .18); if (Scene.night > .3) for (const k of [-.26, .26]) spr(c.x + fx * 1.05 + fz * k, .36, c.z + fz * 1.05 - fx * k, .46, 0xfff0c4, .7 * Scene.night * c.al, 0);
      /* two of them look out at the back */ if (c.p === 1 && Scene.cam.half < 22) { const T = c.T, g = c.g, y = yr(), set = Wear.set(c.kit === 'fd' || c.kit === 'mr' ? 'fd' : 'cap', y); for (let i = 0; i < 2; i++) { const w = who(T.q, g.i0 + i), k = i ? .15 : -.15, cl = PXD.sets[set].sit ? 'sit' : 'gsit'; Px.add(c.x - fx * .74 + fz * k, .34, c.z - fz * .74 - fx * k, c.yaw + PI, set, PXD.sets[set][cl] ? cl : 'idler', View.t * .3 + i, Wear.row(c.kit || 'cap', w.skin, w.i * 7 + T.q.id, y), 1, .86, c.al); } } }
  }
};
{ const S0 = Troop.prototype.send, P0 = Troop.prototype.step, P1 = Troop.prototype.put; Troop.prototype.send = function (g, t) { if (g.ride) { Ride8.drop(g.ride); g.ride = null; } const P = Ride8.road(g, t); S0.call(this, g, P ? { ...t, ...P } : t); if (!P) return; g.ride = Ride8.plan(this, g, t); if (g.ride) { g.run = 1; g.v = VRUN; g.clip = t.kit === 'fd' || t.kit === 'mr' ? 'runr' : t.kit === 'civ' || t.kit === 'civ0' ? 'walk' : 'run'; } };
  Troop.prototype.put = function (g, t) { if (g.ride) { Ride8.drop(g.ride); g.ride = null; } return P1.call(this, g, t); };
  Troop.prototype.step = function (dt) { for (const g of this.g) if (g.ride) Ride8.before(g); P0.call(this, dt); for (const g of this.g) if (g.ride) Ride8.after(this, g); };
  const T0 = Life.traffic; Life.traffic = function (dt) { const H = []; for (const T of this.T.values()) for (const g of T.g) if (g.ride && g.ride.p === 1) { H.push([g, g.L]); g.L = 0; } T0.call(this, dt); for (const [g, L] of H) g.L = L; Ride8.step(dt); Cars8.step(dt); }; const R0 = Life.reset; Life.reset = function () { Ride8.L.length = 0; Cars8.L.length = 0; return R0.call(this); }; }

/* ---------- traffic on wide roads: jeeps and lorries that go about their work ---------- */
const Cars8 = {
  L: [], t: 0,
  /* which way a lane goes */
  dir(q) { const e = q.i % 2 === 0; return q.o ? e ? -MAP : MAP : e ? 1 : -1; },
  /* a way over wide roads only, always on the left */
  way(a, len) { const T = Lane8.T, F = new Map([[a, -1]]), D = new Map([[a, 0]]), q = [a], E = []; for (let i = 0; i < q.length && i < 1400; i++) { const k = q[i], t = T.get(k), d0 = D.get(k); if (d0 >= len) { E.push(k); if (E.length > 8) break; continue; } const N = t.o === 2 ? [1, -1, MAP, -MAP] : [this.dir(t)]; if (t.o !== 2) { const n = T.get(k + N[0]); if (!n || n.w < 2 && n.o !== 2) { const s = t.o ? 1 : MAP; N.push(t.i % 2 ? -s : s); } } for (const d of N) { const m = k + d, n = T.get(m); if (!n || F.has(m) || n.w < 2 && n.o !== 2) continue; if (n.o !== 2 && t.o === 2 && this.dir(n) !== d) continue; F.set(m, k); D.set(m, d0 + 1); q.push(m); } } const e = E.length ? E[Math.floor(Math.random() * E.length)] : q[q.length - 1]; if (D.get(e) < 7) return null; const P = []; let k = e; while (k !== -1) { P.push(k); k = F.get(k); } return P.reverse(); },
  spawn() { const K = []; for (const [k, q] of Lane8.T) if (q.o !== 2 && q.w > 1) K.push(k); if (K.length < 10) return; const a = K[Math.floor(Math.random() * K.length)], P = this.way(a, 16 + Math.random() * 30); if (!P) return; const w = Way.measure(Way.soft(P.map(Way.pt))); this.L.push({ w, s: .1, sp: 0, al: 0, v: 2.8 + Math.random() * 1.4, m: Math.random() < .55 ? 'jeep' : 'truck', e: P[P.length - 1], rd: 0 }); },
  step(dt) {
    if (!S || S.demo && !this.demo) { this.L.length = 0; return; } if (this.rv !== RT.v) { this.rv = RT.v; if (this.L.length && this.lv !== Lane8.T) this.L.forEach(c => c.end = 1); this.lv = Lane8.T; } const want = Show.on ? 0 : Math.min(6, Math.floor(Lane8.wide / 22)) * (S.h < 6 || S.h > 21 ? .3 : 1); this.t -= dt; if (this.t <= 0) { this.t = 1.6 + Math.random() * 3; if (this.L.length < want) this.spawn(); } const o = this.o = this.o || {};
    for (let i = this.L.length - 1; i >= 0; i--) { const c = this.L[i], L = c.w.L; if (c.end) { c.al -= dt * 1.4; if (c.al <= 0) { this.L.splice(i, 1); continue; } } else c.al = Math.min(1, c.al + dt * 1.5); let v = c.v * Math.min(1, (L - c.s) / 1.6 + .12); if (c.x !== undefined) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); for (const d of [1, 1.8, 2.6]) if (Life.crowd(c.x + fx * d, c.z + fz * d)) { v = 0; break; } if (v) for (const e of [...this.L, ...Ride8.L]) { if (e === c || e.x === undefined || e.al < .3) continue; const dx = e.x - c.x, dz = e.z - c.z, f = dx * fx + dz * fz; if (f > .1 && f < 2.6 && Math.abs(dx * fz - dz * fx) < .55) { v = 0; break; } } c.st = v ? 0 : (c.st || 0) + dt; if (c.st > 7) { v = 1; } } c.sp = damp(c.sp, v, v > c.sp ? 1.8 : 8, dt); c.s += c.sp * dt; c.rd += c.sp * dt; if (c.s > L - .3 && !c.end) { const P = Math.random() < .7 && this.way(c.e, 14 + Math.random() * 26); if (P && !Show.on) { c.w = Way.measure(Way.soft(P.map(Way.pt))); c.s = 0; c.e = P[P.length - 1]; } else c.end = 1; } Way.at(c.w, c.s - .4, o); const ax = o.x, az = o.z; Way.at(c.w, c.s + .4, o); const yw = Math.atan2(o.x - ax, o.z - az); c.yaw = c.yaw === undefined ? yw : c.yaw + angDiff(c.yaw, yw) * (1 - Math.exp(-dt * 7)); c.x = (ax + o.x) / 2; c.z = (az + o.z) / 2; }
  },
  draw(M) { const old = yr() < 1985; for (const c of this.L) { if (c.x === undefined || c.al < .05 || !Scene.vis(c.x, .5, c.z, 3)) continue; const jp = c.m === 'jeep', m = TM.m(jp ? 'jeep' : old ? 'truck1' : 'truck2'); if (!m) continue; if (m.tm) TM.tex(m); M.push({ m, x: c.x, y: .02 + (c.sp > .2 ? Math.abs(Math.sin(c.rd * 6)) * .008 : 0), z: c.z, yaw: c.yaw, s: (jp ? .60 : old ? .72 : .58) * (.4 + .6 * c.al), rad: 3 }); dec(c.x - Scene.sunDir[0] * .15, c.z - Scene.sunDir[2] * .15, jp ? .8 : 1.15, jp ? 1.6 : 2.4, c.yaw, 4, 0x06080c, .5 * c.al * (1 - Scene.night * .5), .03); if (Scene.night > .3) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), l = jp ? .72 : 1.05; for (const k of [-.2, .2]) spr(c.x + fx * l + fz * k, .32, c.z + fz * l - fx * k, .42, 0xfff0c4, .7 * Scene.night * c.al, 0); } } }
};
{ const T0 = View.traffic; View.traffic = function (M, dt, wd, cam) { T0.call(this, M, dt, wd, cam); if (Scene.shot || this.quiet) return; Ride8.draw(M, wd); Cars8.draw(M); }; }
