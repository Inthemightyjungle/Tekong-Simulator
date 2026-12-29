/* TEKONG SIMULATOR 8 - special batches: you decide how they are trained, the Ministry looks at the result. And news about things that used to happen quietly. */
'use strict';
const STN8 = { fit: ['fit', 'Fitness'], aim: ['aim', 'Shooting'], field: ['field', 'Field skills'], disc: ['shield', 'Discipline'], mind: ['brain', 'Knowledge'] };
const SPA8 = { ath: 'sportsmen', tec: 'technicians', sho: 'from the shooting club', sea: 'sons of fishermen', trb: 'whom nobody else wants', sch: 'scholars', hvy: 'who are too heavy' };
const Bat8 = {
  open: 0,
  land(L) { const q = L.find(e => e.spb); if (!q || S.demo) return; const k = q.spb, ids = L.filter(e => e.spb === k).map(e => e.id); S.lsp = k; S.spq = { k, ids, d: S.day, h: S.h + 1.1, n: ids.length * PLT }; note(SPB[k].ic, `${SPB[k].n} have arrived`, 'good'); if (Main.sk) this.set(2); },
  set(i) { const o = S.spq; if (!o) return; S.spq = null; for (const id of o.ids) { const q = classOf(id); if (q) { q.sf = { ...SPWAY(o.k)[i][1] }; q.sw = i; } } RT.fn.clear(); Main.dirty = 1; },
  tick() { const o = S && S.spq; if (!o || this.open || S.day === o.d && S.h < o.h || !Ev6.calm() || UI.kind || View.place || View.paint) return; if (!o.ids.some(id => classOf(id))) { S.spq = null; return; } this.ask(o); },
  async ask(o) {
    this.open = 1; S.hold = 1; UI.close(true); UI.pop(null); const A = SPB[o.k], g = A.goal; try { Sfx.play('page'); const q = classOf(o.ids[0]), sq = q && coyOf(q.coy) && coyOf(q.coy).sq; if (sq) View.fly(sq.cx, sq.cz, innerHeight > innerWidth ? 13 : 9.5);
      const v = await Talk.say({ who: 'rsm', ex: o.k === 'trb' ? 'worry' : 'ok', see: 1, t: [{ t: `${o.n} ${SPA8[o.k]}. ${A.t}` }, { t: `The Ministry hopes for ${STN8[g[0]][1].toLowerCase()} ${g[1]}. How do we train them?` }], ch: SPWAY(o.k).map(w => ({ t: w[0], fx: Object.entries(w[1]).slice(0, 5).map(([s, m]) => `<span class="gd1" title="${STN8[s][1]}">${pic(STN8[s][0])}+${Math.round((m - 1) * 100)}%</span>`).join('') })) }); this.set(v < 0 ? 2 : v); gGrow('pln', .8); if (v >= 0) await Talk.say({ who: 'rsm', ex: 'happy', see: 1, t: ['We start tomorrow at five.', 'I will find out what they are afraid of. Then we do that.', 'A bit of everything. Like the cookhouse on Sunday.'][v] });
    } catch (e) { console.warn('batch', e); if (Talk.cur) Talk.drop(); this.set(2); } finally { this.open = 0; S.hold = 0; UI.hudH = {}; UI.hud(); }
  },
  /* the day they leave */
  done(L) { for (const k of new Set(L.map(q => q.spb).filter(Boolean))) { const P = L.filter(q => q.spb === k), [s, n] = SPB[k].goal, v = P.reduce((a, q) => a + avgOf(q, s), 0) / P.length, ok = v >= n; S.sph = S.sph || []; S.sph.push([S.day, k, Math.round(v), ok ? 1 : 0]); if (S.sph.length > 40) S.sph.shift(); if (ok) { const m = Math.round((2200 + 900 * hqL()) * P.length / 100) * 100; pay(m, 'gift'); S.mo.x = clamp((S.mo.x || 0) + 4, -14, 14); mile('trophy', `${SPB[k].n}: ${STN8[s][1].toLowerCase()} ${Math.round(v)}`); note(SPB[k].ic, `${SPB[k].n}: goal reached, ${k$(m)} from the Ministry`, 'good'); setTimeout(() => UI.toast(SPB[k].ic, `${SPB[k].n}: goal reached. ${k$(m)} from the Ministry`, 'good', 5200), 900); } else note(SPB[k].ic, `${SPB[k].n}: ${STN8[s][1].toLowerCase()} ${Math.round(v)}, the Ministry hoped for ${n}`, 'bad'); } }
};
on('ferry', L => Bat8.land(L)); on('pop', L => { if (!S.demo) Bat8.done(L); });
{ const T0 = Inc.tick; Inc.tick = function (dt) { T0.call(this, dt); Bat8.tick(); }; const B0 = UI.busy; UI.busy = function () { return B0.call(this) || !!Bat8.open; }; const D0 = Inc.due; Inc.due = function () { return !Bat8.open && D0.call(this); }; }
/* ---- quiet things get a word ---- */
on('fold', n => { if (S.demo || !n) return; note('tent', `${plural(n, 'tent')} folded. Everybody has a bed`, 'good'); UI.toast('bed', 'The tents are gone. Everybody has a bed', 'good'); });
on('turned', n => { if (S.demo) return; note('warn', `${n} recruits were sent home again: no place`, 'bad'); UI.toast('warn', `No place for ${n} recruits. The ferry took them back`, 'bad', 5200); });
on('rarer', s => { if (S.demo) return; note('star', `${s.nm} came back from the course as ${RAR[s.r][0].toLowerCase()}`, 'good'); UI.toast('star', `${callN(s.nm)} is ${RAR[s.r][0].toLowerCase()} now`, 'good', 4600); });
on('gskill', (k, v) => { if (S.demo) return; note(GSK[k][1], `Your ${GSK[k][0].toLowerCase()} is ${v} now`, 'good'); UI.toast(GSK[k][1], `Your ${GSK[k][0].toLowerCase()}: ${v}`, 'good'); });
on('ask8', k => { if (!S.demo) note('speech', `${KPR8[k][0]} would like a word with you`); });
