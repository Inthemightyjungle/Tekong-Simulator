'use strict';
/* ---------- Version 6 houses ----------
   Every kind of building has a shape of its own that you know at first sight: tanks on the shower house, chimneys and a long ridge vent
   on the cookhouse, a round tin hall for the stores, an earth bunker for the armoury. A seed then mixes colours, roofs, porches,
   side buildings and the things that stand around it, so two of the same kind are still different (12 for each kind and level).
   Origin is the middle of the plot, the door is at x = 0 and faces +z. */
Object.assign(FP, { bunk: [[8, 6]], wash: [[9, 6]], office: [[7, 6]], cook: [[14, 8]], med: [[10, 7]], class: [[11, 7]], rec: [[10, 7]], barber: [[5, 5]], store: [[9, 7]], arm: [[8, 7]], guard: [[5, 5]], db: [[8, 7]], sim: [[11, 6]], lab: [[10, 7]], quiet: [[8, 7]], visit: [[12, 8]], gym: [[12, 7]] });
Object.assign(HOUSE, { bunk: { w: 8, d: 6, icon: 'bed' }, wash: { w: 9, d: 6, icon: 'shower' }, office: { w: 7, d: 6, icon: 'flag' }, cook: { w: 14, d: 8, icon: 'food' }, med: { w: 10, d: 7, icon: 'med' }, class: { w: 11, d: 7, icon: 'brain' }, rec: { w: 10, d: 7, icon: 'play' }, barber: { w: 5, d: 5, icon: 'cut' }, store: { w: 9, d: 7, icon: 'box' }, arm: { w: 8, d: 7, icon: 'gun' }, guard: { w: 5, d: 5, icon: 'shield' }, db: { w: 8, d: 7, icon: 'lock' }, sim: { w: 11, d: 6, icon: 'aim' }, lab: { w: 10, d: 7, icon: 'chip' }, quiet: { w: 8, d: 7, icon: 'moon' }, visit: { w: 12, d: 8, icon: 'home' }, gym: { w: 12, d: 7, icon: 'bolt' } });

