'use strict';
/* ---------- Version 9 rules: whole companies come and go together, and nobody comes by surprise ---------- */

/* ---- the call-up. Recruits come on the first or the third Monday of a month, always for one whole company. A company gets new ones
   only when its last batch has graduated: so everybody in it starts together and graduates together ---- */
const PLTBY = [1, 2, 3, 4, 4, 4, 4, 4], ITKN = 21; /* platoons for a company at each headquarters level; three weeks before, the number is fixed */
/* the first day on which this company could take new people */
const freeOn = c => { const L = clsOf(c), t = S.h < 8.2 ? S.day : S.day + 1; return L.length ? Math.max(t, Math.max(...L.map(lastDay)) + 2) : t; };
const canHost = c => !!(c && c.sq && c.sq.b >= 1 && c.off && !c.extra);
/* who comes when: one plan for each company, kept in the school */
function planCoys() {
  const N = S.nx = S.nx || {}, C = RT.coys.filter(canHost), per = hqL() >= 7 ? 2 : 1, cnt = d => { let n = 0; for (const k in N) if (N[k].d === d) n++; return n; };
  for (const k in N) { const c = C.find(q => q.id === +k), e = N[k]; if (!c) { delete N[k]; continue; } if (e.d < freeOn(c) || !isIntake(e.d)) { e.d = 0; } }
  for (const c of C) { let e = N[c.id]; if (!e) e = N[c.id] = { d: 0, p: 1, fx: 0, sp: '', more: 0 }; if (!e.d) { /* a company that never had anybody gets a week to get ready */ let d = Math.max(freeOn(c), clsOf(c).length || Array.isArray(c.hist) && c.hist.length ? 0 : S.day + 7); for (let i = 0; i < 12; i++) { d = nextDay(d, isIntake); if (cnt(d) < per) break; d++; } e.d = d; }
    if (!e.fx) { e.p = PLTBY[hqL() - 1]; if (e.d - S.day <= ITKN) { e.fx = 1; const n = S.itc = (S.itc || 0) + 1; if (hqL() >= 3 && n % 3 === 0) { const L = Object.keys(SPB).filter(k => k !== S.lsp); e.sp = L[Math.floor(hash2(e.d, S.seed % 997) * L.length)]; S.lsp = e.sp; } } } }
  return N;
}
/* the same plan by days, for the calendar and the ferry */
function planItk() { const I = {}; if (!S.flags.first) return I; const N = planCoys(); for (const k in N) { const e = N[k], p = Math.min(4, e.p + Math.round(e.more / PLT)), o = I[e.d] || (I[e.d] = { n: 0, c: [], sp: '', p: {} }); o.c.push(+k); o.p[k] = p; o.n += p * PLT; if (e.sp) o.sp = e.sp; } return I; }
const itkOf = d => planItk()[d] || null, itkN = () => PLTBY[hqL() - 1] * PLT;
nextFerry = function () {
  if (!S || !S.blds[1]) return null; const first = !S.flags.first, d1 = S.h < 8.2 ? S.day : S.day + 1; if (first) { const L = ofType('cook').length ? placesBy(d1).slice(0, 1) : []; return { day: d1, L, n: L.length * PLT, first, xf: 0, more: 0, call: PLT, short: 0, lost: 0 }; }
  const I = planItk(), D = Object.keys(I).map(Number).filter(d => d >= d1).sort((a, b) => a - b), day = D[0]; if (day === undefined) return { day: nextDay(d1, isIntake), L: [], n: 0, first, xf: 0, more: 0, call: 0, short: 0, lost: 0 };
  const e = I[day], bed = placesBy(day), L = []; for (const id of e.c) { const p = e.p[id], B = bed.filter(q => q[0] === id).slice(0, p), has = new Set(B.map(q => q[1])); for (const q of B) L.push([...q, 0]); for (let n = 1; n <= 4 && has.size < p; n++) if (!has.has(n)) { has.add(n); L.push([id, n, 0, 1]); } } L.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return { day, L, n: L.length * PLT, first, xf: 0, more: 0, call: L.length * PLT, sp: e.sp, short: L.filter(q => q[3]).length * PLT, lost: 0, c: e.c };
};
on('landed', q => { if (S.nx) delete S.nx[q.coy]; });

