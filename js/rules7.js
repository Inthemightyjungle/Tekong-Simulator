'use strict';
/* ---------- Version 7 rules: taking turns, badges for the best, what a percentage is made of, missed orders, the calendar. No drawing here ---------- */

/* ---- taking turns: when a place is full a second group waits beside it, and at half time they change over. So a place serves twice as many ---- */
const TURNY = new Set(['parade', 'canteen', 'rec', 'quiet', 'visit']);
const turnsIn = b => BLD[b.t].cat === 'train' || TURNY.has(b.t) ? 2 : 1;
const PHT = Object.fromEntries(PHASE.map((p, i) => [p[0], [p[1], (PHASE[i + 1] || [0, 24])[1]]]));
const halfOf = (ph, h = S.h) => { const t = PHT[ph]; return t && h >= (t[0] + t[1]) / 2 ? 1 : 0; };
const TURNG = .9, TURNE = .8; /* what is learned, and how tired people get, when they share a place */
const capT = b => b.t === 'cook' || b.t === 'wash' ? capAt(b) * turnsOf(b) : capAt(b) * turnsIn(b);

/* ---- badges: the best of a platoon in one thing gets one. He is inspired for a week and pulls the whole platoon along for two ---- */
const BADGE7 = { fit: ['Fitness badge', 'fit'], aim: ['Marksman badge', 'aim'], field: ['Jungle badge', 'field'], disc: ['Drill badge', 'shield'], mind: ['Scholar badge', 'brain'], all: ['Best recruit', 'medal'] };
const BDAYS = 14, bdgCost = () => Math.round(150 * (1 + S.ch * .06) / 10) * 10;
const bdgVal = (q, k, i) => k === 'all' ? scoreOf(q.T, i * TK) : q.T[i * TK + F_[k]];
const bdgAvg = (q, k) => k === 'all' ? classAvg(q) : avgOf(q, k);
/* the best one who has not worn this badge yet: [number, value, percent for the platoon] */
function bdgTop(q, k) { const had = (q.bhad || {})[k] || []; let b = -1, v = -1; for (let i = 0; i < q.n; i++) { if (q.T[i * TK + 7] > 0 || had.includes(i)) continue; const x = bdgVal(q, k, i); if (x > v) { v = x; b = i; } } if (b < 0) return null; const up = clamp(Math.round(5 + (v - bdgAvg(q, k)) * .36), 5, 20); return [b, v, k === 'all' ? Math.max(3, Math.round(up / 2)) : up]; }
const bdgNow = (q, k) => { const e = q.bdg && q.bdg[k]; return e && e.till >= S.day ? e : null; };
const bdgWhy = (q, k) => q.st !== 'train' || S.day - q.d0 < 7 ? 'new' : bdgNow(q, k) ? 'have' : !bdgTop(q, k) ? 'none' : canPay(bdgCost()) ? '' : 'cash';
/* how much faster the platoon learns this thing now */
const bdgK = (q, k) => { const a = bdgNow(q, k), b = bdgNow(q, 'all'); return 1 + ((a ? a.v : 0) + (b ? b.v : 0)) / 100; };
function giveBadge(q, k) {
  if (bdgWhy(q, k)) return null; const [i, v, up] = bdgTop(q, k), T = q.T, o = i * TK; pay(-bdgCost(), 'event'); (q.bdg = q.bdg || {})[k] = { i, v: up, x: Math.round(v), d: S.day, till: S.day + BDAYS - 1 }; const h = q.bhad = q.bhad || {}; (h[k] = h[k] || []).push(i); T[o + F_.hon]++; T[o + F_.fl] |= FL.watch; inspire(q, i, 7, 'badge'); log(q, i, 'medal', BADGE7[k][0]);
  /* those beside him want one too */ const s0 = i - i % SEC; for (let j = s0; j < Math.min(q.n, s0 + SEC); j++) if (j !== i) { T[j * TK + F_.mb] = Math.min(22, T[j * TK + F_.mb] + 4); if (hash2(j, S.day) < .2) T[j * TK + F_.ins] = Math.max(T[j * TK + F_.ins], 2); }
  hallAdd(q, i, 'b' + k, v); S.tot.badge = (S.tot.badge || 0) + 1; RT.sp = null; emit('badge', q, k, i, up); return { i, v: up };
}
/* platoons where somebody waits for a badge: [platoon, badge, number, percent], best first */
function bdgFree(q1) { const L = []; for (const q of q1 ? [q1] : S.cls) { if (q.st !== 'train') continue; for (const k in BADGE7) if (!bdgWhy(q, k)) { const t = bdgTop(q, k); L.push([q, k, t[0], t[2]]); } } return L.sort((a, b) => b[3] - a[3]); }

