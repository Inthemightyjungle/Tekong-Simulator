'use strict';
/* ---------- Version 9.2: the green years. From 2030 the training grounds are meadows; only what is dug or trodden stays brown ---------- */
const LAWN92 = {
  C: [0x6b8a45, 0x618340, 0x758f4d, 0x6e8d4a], K: 0, all: 0,
  /* run a drawing with its big flat earth plates turned into grass */
  run(g, f) {
    const c = this.C[this.K], me = Object.prototype.hasOwnProperty, T0 = g.tx, B0 = g.box, Q0 = g.quad, P0 = g.prism, own = ['tx', 'box', 'quad', 'prism'].filter(k => me.call(g, k)).map(k => [k, g[k]]), P1 = Pad.tiles; let dirt = 0;
    const gr = h => T0.call(g, 'GRASS', () => { const d = dirt; dirt = 0; try { return h(); } finally { dirt = d; } });
    g.tx = function (n, h) { if (n !== 'DIRT' && n !== 'SAND') { const d = dirt; dirt = 0; try { return T0.call(g, n, h); } finally { dirt = d; } } const d = dirt; dirt = 1; try { return T0.call(g, n, h); } finally { dirt = d; } };
    g.box = function (x, y, z, w, h, d, col, b) { return LAWN92.all && h <= .008 && w * d > 10 ? gr(() => B0.call(g, x, y, z, w, h, d, shadeC(c, 1.12), b)) : dirt && h <= .09 && w * d > 26 ? gr(() => B0.call(g, x, y, z, w, h, d, c, b)) : B0.call(g, x, y, z, w, h, d, col, b); };
    g.quad = function (a, b, e, d, col) { const w = Math.abs(a[0] - e[0]), l = Math.abs(a[2] - e[2]), flat = Math.abs(a[1] - e[1]) < .02 && Math.abs(a[1] - b[1]) < .02; return dirt && flat && w * l > 26 ? gr(() => Q0.call(g, a, b, e, d, c)) : Q0.call(g, a, b, e, d, col); };
    g.prism = function (P, y, h, col, side) { if (dirt && h < .05) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } if ((x1 - x0) * (z1 - z0) > 9) return gr(() => P0.call(g, P, y, h, LAWN92.C[1], LAWN92.C[1])); } return P0.call(g, P, y, h, col, side); };
    Pad.tiles = function (q, w, d, y, a, b, cell = 1, z = 0, ...r) { if (!LAWN92.all && Pad.tx !== 'SAND' && Pad.tx !== 'DIRT') return P1.call(Pad, q, w, d, y, a, b, cell, z, ...r); g.mat({ tess: 1.1, real: 0 }, () => gr(() => Q0.call(g, [-w / 2, y, z + d / 2], [w / 2, y, z + d / 2], [w / 2, y, z - d / 2], [-w / 2, y, z - d / 2], c))); };
    try { return f(); } finally { for (const k of ['tx', 'box', 'quad', 'prism']) delete g[k]; for (const [k, v] of own) g[k] = v; Pad.tiles = P1; }
  }
};
for (const [t, k, a] of [['battle', 2], ['soc', 0], ['grenade', 0], ['climb', 1], ['field', 1], ['tower', 0], ['cine', 0], ['parade', 3, 1], ['fit', 0, 1]]) { const F0 = GM[t]; if (!F0) continue; GM[t] = function (g, r, E, G, era, R) { if (era < 3) return F0.call(this, g, r, E, G, era, R); LAWN92.K = k; LAWN92.all = a || 0; try { return LAWN92.run(g, () => F0.call(this, g, r, E, G, era, R)); } finally { LAWN92.all = 0; } }; }
/* the forest floor of a field camp is greener too */
{ const F0 = GM.field; GM.field = function (g, r, E, G, era, R) { if (era < 3) return F0.call(this, g, r, E, G, era, R); const c0 = g.col; g.col = function (c) { return c0.call(g, c === 0x6a6a40 || c === 0x5a4a30 ? 0x64863c : c === 0x6b5a42 || c === 0x725e46 || c === 0x74604a ? 0x6d7f42 : c); }; try { return F0.call(this, g, r, E, G, era, R); } finally { delete g.col; } }; }