/* ---- asking for more: sixty more with the next ferry, as long as there are beds ---- */
const nextOf = () => { const f = RT.ferry; if (!f || f.first || !f.L.length) return null; const N = planCoys(), L = f.L.map(e => e[0]); for (const id of [...new Set(L)]) { const e = N[id]; if (e && Math.min(4, e.p + Math.round(e.more / PLT)) < 4) return [coyOf(id), e]; } return null; };
const xfDay = () => RT.ferry ? RT.ferry.day : S.day, xfWhy = () => { if (!S.flags.first) return 'first'; if (!ofType('cook').length) return 'cook'; const q = nextOf(); if (!q) return 'busy'; const [c, e] = q, have = placesBy(e.d).filter(x => x[0] === c.id).length; return have <= e.p + Math.round(e.more / PLT) ? 'beds' : canPay(xfCost()) ? '' : 'cash'; };
function callFerry() { if (xfWhy()) return false; const [, e] = nextOf(); pay(-xfCost(), 'event'); e.more += PLT; e.fx = 1; RT.ferry = nextFerry(); emit('xferry', RT.ferry); return true; }
/* the Ministry waits: the next company comes on the next set day */
function postpone(day) { const N = planCoys(); let to = 0; for (const k in N) if (N[k].d === day) { let d = day + 1; for (let i = 0; i < 8; i++) { d = nextDay(d, isIntake); if (!Object.values(N).some(e => e.d === d)) break; d++; } N[k].d = to = d; } S.mo.x = clamp((S.mo.x || 0) - 3, -14, 14); RT.ferry = nextFerry(); return to; }

/* ---- the headquarters: the second level opens as soon as sixty recruits have come ---- */
HQ[1].need = { in: 60 };

/* ---- a better boat: nobody is seasick, and they walk down the gangway with a smile ---- */
on('landed', q => { const L = S.blds[1].L - 1; if (L > 0) for (let i = 0; i < q.n; i++) q.T[i * TK + F_.mo] = clamp(q.T[i * TK + F_.mo] + L * 3, 0, 100); });

/* ---- danger. Every kind of place has its own, and most have hardly any. A dangerous place next door is what makes a safe one unsafe ---- */
const DNG9 = { parade: 2, bunk: 1, wash: 2, office: 1, cook: 4, canteen: 1, med: 1, barber: 1, rec: 1, quiet: 0, visit: 0, store: 3, arm: 8, power: 9, water: 2, guard: 3, db: 3, jetty: 4, hq: 1, fit: 5, track: 4, gym: 5, soc: 15, climb: 18, seas: 16, pool: 8, class: 0, range: 16, grenade: 28, field: 11, tower: 17, sim: 1, lab: 1, battle: 26, urban: 19 };
/* how far a dangerous place is felt, in metres from wall to wall, and what it adds right beside it */
const HOT9 = { range: [14, 22], grenade: [16, 34], battle: [16, 30], urban: [11, 14], power: [6, 9], arm: [6, 8] };
const gap9 = (a, b) => Math.hypot(Math.max(0, Math.abs(b.cx - a.cx) - ((a.w || 2) + (b.w || 2)) / 2), Math.max(0, Math.abs(b.cz - a.cz) - ((a.d || 2) + (b.d || 2)) / 2));
/* the danger of a place with its reasons. o: a place that is only planned */
function dangerOf(b, o = 0) {
  const t = b.t, base = DNG9[t] === undefined ? 3 : DNG9[t], L = []; let v = base; const add = (n, x, id) => { x = Math.round(x); if (x) { v += x; L.push([n, x, id || 0]); } }; if (!o) add('Settings', base * (mulS(b, 'risk') - 1));
  if (!HOT9[t]) for (const k in HOT9) { const [R, X] = HOT9[k]; let e = 1e9, q0 = null; for (const q of S.blds) { if (q.t !== k || q === b || q.id === b.id || q.b < 1) continue; const g = gap9(b, q); if (g < e) { e = g; q0 = q; } } if (q0 && e < R) add(BLD[k].n, X * (1 - .65 * e / R), q0.id); }
  else if (!o) { const N = nearOf(b); if (N.L.some(e => e.t === 'People too close')) add('People too close', base * .55); }
  if (!o) { const m = nearOf(b).risk, md = Math.min(0, m); if (md) add('Helpers close by', v * Math.max(-.5, md)); const s = staffOf(b), p = s ? pkB(b, 'risk') : 0; if (p) add(s.nm, v * Math.max(-.7, p)); }
  return { v: clamp(Math.round(v), 0, 99), base, L };
}
const dangerW = v => v < 9 ? ['Very low', 'ok'] : v < 20 ? ['Low', 'ok'] : v < 36 ? ['Some', ''] : ['High', 'no'];
/* what it means for one hour of training here: 1 = as usual for this kind of place */
const dangerK = b => clamp(dangerOf(b).v / Math.max(4, DNG9[b.t] || 3), .15, 4);
/* people who live or eat beside a range get hurt now and then */
on('day', () => { if (!S || S.demo) return; for (const q of S.cls) { if (q.st !== 'train' || isAway(q)) continue; for (let si = 0; si < secN(q); si++) { const e = bedOf(q, si); if (!e) continue; const v = dangerOf(e[0]).v; if (v < 20) continue; for (let i = si * SEC; i < Math.min(q.n, (si + 1) * SEC); i++) if (rand() < (v - 15) * .00005) fallIll(q, i, 'inj', 0, e[0]); } } });