/* ---- more roofs ---- */
Object.assign(Roof, {
  /* one slope; hi: 1 = high side in front, -1 = high side at the back */
  mono(r, w, d, y, rise, col, wall, tx = 'ZINC', hi = -1) {
    r.mat({ real: 0 }, () => {
      const X = w / 2 + .35, Z = d / 2 + .38, T = y + rise, sl = z => lerp(y, T, (z * hi + Z) / (2 * Z)); r.tx(tx, () => r.mat({ tess: .7 }, () => hi < 0 ? r.quad([-X, y, Z], [X, y, Z], [X, T, -Z], [-X, T, -Z], col) : r.quad([X, y, -Z], [-X, y, -Z], [-X, T, Z], [X, T, Z], col)));
      hi < 0 ? r.quad([X, y - .06, Z], [-X, y - .06, Z], [-X, T - .06, -Z], [X, T - .06, -Z], 0x5f584c) : r.quad([-X, y - .06, -Z], [X, y - .06, -Z], [X, T - .06, Z], [-X, T - .06, Z], 0x5f584c); r.box(0, y - .10, -hi * Z, X * 2, .13, .05, 0x8a8f8c); r.box(0, T - .12, hi * Z, X * 2, .16, .05, 0x8a8f8c); for (const s of [-1, 1]) r.rod([s * X, y - .02, -hi * Z], [s * X, T - .03, hi * Z], .045, 0x8a8f8c, 4);
      r.tx('PLAST', () => { for (const s of [1, -1]) { const x = s * (w / 2 - .03), f = d / 2 - .02, a = [x, y - .08, f], b = [x, y - .08, -f], c = [x, sl(f) - .06, f], e = [x, sl(-f) - .06, -f]; s > 0 ? r.quad(a, b, e, c, wall) : r.quad(b, a, c, e, wall); } const z = hi * (d / 2 - .03), h = sl(z) - .06; hi < 0 ? r.quad([w / 2, y - .08, z], [-w / 2, y - .08, z], [-w / 2, h, z], [w / 2, h, z], wall) : r.quad([-w / 2, y - .08, z], [w / 2, y - .08, z], [w / 2, h, z], [-w / 2, h, z], wall); }); r.addSolid(0, y + rise * .4, 0, X * .8, rise * .4, Z * .7);
    });
  },
  /* a long roof with a raised vent along the ridge */
  vent(r, w, d, y, rise, col, wall, style) { this.gable(r, w, d, y, rise, col, wall, style); const q = y + rise * .70; r.mat({ real: 0 }, () => { r.box(0, q, 0, w * .74, .36, d * .20, 0x4a4a44); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) r.box(0, q + .06 + i * .08, s * d * .102, w * .74, .02, .03, 0x7d7a70); }); this.gable(r, w * .74, d * .20, q + .36, .30, col, 0x4a4a44, style); },
  /* half a drum from wall to wall: y is the springing line */
  barrel(r, w, d, y, ry, col, end, o = {}) {
    r.mat({ real: 0 }, () => { const X = w / 2, n = 16, P = k => { const a = k / n * PI; return [Math.cos(a) * d / 2, y + Math.sin(a) * ry]; }; for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1); r.tx(o.tx || 'ZINC', () => r.mat({ tess: .8 }, () => r.quad([-X, A[1], A[0]], [X, A[1], A[0]], [X, B[1], B[0]], [-X, B[1], B[0]], col))); for (const s of [1, -1]) r.tx(o.etx || 'PLAST', () => s > 0 ? r.tri([X * .985, y, 0], [X * .985, B[1], B[0]], [X * .985, A[1], A[0]], end) : r.tri([-X * .985, y, 0], [-X * .985, A[1], A[0]], [-X * .985, B[1], B[0]], end)); } const m = o.ribs === undefined ? Math.round(w / 1.6) : o.ribs; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1), x = lerp(-X, X, j / m); r.rod([x, A[1], A[0]], [x, B[1], B[0]], .035, shadeC(col, .72), 4); } r.addSolid(0, y + ry * .4, 0, X * .95, ry * .4, d * .4); });
  },
  /* white cloth peaks on masts */
  tent(r, w, d, y, pk, n, col, o = {}) { r.mat({ real: 0 }, () => { const cw = w / n, m = 7; for (let k = 0; k < n; k++) { const cx = -w / 2 + (k + .5) * cw, H = (u, v) => { const q = Math.min(1, Math.hypot(u, v) * .86); return y + pk * Math.pow(1 - q, 1.35) + .16 * Math.abs(u * v); }; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const u0 = i / m * 2 - 1, u1 = (i + 1) / m * 2 - 1, v0 = j / m * 2 - 1, v1 = (j + 1) / m * 2 - 1, p = (u, v) => [cx + u * cw / 2, H(u, v), v * d / 2]; r.tx('CANVAS', () => r.two(p(u0, v1), p(u1, v1), p(u1, v0), p(u0, v0), (i + (o.st || 0)) % 2 ? col : o.c2 || shadeC(col, .90))); } r.cyl(cx, 0, 0, .05, .04, y + pk + .25, 0xc9cfcd, 8); r.ball(cx, y + pk + .28, 0, .07, .07, .07, 0xd8a640, { sub: 1, solid: false }); } r.addSolid(0, y + pk * .2, 0, w * .4, .1, d * .4); }); },
  /* saw teeth with glass that looks to one side */
  saw(r, w, d, y, n, rise, col, wall) { r.mat({ real: 0 }, () => { const tw = (w + .5) / n, X = (w + .5) / 2, Z = d / 2 + .3; for (let i = 0; i < n; i++) { const a = -X + i * tw, b = a + tw, T = y + rise; r.tx('ZINC', () => r.quad([b, y, Z], [b, y, -Z], [a, T, -Z], [a, T, Z], col)); r.mat({ gloss: .85, emi: .25 }, () => r.quad([a, y, -Z], [a, y, Z], [a, T, Z], [a, T, -Z], 0x4b6470)); for (let k = 0; k <= 5; k++) r.box(a - .01, y, -Z + k * Z * .4, .03, rise, .05, 0xc4c6c0); r.tx('PLAST', () => { r.tri([a, y, Z - .02], [b, y, Z - .02], [a, T, Z - .02], wall); r.tri([b, y, -Z + .02], [a, y, -Z + .02], [a, T, -Z + .02], wall); }); r.rod([a, T, -Z], [a, T, Z], .04, shadeC(col, .7), 4); } r.box(0, y - .1, 0, X * 2, .12, Z * 2, 0xa9a79c); }); },
  /* a small tower roof */
  spire(r, x, y, z, w, h, col, tx = 'TILE') { r.mat({ real: 0 }, () => { const q = w / 2 + .16; r.tx(tx, () => { for (let k = 0; k < 4; k++) { r.push(); r.t(x, 0, z); r.ry(k * PI / 2); r.tri([-q, y, q], [q, y, q], [0, y + h, 0], col); r.pop(); } }); r.box(x, y - .06, z, q * 2, .07, q * 2, 0xb5ad9b); r.cyl(x, y + h - .05, z, .02, .01, .5, 0xd8a640, 5); r.ball(x, y + h + .02, z, .05, .05, .05, 0xd8a640, { sub: 1, solid: false }); }); },
  /* heaped earth with grass on it: x, z is the middle of the foot */
  berm(r, w, d, y, h, col = 0x5f7a3a) { r.mat({ real: 0, tess: .6 }, () => r.tx('GRASS', () => { const X = w / 2, Z = d / 2, a = X - h * .9, b = Z - h * .9, T = y + h; r.quad([-X, y, Z], [X, y, Z], [a, T, b], [-a, T, b], col); r.quad([X, y, -Z], [-X, y, -Z], [-a, T, -b], [a, T, -b], shadeC(col, .9)); r.quad([X, y, Z], [X, y, -Z], [a, T, -b], [a, T, b], shadeC(col, .95)); r.quad([-X, y, -Z], [-X, y, Z], [-a, T, b], [-a, T, -b], shadeC(col, .95)); r.quad([-a, T, b], [a, T, b], [a, T, -b], [-a, T, -b], shadeC(col, 1.05)); r.addSolid(0, y + h / 2, 0, X * .8, h / 2, Z * .8); })); }
});

