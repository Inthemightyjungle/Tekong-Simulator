'use strict';
/* ---------- Plants, furniture, building shells ---------- */
const C = {
  leafA: 0x5b8f3c, leafB: 0x467a34, leafC: 0x729a42, palm: 0x78a043, trunk: 0x8a6a48, trunk2: 0x9c8a6e, attap: 0xc09c5c, zinc: 0xaebbb8, zinc2: 0xb0785a,
  cream: 0xf1e6c9, white: 0xf6f3ea, conc: 0xcfcabd, concD: 0xa7a297, dark: 0x3a3f3d, steel: 0x8d9896, wood: 0xb07c4a, woodL: 0xd2a56d, woodD: 0x7a5434, green: 0x3f6e4a, greenD: 0x2d4f37, army: 0x5c6b3c,
  tile: 0xb9674a, tileD: 0x9a4a36, red: 0xd8413a, orange: 0xf08a2c, yellow: 0xf3c13d, blue: 0x3f86c6, teal: 0x2f9d97, sky: 0x9fd3e6, glass: 0x8fc4cf, sand: 0xe6cf9a, soil: 0x9c6b43, rubber: 0x2f3233, tar: 0x5f6468, tarL: 0x6d7276, line: 0xf4f2e8, black: 0x23282a, skinw: 0xf3e9d8
};