/* ---- how fast a platoon learns one thing, step by step: [words, factor, sign]. The same numbers are used when they train ---- */
function leadL(q, st) {
  const c = coyOf(q.coy), sg = sgtOf(q), lt = ltOf(q), oc = c && ocOf(c), L = [], nm = s => `${rankOf(s)} ${callN(s.nm)}`, gn = (s, k) => perkE(s, 'gain') * k;
  L.push(sg ? [`Platoon sergeant, ${nm(sg)}`, 1 + bonusOf(sg, 'lead') / 400, 'sgt'] : ['No platoon sergeant', .75, 'sgt']); if (lt) L.push([`Platoon commander, ${nm(lt)}`, 1 + bonusOf(lt, 'lead') / 650, 'officer']); if (oc) L.push([`Company commander, ${nm(oc)}`, 1 + bonusOf(oc, 'lead') / 700, 'offcap']);
  { const a = gn(st, 1) + gn(sg, 1) + gn(lt, .7) + gn(oc, .4), f = fxOf(q, 'gain'); L.push(['Their abilities', 1 + a, 'star']); if (f) L.push(['Officer\'s power', (1 + a + f) / (1 + a), 'pennant']); }
  L.push(['Full company', clsOf(c || { id: 0 }).length >= 4 ? 1.05 : 1, 'flag'], ['Camp rules', mulR('gain'), 'gavel'], ['Style of the company office', c && c.off ? mulS(c.off, 'gain') : 1, 'flag']); return L;
}
const prodL = L => L.reduce((a, e) => a * e[1], 1);
/* how fresh and happy they are now, against a rested platoon in a good mood */
const freshK = q => { let s = 0, n = 0; const T = q.T; for (let i = 0; i < q.n; i++) { const o = i * TK; if (T[o + 7] > 0) continue; n++; s += (.45 + .55 * smooth(8, 66, T[o + 5])) * (.80 + .34 * T[o + 6] / 100); } return n ? s / n / 1.004 : 1; };
const insK = q => { let s = 0; for (let i = 0; i < q.n; i++) s += q.T[i * TK + F_.ins] > 0 ? 1.5 : 1; return s / Math.max(1, q.n); };
function speedL(q, k) {
  const c = coyOf(q.coy), cs = c && csmOf(c), sg = sgtOf(q), lt = ltOf(q), oc = c && ocOf(c), L = leadL(q); { const v = whereL(k).filter(e => e.have).map(e => Math.max(...ofType(e.t).map(fv))), b = v.length ? Math.max(...v) : 0, p = v.length && S.blds.filter(e => e.b >= 1).filter(e => WHERE[k].includes(e.t)).sort((x, y) => fv(y) - fv(x))[0]; if (b) L.unshift([`Best place: ${p ? BLD[p.t].n.toLowerCase() : ''}, ${b}%`, effM(b), 'build']); }
  if (k === 'aim') L.push([`Rifles: ${rifleNow().n}`, shootK(), 'rifles']); L.push(['Heavier weapons', heavyK(k), 'crate']); if (k === 'disc') { const p = perkE(sg, 'disc') + perkE(lt, 'disc') * .7 + perkE(oc, 'disc') * .4 + fxOf(q, 'disc'); if (cs) L.push([`Sergeant major, ${rankOf(cs)} ${callN(cs.nm)}`, 1 + bonusOf(cs, 'drill') / 400, 'whistle']); L.push(['Clear orders', 1 + p, 'whistle'], ['Island sergeant major', 1 + roleB('rsm') * .0012, 'whistle']); }
  { const a = bdgNow(q, k), b = bdgNow(q, 'all'); if (a) L.push([`${BADGE7[k][0]}: ${callN(who(q, a.i).nm)}`, 1 + a.v / 100, 'medal']); if (b) L.push([`Best recruit: ${callN(who(q, b.i).nm)}`, (1 + ((a ? a.v : 0) + b.v) / 100) / (1 + (a ? a.v : 0) / 100), 'medal']); }
  { const v = best9K(q, k), e = (S.b9x || []).find(b => b.c === q.coy && b.k === k && b.till >= S.day); if (e) L.push([`Best recruit: ${e.nm}`, v, 'medal']); } const ins = Math.round((insK(q) - 1) * 2 * q.n); L.push([plural(ins, 'inspired recruit'), insK(q), 'star'], ['Energy and morale', freshK(q), 'heart']); return L.filter(e => Math.abs(e[1] - 1) >= .005);
}
const speedOf = (q, k) => Math.round(prodL(speedL(q, k)) * 100);

