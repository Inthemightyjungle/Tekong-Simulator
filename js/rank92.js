'use strict';
/* ---------- Version 9.2: the signs of rank as they are really worn ----------
   Measured from the pictures on the site of the Central Manpower Base (Ranks, Army). A shoulder slide is 100 wide at the foot, 77 at the top
   and 172 high; everything below is in that measure. Black thread on the cloth of the year; cadets wear white bars.
   The arms of the Republic are protected: ours is a plain shield between two animals. A sign is a list of [colour, path]. ---------- */
const Rank92 = {
  INK: '#15131b', WHITE: '#eef0ee',
  /* one chevron, point down: y is the top of its arms */
  vee: (y, t = 11, w = 30) => `M${50 - w} ${y}L50 ${y + 14}L${50 + w} ${y}V${y + t}L50 ${y + 14 + t}L${50 - w} ${y + t}Z`,
  /* a roof: y is the foot of its arms */
  roof: (y, t = 6.5, w = 30, r = 21) => `M${50 - w} ${y}L50 ${y - r}L${50 + w} ${y}V${y - t}L50 ${y - r - t}L${50 - w} ${y - t}Z`,
  /* a round bow over the chevrons */
  bow: (y, t = 10.5, w = 30) => `M${50 - w} ${y}Q50 ${y - 21} ${50 + w} ${y}V${y - t}Q50 ${y - 21 - t} ${50 - w} ${y - t}Z`,
  /* the round foot of a warrant officer */
  foot: (y, t = 11, w = 27) => `M${50 - w} ${y}Q50 ${y + 27} ${50 + w} ${y}V${y + t * .75}Q50 ${y + 27 + t * 1.25} ${50 - w} ${y + t * .75}Z`,
  bar: (y, h, w, x = 50) => `M${x - w / 2} ${y}h${w}v${h}h${-w}Z`,
  star(x, y, R) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .40 : R; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return d + 'Z'; },
  /* two sprigs that meet in the middle, turned up at the ends */
  sprig(x, y, W, H) { let d = ''; const n = 7; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i + .4) / n, px = x + s * u * W * .46, py = y - Math.pow(u, 2.1) * H * .55, a = -(.18 + u * .55), l = W * .125 * (1.15 - u * .35), t = H * .48 * (1.15 - u * .58); for (const q of [-1, 1]) { const b = a + q * .42, cx = Math.cos(b) * s, sy = Math.sin(b), nx = -sy * s, ny = cx * s; d += `M${(px - cx * l * .4).toFixed(1)} ${(py - sy * l * .4).toFixed(1)}Q${(px + cx * l * .3 + nx * t).toFixed(1)} ${(py + sy * l * .3 + ny * t).toFixed(1)} ${(px + cx * l).toFixed(1)} ${(py + sy * l).toFixed(1)}Q${(px + cx * l * .3 - nx * t).toFixed(1)} ${(py + sy * l * .3 - ny * t).toFixed(1)} ${(px - cx * l * .4).toFixed(1)} ${(py - sy * l * .4).toFixed(1)}Z`; } } return d; },
  /* the arms, simplified: x, y is the middle, k = 1 is 47 wide */
  arms(x, y, k = 1) {
    const T = (d, fx = 1) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, a, b) => `${(x + a * k * fx).toFixed(1)} ${(y + b * k).toFixed(1)}`), o = [];
    /* the shield: a frame, open inside */ o.push(['i', T('M-11 -14Q-5 -12 0 -15Q5 -12 11 -14L11 -1Q10 9 0 15Q-10 9 -11 -1Z')], ['c', T('M-8 -10.6Q-4 -9.2 0 -11.4Q4 -9.2 8 -10.6L8 -1.4Q7.4 6.6 0 11.4Q-7.4 6.6 -8 -1.4Z')]);
    /* one simple mark on it: a star of our own */ o.push(['i', this.star(x, y - 1.6 * k, 6 * k)]);
    /* an animal on each side: head, mane, back, legs, tail */ for (const f of [-1, 1]) o.push(['i', T('M12.6 -11.6Q13 -17 16.4 -18.8L16 -21L18.4 -19.4Q21.6 -18.8 21.4 -15.4Q20.8 -13.4 18.6 -13Q21.4 -10.4 21.6 -5.4Q21.8 -.6 20.6 3.6Q21.2 7 20 11.4L15.2 11.4Q16.6 8.4 15.4 5.4Q13.4 2.4 13.6 -1.6L11.6 -3.4L12 -6L14.2 -5.4Q14.2 -8.4 12.6 -11.6Z', f)], ['i', T('M21.2 6Q24.2 4.4 23.6 .4Q22.6 -4 24 -8.6L25.6 -7.8Q24.8 -4 25.8 .2Q26.4 6.4 21.6 8.6Z', f)]);
    /* what they stand on */ o.push(['i', T('M-20 12.4Q-9 13 0 19.4Q9 13 20 12.4Q12 17.6 4.4 19.2Q1.6 20 0 22.6Q-1.6 20 -4.4 19.2Q-12 17.6 -20 12.4Z')]); return o;
  },
  /* y: the year. Before 1992: sergeants and warrant officers of the old kind */
  of(r, y = 2020) {
    const i = d => ['i', d], w = d => ['w', d], V = (n, y0) => Array.from({ length: n }, (_, k) => i(this.vee(y0 + k * 14.2))), old = y < 1992;
    switch (r) {
      case 'PFC': return V(1, 120); case 'LCP': return old ? V(1, 116) : [i(this.bow(115.5)), ...V(1, 117)]; case 'CPL': return old ? V(2, 106) : [i(this.bow(103.5)), ...V(2, 105)]; case 'CFC': return [i(this.bow(89)), i(this.bow(103.5)), ...V(2, 105)];
      case 'SGT': case '3SG': return V(3, 90); case '2SG': return [i(this.roof(89.5, 7)), ...V(3, 90)]; case '1SG': return [i(this.roof(76, 7)), i(this.roof(89.5, 7)), ...V(3, 90)];
      case 'SSG': return old ? [...this.arms(50, 62, .82), ...V(3, 90)] : [i(this.roof(75, 6.5, 30, 24)), i(this.roof(88.5, 6.5, 30, 24)), ...this.arms(50, 84.5, .56), ...V(3, 90)];
      case 'MSG': return [i(this.roof(61.5, 6.5, 30, 24)), i(this.roof(75, 6.5, 30, 24)), i(this.roof(88.5, 6.5, 30, 24)), ...this.arms(50, 84.5, .56), ...V(3, 90)];
      case 'WO2': return [i(`M20 62h60v60h-60ZM25 67v50h50v-50Z`), ...this.arms(50, 92, .92)]; case 'WO1': return [...this.arms(50, 84, .92), ['l', this.sprig(50, 122, 74, 40)]];
      case '3WO': return [i(this.roof(103, 2.6, 27, 24)), i(this.side(100, 118)), i(this.foot(116)), ...this.arms(50, 111, .74)];
      case '2WO': return this.wo(1); case '1WO': return this.wo(2); case 'MWO': return this.wo(3); case 'SWO': return this.wo(4); case 'CWO': return this.wo(4, 1);
      case 'SCT': return [0, 1, 2].map(k => w(`M17 ${92 + k * 13}L83 ${109 + k * 13}v8L17 ${100 + k * 13}Z`)); case 'OCT': return [0, 1, 2].map(k => w(this.bar(90 + k * 17, 9, 90)));
      case '2LT': return [i(this.bar(103, 13, 52))]; case 'LTA': return [i(this.bar(92, 14, 52)), i(this.bar(108.5, 14, 52))]; case 'CPT': return [i(this.bar(77, 14, 52)), i(this.bar(93.5, 14, 52)), i(this.bar(110, 14, 52))];
      case 'MAJ': return this.arms(50, 114, 1); case 'LTC': return [...this.arms(50, 73, 1), ...this.arms(50, 114, 1)]; case 'SLTC': return [...this.arms(50, 62, 1), ...this.arms(50, 103, 1), ['l', this.sprig(50, 134, 50, 16)]]; case 'COL': return [...this.arms(50, 34, 1), ...this.arms(50, 74, 1), ...this.arms(50, 114, 1)];
      case 'BG': return [i(this.star(50, 104, 21)), ['l', this.sprig(50, 137, 84, 22)]]; case 'MG': return [i(this.star(50, 65, 21)), i(this.star(50, 104, 21)), ['l', this.sprig(50, 137, 84, 22)]]; case 'LG': return [i(this.star(50, 26, 21)), i(this.star(50, 65, 21)), i(this.star(50, 104, 21)), ['l', this.sprig(50, 137, 84, 22)]];
    } return [];
  },
  side: (a, b, w = 27, t = 2.6) => `M${50 - w} ${a}h${t}V${b}h${-t}ZM${50 + w} ${a}h${-t}V${b}h${t}Z`,
  wo(n, l = 0) { const o = []; for (let k = 0; k < n; k++) o.push(['i', this.roof(103 - k * 15, 9.5, 27, 24)]); o.push(['i', this.side(98, 118)], ['i', this.foot(116)], ...this.arms(50, l ? 109 : 111, l ? .52 : .74)); if (l) o.push(['l', this.sprig(50, 127, 46, 34)]); return o; },
  /* the piece of the slide that holds the sign */
  field(L) { let a = 1e9, b = -1e9; for (const e of L) { const m = e[1].match(/-?[\d.]+/g); let y = 0; void m; for (const q of e[1].matchAll(/([MLQVhvHZ])([^MLQVhvHZ]*)/g)) { const n = (q[2].match(/-?[\d.]+/g) || []).map(Number); if (q[1] === 'M' || q[1] === 'L' || q[1] === 'Q') for (let i = 1; i < n.length; i += 2) { y = n[i]; a = Math.min(a, y); b = Math.max(b, y); } else if (q[1] === 'V') { y = n[0]; a = Math.min(a, y); b = Math.max(b, y); } else if (q[1] === 'v') { y += n[0]; a = Math.min(a, y); b = Math.max(b, y); } } } return [a, b]; },
  has: r => Rank92.of(r).length > 0,
  /* the cloth of the year: plain olive, leaves, squares */
  cloth: y => y < 1983 ? ['#6f7348', 0] : y < 2008 ? ['#8d8a55', 1] : ['#a59a5c', 2],
  SPOT: (() => { let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, L = { 1: [], 2: [] }; for (let i = 0; i < 34; i++) { const x = R() * 104 - 2, y = R() * 176 - 2, a = 6 + R() * 15, b = 4 + R() * 9; L[1].push([x, y, a, b, R() * 3, i % 3]); } for (let i = 0; i < 26; i++) { const x = Math.round(R() * 25) * 4, y = Math.round(R() * 43) * 4, c = i % 5 === 0 ? 2 : i % 5 === 1 ? 1 : 0; for (let k = 0; k < 9; k++) L[2].push([x + Math.round((R() - .5) * 6) * 4, y + Math.round((R() - .5) * 5) * 4, 4 + Math.round(R() * 2) * 4, 4 + Math.round(R()) * 4, 0, c]); } return L; })(),
  COL: { 1: ['#4f6238', '#6b4f34', '#2f3a26'], 2: ['#4f8a55', '#6ba36a', '#8a7f45'] },
  /* the sign in a page. full: the whole slide with its name; else only the part with the sign on a patch of cloth */
  svg(r, h = 22, y, full = 0) {
    y = y || (typeof S !== 'undefined' && S ? yr() : 2020); const L = this.of(r, y); if (!L.length && !full) return ''; const [c, k] = this.cloth(y), id = 'rk' + (this.n = (this.n || 0) + 1), wh = L.length && L[0][0] === 'w', sp = this.SPOT[k] || [];
    let y0 = -1, H = 174, shape = 'M11.5 0H88.5L100 172H0Z'; if (!full) { const [a, b] = this.field(L), m = 9; y0 = a - m; H = b - a + m * 2; if (H < 62) { y0 -= (62 - H) / 2; H = 62; } shape = `M6 ${y0}H94Q100 ${y0} 100 ${y0 + 6}V${y0 + H - 6}Q100 ${y0 + H} 94 ${y0 + H}H6Q0 ${y0 + H} 0 ${y0 + H - 6}V${y0 + 6}Q0 ${y0} 6 ${y0}Z`; }
    const w = Math.round(h * 100 / H), spots = sp.filter(q => q[1] > y0 - 20 && q[1] < y0 + H + 20).map(q => k === 1 ? `<ellipse cx="${q[0].toFixed(0)}" cy="${q[1].toFixed(0)}" rx="${q[2].toFixed(0)}" ry="${q[3].toFixed(0)}" transform="rotate(${(q[4] * 57).toFixed(0)} ${q[0].toFixed(0)} ${q[1].toFixed(0)})" fill="${this.COL[1][q[5]]}"/>` : `<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="${q[3]}" fill="${this.COL[2][q[5]]}"/>`).join('');
    return `<svg class="sg9 r92${full ? ' sf92' : ''}" viewBox="0 ${y0.toFixed(1)} 100 ${H.toFixed(1)}" style="height:${h}px;width:${w}px" aria-hidden="true"><clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})"><path d="${shape}" fill="${c}"/><g opacity="${full ? .85 : .5}">${spots}</g>${L.map(e => `<path d="${e[1]}" fill="${e[0] === 'c' ? c : e[0] === 'w' ? this.WHITE : this.INK}" fill-rule="${e[0] === 'l' ? 'nonzero' : 'evenodd'}"/>`).join('')}${full ? `<text x="50" y="164" text-anchor="middle" textLength="84" lengthAdjust="spacingAndGlyphs" font-family="'Saira Condensed','Arial Narrow',sans-serif" font-weight="600" font-size="20" fill="${wh ? this.WHITE : this.INK}">SINGAPURA</text>` : ''}</g><path d="${shape}" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="${full ? 1.6 : 2.4}"/></svg>`;
  },
  /* on a canvas: the slide in the box x, y, w, h with the sign as large as it goes */
  draw(x, r, X, Y, w, h, y = 2020, o = {}) {
    const L = this.of(r, y), [c, k] = o.col ? [o.col, 0] : this.cloth(o.cloth || 2020); if (!L.length) return false; const [a, b] = this.field(L), top = .80, s = Math.min(w * .92 / 66, h * .90 / (b - a)), cx = X + w / 2, cy = Y + h / 2; x.save(); const P = new Path2D(`M${X + w * (1 - top) / 2} ${Y}H${X + w * (1 + top) / 2}L${X + w} ${Y + h}H${X}Z`); x.fillStyle = c; x.fill(P); x.clip(P); x.globalAlpha = .55; for (const q of this.SPOT[k] || []) { x.fillStyle = this.COL[k][q[5]]; if (k === 2) x.fillRect(X + q[0] / 100 * w, Y + q[1] / 172 * h * 1.0, q[2] / 100 * w, q[3] / 100 * w); else { x.beginPath(); x.ellipse(X + q[0] / 100 * w, Y + q[1] / 172 * h, q[2] / 100 * w, q[3] / 100 * w, q[4], 0, 7); x.fill(); } } x.globalAlpha = 1;
    x.translate(cx - 50 * s, cy - (a + b) / 2 * s); x.scale(s, s); for (const e of L) { x.fillStyle = e[0] === 'c' ? c : e[0] === 'w' ? this.WHITE : this.INK; x.fill(new Path2D(e[1]), e[0] === 'l' ? 'nonzero' : 'evenodd'); } x.restore(); x.lineWidth = o.lw || 3; x.strokeStyle = o.rim || '#f0e9cf'; x.stroke(P); return true;
  }
};
/* ---- they take the place of the signs of 9.0 ---- */
{ const RN = r => r === 'SSG0' ? 'SSG' : r; Object.assign(Sign9, { of: (r, y) => Rank92.of(RN(r), y), has: r => Rank92.has(RN(r)), svg: (r, h = 22, y) => Rank92.svg(RN(r), h, y), draw: (x, r, cx, cy, w, h, y) => Rank92.draw(x, RN(r), cx - w / 2, cy - h / 2, w, h, y, { col: '#b3b48a' }) }); }
/* the whole slide, and the sign with its letters in a line */
const slide92 = (r, k = 1, y) => `<span class="sl9 s92" style="--k:${k}">${Rank92.svg(r, Math.round(104 * k), y, 1)}</span>`;
const rk92 = (r, c = '') => `<i class="rk s92 ${ORANK.includes(r) || /^[BML]G$/.test(r) ? 'of' : /WO/.test(r) ? 'wo' : ''} ${c}" data-tip="${RANKT[r] || r}">${Rank92.svg(r, 24)}${r}</i>`;
/* the plate over a leader: the slide with black thread, the letters under it */
rankPlate = (P0 => function (x, cx, cy, r) {
  const R = r === 'SSG0' ? 'SSG' : r; if (r === 'none' || !RANKT[R] && !Rank92.has(R)) return P0(x, cx, cy, r); const has = Rank92.has(R), gen = /^[BML]G$/.test(R), off = ORANK.includes(R), w = 47, h = 60, rim = gen ? '#ecc65a' : off ? '#f0dba0' : '#e8e6d2';
  x.fillStyle = 'rgba(0,0,0,.42)'; x.beginPath(); x.roundRect(cx - w, cy - h + 3, w * 2, h * 2, 11); x.fill(); x.fillStyle = gen ? '#7d2420' : '#26331f'; x.beginPath(); x.roundRect(cx - w, cy - h, w * 2, h * 2, 11); x.fill(); x.lineWidth = 4; x.strokeStyle = rim; x.stroke();
  if (has) Rank92.draw(x, R, cx - 40, cy - 55, 80, 78, r === 'SSG0' || R === 'WO1' || R === 'WO2' ? 1980 : 2020, { col: '#b9ba90', lw: 2, rim: 'rgba(0,0,0,.35)' }); x.fillStyle = gen ? '#ffdf86' : '#f7f2dc'; x.font = `700 ${has ? 34 : 46}px 'Saira Condensed','Arial Narrow',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(R, cx, has ? cy + 42 : cy + 2);
})(rankPlate);
