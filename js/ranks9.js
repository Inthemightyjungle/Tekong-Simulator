'use strict';
/* ---------- Version 9: the signs of the ranks, drawn the way they are worn in Singapore ----------
   Chevrons point down. A second, first, staff and master sergeant has roofs above them; warrant officers wear a crest between a round
   arc and one to four roofs; officers wear bars, then crests, then stars. The crest is a plain shield of our own: the real arms are protected.
   Everything is drawn in a field 64 wide; y grows downwards. A sign is a list of [kind, ...]: L line (points, width), F filled shape (path), C circle */
const Sign9 = {
  crest: (x, y, k = 1) => [['F', `M${x - 8 * k} ${y - 9 * k}h${16 * k}v${9 * k}c0 ${6 * k} ${-4 * k} ${9 * k} ${-8 * k} ${11 * k}c${-4 * k} ${-2 * k} ${-8 * k} ${-5 * k} ${-8 * k} ${-11 * k}z`], ['X', `M${x - 5.4 * k} ${y - 6.6 * k}h${10.8 * k}v${2.6 * k}h${-10.8 * k}z`], ['L', [[x - 13 * k, y + 7 * k], [x - 12.4 * k, y - 1 * k], [x - 9.6 * k, y - 6 * k]], 2.4 * k], ['L', [[x + 13 * k, y + 7 * k], [x + 12.4 * k, y - 1 * k], [x + 9.6 * k, y - 6 * k]], 2.4 * k]],
  star: (x, y, R) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? R * .42 : R; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(2) + ' ' + (y + Math.sin(a) * q).toFixed(2); } return [['F', d + 'z']]; },
  laurel: (x, y, R) => { const o = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = PI / 2 + s * (.30 + i * .36), px = x + Math.cos(a) * R, py = y + Math.sin(a) * R, t = a + s * 1.35, c = Math.cos(t), n = Math.sin(t), l = R * .30, w = R * .11; o.push(['F', `M${(px - c * l * .5).toFixed(2)} ${(py - n * l * .5).toFixed(2)}Q${(px - n * w * 1.8).toFixed(2)} ${(py + c * w * 1.8).toFixed(2)} ${(px + c * l * .6).toFixed(2)} ${(py + n * l * .6).toFixed(2)}Q${(px + n * w * 1.8).toFixed(2)} ${(py - c * w * 1.8).toFixed(2)} ${(px - c * l * .5).toFixed(2)} ${(py - n * l * .5).toFixed(2)}z`]); } return o; },
  vee: (y, w = 6) => ['L', [[10, y], [32, y + 13], [54, y]], w], roof: (y, w = 6) => ['L', [[10, y], [32, y - 13], [54, y]], w],
  arcU: (y, w = 5) => ['Q', [10, y], [32, y - 13], [54, y], w], arcD: (y0, y1, w = 6) => ['Q', [10, y0], [32, y1], [54, y0], w],
  /* before 1992 the staff sergeant wore the crest above three chevrons, warrant officers a crest in a square or in a wreath */
  of(r, y = 2020) {
    const V = (n, y0) => Array.from({ length: n }, (_, i) => this.vee(y0 + i * 9.5)), R = (n, y0) => Array.from({ length: n }, (_, i) => this.roof(y0 - i * 9.5)), old = y < 1992;
    switch (r) {
      case 'PFC': return V(1, 26); case 'LCP': return old ? V(1, 26) : [this.arcU(22), ...V(1, 28)]; case 'CPL': return old ? V(2, 22) : [this.arcU(16), ...V(2, 22)]; case 'CFC': return [this.arcU(20), this.arcU(12), ...V(2, 26)];
      case 'SGT': case '3SG': return V(3, 16); case '2SG': return [...R(1, 22), ...V(3, 32)]; case '1SG': return [...R(2, 28), ...V(3, 38)];
      case 'SSG': return old ? [...this.crest(32, 12, .95), ...V(3, 30)] : [...R(2, 25), ...this.crest(32, 35, .80), ...V(3, 47)]; case 'MSG': return [...R(3, 34), ...this.crest(32, 44, .80), ...V(3, 56)];
      case 'WO2': return [['B', 10, 8, 44, 44, 4], ...this.crest(32, 29, 1.25)]; case 'WO1': return [...this.crest(32, 26, 1.15), ...this.laurel(32, 28, 25)];
      case '3WO': return [this.roof(24, 2.6), ...this.crest(32, 34), this.arcD(28, 74)]; case '2WO': return [this.roof(24), ...this.crest(32, 34), this.arcD(28, 74)]; case '1WO': return [...R(2, 32), ...this.crest(32, 42), this.arcD(36, 82)]; case 'MWO': return [...R(3, 40), ...this.crest(32, 50), this.arcD(44, 90)];
      case 'SWO': return [...R(4, 48), ...this.crest(32, 58), this.arcD(52, 98)]; case 'CWO': return [...R(4, 48), ...this.crest(32, 58), this.arcD(52, 98), ...this.laurel(32, 60, 34)];
      case '2LT': case 'LTA': case 'CPT': { const n = { '2LT': 1, LTA: 2, CPT: 3 }[r]; return Array.from({ length: n }, (_, i) => ['F', `M${32 - n * 7.5 + i * 15 + 2} 8h11v36h-11z`]); }
      case 'MAJ': return this.crest(32, 26, 1.5); case 'LTC': return [...this.crest(16, 26, 1.12), ...this.crest(48, 26, 1.12)]; case 'COL': return [...this.crest(10, 26, .92), ...this.crest(32, 26, .92), ...this.crest(54, 26, .92)];
      case 'BG': return [...this.star(32, 24, 14), ...this.laurel(32, 26, 24)]; case 'MG': return [...this.star(16, 24, 13), ...this.star(48, 24, 13)]; case 'LG': return [...this.star(8, 24, 11.5), ...this.star(32, 24, 11.5), ...this.star(56, 24, 11.5)];
    } return [];
  },
  /* the field a sign needs: [x, y, width, height] */
  box(L) { let a = [1e9, 1e9], b = [-1e9, -1e9]; const p = (x, y, m = 0) => { a = [Math.min(a[0], x - m), Math.min(a[1], y - m)]; b = [Math.max(b[0], x + m), Math.max(b[1], y + m)]; }; for (const e of L) { if (e[0] === 'L') for (const q of e[1]) p(q[0], q[1], e[2] / 2 + .5); else if (e[0] === 'Q') { p(...e[1], e[4] / 2); p(...e[3], e[4] / 2); p(32, (e[1][1] + e[2][1]) / 2, e[4] / 2); } else if (e[0] === 'B') { p(e[1], e[2], 2); p(e[1] + e[3], e[2] + e[4], 2); } else if (e[0] === 'F') { const n = e[1].match(/-?\d+(\.\d+)?/g).map(Number); if (/[hvc]/.test(e[1])) { const M = e[1].match(/^M(-?[\d.]+) (-?[\d.]+)h(-?[\d.]+)v(-?[\d.]+)/).slice(1).map(Number); p(M[0], M[1]); p(M[0] + M[2], M[1] + (/c/.test(e[1]) ? 20 * M[2] / 16 : M[3])); } else for (let i = 0; i + 1 < n.length; i += 2) p(n[i], n[i + 1]); } } return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; },
  has: r => Sign9.of(r).length > 0,
  colour: r => ORANK.includes(r) || /^[BML]G$/.test(r) ? '#ecc65a' : '#efe9d6',
  /* as a picture in a page */
  svg(r, h = 22, y, bg = '#2c3a26', mw = 0) { const L = this.of(r, y || (S ? yr() : 2020)); if (!L.length) return ''; const [bx, by, bw, bh] = this.box(L), c = this.colour(r); if (mw && h * (bw + 2) / (bh + 2) > mw) h = Math.round(mw * (bh + 2) / (bw + 2)); return `<svg class="sg9" viewBox="${(bx - 1).toFixed(1)} ${(by - 1).toFixed(1)} ${(bw + 2).toFixed(1)} ${(bh + 2).toFixed(1)}" style="height:${h}px;width:${Math.round(h * (bw + 2) / (bh + 2))}px" aria-hidden="true">${L.map(e => e[0] === 'L' ? `<polyline points="${e[1].map(q => q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${e[2]}" stroke-linejoin="miter"/>` : e[0] === 'Q' ? `<path d="M${e[1].join(' ')}Q${e[2].join(' ')} ${e[3].join(' ')}" fill="none" stroke="${c}" stroke-width="${e[4]}"/>` : e[0] === 'B' ? `<rect x="${e[1]}" y="${e[2]}" width="${e[3]}" height="${e[4]}" fill="none" stroke="${c}" stroke-width="${e[5]}"/>` : `<path d="${e[1]}" fill="${e[0] === 'X' ? bg : c}"/>`).join('')}</svg>`; },
  /* on a canvas, in the middle of cx, cy, as big as fits w and h */
  draw(x, r, cx, cy, w, h, y, bg) { const L = this.of(r, y); if (!L.length) return; const [bx, by, bw, bh] = this.box(L), k = Math.min(w / bw, h / bh), c = this.colour(r); x.save(); x.translate(cx - (bx + bw / 2) * k, cy - (by + bh / 2) * k); x.scale(k, k); x.strokeStyle = x.fillStyle = c; x.lineJoin = 'miter'; for (const e of L) { if (e[0] === 'L') { x.lineWidth = e[2]; x.beginPath(); e[1].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.stroke(); } else if (e[0] === 'Q') { x.lineWidth = e[4]; x.beginPath(); x.moveTo(...e[1]); x.quadraticCurveTo(...e[2], ...e[3]); x.stroke(); } else if (e[0] === 'B') { x.lineWidth = e[5]; x.strokeRect(e[1], e[2], e[3], e[4]); } else { x.fillStyle = e[0] === 'X' ? bg || '#2c3a26' : c; x.fill(new Path2D(e[1])); } } x.restore(); }
};
/* the shoulder slide of a rank, big: for the page of a person and for a promotion */
const slide9 = (r, k, y) => slide92(r, k, y);
/* sign and letters, small: in lists */
const rk9 = (r, c) => rk92(r, c);

