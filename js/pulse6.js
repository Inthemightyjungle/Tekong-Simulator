'use strict';
/* ---------- A steady heartbeat ----------
   The calendar brings something every second day. When the clock runs slowly that would be half an hour of waiting, so this
   counts real minutes of play and brings a story, a find or a piece of news when it has been quiet for too long.
   The sooner a story comes after the last one, the smaller its numbers are: at every speed a month weighs the same. */
const nowD = () => S.day + S.h / 24;
const scFx = (fx, k) => { if (!fx || k >= .99) return fx; const o = {}; for (const a in fx) { const v = fx[a]; if (typeof v !== 'number' || a === 'insp' || a === 'shut' || a === 'next') o[a] = v; else if (a === 'sick') o[a] = Math.sign(v) * Math.max(1, Math.round(Math.abs(v) * k)); else if (a === 'cash' || a === 'sup') o[a] = v * k; else o[a] = Math.sign(v) * Math.max(Math.min(Math.abs(v), .6), Math.abs(v) * k); } return o; };
const Pulse6 = {
  t: 0, gap: 110, f: 0, n: 0, w: 0,
  touch() { this.t = 0; this.gap = 160 + Math.random() * 80; },
  slot: h => h >= 5.8 && h < 8 ? 'b' : h >= 8.4 && h < 11.6 ? 'm' : h >= 11.9 && h < 13.4 ? 'l' : h >= 13.7 && h < 17.2 ? 'a' : h >= 17.9 && h < 21.3 ? 'e' : h >= 21.8 && h < 23.5 ? 'n' : '',
  /* how heavy a story is now: 1 when the last one is a day and a half ago */
  k() { const l = S.incL === undefined ? -9 : nowD() - S.incL; return l < 0 ? 1 : clamp(l / 1.5, .34, 1); },
  tick(dt) {
    if (!S || S.demo) return; if (Inc.open || Ev6.open || Show.on) { this.t = 0; return; } if (!Ev6.calm() || Story.busy() && S.step < Story.at('look')) return; this.t += dt; this.f += dt; this.n += dt; this.w += dt; const e = e6();
    if (this.n > 1300) { this.n = 0; e.nx = Math.min(e.nx, S.day + 1); } if (this.w > 840) { this.w = 0; e.wn = Math.min(e.wn, S.day + 1); }
    if (this.f > 300) { this.f = 0; if (e.fnd.length < 5) { const n0 = e.fnd.length; Find6.put(-1); const q = e.fnd[n0]; if (q) { const d = FND6[q.i]; UI.toast('binos', d[2] === 's' ? 'Something floats in the sea' : d[2] === 'b' ? 'Something lies on the beach' : 'Something glitters in the jungle', '', 5200); Sfx.play('pop'); } } }
    if (this.t < this.gap || Inc.due() || Ev6.due()) return; const s = this.slot(S.h); if (!s) return; const L = trainQ().filter(q => { if (isAway(q) || S.day <= q.d0) return false; const P = planFor(q); return !P.test && !P.last && !P.first && !P.out; }); if (!L.length) { this.t = this.gap * .7; return; }
    const q = pick(L), C = INC5.filter(a => a.s === s && a.at !== 'field' && Inc.can(a) && Inc.spot(a, q)); if (!C.length) { this.t = this.gap * .8; return; } this.touch(); S.inc = null; S.incd = Math.max(S.incd || 0, S.day + 1); Inc.start(pick(C), q, Math.floor(Math.random() * q.n));
  }
};