/* ---------- furniture and props (person height is about 1.0) ---------- */
const Props = {
  bunkbed(g, x, z, yaw, L) {
    g.at(x, 0, z, yaw, () => {
      const fr = L > 2 ? 0x5d6c73 : L > 1 ? 0x6f7f78 : 0x8a6a45, bl = [0x5f7445, 0x4f7a5c, 0x3f7d86][L - 1], w = .54, d = 1.16;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * w / 2, 0, sz * d / 2, .05, 1.12, .05, fr);
      for (const y of [.24, .76]) { g.box(0, y, 0, w, .05, d, fr); g.box(0, y + .05, 0, w - .05, .08, d - .06, C.white); g.box(0, y + .075, .16, w - .03, .075, d * .62, bl, .02); g.box(0, y + .13, -d / 2 + .16, w * .62, .05, .19, 0xffffff, .02); g.slot('bed', 0, y + .16, .02, 0, { anim: 'sleep' }); }
      if (L > 1) for (let i = 0; i < 3; i++) g.box(w / 2, .32 + i * .16, d / 2 - .02, .03, .02, .16, fr);
      g.box(-.12, 0, d / 2 + .06, .08, .1, .16, C.black); g.box(.02, 0, d / 2 + .06, .08, .1, .16, C.black);
    });
  },
  locker(g, x, z, yaw, col = 0x86948c, h = 1.05) { g.at(x, 0, z, yaw, () => { g.box(0, 0, 0, .34, h, .28, col, .015); g.box(0, .06, .142, .3, h - .12, .01, shadeC(col, 1.12)); for (let i = 0; i < 3; i++) g.box(0, h - .2 - i * .05, .15, .16, .015, .01, shadeC(col, .6)); g.box(.1, h * .5, .152, .025, .07, .015, C.dark); }); },
  table(g, x, z, w, d, col = C.woodL, h = .36, leg = C.steel) { g.box(x, h - .04, z, w, .04, d, col, .012); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(x + sx * (w / 2 - .06), 0, z + sz * (d / 2 - .06), .04, h - .04, .04, leg); },
  bench(g, x, z, w, d = .18, col = C.woodL, h = .2) { g.box(x, h - .03, z, w, .035, d, col); g.box(x - w / 2 + .1, 0, z, .04, h - .03, d * .8, C.steel); g.box(x + w / 2 - .1, 0, z, .04, h - .03, d * .8, C.steel); },
  chair(g, x, z, yaw, col) { g.at(x, 0, z, yaw, () => { g.box(0, .19, 0, .24, .03, .24, col); g.box(0, .24, -.11, .24, .22, .025, col); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * .1, 0, b * .1, .02, .19, .02, C.steel); }); },
  stool(g, x, z, col) { g.cyl(x, .18, z, .11, .11, .035, col, 8); g.cyl(x, 0, z, .03, .03, .18, C.steel, 5, 0); },
  tray(g, x, y, z, k = 0) { g.box(x, y, z, .2, .015, .15, [0xd8dcd6, 0xe58f4c, 0x8fc6a8][k % 3]); g.cyl(x - .04, y + .015, z, .045, .05, .025, 0xffffff, 7); g.ball(x - .04, y + .04, z, .035, .02, .035, 0xfff4da, { sub: 0, solid: false }); g.box(x + .05, y + .015, z + .025, .05, .02, .04, [0xc9572e, 0x6aa644, 0xe0a83a][k % 3]); g.box(x + .05, y + .015, z - .035, .05, .02, .035, [0x6aa644, 0xd9792e, 0xb5482c][k % 3]); g.cyl(x - .115, y, z + .03, .02, .025, .06, 0x74c3d6, 6); },
  plantPot(g, x, z, s = 1) { g.cyl(x, 0, z, .11 * s, .14 * s, .2 * s, 0xc77b55, 8); g.mat({ wind: .3 }, () => { g.ball(x, .36 * s, z, .2 * s, .22 * s, .2 * s, C.leafA, { sub: 1, lump: .3, grad: .3 }); }); },
  crate(g, x, z, s = .32, col = C.wood, y = 0, yaw = 0) { g.at(x, y, z, yaw, () => { g.box(0, 0, 0, s, s, s, col, .01); g.box(0, s * .42, s / 2, s * .98, s * .14, .012, shadeC(col, .75)); g.box(s / 2, s * .42, 0, .012, s * .14, s * .98, shadeC(col, .75)); }); },
  barrel(g, x, z, col = 0x4d7a5a, h = .42) { g.cyl(x, 0, z, .14, .14, h, col, 10); for (const y of [.1, h - .1]) g.cyl(x, y, z, .15, .15, .025, shadeC(col, .8), 10, 3); },
  tyre(g, x, y, z, r = .17, lay = true) { if (lay) { g.cyl(x, y, z, r, r, .09, C.rubber, 10); g.cyl(x, y + .091, z, r * .5, r * .5, .004, 0x161818, 8, 1); } },
  sandbags(g, x, z, n, yaw, rows = 2) { g.at(x, 0, z, yaw, () => { for (let r = 0; r < rows; r++) for (let i = 0; i < n - (r % 2); i++) g.box((i - (n - 1 - (r % 2)) / 2) * .27, r * .115, 0, .26, .12, .2, mixc(0xb8a274, 0xa58f63, g.r()), .04); }); },
  lamp(g, x, z, h = 1.7, col = C.dark) { g.cyl(x, 0, z, .05, .03, h, col, 6, 0); g.box(x, h, z, .06, .04, .34, col); g.mat({ emi: 1 }, () => g.box(x, h - .03, z + .12, .1, .035, .12, 0xfff1c9)); g.light(x, h - .2, z + .1, 4.6, 0xffc87a, 1); },
  tube(g, x, y, z, len = .8, yaw = 0) { g.at(x, y, z, yaw, () => g.mat({ emi: 1 }, () => g.box(0, 0, 0, len, .03, .05, 0xf6fbff))); },
  fan(g, x, y, z) { g.fan(x, y, z); },
  flagpole(g, x, z, h = 3, sg = true, cols) {
    g.cyl(x, 0, z, .12, .12, .08, C.conc, 8); g.cyl(x, .08, z, .035, .02, h, 0xf0f0ea, 6, 0); g.ball(x, h + .1, z, .05, .05, .05, C.yellow, { sub: 1 });
    if (sg) { const W = .92, H = .6, y = h - H - .02; g.cloth(x + .03, y + H / 2, z, W, H / 2, 0xe5343a, 7); g.cloth(x + .03, y, z, W, H / 2, 0xffffff, 7);
      const k = g.kind; for (const s of [1, -1]) { const zz = z + s * .006, V = (u, yy, c) => { g.kind = KIND.FLAG; g.wind = u; const i = g.v(g.pt(x + .03 + u * W, yy, zz), g.dir(0, 0, s), rgb(c)); g.wind = 0; return i; }; const disc = (cx, cy, r, c) => { const o = V(cx, cy, c); const n = 10; const ids = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; ids.push(V(cx + Math.cos(a) * r / W, cy + Math.sin(a) * r, c)); } for (let i = 0; i < n; i++) s > 0 ? g.I.push(o, ids[i], ids[(i + 1) % n]) : g.I.push(o, ids[(i + 1) % n], ids[i]); }; const cy = y + H * .75; disc(.15, cy, .1, 0xffffff); const z0 = zz; disc.call(null, .2, cy, 0, 0xffffff); g.push(); g.t(0, 0, s * .004); disc(.195, cy, .088, 0xe5343a); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; disc(.265 + Math.cos(a) * .05 / W, cy + Math.sin(a) * .05, .016, 0xffffff); } g.pop(); } g.kind = k; }
    else g.cloth(x + .03, h - .55, z, .8, .5, cols || C.orange, 6);
  },
  whiteboard(g, x, y, z, w, h, yaw = 0, screen = false) { g.at(x, y, z, yaw, () => { g.box(0, 0, 0, w, h, .04, C.dark); if (screen) g.mat({ emi: .8, kind: KIND.SCREEN }, () => g.box(0, .04, .022, w - .07, h - .08, .01, 0x7fd0e6)); else { g.box(0, .04, .022, w - .07, h - .08, .01, 0xffffff); g.box(-w * .2, h * .6, .03, w * .3, .02, .005, 0x3f86c6); g.box(-w * .15, h * .45, .03, w * .4, .02, .005, 0xd8413a); g.box(w * .22, h * .35, .03, w * .22, h * .3, .005, 0xbfe0c6); } }); },
  desk(g, x, z, yaw, col = C.woodL) { g.at(x, 0, z, yaw, () => { Props.table(g, 0, 0, .62, .34, col, .36); g.box(0, .36, -.06, .22, .02, .1, C.dark); g.box(0, .38, -.08, .04, .06, .03, C.dark); g.box(0, .42, -.07, .3, .19, .025, C.black); g.mat({ emi: .8, kind: KIND.SCREEN }, () => g.box(0, .435, -.056, .27, .16, .005, 0x6fc7e8)); g.box(0, .362, .07, .2, .012, .07, 0xd9dcd8); }); },
  vending(g, x, z, yaw, col) { g.at(x, 0, z, yaw, () => { g.box(0, 0, 0, .42, .95, .34, col, .02); g.mat({ emi: .7 }, () => { g.box(-.05, .32, .172, .26, .5, .01, 0xeef8ff); }); for (let i = 0; i < 9; i++) g.box(-.13 + (i % 3) * .08, .36 + Math.floor(i / 3) * .15, .18, .05, .1, .01, [C.red, C.blue, C.orange, C.green, C.yellow][i % 5]); g.box(.15, .5, .175, .05, .12, .01, C.dark); g.box(0, .1, .175, .24, .1, .01, C.dark); }); },
  umbrella(g, x, z, col) { g.cyl(x, 0, z, .02, .02, 1.25, C.white, 5, 0); const n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, r = .8, c = i % 2 ? col : C.white; g.two([x, 1.35, z], [x + Math.cos(b) * r, 1.08, z + Math.sin(b) * r], [x + Math.cos(a) * r, 1.08, z + Math.sin(a) * r], [x, 1.35, z], c); } g.cyl(x, .3, z, .3, .3, .03, C.white, 10); },
  target(g, x, z, yaw, L) { g.at(x, 0, z, yaw, () => { g.box(0, 0, 0, .05, .4, .05, C.woodD); g.box(0, .3, 0, .4, .5, .03, L > 1 ? 0x47604a : 0xe8dcb8, .01); g.box(0, .34, .02, .2, .26, .012, L > 1 ? 0x2c3b2e : 0x5d6b4b); g.box(0, .6, .02, .11, .13, .012, L > 1 ? 0x2c3b2e : 0x5d6b4b); g.cyl(0, .47, .03, .035, .035, .004, 0xffffff, 8); if (L > 2) g.mat({ emi: .9 }, () => g.box(0, .83, .01, .1, .03, .02, 0xff5a3c)); }); },
  toilet(g, x, z, yaw) { g.at(x, 0, z, yaw, () => { g.box(0, 0, .02, .16, .16, .2, C.white, .03); g.box(0, .14, -.1, .2, .2, .08, C.white, .02); }); },
  basin(g, x, z, yaw, w = .8) { g.at(x, 0, z, yaw, () => { g.box(0, .3, 0, w, .06, .24, C.white, .02); g.box(0, 0, -.06, w * .9, .3, .06, 0xdfe5e2); for (let i = 0; i < Math.round(w / .3); i++) { const X = (i - (Math.round(w / .3) - 1) / 2) * .3; g.box(X, .36, -.07, .02, .08, .02, C.steel); g.cyl(X, .355, .03, .07, .07, .004, 0xb9dbe4, 8, 1); } g.mat({ gloss: .9 }, () => g.box(0, .55, -.11, w * .95, .34, .015, 0xbfe1ea)); }); },
  jeep(g, x, z, yaw, col = 0x5c6b3c, amb = false) { g.at(x, 0, z, yaw, () => { const b = amb ? C.white : col; g.box(0, .2, 0, .78, .3, 1.7, b, .05); g.box(0, .5, -.25, .74, .42, 1.05, amb ? C.white : shadeC(col, 1.08), .05); g.mat({ gloss: .9 }, () => { g.box(0, .56, .285, .62, .28, .02, 0x9fd0dc); g.box(.375, .58, -.1, .015, .24, .4, 0x9fd0dc); g.box(-.375, .58, -.1, .015, .24, .4, 0x9fd0dc); }); g.mat({ emi: .8 }, () => { g.box(.26, .34, .856, .14, .1, .02, 0xfff3c4); g.box(-.26, .34, .856, .14, .1, .02, 0xfff3c4); }); g.box(0, .3, .86, .3, .12, .02, C.dark); if (amb) { g.box(.39, .62, -.5, .01, .26, .08, 0x2fa866); g.box(.39, .71, -.5, .01, .08, .26, 0x2fa866); g.box(-.39, .62, -.5, .01, .26, .08, 0x2fa866); g.box(-.39, .71, -.5, .01, .08, .26, 0x2fa866); g.mat({ emi: 1 }, () => g.box(0, .92, .1, .4, .07, .12, 0x4bb0ff)); } for (const sx of [-1, 1]) for (const sz of [-.52, .54]) { g.push(); g.t(sx * .36, .19, sz); g.rz(PI / 2); g.cyl(0, -.06, 0, .19, .19, .13, C.rubber, 12); g.cyl(0, -.065, 0, .09, .09, .14, 0xb5b8b2, 8); g.pop(); } }); }
};