/* ---- the plates that float over the leaders: a dark slide, the sign, and the letters under it ---- */
{ const more = ['SGT', 'WO2', 'WO1', 'SWO', 'CWO', 'CPL', 'LCP', 'PFC', 'CFC', 'SSG0']; for (const r of more) if (RANKN[r] === undefined) { RANKN[r] = 64 + RANKS5.length; RANKS5.push(r); } }
function rankPlate(x, cx, cy, r) {
  const bub = { zz: ['#3a4478', 'moon'], tired: ['#2f6a8a', 'drop'], sick: ['#b0473c', 'med'], low: ['#46586e', 'sad'], insp: ['#b9862a', 'star'] }[r]; if (r === 'none') return;
  if (bub) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(cx, cy + 3, 37, 0, 7); x.fill(); x.fillStyle = bub[0]; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#f3eedd'; x.stroke(); x.save(); x.translate(cx - 22, cy - 22); x.scale(44 / 24, 44 / 24); x.fillStyle = '#f8f3e2'; x.fill(new Path2D(ICON[bub[1]] || ICON.star), 'evenodd'); x.restore(); return; }
  const o = r === 'SSG0', R = o ? 'SSG' : r, gen = /^[BML]G$/.test(R), off = ORANK.includes(R), w = 46, h = 58, bg = gen ? '#7d2420' : '#2c3a26', c = Sign9.colour(R); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.roundRect(cx - w, cy - h + 4, w * 2, h * 2, 10); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w, cy - h, w * 2, h * 2, 10); x.fill(); x.lineWidth = 4.5; x.strokeStyle = gen ? '#ecc65a' : off ? '#ecc65a' : '#cfd3bd'; x.stroke();
  Sign9.draw(x, R, cx, cy - 16, 70, 66, o ? 1980 : 2020, bg); x.fillStyle = c; x.font = "700 34px 'Saira Condensed','Arial Narrow',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(R, cx, cy + 40);
}
{ const P0 = Life.plate; Life.plate = function (x, y, z, r, al) { return P0.call(this, x, y, z, r === 'SSG' && yr() < 1992 ? 'SSG0' : r, al); }; }