/* ---- orders of the units have a last day. When it passes and people are missing, the unit is disappointed ---- */
function orderDay() { const lost = S.orders.filter(o => o.on && !o.done && S.day > o.due); if (!lost.length) return; S.orders = S.orders.filter(o => !lost.includes(o)); for (const o of lost) { S.tot.miss = (S.tot.miss || 0) + 1; S.mo.x = clamp((S.mo.x || 0) - 3, -14, 14); emit('ordermiss', o); } }

/* ---- the calendar: everything that has a date. [sign, words, small words, colour, action, value, weight] ---- */
const HOLI = [[0, 1, 0, 'cake', 'New Year', ''], [1, 15, 1984, 'shield', 'Total Defence Day', 'Remembered since 1984'], [6, 1, 1969, 'flag', 'SAF Day', 'The armed forces renew their pledge'], [6, 17, 1968, 'cap', 'Birthday of the school', 'The first recruits landed on 17 July 1967'], [7, 9, 0, 'flag', 'National Day', 'The whole country celebrates'], [11, 25, 0, 'gift', 'Christmas', '']];
const LAWY = 1967;
/* what one platoon has on a day */
function qDay(q, d) {
  const L = [], nm = clsName(q); if (d === q.d0) L.push(['boat', `Landed: ${nm}`, 'Fall in, uniform, oath', '', 'coyres', q.coy, 9]); if (d === lastDay(q)) L.push(['cap', `Graduation: ${nm}`, 'Caps in the air at ten', 'ok', 'coyres', q.coy, 10]); if (d < q.d0 || d > lastDay(q)) return L;
  const t = testDay(q, d); if (t && (t !== 'field' || (d - q.mon) % 7 === 0)) L.push([TEST[t].ic, `${TEST[t].n}: ${nm}`, t === 'field' ? 'Five days outside' : 'In the morning', 'warn', 'coyres', q.coy, 7]);
  for (const m of MS6) if (!m.test && m.id !== 'oath' && m.id !== 'pop' && msDay(q, m) === d && msOn(q, m)) L.push([m.ic, `${m.n}: ${nm}`, '', '', 'coyres', q.coy, 5]); if ((d - q.mon) % 7 === 5 && !t && planFor(q, d).away) L.push(['home', `Home leave: ${nm}`, 'Until Sunday evening', '', 'coyres', q.coy, 2]); return L;
}
function calDay(d) {
  const L = [], t = dateOf(d), f = RT.ferry, first = !S.flags.first; const I9 = !first && d >= S.day && itkOf(d); if (f && f.day === d && (f.L.length || first)) L.push(['boat', f.n ? `${num(f.n)} recruits come` : 'Ferry', f.c ? `For ${f.c.map(i => coyOf(i).name).join(' and ')}, 0815` : '0815', 'go', 'ferry', '', 12]); else if (I9 && I9.n && isIntake(d)) L.push(['boat', `${num(I9.n)} recruits come`, `For ${I9.c.map(i => coyOf(i).name).join(' and ')}, 0815`, 'go', 'ferry', '', 11]);
  for (const q of S.cls) if (q.st !== 'sail') L.push(...qDay(q, d)); if (t.d === 1 && d > S.d0) L.push(['coin', 'Pay day', 'The Ministry pays for the month before', 'ok', 'money', '', 8]); for (const o of S.orders) if (o.on && o.due === d) L.push(['units', `Last day: ${o.nm || UNIT[o.u].n}`, `${o.got} of ${o.n} sent`, o.got >= o.n ? 'ok' : 'no', 'hqtab', 'ord', 8]);
  const e = S.e6; if (e && e.vip && e.vip.d === d) { const v = VIP6.find(x => x.id === e.vip.id); if (v) L.push(['crown', v.n, 'A visit', 'go', 'visit92', v.id, 9]); } if (e && e.vq) for (const q of e.vq) if (q.d === d) { const v = VIP6.find(x => x.id === q.id); if (v) L.push(['crown', v.n, `${Vis92.name(q)}, 1000`, 'go', 'visit92', q.id, 9]); } if (e && e.dep && (e.dep.d0 === d || e.dep.d1 === d)) { const q = classOf(e.dep.q); if (q) L.push(['siren', `${clsName(q)} ${e.dep.d0 === d ? 'leaves for the city' : 'comes back'}`, '', '', '', '', 6]); } for (const s of S.staff) if (s.crsd && s.crsd.till === d) L.push(['bookbulb', `${rankOf(s)} ${callN(s.nm)}: course ends`, SCRS[s.crsd.k].n, '', 'staff', s.id, 3]);
  for (const h of HOLI) if (h[0] === t.m && h[1] === t.d && t.y >= h[2] && (h[4] !== 'Birthday of the school' || t.y > LAWY)) L.push([h[3], h[4], h[5], 'dim', '', '', 4]); return merge7(L).sort((a, b) => b[6] - a[6]);
}
/* the same thing for several platoons on one line: "Fitness test: Archer 1, 2, 3" */
function merge7(L) { const M = new Map(), o = []; for (const e of L) { const m = /^(.+): (\S.*) (\d)$/.exec(e[1]), k = m && e[0] + m[1]; if (!m) { o.push(e); continue; } const h = M.get(k); if (h) h.w.push([m[2], m[3]]); else { const c = e.slice(); c.w = [[m[2], m[3]]]; c.n = m[1]; M.set(k, c); o.push(c); } } for (const e of o) if (e.w) { const g = new Map(); for (const [c, p] of e.w) { if (!g.has(c)) g.set(c, []); g.get(c).push(p); } e[1] = `${e.n}: ${[...g].map(([c, p]) => `${c} ${p.sort().join(', ')}`).join('; ')}`; } return o; }
/* the next dates that matter */
function agenda(n = 6, days = 100) { const L = []; for (let i = 0; i < days && L.length < n; i++) for (const e of calDay(S.day + i)) if (e[3] !== 'dim' && e[6] >= 5 && !(i === 0 && e[0] === 'boat' && S.h > 9)) L.push([S.day + i, ...e]); return L.slice(0, n); }

/* ---- which units a recruit would fit today, and what is missing for the next better one ---- */
function couldBe(q, i) { const o = i * TK, U = best92(q.T, o).map(e => e[0]), ok = U.filter(u => fits(u, q.T, o)), near = U.filter(u => !ok.includes(u)).map(u => { const m = Object.entries(u.req).map(([k, v]) => [k, Math.ceil(v - q.T[o + F_[k]])]).filter(e => e[1] > 0); return [u, m, m.reduce((a, e) => a + e[1], 0)]; }).filter(e => e[2] <= 40).sort((a, b) => a[2] - b[2]); return { ok, near }; }