/* ---- walls with other surfaces and windows ---- */
const W6 = {
  /* S: {tx, col} upper part, {base, btx, bh} lower part, band, skirt */
  run(g, len, h, S, gap) {
    const th = .12, seg = (a, b, y0, y1, c) => { if (b - a > .02 && y1 > y0) g.box((a + b) / 2, y0, 0, b - a, y1 - y0, th, c); }; g.mat({ kind: KIND.WALL, real: 0, tess: .8 }, () => {
      const part = (y0, y1, tx, c) => g.tx(tx, () => { if (!gap) return seg(-len / 2, len / 2, y0, y1, c); const a = gap[0] - gap[1] / 2, b = gap[0] + gap[1] / 2; seg(-len / 2, a, y0, y1, c); seg(b, len / 2, y0, y1, c); if (y1 > 1.30) g.mat({ kind: KIND.LINTEL }, () => seg(a, b, Math.max(1.30, y0), y1, c)); }), bh = S.base ? S.bh || .46 : 0; if (bh) part(0, bh, S.btx || 'TERRA', S.base); part(bh, h, S.tx || 'PLAST', S.col);
      const strip = (y, hh, c, tx) => g.mat({ tess: 0 }, () => g.tx(tx, () => { const q = (a, b) => { if (b - a > .02) g.box((a + b) / 2, y, .062, b - a, hh, .014, c); }; if (gap && y < 1.30) { q(-len / 2, gap[0] - gap[1] / 2); q(gap[0] + gap[1] / 2, len / 2); } else q(-len / 2, len / 2); })); strip(0, bh ? .10 : .16, S.skirt || 0x55524a, 'CONC'); if (S.band) strip(h - .17, .11, S.band, 'PLAST'); if (S.band2) strip(h - .36, .06, S.band2, 'PLAST');
    });
  },
  win(g, x, y, w, h, st, trim, o = {}) {
    const z = .062; if (!['slit', 'bars', 'round', 'shop', 'clere', 'curtain', 'arch'].includes(st)) return Wall.win(g, x, y, w, h, st, trim, o); g.mat({ real: 0 }, () => {
      const glass = (X, Y, W_, H_, e = .5) => g.mat({ emi: e, gloss: .85 }, () => g.box(X, Y, z - .008, W_, H_, .02, GLASS)), fr = (X, Y, W_, H_, c, t = .04, p = .05) => { g.box(X, Y - t, z, W_ + t * 2, t, p, c); g.box(X, Y + H_, z, W_ + t * 2, t, p, c); for (const s of [-1, 1]) g.box(X + s * (W_ / 2 + t / 2), Y, z, t, H_, p, c); };
      if (st === 'slit') { fr(x, y + h * .4, w, .16, 0x8c8a80, .07, .10); g.box(x, y + h * .4, z - .01, w, .16, .02, 0x15181a); }
      else if (st === 'bars') { const Y = y + h * .28, H_ = h * .5, W_ = Math.min(.42, w * .6); fr(x, Y, W_, H_, 0x6f716c, .05, .07); glass(x, Y, W_, H_, .25); for (let i = -2; i <= 2; i++) g.cyl(x + i * W_ * .2, Y, z + .035, .012, .012, H_, 0x2b2f31, 5, 0); }
      else if (st === 'round') { const r = Math.min(.30, w * .42); g.push(); g.t(x, y + h * .5, z - .02); g.rx(PI / 2); g.cyl(0, 0, 0, r + .06, r + .06, .05, trim, 18); g.mat({ emi: .5, gloss: .85 }, () => g.cyl(0, .012, 0, r, r, .05, GLASS, 18)); g.pop(); g.box(x, y + h * .5 - .012, z + .045, r * 2, .024, .02, trim); g.box(x, y + h * .5 - r, z + .045, .024, r * 2, .02, trim); }
      else if (st === 'shop') { fr(x, .30, w, .92, trim, .05, .07); glass(x, .30, w, .92, .6); for (const s of [-1, 1]) g.box(x + s * w * .17, .30, z + .014, .025, .92, .02, trim); g.box(x, .22, z + .06, w + .16, .05, .16, 0xb9b4a6); }
      else if (st === 'clere') { fr(x, y + .22, w, .34, 0xd6d4ca, .035, .05); for (let i = 0; i < 4; i++) { g.push(); g.t(x, y + .26 + i * .085, z + .01); g.rx(.6); g.box(0, -.03, 0, w - .02, .06, .010, 0x8fa9b0); g.pop(); } }
      else if (st === 'arch') { fr(x, y - .1, w, h, trim, .04, .06); glass(x, y - .1, w, h); g.push(); g.t(x, y - .1 + h, z); g.rx(PI / 2); g.cyl(0, -.02, 0, w / 2 + .04, w / 2 + .04, .05, trim, 18); g.mat({ emi: .5, gloss: .85 }, () => g.cyl(0, .012, 0, w / 2, w / 2, .025, GLASS, 18)); g.pop(); g.box(x, y - .1, z + .012, .03, h + w * .45, .02, trim); g.box(x, y + h * .45, z + .012, w, .03, .02, trim); }
      else { const H_ = 1.36; glass(x, .10, w, H_, .5); for (let i = 0; i <= 3; i++) g.box(x - w / 2 + i * w / 3, .10, z + .012, .03, H_, .04, trim); for (const Y of [.10, .62, 1.14, 1.44]) g.box(x, Y, z + .010, w, .025, .03, trim); }
    });
  }
};