/* ---------- walls, floors, roofs ---------- */
const LV = [
  { wall: 0xefe3c4, base: 0x9a927f, trim: 0x44714d, floor: 0xb98f63, floor2: 0xae845a, roof: 'zinc' },
  { wall: 0xf3efe3, base: 0xb0aba0, trim: 0xc9573a, floor: 0xd6cdbb, floor2: 0xc9bfac, roof: 'tile' },
  { wall: 0xffffff, base: 0x8f9a98, trim: 0x2f8f86, floor: 0xdfd9cc, floor2: 0xd2cbbc, roof: 'solar' }
];
function slab(g, w, d, L, o = {}) {
  const s = LV[L - 1], c1 = o.c1 || s.floor, c2 = o.c2 || s.floor2, n = o.cell || .5;
  g.box(0, 0, 0, w, .07, d, s.base, .02); const W = w - .1, D = d - .1, nx = Math.round(W / n), nz = Math.round(D / n);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = -W / 2 + i * W / nx, z0 = -D / 2 + j * D / nz, k = o.plank ? j % 2 : (i + j) % 2; g.quad([x0, .075, z0 + D / nz], [x0 + W / nx, .075, z0 + D / nz], [x0 + W / nx, .075, z0], [x0, .075, z0], k ? c1 : c2); }
}
/* wall along local x from -len/2 to len/2 at the current transform; holes: {c,w,y0,y1,t} */
function wall(g, len, h, th, col, holes = [], L = 1, trim) {
  const s = LV[L - 1]; trim = trim || s.trim; g.mat({ kind: KIND.WALL, tess: .62 }, () => {
    let x = -len / 2; const H = holes.slice().sort((a, b) => a.c - b.c), seg = (a, b, y0, y1) => { if (b - a > .01 && y1 - y0 > .01) { g.box((a + b) / 2, y0, 0, b - a, y1 - y0, th, col); } };
    for (const o of H) { const a = o.c - o.w / 2, b = o.c + o.w / 2; seg(x, a, 0, h); seg(a, b, 0, o.y0); g.mat({ kind: KIND.LINTEL }, () => seg(a, b, o.y1, h)); x = b;
      g.mat({ tess: 0, kind: KIND.TRIM }, () => { const m = (a + b) / 2, hh = o.y1 - o.y0;
        if (o.t === 'win') { for (const X of [a + .02, b - .02]) g.box(X, o.y0, 0, .05, hh, th + .04, trim); g.box(m, o.y0 - .02, 0, o.w + .08, .045, th + .07, trim); g.box(m, o.y1 - .03, 0, o.w, .04, th + .04, trim); if (L < 3) { g.mat({ kind: KIND.LINTEL }, () => { for (let i = 0; i < 4; i++) g.box(m, o.y0 + .06 + i * hh / 4, 0, o.w - .08, .03, th * .5, L > 1 ? 0xdfe8e4 : 0xe8d9b0); }); g.mat({ emi: .55, kind: KIND.WALL }, () => g.box(m, o.y0 + .02, 0, o.w - .06, hh - .06, .012, 0xffe2a4)); } else { g.box(m, o.y0, 0, .03, hh, th * .6, trim); g.mat({ gloss: 1, emi: .4, kind: KIND.WALL }, () => g.box(m, o.y0 + .02, 0, o.w - .06, hh - .05, .03, 0xbfe4ea)); } }
        else if (o.t === 'door') { for (const X of [a + .025, b - .025]) g.box(X, 0, 0, .05, o.y1, th + .05, trim); g.box(m, o.y1 - .05, 0, o.w, .06, th + .05, trim); } }); }
    seg(x, len / 2, 0, h);
  });
  g.box(0, 0, 0, len, .12, th + .03, shadeC(col, .72));
}
const door = (c = 0, w = 1.1) => ({ c, w, y0: 0, y1: 1.32, t: 'door' });
const wins = (len, n, w = .8, y0 = .72, y1 = 1.4) => Array.from({ length: n }, (_, i) => ({ c: -len / 2 + len * (i + .5) / n, w, y0, y1, t: 'win' }));
/* four walls around a w x d room; front (+z) has the door */
function room(g, w, d, L, o = {}) {
  const h = o.h || 1.85, t = .12, col = o.wall || LV[L - 1].wall, tr = o.trim; const f = o.front || [door(o.doorX || 0)];
  g.at(0, 0, d / 2 - t / 2, 0, () => wall(g, w, h, t, col, f, L, tr)); if (o.back !== null) g.at(0, 0, -d / 2 + t / 2, PI, () => wall(g, w, h, t, col, o.back || wins(w, Math.max(2, Math.round(w / 1.8))), L, tr));
  if (o.left !== null) g.at(-w / 2 + t / 2, 0, 0, -PI / 2, () => wall(g, d - t * 2, h, t, col, o.left || wins(d, Math.max(1, Math.round(d / 2))), L, tr)); if (o.right !== null) g.at(w / 2 - t / 2, 0, 0, PI / 2, () => wall(g, d - t * 2, h, t, col, o.right || wins(d, Math.max(1, Math.round(d / 2))), L, tr));
}
/* roofs go in their own mesh so they can lift away */
function roofGable(r, w, d, y, rise, style, o = {}) {
  const ov = o.over === undefined ? .35 : o.over, W = w + ov * 2, D = d + ov * 2, c = { zinc: C.zinc, tile: C.tile, attap: C.attap, green: 0x4d7a55, blue: 0x4a7f9e }[style] || C.tile;
  const n = Math.round(W / (style === 'attap' ? .34 : .3)), rows = style === 'zinc' ? 1 : style === 'attap' ? 6 : 5, th = .07;
  for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const x0 = -W / 2 + i * W / n, x1 = x0 + W / n, a = j / rows, b = (j + 1) / rows, z0 = s * (D / 2) * (1 - a), z1 = s * (D / 2) * (1 - b), y0 = y + rise * a - (s ? 0 : 0), y1 = y + rise * b, lift = rows > 1 ? .035 : 0;
    let col; if (style === 'zinc') { col = i % 2 ? c : shadeC(c, .9); if (r.r() < .14) col = mixc(col, C.zinc2, .55); } else col = shadeC(c, .88 + r.r() * .22);
    const up = style === 'zinc' ? (i % 2 ? .03 : 0) : 0, q = s > 0 ? [[x0, y0 + lift + up, z0], [x1, y0 + lift + up, z0], [x1, y1 + up, z1], [x0, y1 + up, z1]] : [[x1, y0 + lift + up, z0], [x0, y0 + lift + up, z0], [x0, y1 + up, z1], [x1, y1 + up, z1]]; r.quad(...q, col);
    if (rows > 1) { const e = s > 0 ? [[x0, y0, z0], [x1, y0, z0], [x1, y0 + lift, z0], [x0, y0 + lift, z0]] : [[x1, y0, z0], [x0, y0, z0], [x0, y0 + lift, z0], [x1, y0 + lift, z0]]; r.quad(...e, shadeC(col, .7)); }
  }
  /* underside, fascia, ridge, gable ends */
  for (const s of [1, -1]) { r.quad(...(s > 0 ? [[W / 2, y - th, s * D / 2], [-W / 2, y - th, s * D / 2], [-W / 2, y + rise - th, 0], [W / 2, y + rise - th, 0]] : [[-W / 2, y - th, s * D / 2], [W / 2, y - th, s * D / 2], [W / 2, y + rise - th, 0], [-W / 2, y + rise - th, 0]]), shadeC(c, .5)); r.box(0, y - th, s * D / 2, W, .1, .05, o.fascia || C.white); }
  r.box(0, y + rise - .03, 0, W + .04, .09, .16, shadeC(c, .82), .02);
  const wc = o.wall || C.cream; for (const s of [1, -1]) { const X = s * (w / 2 - .02), h2 = rise * (1 - ov / (D / 2)); const t = [[X, y - .06, d / 2], [X, y - .06, -d / 2], [X, y + h2, 0]]; s > 0 ? r.tri(t[0], t[1], t[2], wc) : r.tri(t[1], t[0], t[2], wc); r.box(s * W / 2, y - th, 0, .02, .01, .01, wc); }
}
function roofFlat(r, w, d, y, L, o = {}) {
  const ov = .22, W = w + ov * 2, D = d + ov * 2; r.box(0, y, 0, W, .12, D, o.edge || 0xf2efe6, .03); r.box(0, y + .12, 0, W - .3, .02, D - .3, o.col || (L > 2 ? 0x8fb06a : 0xb9b4a8));
  for (const s of [-1, 1]) { r.box(0, y + .12, s * (D / 2 - .06), W, .12, .08, o.edge || 0xf2efe6); r.box(s * (W / 2 - .06), y + .12, 0, .08, .12, D, o.edge || 0xf2efe6); }
  if (L > 2 && !o.plain) { const n = Math.floor((W - 1) / 1.05), m = Math.max(1, Math.floor((D - .9) / .95)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (o.skip && o.skip(i, j)) continue; r.push(); r.t(-W / 2 + .95 + i * 1.05, y + .3, -D / 2 + .85 + j * .95); r.rx(.22); r.mat({ gloss: 1 }, () => { r.box(0, 0, 0, .92, .04, .66, 0x23446b); }); r.box(0, .041, 0, .93, .003, .015, 0xa9c0d6); r.box(0, .041, .22, .93, .003, .012, 0xa9c0d6); r.box(0, .041, -.22, .93, .003, .012, 0xa9c0d6); for (const x of [-.23, 0, .23]) r.box(x, .041, 0, .012, .003, .66, 0xa9c0d6); r.pop(); } }
  if (o.ac) for (let i = 0; i < o.ac; i++) { const X = W / 2 - .6 - i * .7; r.box(X, y + .14, -D / 2 + .5, .5, .34, .4, 0xdfe3df, .02); r.cyl(X, y + .48, -D / 2 + .5, .15, .15, .02, C.dark, 10); }
}
function roofBy(r, w, d, L, o = {}) { const y = o.y || 1.88; if (L === 1) roofGable(r, w, d, y, o.rise || .75, o.style || 'zinc', { wall: LV[0].wall, ...o }); else if (L === 2) roofGable(r, w, d, y, o.rise || .85, o.style2 || 'tile', { wall: LV[1].wall, ...o }); else roofFlat(r, w, d, y, L, { ac: 2, ...o }); }