/* ---- things that stand around a house: each takes about one tile ---- */
const Y6 = {
  pots(g, x, z, R) { for (let i = 0; i < 3; i++) Bits.pot(g, x - .34 + i * .34, z + (i % 2) * .12, .75 + R() * .4, [0xa06a4c, 0xd8d4c8, 0x4f6a72][Math.floor(R() * 3)]); },
  bed(g, x, z, R) { g.mat({ real: 0 }, () => { g.tx('CONC', () => g.box(x, 0, z, 1.0, .16, .5, 0xb7b1a2)); g.box(x, .15, z, .90, .03, .40, 0x4a3828); }); for (let i = 0; i < 4; i++) { g.push(); g.t(x - .33 + i * .22, .14, z + (R() - .5) * .16); g.sc(.62); (R() < .6 ? Plants.flower : Plants.fern)(g); g.pop(); } },
  hedge(g, x, z) { for (let i = 0; i < 3; i++) { g.push(); g.t(x - .36 + i * .36, 0, z); g.sc(.62); Plants.hedge(g); g.pop(); } },
  bench(g, x, z, R) { Bits.bench(g, x, z, 0, [0x8a6b4c, 0x4f6a5a, 0x7a4a3a][Math.floor(R() * 3)]); },
  bins(g, x, z) { [0x4c6a50, 0x4a5f78, 0x8a7a3c].forEach((c, i) => Bits.bin(g, x - .32 + i * .32, z, c)); },
  bikes(g, x, z, R) { for (let i = 0; i < 3; i++) Bits.bike(g, x - .3 + i * .3, z, .08 * (R() - .5), [0x9a4638, 0x4a6a8a, 0x5a5f5c, 0xc99a3c][Math.floor(R() * 4)]); },
  crates(g, x, z, R) { Props.crate(g, x - .22, z, .36, 0x7b8155); Props.crate(g, x + .20, z + .06, .32, 0xa9845a, 0, .3); Props.crate(g, x - .05, z, .28, 0x8f6f4a, .36, .2); if (R() < .5) Props.crate(g, x + .05, z - .38, .34, 0x6b7a4c, 0, -.2); },
  drums(g, x, z) { Bits.drum(g, x - .24, z); Bits.drum(g, x + .24, z + .06); Bits.drum(g, x, z - .36); },
  gas(g, x, z) { g.mat({ real: 0 }, () => { g.box(x, 0, z, 1.0, .05, .4, 0x8a877c); for (let i = 0; i < 4; i++) { g.cyl(x - .36 + i * .24, .05, z, .10, .10, .52, [0xb0473c, 0x4a6a8a, 0xb0473c, 0xc9c7bd][i], 12); g.cyl(x - .36 + i * .24, .57, z, .05, .04, .08, 0x55585a, 8); } for (const s of [-1, 1]) g.box(x + s * .5, 0, z, .04, .75, .4, 0x6f726c); g.box(x, .45, z + .13, 1.0, .03, .02, 0x6f726c); }); },
  laundry(g, x, z, R) { Bits.laundry(g, x, z, 1.3, R() < .5 ? 0 : .15, 1.05); },
  boots(g, x, z) { Bits.boots(g, x, z, 5); },
  lamp(g, x, z) { Props.lamp(g, x, z, 1.75); },
  board(g, x, z) { g.mat({ real: 0 }, () => { for (const s of [-1, 1]) g.box(x + s * .36, 0, z, .05, .95, .05, 0x5b4733); }); Bits.board(g, x, .42, z + .02); g.mat({ real: 0 }, () => { g.push(); g.t(x, .97, z + .02); g.rx(.5); g.tx('ZINC', () => g.box(0, 0, 0, .95, .03, .3, 0x6a7a70)); g.pop(); }); },
  bush(g, x, z, R) { for (let i = 0; i < 3; i++) { g.push(); g.t(x + (R() - .5) * .6, 0, z + (R() - .5) * .3); g.sc(.55 + R() * .3); [Plants.bush, Plants.flower, Plants.fern, Plants.bush][Math.floor(R() * 4)](g); g.pop(); } },
  frangi(g, x, z, R) { g.push(); g.t(x, 0, z); g.sc(.55 + R() * .15); Plants.frangi(g); g.pop(); },
  palm(g, x, z, R) { g.push(); g.t(x, 0, z); g.sc(.42 + R() * .12); Plants.palm(g); g.pop(); },
  stones(g, x, z, R) { g.mat({ real: 0 }, () => { for (let i = 0; i < 7; i++) g.ball(x + (R() - .5) * .9, .03, z + (R() - .5) * .5, .06 + R() * .08, .05 + R() * .05, .06 + R() * .07, 0xb9b5aa, { sub: 1, lump: .1, seed: i, solid: false }); }); },
  table(g, x, z, R) { const c = [0x9a5a44, 0x4f6a72, 0xc99a3c, 0x5a7a5c][Math.floor(R() * 4)]; g.mat({ real: 0 }, () => { g.cyl(x, 0, z, .04, .04, .38, 0x8b9395, 8); g.cyl(x, .38, z, .34, .34, .03, 0xdedbd0, 16); }); for (let i = 0; i < 3; i++) FN.stool(g, x + Math.cos(i * 2.1) * .5, z + Math.sin(i * 2.1) * .42, c); Props.umbrella(g, x, z, c); },
  bags(g, x, z) { Props.sandbags(g, x, z, 3, 0, 3); },
  tyres(g, x, z) { Props.tyre(g, x - .2, .06, z); Props.tyre(g, x - .2, .18, z); Props.tyre(g, x + .22, .06, z + .05); },
  fire(g, x, z) { Bits.fire(g, x, z); g.mat({ real: 0 }, () => { for (const s of [-1, 1]) g.box(x + s * .3, 0, z - .02, .04, .74, .04, 0x7e2a22); }); },
  butt(g, x, z) { g.mat({ real: 0 }, () => { g.lathe(x, 0, z, [[.26, 0], [.30, .3], [.27, .62], [.24, .62], [.24, .56], [0, .56]], 0x5a7884, 14); g.box(x, .16, z + .30, .05, .05, .10, 0xb9bfbd); }); },
  vend(g, x, z, R) { Props.vending(g, x, z, 0, [0xa8483a, 0x3f5a70, 0x4f6a5a][Math.floor(R() * 3)]); },
  trolley(g, x, z) { g.mat({ real: 0 }, () => { g.box(x, .14, z, .8, .04, .46, 0x5f6e78); for (const a of [-.3, .3]) for (const b of [-.17, .17]) g.cyl(x + a, 0, z + b, .06, .06, .12, 0x22262a, 8); g.rod([x - .4, .16, z - .2], [x - .5, .7, z - .2], .015, 0x8b9395, 5); g.rod([x - .4, .16, z + .2], [x - .5, .7, z + .2], .015, 0x8b9395, 5); g.rod([x - .5, .7, z - .2], [x - .5, .7, z + .2], .015, 0x8b9395, 5); g.rbox(x + .05, .18, z, .5, .26, .36, .02, 0x8a6f4a, 1); }); },
  target(g, x, z, R) { Props.target(g, x - .22, z, .15 * (R() - .5), 2); Props.target(g, x + .22, z, .15 * (R() - .5), 2); },
  bells(g, x, z) { g.mat({ real: 0 }, () => { for (let i = 0; i < 3; i++) { const X = x - .3 + i * .3; g.box(X, .10, z, .04, .04, .24, 0x8b9395); for (const s of [-1, 1]) { g.push(); g.t(X, .12, z + s * .13); g.rx(PI / 2); g.cyl(0, -.04, 0, .10, .10, .08, 0x26292b, 12); g.pop(); } } }); },
  lantern(g, x, z) { g.mat({ real: 0 }, () => { g.tx('CONC', () => { g.box(x, 0, z, .26, .08, .26, 0x9a978c); g.cyl(x, .08, z, .06, .06, .34, 0xa29f94, 8); g.box(x, .42, z, .22, .04, .22, 0x9a978c); g.box(x, .62, z, .30, .05, .30, 0x8a877c); }); g.mat({ emi: .9 }, () => g.box(x, .46, z, .15, .15, .15, 0xffd59a)); g.ball(x, .70, z, .05, .06, .05, 0x8a877c, { sub: 1, solid: false }); }); }
};
/* places around the house: the front corners, the sides, the back */
function yard6(c, kit, n) {
  const { g, R, Pw, Pd, x0, W, zf, zb } = c, L = [], sL = x0 - W / 2 + Pw / 2, sR = Pw / 2 - x0 - W / 2, zq = (zf + Pd / 2) / 2 + .15; for (let x = -Pw / 2 + .65; x < Pw / 2 - .4; x += 1.15) if (Math.abs(x) > (c.dw || 1.15)) L.push([x, zq + (R() - .5) * .16, 0]); if (sL > .85) for (let z = zb + .4; z < zf - .2; z += 1.2) L.push([-Pw / 2 + Math.min(.6, sL / 2), z, PI / 2]); if (sR > .85) for (let z = zb + .4; z < zf - .2; z += 1.2) L.push([Pw / 2 - Math.min(.6, sR / 2), z, PI / 2]);
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } const K = kit.slice(); for (let i = K.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [K[i], K[j]] = [K[j], K[i]]; } const m = Math.min(L.length - 1, n || 4 + Math.floor(R() * 3)); for (let i = 0; i < m; i++) { const [x, z, a] = L[i]; if (c.busy && c.busy.some(b => Math.abs(b[0] - x) < b[2] + .5 && Math.abs(b[1] - z) < b[3] + .35)) continue; g.at(x, 0, z, a, () => Y6[K[i % K.length]](g, 0, 0, R)); }
}
/* ---- the common body of a house ---- */
const pk6 = (R, a) => a[Math.floor(R() * a.length)];
function body6(c, o = {}) {
  const { g, x0, z0, W, D, F, zf, zb, b0, S, R } = c, real0 = (tx, fn) => g.mat({ real: 0 }, () => g.tx(tx, fn)); g.layer(0); if (!o.noslab) real0('CONC', () => { g.box(x0, 0, z0 + .1, W + .4, b0, D + .5, c.slab || 0xa39f94); g.box(0, 0, zf + .42, c.stepW || 1.5, b0 * .6, .5, 0xb1ada1); });
  for (let f = 0; f < F; f++) {
    const y = b0 + f * FH; g.layer(f + 1); g.fl = f ? f + 1 : 0; g.mat({ real: 0 }, () => g.tx(c.ftx || 'TERRA', () => g.mat({ tess: .9 }, () => g.quad([x0 - W / 2, y + .012, zf - .06], [x0 + W / 2, y + .012, zf - .06], [x0 + W / 2, y + .012, zb + .06], [x0 - W / 2, y + .012, zb + .06], c.floor || 0xa29a8b)))); g.at(x0, y + .012, z0, 0, () => INSIDE[c.t](g, W - .24, D - .24, c.G, R, f)); g.layer(0);
    if (!o.nowalls) { const n = o.nf === undefined ? Math.max(1, Math.floor(W / (o.pitch || 1.45))) : o.nf, ns = o.ns === undefined ? Math.max(1, Math.floor(D / 1.7)) : o.ns, nb = o.nb === undefined ? n : o.nb, st = (o.win && (o.win[f] || o.win[0])) || c.win, ww = o.ww || .78, dx = -x0; g.mat({ kind: KIND.WALL }, () => {
      g.at(x0, y, zf - .06, 0, () => { const gap = f === 0 ? [dx, c.gap || 1.0] : null; W6.run(g, W, WALLH, S, gap); for (let i = 0; i < n; i++) { const x = -W / 2 + (i + .5) * W / n; if (!f && Math.abs(x - dx) < (c.gap || 1.0) / 2 + ww / 2 + .08) continue; W6.win(g, x, .5, ww, .62, st, c.trim, { awn: o.awn && !f, box: o.box && R() < .5 }); } if (!f) g.mat({ real: 0 }, () => { const G2 = (c.gap || 1.0) / 2; for (const s of [-1, 1]) g.box(dx + s * (G2 + .03), 0, 0, .07, 1.36, .16, c.frame || 0x7f796c); g.mat({ kind: KIND.LINTEL }, () => g.box(dx, 1.30, 0, G2 * 2 + .13, .07, .17, c.frame || 0x7f796c)); }); });
      g.at(x0, y, zb + .06, PI, () => { W6.run(g, W, WALLH, S); for (let i = 0; i < nb; i++) W6.win(g, -W / 2 + (i + .5) * W / nb, .5, ww, .62, o.wb || st, c.trim, {}); if (c.era > 1) for (let i = 0; i < 2; i++) if (R() < .7) Roof.ac(g, W * (.32 - i * .55), .05, .2); }); for (const s of [-1, 1]) g.at(x0 + s * (W / 2 - .06), y, z0, s * PI / 2, () => { W6.run(g, D - .24, WALLH, S); for (let i = 0; i < ns; i++) W6.win(g, -D / 2 + (i + .5) * D / ns, .5, Math.min(ww, .74), .62, o.wsd || st, c.trim, { awn: o.awn && !f && R() < .6 }); });
      real0(S.tx || 'PLAST', () => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(x0 + sx * (W / 2 - .05), y, z0 + sz * (D / 2 - .05), .20, WALLH, .20, c.post || shadeC(S.col, .92)); }); }); if (f) { g.fl = f + 1; real0('CONC', () => g.box(x0, y - .1, z0, W + .16, .11, D + .16, c.edge || 0xb4afa0)); } }
    g.fl = 0;
  } c.topY = b0 + F * FH; g.H = c.topY; g.inX = x0;
}
/* a roof over the door, with the name board standing on it */
function porch6(c, o = {}) {
  const { g, zf, R } = c, w = o.w || 2.4, dp = o.d || 1.0, y = o.y || c.b0 + 1.46, col = o.col || c.trim, z1 = zf + dp, n = Math.round(w / .4); g.mat({ real: 0 }, () => {
    if (o.k !== 'hang') for (const s of [-1, 1]) g.cyl(s * (w / 2 - .12), 0, z1 - .10, .055, .05, y, o.post || 0xc4bfae, 10); if (o.k === 'strip') for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n, b = a + w / n; g.two([a, y + .18, zf], [a, y - .06, z1], [b, y - .06, z1], [b, y + .18, zf], i % 2 ? 0xe6e2d6 : col); g.box((a + b) / 2, y - .16, z1, w / n, .11, .012, i % 2 ? 0xe6e2d6 : col); } else if (o.k === 'gable') { g.push(); g.t(0, 0, zf + dp / 2); g.ry(PI / 2); Roof.gable(g, dp - .1, w - .5, y - .02, .5, o.rc || 0x7e4836, c.S.col, 'tile'); g.pop(); } else { g.tx('CONC', () => g.box(0, y - .02, zf + dp / 2, w, .10, dp, o.slab || 0xb9b4a6)); g.box(0, y - .02, z1 + .01, w + .04, .12, .03, col); }
  }); const bw = o.bw || 2.1, bh = o.bh || .40, by = o.k === 'gable' ? y - .30 : y + (o.k === 'strip' ? .02 : .09), bz = o.k === 'gable' ? z1 + .22 : z1 - .02; board6(g, c.t, 0, by, bz, bw, bh); if (o.lamps !== 0) for (const s of [-1, 1]) Bits.lampW(g, s * .72, c.b0 + 1.34, zf + .02); g.light(0, 1.2, zf + .8, 3.4, 0xffc87a, 1); void R; c.busy = (c.busy || []).concat([[0, zf + dp / 2, w / 2, dp / 2 + .3]]);
}
/* enamel name board with a picture on it */
function board6(g, t, x, y, z, w = 2.1, h = .40, yaw = 0, back = 1) { g.at(x, y, z, yaw, () => { g.mat({ real: 0 }, () => g.box(0, 0, 0, w + .08, h + .08, .035, 0x2b2f2a)); g.sign(t, 0, h / 2 + .04, .022, w, h, 0, 'hang'); if (back) g.sign(t, 0, h / 2 + .04, -.022, w, h, PI, 'hang'); }); }
/* a big painted number */
const SEG7 = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
function digit6(g, n, x, y, z, s, col) { const q = SEG7[n % 10], b = (X, Y, w, h) => g.box(x + X * s, y + Y * s, z, w * s, h * s, .012, col); g.mat({ real: 0 }, () => { for (const k of q) k === 'a' ? b(0, .9, .5, .1) : k === 'b' ? b(.2, .5, .1, .5) : k === 'c' ? b(.2, 0, .1, .5) : k === 'd' ? b(0, 0, .5, .1) : k === 'e' ? b(-.2, 0, .1, .5) : k === 'f' ? b(-.2, .5, .1, .5) : b(0, .45, .5, .1); }); }
/* a stair on one side, open or in a tower of its own */
function stair6(c, tower) {
  const { g, x0, W, D, zf, z0, b0, F, side, S } = c; if (F < 2) return; const sx = x0 + side * (W / 2 + .52), hh = b0 + (F - 1) * FH + 1.5, dl = Math.min(2.2, D - .2); if (tower) { g.mat({ real: 0, tess: .9 }, () => g.tx(S.tx || 'PLAST', () => g.box(sx, 0, z0, .98, hh, dl, shadeC(S.col, .92)))); g.mat({ emi: .5, gloss: .82, real: 0 }, () => { for (let f = 0; f < F; f++) g.box(sx + side * .49, b0 + f * FH + .5, z0, .02, .62, dl * .55, GLASS); }); g.mat({ real: 0 }, () => g.tx('CONC', () => g.box(sx, hh, z0, 1.10, .12, dl + .12, c.edge || 0xb4afa0))); }
  else { for (let f = 0; f < F - 1; f++) { const n = 9, y = b0 + f * FH, z1 = zf - .1, L = D - .5; g.mat({ real: 0 }, () => g.tx('CONC', () => { for (let i = 0; i < n; i++) g.box(sx, y + (i + 1) * FH / n - .12, z1 - (i + .5) * L / n * (f % 2 ? -1 : 1) - (f % 2 ? L : 0), .82, .12, L / n + .03, 0xb4afa0); })); const zA = f % 2 ? z1 - L : z1, zB = f % 2 ? z1 : z1 - L; g.mat({ real: 0 }, () => { g.rod([sx + side * .4, y + .5, zA], [sx + side * .4, y + FH + .42, zB], .022, 0x4d5450, 6); for (let i = 0; i <= 6; i++) { const q = i / 6; g.cyl(sx + side * .4, y + q * FH, lerp(zA, zB, q), .012, .012, .48, 0x4d5450, 5, 0); } g.tx('CONC', () => g.box(sx, y + FH - .1, zB, .9, .1, .5, 0xb4afa0)); }); } }
}
/* chimney, tank, dish, mast */
const top6 = {
  chimney(r, x, y, z, h, col = 0x9a5a44) { r.mat({ real: 0 }, () => { r.tx('TERRA', () => r.box(x, y, z, .46, h, .46, col)); r.box(x, y + h, z, .56, .08, .56, 0x6f665a); r.cyl(x, y + h + .08, z, .13, .11, .22, 0x55504a, 10); }); r.puffs.push({ type: 'smoke', x, y: y + h + .5, z, rate: 1 }); },
  tank(r, x, y, z, s, col, up = .30) { r.mat({ real: 0 }, () => { for (const a of [-.3, .3]) for (const b of [-.3, .3]) r.box(x + a * s, y, z + b * s, .06, up, .06, 0x77756c); r.box(x, y + up, z, s * .95, .05, s * .95, 0x8b887d); r.lathe(x, y + up + .05, z, [[.40 * s, 0], [.43 * s, .05], [.43 * s, .62 * s], [.38 * s, .72 * s], [.12 * s, .80 * s], [0, .80 * s]], col, 18); for (const k of [.2, .42]) r.lathe(x, y + up + .05 + k * s, z, [[.435 * s, 0], [.45 * s, .02], [.435 * s, .04]], shadeC(col, .86), 18); }); },
  dish(r, x, y, z, s, yaw = 0, tilt = .7) { r.at(x, y, z, yaw, () => r.mat({ real: 0 }, () => { r.cyl(0, 0, 0, .06 * s, .05 * s, .5 * s, 0x8b9395, 8); r.push(); r.t(0, .55 * s, 0); r.rx(tilt); r.lathe(0, 0, 0, [[0, 0], [.22 * s, .03 * s], [.42 * s, .12 * s], [.55 * s, .24 * s]], 0xe4e6e4, 18); r.lathe(0, .005, 0, [[.55 * s, .24 * s], [.42 * s, .13 * s], [.22 * s, .045 * s], [0, .015 * s]], 0xcfd3d2, 18); r.rod([0, .02, 0], [0, .42 * s, 0], .012, 0x6f7672, 5); r.ball(0, .44 * s, 0, .045 * s, .045 * s, .045 * s, 0x5a5f5f, { sub: 1, solid: false }); r.pop(); })); },
  mast(r, x, y, z, h) { r.mat({ real: 0 }, () => { for (const [a, b] of [[-.12, -.08], [.12, -.08], [0, .12]]) r.rod([x + a, y, z + b], [x + a * .2, y + h, z + b * .2], .016, 0xb0473c, 4); for (let i = 1; i < h / .3; i++) { const k = 1 - i * .3 / h * .8, Y = y + i * .3; r.rod([x - .12 * k, Y, z - .08 * k], [x + .12 * k, Y + .15, z - .08 * k], .008, 0xd8d6cc, 3); r.rod([x + .12 * k, Y, z - .08 * k], [x, Y + .15, z + .12 * k], .008, 0xd8d6cc, 3); } r.mat({ emi: 1 }, () => r.ball(x, y + h + .04, z, .05, .05, .05, 0xff5a3a, { sub: 1, solid: false })); }); },
  cross(r, x, y, z, s, col = 0x2f8a57) { r.mat({ real: 0 }, () => { r.cyl(x, y, z, s * .74, s * .74, .05, 0xf0efe8, 26); r.mat({ emi: .25 }, () => { r.box(x, y + .05, z, s * 1.05, .04, s * .34, col); r.box(x, y + .05, z, s * .34, .041, s * 1.05, col); }); }); },
  vents(r, x, y, z, n = 3) { r.mat({ real: 0 }, () => { for (let i = 0; i < n; i++) { r.cyl(x + i * .5, y, z, .07, .07, .28, 0x9aa09c, 10); r.lathe(x + i * .5, y + .26, z, [[.15, 0], [.16, .05], [.10, .12], [0, .15]], 0x8b908c, 12); } }); }
};
