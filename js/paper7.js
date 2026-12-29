'use strict';
/* ---------- The Island Times ----------
   The paper of the school. It comes on Sunday morning, and as an extra the day after an order was met or missed.
   Every article looks at the school first: it can only be printed when it is true. Names, numbers and buildings are the real ones. */
const P7 = [];
/* s: page, g: 1 good news, -1 bad news, 0 neither, a: picture, w: how big the news is, c: when is it true (gives the words), h: headline, t: text */
const pa = (s, g, a, w, c, h, t) => P7.push({ s, g, a, w, c, h, t });
const PSEC = { post: 'Postings', top: 'Pride of the week', low: 'Room to grow', grad: 'Graduation', test: 'Tests', ppl: 'People', lead: 'Leaders', build: 'Building site', life: 'Daily life', cook: 'From the kitchen', med: 'Health', cash: 'Money', wx: 'Weather', isl: 'The island', ev: 'What happened', date: 'Dates', let: 'Letters', ad: 'Small ads', say: 'The Sergeant Major says' };

const bl7 = t => t === 'wash' ? 'shower house' : BLD[t].n.toLowerCase();
/* ---- what happened in the last days: [day, kind, facts] ---- */
function fact7(k, o = {}) { if (!S || S.demo) return; const L = S.pf = S.pf || []; L.push([S.day, k, o]); if (L.length > 60) L.splice(0, L.length - 60); }
const oW2 = o => o.nm ? `${o.n} ${o.nm.toLowerCase()}` : `${o.n} people`, oWho = o => o.nm ? oW2(o) : `${o.n} people for ${UNIT[o.u].n}`, oU = o => UNIT[o.u].n;
on('order', o => fact7('met', { n: o.n, u: oU(o), who: oWho(o), wh2: oW2(o), pay: k$(o.pay), left: o.due - S.day, sp: o.nm ? 1 : 0 }));
on('ordermiss', o => { const rq = o.req || UNIT[o.u].req || {}, N = nIn(); let rk = '', rv = 0, ra = 0; if (N) for (const k in rq) { const a = trainQ().reduce((s, q) => s + avgOf(q, k) * q.n, 0) / N; if (a < rq[k] && rq[k] - a > rv - ra) { rk = SN[k][0].toLowerCase(); rv = rq[k]; ra = Math.round(a); } } fact7('mis', { n: o.n, got: o.got, miss: o.n - o.got, u: oU(o), who: oWho(o), wh2: oW2(o), due: dstr(o.due), rk, rv, ra }); });
on('built', b => { if (BLD[b.t].cat !== 'green') fact7('built', { t: b.t, b: bl7(b.t), B: BLD[b.t].n }); });
on('upgraded', (b, k) => { if (b.t !== 'hq') fact7('up', { t: b.t, b: bl7(b.t), B: BLD[b.t].n, l: b.L, k }); });
on('hq', l => fact7('hq', { l }));
on('land', z => { const Z = ZONES.find(e => e.id === z || e === z); fact7('land', { z: Z ? Z.name : 'a new part of the island' }); });
on('hire', s => fact7('hire', { nm: s.nm, rk: rankOf(s), r: s.r, rar: RAR[s.r][0], sk: SKILL[s.sk][0].toLowerCase(), org: s.org || '', face: s.face, fem: s.fem }));
on('fire', s => fact7('fire', { nm: s.nm, rk: rankOf(s), face: s.face, d: S.day - (s.d || S.day) }));
on('award', s => fact7('award', { nm: s.nm, rk: rankOf(s), face: s.face }));
on('course', (s, k) => fact7('crs', { nm: s.nm, rk: rankOf(s), c: crsNm(s) || (SCRS[k] || {}).n || 'a course', face: s.face }));
on('coursed', (s, k, nm) => fact7('crsd', { nm: s.nm, rk: rankOf(s), c: nm || (SCRS[k] || {}).n || 'a course', face: s.face }));
on('coy', c => { if (c) fact7('coy', { c: c.name }); });
on('sowed', (q, i) => { const w = who(q, i); fact7('sow', { nm: callN(w.nm), full: w.nm, pl: clsName(q), face: w.face, v: Math.round(scoreOf(q.T, i * TK)) }); });
on('badge', (q, k, i, up) => { const w = who(q, i); fact7('bdg', { nm: callN(w.nm), full: w.nm, pl: clsName(q), face: w.face, b: BADGE7[k][0].toLowerCase(), v: Math.round(bdgVal(q, k, i)), up, sj: k === 'all' ? 'everything' : SN[k][0].toLowerCase() }); });
on('find', (i, nw) => { const f = FND6[i]; if (f) fact7('fnd', { n: f[1], nl: f[1].charAt(0).toLowerCase() + f[1].slice(1), t: f[3], nw: nw ? 1 : 0, got: Object.keys(e6().got).length, all: FND6.length }); });
on('test', (q, r) => { const w = who(q, r.best[0]); fact7('test', { k: r.k, pl: clsName(q), p: r.p, n: r.n, fail: r.n - r.pass, gold: r.gold, sil: r.sil, avg: Math.round(r.avg), old: r.old, nm: callN(w.nm), full: w.nm, face: w.face, v: r.best[1], gk: r.gold ? `${r.gold} took gold` : 'Nobody took gold', gm: r.gold > 1 ? `${r.gold} of them are marksmen now` : r.gold ? 'One of them is a marksman now' : 'A marksman is not among them', op: r.p ? `Only ${r.p} percent of ${clsName(q)}` : `Nobody from ${clsName(q)}` }); });
on('grad', r => { const s0 = STATS.reduce((a, k, j) => a + r.s0[j] * [.24, .2, .2, .2, .16][j], 0), u = Object.entries(r.us).sort((a, b) => b[1] - a[1]), b = r.best && r.best.best; fact7('grad', { pl: r.name, n: r.n, avg: Math.round(r.avg), s0: Math.round(s0), S: r.g.S, A: r.g.A, B: r.g.B, C: r.g.C, D: r.g.D, sa: r.g.S + r.g.A, rec: r.record ? 1 : 0, u1: u[0] ? UNIT[u[0][0]].n : '', n1: u[0] ? u[0][1] : 0, u2: u[1] ? UNIT[u[1][0]].n : '', n2: u[1] ? u[1][1] : 0, un: u.length, nm: b ? callN(b.nm) : '', full: b ? b.nm : '', face: b ? b.face : -1, v: b ? b.v : 0, sh: r.best && r.best.shot ? callN(r.best.shot.nm) : '', shv: r.best && r.best.shot ? r.best.shot.v : 0, tot: S.tot.grad }); });
on('landed', q => fact7('land1', { pl: clsName(q), n: q.n, fw: wSecN7(q) }));
on('power', s => { if (s) fact7('dark'); });
on('day', () => { if (!S || S.demo) return; const L = S.pw = S.pw || []; L.push(S.wx); if (L.length > 7) L.shift(); });
const wSecN7 = q => { let n = 0; for (let i = 0; i < q.n; i++) if (who(q, i).fem) n++; return n; };

/* ---- everything the writers may know about the school this morning ---- */
function pctx(extra) {
  const L = trainQ(), N = nIn(), d = dateOf(S.day), wk = S.day - (extra ? 1 : 7), F = (S.pf || []).filter(f => f[0] >= wk), fx = k => F.filter(f => f[1] === k).map(f => f[2]).reverse(), nb = S.blds.filter(b => b.b >= 1 && BLD[b.t].cat !== 'green'), c = { L, N, d, y: d.y, np: L.length, nc: S.coys.filter(e => clsOf(e).length).length, fx, F, nb: nb.length, bl: nb, has: t => bld(t), sd: supDays(), tot: S.tot.grad, ord: S.tot.order, mis: S.tot.miss || 0, extra: extra ? 1 : 0 };
  c.st = STATS.map(k => [k, N ? L.reduce((a, q) => a + avgOf(q, k) * q.n, 0) / N : 0]).sort((a, b) => b[1] - a[1]); const S1 = i => ({ k: c.st[i][0], n: SN[c.st[i][0]][0], nl: SN[c.st[i][0]][0].toLowerCase(), v: Math.round(c.st[i][1]) }); c.hi = S1(0); c.h2 = S1(1); c.lo = S1(4); c.mo = Math.round(moodNow()); c.en = N ? Math.round(L.reduce((a, q) => a + avgOf(q, 'en') * q.n, 0) / N) : 0; c.sick = L.reduce((a, q) => a + sickOf(q), 0); c.inj = 0; for (const q of L) for (let i = 0; i < q.n; i++) if (q.T[i * TK + 7] > 0 && q.T[i * TK + F_.why] === 1) c.inj++;
  /* people */ const per = (q, i, v, o = {}) => { const w = who(q, i), f = w.fem; return { nm: callN(w.nm), full: w.nm, face: w.face, pl: clsName(q), v: Math.round(v), job: w.job, town: w.town, he: f ? 'she' : 'he', He: f ? 'She' : 'He', his: f ? 'her' : 'his', him: f ? 'her' : 'him', q, i, ...o }; }, best = f => { let b = null, bv = -1e9; for (const q of L) for (let i = 0; i < q.n; i++) { if (q.T[i * TK + 7] > 0) continue; const v = f(q, i, i * TK); if (v > bv) { bv = v; b = [q, i]; } } return b ? per(b[0], b[1], bv) : null; }; const mem = {}, once = (k, f) => k in mem ? mem[k] : mem[k] = N ? f() : null;
  c.best = k => once('b' + k, () => best((q, i, o) => q.T[o + F_[k]])); c.star = () => once('all', () => best((q, i, o) => scoreOf(q.T, o))); c.climb = () => once('up', () => { const r = best((q, i, o) => S.day - q.d0 < 14 ? -99 : scoreOf(q.T, o) - STATS.reduce((a, k, j) => a + q.T[o + F_.s0 + j] * [.24, .2, .2, .2, .16][j], 0)); return r && r.v > 3 ? r : null; }); c.boss = () => once('ld', () => best((q, i, o) => q.T[o + F_.ld])); c.tall = () => once('ta', () => best((q, i) => who(q, i).h)); c.small = () => once('sm', () => { const r = best((q, i) => -who(q, i).h); if (r) r.v = -r.v; return r; }); c.any = k => once('any' + k, () => { const q = L[Math.floor(Math.random() * L.length)]; return per(q, Math.floor(Math.random() * q.n), 0); });
  c.ins = L.reduce((a, q) => { for (let i = 0; i < q.n; i++) if (q.T[i * TK + F_.ins] > 0) a++; return a; }, 0); c.same = () => once('same', () => { let b = null; for (const q of L) { const m = {}; for (let i = 0; i < q.n; i++) { const w = who(q, i), p = w.nm.split(' '), s = w.g[0] === 'c' ? p[p.length - 1] : ''; if (s) m[s] = (m[s] || 0) + 1; } for (const s in m) if (!b || m[s] > b.k) b = { sn: s, k: m[s], pl: clsName(q) }; } return b && b.k >= 3 ? b : null; }); c.towns = () => once('tw', () => { const m = {}; for (const q of L) for (let i = 0; i < q.n; i++) { const t = who(q, i).town; m[t] = (m[t] || 0) + 1; } const e = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return e ? { town: e[0], k: e[1] } : null; });
  /* platoons */ const pv = L.map(q => [q, classAvg(q)]).sort((a, b) => b[1] - a[1]); c.bp = pv[0] ? { pl: clsName(pv[0][0]), v: Math.round(pv[0][1]) } : null; c.wp = pv.length > 1 ? { pl: clsName(pv[pv.length - 1][0]), v: Math.round(pv[pv.length - 1][1]), bp: c.bp.pl, bv: c.bp.v } : null; c.duel = () => once('duel', () => { if (L.length < 2) return null; const k = STATS[S.day % 5], a = L.map(q => [clsName(q), avgOf(q, k)]).sort((x, y) => y[1] - x[1]), g = Math.round(a[0][1] - a[1][1]); return g >= 1 ? { pl: a[0][0], p2: a[1][0], g, v: Math.round(a[0][1]), sj: SN[k][0].toLowerCase() } : null; }); c.week = () => once('week', () => { let b = null; for (const q of L) { const w = q.wk; if (!w || w.length < 2) continue; const a = w[w.length - 2], z = w[w.length - 1]; STATS.forEach((k, j) => { const g = z[j] - a[j]; if (!b || g > b.g) b = { pl: clsName(q), g, sj: SN[k][0].toLowerCase(), v: Math.round(z[j]) }; }); } return b && b.g >= 1 ? { ...b, g: b.g.toFixed(1) } : null; });
  c.nosg = L.filter(q => !sgtOf(q)).map(clsName); c.vac = emptyPosts(); const ST = S.staff.filter(s => s.post && !s.nad); c.top = ST.slice().sort((a, b) => b.r - a.r || b.lv - a.lv)[0]; c.stf = ST.length ? ST[S.day % ST.length] : null; c.sgv = s => s ? { nm: callN(s.nm), full: s.nm, face: s.face, rk: rankOf(s), rar: RAR[s.r][0].toLowerCase(), sk: SKILL[s.sk][0].toLowerCase(), he: s.fem ? 'she' : 'he', him: s.fem ? 'her' : 'him' } : null; c.cook1 = () => { const b = bld('cook'), s = b && staffOf(b); return s ? s.nm : ''; };
  c.sh = RT.short || {}; c.short = Object.entries(c.sh).filter(([t]) => t !== 'power' && t !== 'water').map(([t, n]) => ({ t, n, b: bl7(t), B: BLD[t].n })).sort((a, b) => b.n - a.n); c.nr = S.blds.filter(b => b.b >= 1 && noRoad(b)).map(b => ({ t: b.t, b: bl7(b.t) })); c.beds = bedsAll(); c.free = c.beds - menAll(); c.green = S.blds.filter(b => BLD[b.t].cat === 'green').length + (S.planted || []).filter(p => !p.cut).length; c.site = S.blds.filter(b => b.b < 1).map(b => ({ b: bl7(b.t) })); c.pw = RT.power; c.wt = RT.water;
  const f = RT.ferry; c.nf = f && f.n ? { n: f.n, day: dstr(f.day), in: f.day - S.day, xf: f.xf } : null; const g = L.map(q => [lastDay(q), clsName(q)]).sort((a, b) => a[0] - b[0])[0]; c.ng = g ? { day: dstr(g[0]), in: g[0] - S.day, pl: g[1] } : null; c.op = S.orders.filter(o => o.on && !o.done).map(o => ({ n: o.n, got: o.got, miss: o.n - o.got, u: oU(o), who: oWho(o), due: dstr(o.due), left: o.due - S.day, sp: o.nm ? 1 : 0, req: Object.entries(o.req || UNIT[o.u].req || {}).map(([k, v]) => `${SN[k][0].toLowerCase()} ${v}`).join(', '), ngd: c.ng ? c.ng.day : '', late: !c.ng || c.ng.in > o.due - S.day ? 1 : 0 })).sort((a, b) => a.left - b.left); c.slip = S.slip && d.d <= 9 ? S.slip : null; c.rif = rifleNow(); const w7 = S.pw || []; c.w = k => w7.filter(x => x === k).length; c.P = S.plate; c.calm = S.hurtD ? S.day - S.hurtD : S.day - S.d0; return c;
}
/* words in brackets are filled in from what was found, or from the school */
const fill7 = (x, r, c) => typeof x === 'function' ? x(r, c) : x.replace(/\{(\w+)\}/g, (m, k) => r && r[k] !== undefined ? r[k] : c[k] !== undefined && typeof c[k] !== 'object' ? c[k] : '');
const first7 = (L, f) => L.find(f || (() => true)) || null;

/* ================= postings: met ================= */
{ const M = f => c => first7(c.fx('met'), f), X = f => c => first7(c.fx('mis'), f), O = f => c => first7(c.op, f);
  pa('post', 1, 'handshake', 96, M(), 'Order met: {who}', '{u} got everyone it asked for. "Exactly what we wanted", writes the commander. The school earns {pay}.');
  pa('post', 1, 'leave', 95, M(), '{n} wanted, {n} sent', '{u} counted twice, just to be sure. Nobody was missing. Well done, everybody.');
  pa('post', 1, 'grad75', 95, M(o => o.left >= 3), 'Early, and complete', '{who}: all of them were ready {left} days before the last day. {u} says thank you.');
  pa('post', 1, 'fam', 95, c => c.ord >= 3 && M()(c), 'Order number {ord} is filled', 'This time it was {who}. The Ministry has started to call us "the island that delivers".');
  pa('post', 1, 'leave', 95, M(), 'They ask for more', '{who} are with their unit now. After two days the new commander wrote one line: "Do you have more like these?"');
  pa('post', 1, 'grad75', 97, c => { const m = c.fx('met'); return m.length > 1 && { k: m.length, u: m[0].u, u2: m[1].u }; }, '{k} orders met in one week', '{u} and {u2} are both happy. That does not happen often. The ferry captain had to come twice.');
  pa('post', 1, 'handshake', 95, M(o => o.sp), 'The city thanks the island', 'It asked for {who} in a hurry. We sent them all. The reward is {pay}.');
  pa('post', 1, 'march', 95, M(), '{u} takes off its hat', 'Every single one of the {n} passed the door. "Your sergeants know their work", says the letter to the General.');
  pa('post', 1, 'brit', 94, M(o => o.n >= 20), 'A whole boat for {u}', '{n} new soldiers left the pier with straight backs. The order is closed, the money is here: {pay}.');
  pa('post', 1, 'fam', 94, M(), 'Good news for {u}', 'The list was long: {wh2}. Today every name on it has a tick.');
/* ================= postings: missed ================= */
  pa('post', -1, 'home', 100, X(o => o.got > 0), '{u} is still waiting', 'It asked for {n} people. {got} came. The last day was {due}, and {miss} places stay empty.');
  pa('post', -1, 'home', 100, X(o => !o.got), 'Not one for {u}', '{n} were ordered, none was sent. The last day was {due}. The Ministry has written it down in red.');
  pa('post', -1, 'leave', 100, X(), 'Promise not kept', '{u} wanted {wh2} by {due}. {miss} of them never came. The good name of the school has a scratch.');
  pa('post', -1, 'ferry', 100, X(), '"Where are my people?"', 'An officer from {u} stood at the pier on {due} and counted. He stopped at {got}. He needed {n}.');
  pa('post', -1, 'home', 101, X(o => o.got > 0 && o.miss <= 4), 'So close', 'Only {miss} missing for {u}. Close does not count, says the Ministry.');
  pa('post', -1, 'gun', 102, X(o => o.rk), 'Not good enough for {u}', 'It takes only people with {rv} in {rk}. Our recruits stand at {ra} on average. The date passed, {miss} places stay empty.');
  pa('post', -1, 'home', 101, c => c.mis >= 2 && X()(c), 'Missed again', '{who}: too late. It is order number {mis} the school could not fill. The General asks for ideas.');
  pa('post', -1, 'letter', 100, X(), 'An angry letter from {u}', '"We planned with {n} of your people. We have {got}." The General has read it aloud to all sergeants.');
  pa('post', -1, 'march', 99, X(), 'Too late for {u}', 'The order ended on {due}. {got} of {n} were ready. Next time we start earlier, says headquarters.');
/* ================= postings: open ================= */
  pa('post', 0, 'units', 50, O(o => o.left > 14 && o.got < o.n), 'Wanted: {who}', 'The last day is {due}. So far {got} have been sent.');
  pa('post', -1, 'march', 64, O(o => o.left <= 14 && !o.late && o.got < o.n), '{left} days left for {u}', '{miss} people are still missing. The next graduation is on {ngd}. It will be close.');
  pa('post', -1, 'home', 66, O(o => o.left <= 21 && o.late && o.got < o.n), 'Who will go to {u}?', 'They need {miss} people by {due}. No platoon graduates before that day.');
  pa('post', 0, 'grad75', 48, O(o => o.got && o.got >= o.n / 2 && o.got < o.n), 'Half way for {u}', '{got} of {n} are there. The others are still learning to iron a shirt.');
  pa('post', 0, 'summit', 54, O(o => o.sp && o.left > 10), 'The city needs help', '{who} are wanted by {due}. They must show: {req}.');
  pa('post', 0, 'rifle', 46, O(o => o.req), 'What {u} is looking for', 'The list is short: {req}. Who has it may raise a hand. {miss} places are free.');
}

/* ================= the highest value of the camp: always praised ================= */
{ const T = (k, f) => c => { if (!c.N || c.hi.k !== k || f && !f(c)) return null; const p = c.best(k); return { v: c.hi.v, n2: c.h2.nl, v2: c.h2.v, d: Math.max(1, c.hi.v - c.h2.v), nm: p.nm, full: p.full, pl: p.pl, pv: p.v, He: p.He, his: p.his, face: p.face, N2: c.N * 2 }; }, t = (k, a, f, h, x, w = 60) => pa('top', 1, a, w, T(k, f), h, x);
  t('fit', 'slim', 0, 'Fitness is our strongest side', '{v} points on average, more than in any other subject. Even the ferry captain has started to walk faster.');
  t('fit', 's_run', 0, 'They run because they like it', 'Fitness leads the school with {v} points, {d} more than {n2}. In front of everybody: {nm}, {pl}.');
  t('fit', 'slim', c => c.has('store'), 'The shirts are getting tight', 'Fitness stands at {v}, higher than everything else. The store asks headquarters for larger sizes.');
  t('fit', 's_run', 0, 'One more round, please', 'That is what we hear every evening. Fitness: {v} points. {nm} has {pv} and still looks bored.');
  t('fit', 'march', 0, 'Nobody sits down here', 'Our best subject is fitness with {v} points. {n2} follows with {v2}. The chairs are as good as new.');
  t('aim', 'gun', 0, 'We hit what we look at', 'Shooting is our best subject: {v} points. Best of all is {nm} of {pl} with {pv}.');
  t('aim', 'gun', c => c.has('range'), 'The targets want a holiday', 'Shooting leads the school with {v} points. The range needs new paper every morning.');
  t('aim', 'g_range', 0, 'Quiet hands, sharp eyes', '{v} points in shooting. That is {d} more than {n2}, our second best subject.');
  t('aim', 's6_dish', c => c.has('cook'), '"It is my carrots"', 'Shooting is the pride of the school: {v} points. The cook would like to be thanked.');
  t('aim', 'gun', 0, 'All the holes are in the middle', 'Our recruits score {v} in shooting, more than in anything else. {nm} makes one hole with five rounds.');
  t('field', 'g_jungle', 0, 'At home in the jungle', 'Field skill is our best subject: {v} points. They find north with closed eyes.');
  t('field', 'camp', 0, 'Mud is our second uniform', 'Field skill leads with {v} points, {d} ahead of {n2}. The washing line does not agree.');
  t('field', 'dig', 0, 'You do not see them? Good', '{v} points in field skill. {nm} of {pl} stood beside our reporter for ten minutes before {he7} said hello.');
  t('field', 'camp', c => c.has('field'), 'Four minutes for a tent', 'Field skill: {v} points, the highest value in camp. In five minutes the tea is ready.');
  t('field', 'bridge', 0, 'They build a bridge out of anything', 'Field skill stands at {v}. {n2} comes second with {v2}. Please lock away your planks.');
  t('disc', 'grad75', c => c.has('parade'), 'One step, {N2} boots', 'Discipline is our best subject: {v} points. On the square you hear only one sound.');
  t('disc', 'march', 0, 'Straight lines everywhere', 'Discipline leads the school with {v} points. Even the washing hangs in rank and file.');
  t('disc', 'g_square', 0, 'The sergeants have nothing to shout', 'Discipline: {v} points, {d} more than {n2}. The sergeants practise on the palm trees now.');
  t('disc', 'grad75', 0, 'Beds as flat as a table', 'You can put a glass of water on every blanket. Discipline: {v} points. Tidiest of all: {nm}, {pl}.');
  t('disc', 'rifle', 0, 'They say "Yes, Sergeant" in their sleep', 'Discipline is the pride of the school with {v} points. {n2} comes second with {v2}.');
  t('mind', 'bridge', 0, 'Clever heads under green helmets', 'Knowledge is our best subject: {v} points. They have found two mistakes on the official map.');
  t('mind', 'cyber', 0, 'They ask better questions than we do', 'Knowledge leads the school with {v} points, {d} ahead of {n2}. The teachers stay up late to prepare.');
  t('mind', 'letter', 0, 'Our crossword lasted four minutes', '{nm} of {pl} solved it before breakfast. Knowledge is our best subject: {v} points.');
  t('mind', 's_letter', c => c.has('class'), 'The first row is always full', 'In the lecture room people fight for the seats in front. Knowledge: {v} points, more than anything else.');
  t('mind', 'cyber', 0, 'Brains with boots on', '{v} points in knowledge. {nm} has {pv} and explains the radio to the radio man.');
  const all = f => c => c.N && f(c) ? { v: c.hi.v, n: c.hi.nl, N1: c.hi.n, m: c.lo.v } : null;
  pa('top', 1, 'grad75', 62, all(c => c.lo.v >= 48), 'Good at everything', 'Fitness, shooting, field skill, discipline, knowledge: not one of them is below {m}. The best is {n} with {v}.');
  pa('top', 1, 'sg50', 63, all(c => c.hi.v >= 70), '{v} points!', '{N1} has never needed fewer words. The whole camp stands at {v} points. Other schools ask how we do it.');
  pa('top', 1, 'grad75', 58, c => c.bp && c.np > 1 ? c.bp : null, '{pl} leads the camp', '{v} points over all subjects. The other platoons say it is luck. It is not.');
  pa('top', 1, 'slim', 57, c => c.week(), 'The jump of the week', '{pl} gained {g} points in {sj} in seven days. The platoon stands at {v} now.');
}

/* ================= the weakest value ================= */
{ const T = (k, f) => c => c.N && c.lo.k === k && (!f || f(c)) ? { v: c.lo.v, b: c.hi.nl, bv: c.hi.v } : null, t = (k, a, f, h, x, w = 44) => pa('low', -1, a, w, T(k, f), h, x);
  t('fit', 'heat', 0, 'Out of breath', 'Fitness is our weakest subject: {v} points. The flag goes up faster than our recruits.');
  t('fit', 'heat', c => !c.has('fit') && !c.has('track') && !c.has('gym'), 'Nowhere to train', 'Fitness: {v} points. There is no fitness corner on the island, and it shows.', 60);
  t('fit', 'ferry', 0, 'The stairs are winning', 'Our recruits have {bv} points in {b}, but only {v} in fitness. More running, please.');
  t('aim', 'gun', c => c.has('range'), 'The trees are afraid of us', 'Shooting is our weakest subject: {v} points. At the range the safest place is the target.');
  t('aim', 'home', c => !c.has('range') && !c.has('sim'), 'A school without a range', 'Shooting stands at {v} points. Nobody can learn it from a book. The island has no rifle range yet.', 60);
  t('aim', 'gun', 0, 'Missed by a hand. And a foot', 'Shooting: {v} points. Our best subject is {b} with {bv}. You cannot stop a tank with that.');
  t('field', 'bridge', 0, 'Lost behind the bunk', 'Field skill is our weakest subject: {v} points. A compass points north. More it cannot do.');
  t('field', 'home', c => !c.has('field'), 'They have never slept in a tent', 'There is no field camp on the island. Field skill: {v} points. The mosquitoes are disappointed.', 60);
  t('field', 'mozzie', 0, 'Afraid of leaves', 'Field skill: {v} points, the lowest value in camp. The forest is not the enemy, says the Sergeant Major.');
  t('disc', 'fight', 0, 'Left, right, left, left', 'Discipline is our weakest subject: {v} points. From above the platoon looks like soup.');
  t('disc', 'sleep', 0, 'Hands in the pockets', 'We are good at {b}: {bv} points. With discipline it is {v}. Shoes can be polished on both sides.');
  t('disc', 'g_square', c => !c.has('barber'), 'Hair in the eyes', 'Discipline: {v} points. Some recruits have not seen a barber since they landed. The island has none.', 52);
  t('mind', 'phone', 0, 'Which end of the map is up?', 'Knowledge is our weakest subject: {v} points. The question came from the third row.');
  t('mind', 'home', c => !c.has('class'), 'A school without a classroom', 'Knowledge stands at {v} points. Lessons under a tree are nice, until it rains.', 60);
  t('mind', 'letter', 0, 'Strong arms, empty notebooks', '{b}: {bv} points. Knowledge: {v}. The pencil weighs less than the rifle, and still they put it down first.');
  pa('low', -1, 'march', 42, c => c.wp && c.wp.bv - c.wp.v >= 6 ? c.wp : null, '{pl} falls behind', '{v} points over all subjects. {bp} has {bv}. A good sergeant or a badge could wake them up.');
}

/* ================= graduation ================= */
{ const G = f => c => first7(c.fx('grad'), f), t = (g, a, w, f, h, x) => pa('grad', g, a, w, G(f), h, x);
  t(1, 'fam', 86, g => g.avg >= 50, '{n} caps in the air', '{pl} graduated with {avg} points. Best of all: {nm} with {v}. One cap is still in a tree.');
  t(1, 'grad75', 85, g => g.avg - g.s0 >= 8, 'They came as boys', '{pl} landed with {s0} points and leaves with {avg}. Their mothers did not recognise the walk.');
  t(0, 'leave', 84, g => g.n1 > 0, 'Goodbye, {pl}', '{n1} of them go to {u1}. The bunk is very quiet tonight.');
  t(1, 'grad75', 88, g => g.S > 0, 'The highest mark there is', '{S} of {pl} got an S. That is the best a recruit can get. The best of them is {nm}.');
  t(1, 'sg50', 93, g => g.rec, 'The best platoon we ever had', '{pl}: {avg} points. No platoon before them had more. The General shook every hand.');
  t(-1, 'home', 87, g => g.avg < 45, 'Graduated. Just', '{pl} leaves with {avg} points, {D} of them with the lowest mark. We could have done more for them.');
  t(1, 'fam', 85, g => g.sa >= g.n / 2, 'More than half are excellent', '{sa} of {n} got an A or an S. {pl} goes home with heavy medals and light hearts.');
  t(1, 's_letter', 83, g => g.nm, 'Remember this name: {full}', 'Best recruit of {pl}, {v} points. "I only wanted a day without rain", says the winner.');
  t(0, 'leave', 82, g => g.un >= 4, 'One platoon, {un} roads', '{pl} is spread over {un} units. Most go to {u1} ({n1}) and {u2} ({n2}). They promised to write.');
  t(1, 'gun', 81, g => g.shv >= 60, '{sh} never missed', 'Best shot of {pl}: {shv} points. The range will miss {sh}. The targets will not.');
  t(-1, 'march', 84, g => g.D >= 10, '{D} with the lowest mark', '{pl} graduated with {avg} points. {D} people learned too little here. Which place was missing?');
  t(1, 'grad75', 90, g => g.tot >= 240 && Math.floor(g.tot / 240) > Math.floor((g.tot - g.n) / 240), '{tot} graduates!', 'So many people have left this island as soldiers. The last {n} came from {pl}.');
  t(0, 'fam', 80, () => 1, 'The last evening of {pl}', 'Marks: S {S}, A {A}, B {B}, C {C}, D {D}. They sang until the lights went out. The sergeant sang too.');
}

/* ================= tests ================= */
{ const Q = (k, f) => c => first7(c.fx('test'), r => r.k === k && (!f || f(r))), t = (k, g, a, w, f, h, x) => pa('test', g, a, w, Q(k, f), h, x);
  t('fit', 1, 's_run', 72, r => r.p >= 75, '{p} of 100 pass the fitness test', '{pl} ran, jumped and pulled. {gk}. Fastest heart of all: {nm}.');
  t('fit', -1, 'heat', 74, r => r.p < 55, '{fail} did not pass', '{op} passed the fitness test. More running, more sleep, says the fitness sergeant.');
  t('fit', 1, 'slim', 71, r => r.gold >= 5, '{gold} times gold', '{pl} did well in the fitness test. The best result came from {nm}: {v} points.');
  t('fit', 1, 's_run', 73, r => r.old !== null && r.p >= r.old + 4, 'Better than those before', 'The last platoons passed the fitness test with {old} percent. {pl} has {p}.');
  t('fit', -1, 'heat', 70, r => r.old !== null && r.p <= r.old - 4, 'We were fitter once', 'Before: {old} percent in the fitness test. Now, with {pl}: {p}. The ferry captain has seen it coming.');
  t('fit', 0, 's_run', 60, () => 1, '{nm} runs away from everybody', '{v} points in the fitness test. {pl} has an average of {avg}.');
  t('aim', 1, 'gun', 72, r => r.p >= 75, 'A good day for the targets? No', '{p} percent of {pl} passed the shooting test. {gm}.');
  t('aim', -1, 'gun', 74, r => r.p < 55, '"The wind", they say', 'There was no wind. {op} passed the shooting test.');
  t('aim', 1, 'g_range', 70, r => r.gold >= 5, '{gold} new marksmen', 'They come from {pl}. Best of all {nm} with {v} points.');
  t('aim', 1, 'gun', 71, r => r.old !== null && r.p >= r.old + 4, 'The hand gets calmer', 'Shooting test: {old} percent before, {p} percent now. {pl} breathes out, then shoots.');
  t('aim', 0, 'gun', 60, () => 1, 'Best shot of the week: {nm}', '{v} points for {pl}. "Breathe out. Wait. Then", is the whole secret.');
  t('field', 1, 'camp', 73, r => r.p >= 75, 'Five days, four nights, no complaints', '{pl} came back from field camp muddy and proud. {p} percent passed.');
  t('field', -1, 'flood', 75, r => r.p < 55, 'The tents won', '{op} passed field camp. {fail} people will dream of wet socks.');
  t('field', 0, 'dig', 62, () => 1, 'Letters, mud and cold rice', '{pl} is back from field camp. The best one out there was {nm} with {v} points. The showers were busy for hours.');
  t('field', 1, 'camp', 70, r => r.gold >= 5, '{gold} of them could stay out there', 'Field camp was easy for them, says {pl}. {nm} asked for a second week.');
  t('march', 1, 'march', 74, r => r.p >= 75, '24 kilometres later', '{pl} arrived singing. {p} percent made it in time, with full pack.');
  t('march', -1, 'march', 75, r => r.p < 60, 'Too long for {fail} pairs of feet', 'The final march was hard for {pl}. {p} percent passed. The store is out of plasters.');
  t('march', 0, 'march', 63, () => 1, 'The last kilometre belongs to the song', '{pl} marched 24 kilometres. In front: {nm}. At the end nobody felt anything, except pride.');
}

/* ================= people ================= */
{ const t = (g, a, w, c, h, x) => pa('ppl', g, a, w, c, h, x);
  t(1, 'grad75', 41, c => { const p = c.star(); return p && p.v >= 40 ? p : null; }, '{full} is the best recruit in camp', '{pl}, {v} points over all five subjects. {He} {jobp}.');
  t(1, 'slim', 44, c => c.climb(), 'Nobody climbed faster', '{full} of {pl} has gained {v} points since the first day. "I stopped counting at the wall", {he} says.');
  t(1, 's_run', 38, c => { const p = c.best('fit'); return p && p.v >= 50 ? p : null; }, 'The fittest of us all: {nm}', '{v} points in fitness. {He} comes from {town} and {jobp}.');
  t(1, 'gun', 38, c => { const p = c.best('aim'); return p && p.v >= 50 ? p : null; }, 'Eyes like a hornbill', '{full}, {pl}: {v} points in shooting. {He} says the trick is to be bored.');
  t(1, 'g_jungle', 38, c => { const p = c.best('field'); return p && p.v >= 50 ? p : null; }, '{nm} always finds the way', '{v} points in field skill. {pl} follows {him} everywhere, also to lunch.');
  t(1, 'letter', 38, c => { const p = c.best('mind'); return p && p.v >= 50 ? p : null; }, 'The clever one from {town}', '{full} of {pl} has {v} points in knowledge. {He} reads the manual for fun. Also the one for the washing machine.');
  t(1, 'g_square', 38, c => { const p = c.best('disc'); return p && p.v >= 50 ? p : null; }, 'Every crease is sharp', '{full}, {pl}: {v} points in discipline. {His7} locker is shown to visitors.');
  t(1, 'bridge', 43, c => { const p = c.boss(); return p && p.v >= 48 ? p : null; }, 'They follow {nm}', 'Nobody told them to. {full} of {pl} shows {v} points in leadership. Officer school keeps an eye on {him}.');
  t(1, 'fam', 42, c => c.ins >= 6 ? { k: c.ins } : null, '{k} of them are on fire', 'Not really. But {k} recruits are inspired right now and learn half as fast again. It is catching, says the doctor.');
  t(1, 'grad75', 68, c => first7(c.fx('sow')), 'Soldier of the week: {full}', '{pl}, {v} points. There was applause, a handshake and one afternoon off.');
  t(1, 'handshake', 66, c => first7(c.fx('bdg')), 'A {b} for {nm}', '{full} of {pl} is the best in {sj}. The whole platoon wants one now and learns {up} percent faster.');
  t(0, 'donor', 36, c => c.same(), 'When the sergeant calls "{sn}!"', '{k} people of {pl} step forward. They have numbers now.');
  t(0, 'fam', 34, c => c.towns(), '{k} from {town}', 'No other place sends us more people. They already have their own table in the cookhouse.');
  t(0, 'boots', 33, c => { const p = c.tall(); return p && p.v >= 181 ? p : null; }, '{nm} is longer than the bed', '{v} centimetres. {pl} uses {him} to change light bulbs.');
  t(0, 'bic', 33, c => { const p = c.small(); return p && p.v <= 163 ? p : null; }, 'Small, but first through the tunnel', '{full} of {pl} is {v} centimetres tall and proud of every one.');
  t(1, 'fam', 58, c => { const f = first7(c.fx('land1'), e => e.fw > 0); return f ? { ...f, k: f.fw } : null; }, '{k} women in {pl}', 'They landed with everybody else, sleep in their own bunk and get the same boots.');
  t(0, 'ferry', 60, c => { const L = c.fx('land1'); return L.length ? { n: L.reduce((a, e) => a + e.n, 0), p: plural(L.length, 'platoon') } : null; }, '{n} new faces', 'The ferry brought {p} this week. By noon they all had the same shirt and the same question: when is lunch?');
  t(0, 'ferry', 57, c => { const f = first7(c.fx('land1')); return f || null; }, 'First night for {pl}', 'They landed with long hair and big suitcases. At ten the light went out. At eleven somebody laughed. Then all of them.');
}

/* ================= leaders ================= */
{ const t = (g, a, w, c, h, x) => pa('lead', g, a, w, c, h, x), F = (k, f) => c => first7(c.fx(k), f);
  t(1, 'handshake', 52, F('hire', s => s.r < 4 && !s.org), 'New here: {rk} {nm}', '{rar}, says the file. Good at {sk}, says the handshake. Welcome to the island.');
  t(1, 'brit', 94, F('hire', s => s.r === 4), 'A legend steps off the ferry', '{rk} {nm} works for us now. People like this come once in ten years. The sergeants asked for an autograph.');
  t(1, 'handshake', 72, F('hire', s => s.org), '{nm} comes home', 'Once a recruit of {org}. Now {rk}, with a whistle. "The beds are still hard", were the first words.');
  t(-1, 'home', 60, c => c.nosg.length ? { pl: c.nosg[0], k: c.nosg.length } : null, '{pl} has no sergeant', 'They get up when they wake up. Without a platoon sergeant they learn a quarter slower.');
  t(-1, 'g_square', 55, c => c.vac >= 2 ? { k: c.vac } : null, '{k} posts are empty', 'Sergeants and officers wanted. Come to headquarters and bring your own whistle.');
  t(1, 'diploma', 50, F('crs'), 'Back to the school desk', '{rk} {nm} sits in a classroom again: {c}. The recruits have offered to help with the homework.');
  t(1, 'grad75', 56, F('crsd'), '{rk} {nm} passed', 'Finished: {c}. A new sign on the shoulder, and a coffee for everybody.');
  t(1, 'grad75', 54, F('award'), 'A medal for {nm}', '{rk} {nm} was honoured by the General. The recruits clapped. Some even without orders.');
  t(0, 'leave', 46, F('fire', s => s.d > 5), 'Goodbye, {nm}', '{rk} {nm} has left the island. The chair in the office is still warm.');
  t(1, 'handshake', 37, c => c.top && c.top.r >= 1 ? c.sgv(c.top) : null, 'We are lucky to have {nm}', '{rk} {full}, {rar}. Speciality: {sk}. Other schools have tried to call. The line was busy.');
  t(0, 'g_square', 30, c => c.sgv(c.stf), 'Five questions for {rk} {nm}', 'Favourite food? "Hot." Favourite colour? "Green." Favourite recruit? "The quiet one." Holiday? "What is that?" Last word? "Move."');
  t(0, 'donor', 28, () => { const s = S.staff.find(e => e.nad); return s ? { rk: rankOf(s) } : null; }, '{rk} Nadia knows where it is', 'Your form, your pay, your other sock. If the General asks, she has already sent it.');
  t(1, 'march', 48, c => c.N && !c.vac && c.np >= 2 ? { k: c.np } : null, 'Every post is filled', 'All {k} platoons have their sergeants. You can hear it from the pier.');
  t(1, 'grad75', 64, F('coy'), '{c} is a company', 'Square, office, beds, showers: everything is there. Now it needs four platoons and a song.');
}

/* ================= building site ================= */
{ const t = (g, a, w, c, h, x) => pa('build', g, a, w, c, h, x), F = (k, f) => c => first7(c.fx(k), f), H = (y, f) => c => { const b = c.has(y); return b && (!f || f(b, c)) ? { L: b.L, F: b.F } : null; };
  t(1, 'sand', 53, F('built', b => !['bunk', 'wash', 'office', 'parade'].includes(b.t)), 'Open: the new {b}', 'The paint is still wet, and people already queue to see it. Please wipe your boots.');
  t(1, 'dig', 63, c => { const L = c.fx('built'); return L.length >= 3 ? { k: L.length, a: L[0].b, b: L[1].b } : null; }, '{k} new buildings in one week', 'Among them: {a} and {b}. The map in the hall is already wrong again.');
  t(1, 'home', 50, F('built', b => b.t === 'bunk'), 'A new bunk has its first night', 'The beds are hard, the roof is new, and the gecko moved in before the recruits.');
  t(1, 'water', 50, F('built', b => b.t === 'wash'), 'Finally: more showers', 'A new shower house is open. The cook says you can smell the difference.');
  t(1, 'dig', 47, F('up'), 'The {b} gets better', 'Level {l} is ready. It can do more now, and it needs more too.');
  t(1, 'o_press_ok', 82, F('hq'), 'Headquarters, level {l}', 'The General has a bigger desk and more papers to sign. New things can be built now.');
  t(1, 'village', 70, F('land'), 'New ground: {z}', 'The school is allowed to build there now. First somebody must talk to the snakes.');
  t(0, 'dig', 32, c => c.site.length ? { b: c.site[0].b, an: /^[aeiou]/.test(c.site[0].b) ? 'An' : 'A' } : null, 'Do not walk here', '{an} {b} is being built. The workers ask recruits to stop giving them orders.');
  t(1, 'g_square', 40, c => !c.nr.length && c.nb >= 8 ? { k: c.nb } : null, 'A road to everywhere', 'All {k} buildings can be reached with dry feet. Not every school can say that.');
  t(-1, 'march', 62, c => c.nr.length ? c.nr[0] : null, 'The road stops too early', 'You can see the {b} from the road. You cannot get there. Without a road it only works at half speed.');
  t(1, 'o_cash_ok', 35, c => c.nb >= 14 ? { k: c.nb } : null, '{k} buildings and counting', 'Last year this was grass. New recruits now get a map with their boots.');
  t(1, 'polder', 34, c => c.green >= 6 ? { k: c.green } : null, 'Green does us good', '{k} trees and bushes stand between our houses. In their shade the mood is better.');
  t(-1, 'heat', 40, c => c.nb >= 9 && !c.green ? { k: c.nb } : null, '{k} buildings, not one new tree', 'Nobody has planted anything yet. Trees close to the bunks lift the mood, says the doctor. The sun says nothing.');
  t(1, 'home', 31, H('bunk', b => b.F >= 3), '{F} floors up', 'Our tallest bunk has {F} floors. On top you get the best wind and the longest stairs.');
  t(1, 'slim', 39, H('pool'), 'Yes, we have a pool', 'It is real, it is wet, and it is not for floating. Training starts on time.');
  t(1, 'g_bay', 37, H('tower'), 'The view from the tower', 'You can see Changi from up there. Most people do not look.');
  t(1, 'screen', 37, H('sim'), 'Shooting without a bang', 'The simulator saves rounds, targets and the ears of the neighbours. And yes, it keeps a list of high scores.');
  t(1, 'drone', 37, H('lab'), 'Small machines, big eyes', 'In our drone lab recruits learn to fly without leaving the chair. The birds are not amused.');
  t(1, 'bic', 37, H('battle'), 'Loud, but only on purpose', 'The battle course is the hardest place on the island. Those who crawl through it walk differently afterwards.');
  t(1, 'city', 37, H('urban'), 'A town where nobody lives', 'Our training town has doors, stairs and windows, but no neighbours. Except when a platoon moves in.');
  t(1, 'slim', 34, H('gym'), 'Rain? We have a gym', 'Training no longer stops when it pours. Please put the weights back. All of them.');
  t(1, 's6_soc', 34, H('soc'), 'The low wall is still the hardest', 'Twelve obstacles, one clock. Everybody hates the low wall. Everybody goes back to it.');
  t(1, 'g_track', 30, H('track'), 'Round and round', 'The track has been measured again. It is not longer than last week, whatever {pl7} says.');
}

/* ================= daily life ================= */
{ const t = (g, a, w, c, h, x) => pa('life', g, a, w, c, h, x), Z = (k, f) => c => { const e = c.short.find(e => e.t === k); return e && (!f || f(e)) ? e : null; }, H = y => c => c.has(y) ? {} : null;
  t(-1, 'water', 64, Z('wash'), 'Soap, towel, patience', '{n} recruits have no place in the showers. The queue goes around the house. One more shower house would end it.');
  t(-1, 's6_dish', 64, Z('cook'), 'The last ones eat standing', 'There are {n} seats too few in the cookhouse. Some call it lunch. Others call it dinner.');
  t(-1, 'g_square', 58, c => c.short.find(e => e.t !== 'wash' && e.t !== 'cook') || null, 'No room at the {b}', '{n} recruits do not get their turn there. They stand beside it and give advice.');
  t(-1, 'home', 52, c => c.short.length >= 3 ? { a: c.short[0].b, b: c.short[1].b, k: c.short.length } : null, 'We are bursting', 'Too many people, too few places: {a}, {b} and more. {k} places are too small now.');
  t(1, 'g_cook', 40, c => c.N >= 120 && !c.short.length ? { N: c.N } : null, 'A place for everyone', '{N} recruits, and each has a bed, a shower and a seat at lunch. We checked.');
  t(0, 'ferry', 38, c => c.free >= 60 ? { k: c.free, day: c.nf ? c.nf.day : '' } : null, '{k} beds are free', r => r.day ? `The next recruits arrive on ${r.day}. Until then you can choose your side of the bed.` : 'Nobody is on the way yet. The pillows are very fresh.');
  t(1, 'home', 41, c => c.beds >= 240 && c.free === 0 ? { k: c.beds } : null, 'Full house', 'All {k} beds are taken. At night the whole camp breathes in step.');
  t(-1, 'leak', 65, c => c.pw < .97 || c.fx('dark').length ? {} : null, 'Lights out, at noon', 'The power station cannot feed all buildings. Some stand in the dark. A bigger one would help.');
  t(-1, 'water', 63, c => c.wt < .97 ? {} : null, 'The tap says no', 'There is not enough water for so many people. The doctor worries. The cook worries more.');
  t(1, 'talent', 46, c => c.N && c.mo >= 66 ? { v: c.mo } : null, 'People whistle while they march', 'Morale stands at {v} points. That is high. Do not ask why, just enjoy it.');
  t(-1, 'home', 57, c => { if (!c.N || c.mo >= 44) return null; const k = ['canteen', 'rec', 'quiet'].find(b => !c.has(b)); return { v: c.mo, x: k ? `A ${BLD[k].n.toLowerCase()} would help` : 'A free weekend would help' }; }, 'Long faces', 'Morale is down to {v} points. {x}, and so would a better dinner.');
  t(-1, 'sleep', 50, c => c.N && c.en < 48 ? { v: c.en } : null, 'We are tired', 'Energy: {v} points. The bugler plays more quietly now. He says it is out of respect.');
  t(1, 's_run', 36, c => c.N && c.en >= 78 ? { v: c.en } : null, 'Awake before the bugle', 'Energy: {v} points. Good beds, good food. The rooster has complained.');
  t(1, 'talent', 27, H('canteen'), 'Best place after six', 'The canteen sells noodles, cold drinks and the latest rumours. Only the first two cost money.');
  t(1, 'football', 27, H('rec'), 'The table tennis table needs a rest', 'It has been in use since the day it was put up. So has the argument about the last point.');
  t(1, 'home', 24, H('quiet'), 'A room where nobody shouts', 'In the quiet room you can pray, write or just sit. The sergeants whisper at the door.');
  t(1, 'g_square', 24, H('barber'), 'Short, shorter, done', 'Our barber needs ninety seconds for one head. Do not ask for a mirror.');
  t(1, 's6_hug', 30, H('visit'), 'Mothers with pots', 'In the visitor centre families sit together at last. The recruits hug. Then they look into the pot.');
  t(-1, 'night', 44, c => c.N >= 120 && !c.has('guard') ? { N: c.N } : null, 'Who watches the gate?', '{N} recruits sleep here, and there is no guardhouse. The monkeys know it.');
  t(0, 'march', 43, c => c.ng && c.ng.in > 0 && c.ng.in <= 14 ? c.ng : null, '{pl} counts the days', 'Graduation is on {day}. The boots shine already.');
  t(0, 'ferry', 45, c => c.nf && c.nf.in > 0 && c.nf.in <= 10 ? c.nf : null, 'The ferry comes on {day}', '{n} recruits are on the list. Sergeants, warm up your voices.');
  t(0, 'football', 40, c => c.duel(), '{pl} beats {p2}', '{v} points in {sj}, {g} more than the others. {p2} asks for a second match.');
}

/* ================= from the kitchen ================= */
{ const C = f => c => c.N && c.has('cook') && f(c.P, c) || null, t = (g, a, w, f, h, x) => pa('cook', g, a, w, C(f), h, x), N = k => c => c.N && c.has('cook') ? { k: Math.ceil(c.N / k), N: c.N } : null;
  t(1, 's6_dish', 33, P => plateOk() && {}, 'A plate as it should be', 'Rice, meat, vegetables, fruit: our food is balanced. Nobody wrote a letter about it. That is the highest praise.');
  t(1, 's6_dish', 32, P => P.meat >= 3 && { k: P.meat }, 'Meat again. And again', '{k} spoons on every plate. Nobody complains, except the scales in the medical room.');
  t(-1, 's6_dish', 43, P => !P.fruit && {}, 'Has anybody seen an apple?', 'There is no fruit on our plates. The doctor would like to know why.');
  t(-1, 's6_dish', 43, P => !P.veg && {}, 'Green is only the uniform', 'No vegetables on the plate, not one leaf. That makes people ill in the long run.');
  t(1, 's6_dish', 30, P => P.sweet >= 2 && {}, 'There is dessert', 'Something sweet, every day. The queue is straighter than on the square.');
  t(-1, 's6_dish', 38, P => P.rice >= 5 && { k: P.rice }, 'Rice with rice', '{k} spoons of it on every plate. Somebody has counted the grains. It was a long evening.');
  t(1, 'g_cook', 34, () => S.ingr === 2 && {}, 'Only the best goes into the pot', 'The cookhouse buys the best ingredients there are. Two sergeants have cancelled their leave.');
  t(-1, 's6_dish', 41, () => S.ingr === 0 && {}, 'Cheap is what it tastes like', 'The kitchen buys the cheapest goods. The soup has been named after a puddle.');
  pa('cook', 1, 'g_cook', 29, c => c.N && c.has('cook') ? { k: num(c.N * 21) } : null, '{k} meals in one week', 'That many plates left our kitchen in seven days. The big pot has asked for a medal.');
  pa('cook', 0, 's6_dish', 18, N(6), 'Recipe: chicken rice for {N}', 'Take {k} chickens, a bathtub of rice and three strong recruits. Stir with a paddle.');
  pa('cook', 0, 's6_dish', 18, N(8), 'Recipe: laksa for {N}', '{k} litres of coconut milk, and chilli until the cook cries. Then a little more.');
  pa('cook', 0, 's6_dish', 18, N(1.5), 'Recipe: kaya toast for {N}', '{k} loaves of bread, a bucket of kaya and two eggs each. Nobody talks for ten minutes.');
  pa('cook', 0, 's6_dish', 18, N(4), 'Recipe: green bean soup', 'For {N} people: {k} cups of beans, palm sugar, one night of patience. Good after a long march.');
  pa('cook', 0, 's6_dish', 18, N(5), 'Recipe: fried noodles for {N}', 'Heat the big wok until the monkeys leave. {k} cabbages, all the noodles, one brave cook.');
  pa('cook', 0, 'g_cook', 22, c => c.has('cook') && c.cook1() ? { nm: c.cook1() } : null, 'What is in the pot, {nm}?', '"Today\'s soup", says the cook. "And yesterday\'s courage."');
}

/* ================= health ================= */
{ const t = (g, a, w, c, h, x) => pa('med', g, a, w, c, h, x);
  t(-1, 'mc', 61, c => c.N && c.sick >= Math.max(4, c.N * .035) && c.has('med') ? { n: c.sick } : null, '{n} people are ill', 'The medical centre is busy. Wash your hands, drink water, and stop kissing the monkeys.');
  t(-1, 'mc', 66, c => c.N && c.sick >= Math.max(3, c.N * .025) && !c.has('med') ? { n: c.sick } : null, '{n} ill, and no doctor', 'There is no medical centre on the island. The cook gives everybody ginger tea. It is not enough.');
  t(1, 'slim', 42, c => c.N >= 60 && !c.sick && c.has('med') ? { N: c.N } : null, 'Nobody is ill', '{N} healthy recruits. The doctor plays chess against himself, and loses.');
  t(1, 'slim', 39, c => c.N >= 60 && !c.sick && !c.has('med') ? { N: c.N } : null, 'Not one cough', '{N} recruits, and all of them are healthy. It is the sea air, says the ferry captain.');
  t(-1, 'mc', 58, c => c.inj >= 3 ? { n: c.inj } : null, '{n} injured', 'Too fast, too tired, too far. Better places and more rest would keep them on their feet.');
  t(1, 'cross', 44, c => c.N && c.calm >= 14 ? { k: Math.min(99, c.calm) } : null, '{k} days without an accident', 'Nobody was hurt in training. Knock on wood. Not too hard.');
  t(-1, 'heat', 36, c => c.w('h') >= 2 ? { k: c.w('h') } : null, '{k} very hot days', 'The square burns through the soles. Water, shade, water. That is an order.');
}

/* ================= money ================= */
{ const t = (g, a, w, c, h, x) => pa('cash', g, a, w, c, h, x), P = f => c => c.slip && f(c.slip.g) ? { g: c.slip.g, net: k$(c.slip.net), gr: k$(c.slip.gross), m: MONL7[c.slip.m] } : null;
  t(1, 's6_minister', 56, P(g => g === 'S' || g === 'A'), '{m} gets the mark {g}', 'The Ministry is pleased and pays {gr}. After all bills {net} stay with the school.');
  t(0, 's6_minister', 45, P(g => g === 'B' || g === 'C'), 'A {g} for {m}', 'Not bad, says the Ministry, and pays {gr}. There is room for more.');
  t(-1, 's6_minister', 60, P(g => g === 'D'), 'The lowest mark for {m}', 'The Ministry pays {gr}, less than for any other mark. It wants to see better recruits.');
  t(-1, 'home', 59, () => S.cash >= 0 && S.cash < 6000 && !S.free ? { v: k$(S.cash) } : null, 'The last {v}', 'That is all that is left in the safe. The General switched off the light himself.');
  t(-1, 'home', 84, () => S.cash < 0 && !S.free ? { v: k$(-S.cash) } : null, 'We are in the red', 'The school owes {v}. Until that is paid nobody will build anything here.');
  t(1, 'sg50', 42, () => S.cash > 350000 && !S.free ? { v: k$(S.cash) } : null, 'Money sleeps badly', '{v} lie in the safe. Money cannot train anybody. A good building can.');
  t(-1, 's6_aid', 54, c => c.N && c.sd < 4 ? { k: c.sd } : null, r => r.k > 0 ? `Supplies for ${plural(r.k, 'day')}` : 'The store is empty', 'After that every sack of rice costs real money. The monkeys already know.');
  t(1, 'sand', 28, c => c.N && c.sd >= 30 ? { k: c.sd } : null, 'The store is full', 'Supplies for {k} days. The quartermaster sleeps in front of the door.');
  t(1, 'grad75', 35, () => S.wkj && S.wkj.n >= 8 ? { k: S.wkj.n } : null, '{k} missions in one week', 'The list on the board is getting shorter faster than Nadia can write it.');
}

/* ================= weather and the island ================= */
{ const t = (s, g, a, w, c, h, x) => pa(s, g, a, w, c, h, x);
  t('wx', 0, 'storm', 26, c => c.w('r') >= 3 ? { k: c.w('r') } : null, 'It rained on {k} days', 'The socks are wet, the frogs are happy. Hang up your boots with the opening down.');
  t('wx', 0, 'storm', 27, c => c.w('t') >= 1 ? {} : null, 'Thunder over the pier', 'Everybody down, away from trees. The rifle is made of metal, in case you forgot.');
  t('wx', 0, 'haze', 40, c => c.w('z') >= 1 ? {} : null, 'We cannot see the pier', 'Smoke from far away lies over the island. Stay inside when you can. The sun is orange today.');
  t('wx', 0, 'coast', 22, c => c.w('s') >= 4 ? { k: c.w('s') } : null, 'Sun on {k} of seven days', 'Good for the washing. Less good for noses. The store has hats.');
  t('wx', 1, 'slim', 20, c => c.w('c') >= 3 ? {} : null, 'Clouds, thank you', 'It was cooler than usual. People were seen running without being told.');
  t('isl', 0, 'dig', 47, c => first7(c.fx('fnd'), f => f.nw), 'Found on our island', '{n}. {t}');
  t('isl', 0, 'g_jungle', 33, c => { const f = first7(c.fx('fnd')); return f && f.got >= 5 ? f : null; }, 'The island album: {got} of {all}', 'The last one was {nl}. Who finds the others? Keep your eyes open on the way to lunch.');
  t('isl', 0, 'hornbill', 19, c => c.N ? {} : null, 'Our loudest neighbours', 'A pair of hornbills has been seen above the camp. They stay together all their life. They also start at six.');
  t('isl', 0, 'monkey', 19, c => c.has('cook') ? {} : null, 'Who feeds the monkeys?', 'Nobody, please. They have learned the hour of lunch. Next they will learn the menu.');
  t('isl', 0, 'boar', 19, c => c.N ? {} : null, 'Wild boar has right of way', 'If you meet one at night: stand still, lights low, let it pass. It does not know your rank.');
  t('isl', 0, 'village', 30, c => c.y < 1987 && c.N ? {} : null, 'Fish from the south shore', 'The people of the village sold their catch at our pier. The cook bought everything, also the basket.');
  t('isl', 0, 'village', 71, c => c.y === 1987 ? {} : null, 'The last village people leave', 'After many generations the island belongs to the soldiers alone. Look after the fruit trees, they said.');
  t('isl', 0, 'eleph', 71, c => c.y === 1990 && c.d.m >= 4 && c.d.m <= 6 ? {} : null, 'Elephants!', 'Three of them have been seen on Tekong. They swam over from Johor. Do not try to salute.');
  t('isl', 0, 'coast', 18, c => c.N ? {} : null, 'Low tide, long shoes', 'The mud at the shore is deeper than it looks. Ask the three people who went there barefoot.');
  t('isl', 0, 'polder', 32, c => c.y >= 2019 ? {} : null, 'Land that was sea', 'At the north-west shore a dyke keeps the water out. Our island grows. Bring a map from this year.');
}

/* ================= what happened: the stories of the week and how they ended ================= */
{ const t = (g, a, w, f, h, x) => pa('ev', g, a, w, c => first7(c.fx('inc'), f), h, x), G = e => e.g > 0, B = e => e.g < 0;
  t(1, 'fam', 58, G, '{n}: it ended well', 'The General decided: {c}. In the evening everybody could laugh about it.');
  t(1, 'talent', 57, G, 'The talk of the camp', '{n}. The answer of headquarters was short: "{C}." Most people think that was right.');
  t(-1, 'home', 58, B, '{n}: hard feelings', '"{C}", said the General. Not everybody agrees. It was very quiet at dinner.');
  t(-1, 'g_square', 57, B, 'No more jokes about it', '{n}. The decision: {c}. The sergeants say it had to be done.');
  t(0, 'g_square', 55, () => 1, 'We asked about it: {n}', 'Headquarters says: "{C}." More it does not want to say.');
  t(0, 'letter', 55, e => e.nm, 'And {nm}?', 'You remember: {nl}. The General chose: {c}. {nm} of {pl} has written home about it. Three pages.');
  pa('ev', 1, 'relief', 61, c => first7(c.fx('news')), 'The island answers the city', '"{n}": the whole city talked about it. Our answer: {c}.');
  pa('ev', 0, 's6_minister', 60, c => first7(c.fx('news')), 'What we did about it', 'The headline was "{n}". Headquarters did not wait long: {c}.');
  pa('ev', 1, 's6_minister', 74, c => first7(c.fx('vip'), v => v.ok), 'High visit: {n}', 'Came, saw, and stayed for a second cup of tea. The school made a very good impression.');
  pa('ev', -1, 's6_minister', 74, c => first7(c.fx('vip'), v => !v.ok), '{n} left early', 'The visit did not go as planned. The tea was good, the show was not.');
}

/* ================= dates ================= */
{ const near = (m, d, n = 7) => c => { const k = dayOf(c.d.y, m + 1, d) - S.day; return k >= 0 && k <= n ? { in: k, age: c.d.y - 1965, sch: c.d.y - 1967 } : null; }, t = (g, a, w, c, h, x) => pa('date', g, a, w, c, h, x);
  t(1, 'float', 62, near(7, 9), 'National Day is coming', 'On 9 August Singapore is {age} years old. Flags out, windows clean, voices ready.');
  t(1, 'brit', 60, c => c.y >= 1969 ? near(6, 1)(c) : null, '1 July is SAF Day', 'Soldiers all over the country renew their pledge. We do it too, before breakfast.');
  t(1, 'grad75', 61, c => c.y > 1967 ? near(6, 17)(c) : null, r => `The school turns ${r.sch}`, 'The first recruits landed on 17 July 1967. They had fewer beds and more mosquitoes.');
  t(0, 'sand', 59, c => c.y >= 1984 ? near(1, 15)(c) : null, 'Total Defence Day', 'On 15 February everybody practises for the bad day. That day dinner is cold, on purpose.');
  t(1, 's6_hug', 55, near(11, 25), 'Christmas on the island', 'Somebody has put a red cap on the anchor at the pier. Nobody knows who. Leave it there.');
  t(1, 'sg50', 56, c => near(0, 1)(c) || (c.d.m === 11 && c.d.d >= 26 ? { in: 32 - c.d.d } : null), 'A new year begins', 'New calendar, same bugle. The General wishes everybody dry socks and straight shots.');
  t(0, 'ns67', 50, c => c.y === 1967 ? {} : null, 'The first of many', 'This year the first nine hundred young men were called up for national service. Everybody after us will count from here.');
}

/* ================= letters ================= */
{ const t = (n, c, h, x) => pa('let', 0, 's_letter', 14, c || (c2 => c2.any('l' + n)), h, x), A = (n, f) => c => f(c) ? c.any('l' + n) : null;
  t(1, 0, '"Why half past five?"', 'asks {nm}, {pl}. Because at that hour the sun is still polite, answers the Sergeant Major.');
  t(2, 0, '"Who ate my biscuits?"', 'asks {nm}, {pl}. The one with crumbs on the collar. Look around at roll call.');
  t(3, 0, '"My left boot is bigger than the right one"', 'writes {nm} of {pl}. Your left foot is, too. We have looked.');
  t(4, 0, '"Is it true that the well has a voice?"', '{nm}, {pl}. No. But it does listen.');
  t(5, A(5, c => c.has('cook')), '"Can we have noodles every day?"', '{nm}, {pl}. We asked the cook. He is still laughing.');
  t(6, 0, '"How do I iron without an iron?"', '{nm}, {pl}: put the shirt under the mattress and sleep very straight.');
  t(7, A(7, c => !c.has('canteen')), '"Will there be a canteen one day?"', '{nm}, {pl}. The General has read your letter. He is thinking about it.');
  t(8, A(8, c => !c.has('rec')), '"There is nothing to do in the evening"', 'writes {nm} of {pl}. A recreation room would be nice. Until then: chess with stones.');
  t(9, A(9, c => c.has('wash')), '"Why is the water always cold?"', '{nm}, {pl}. It is not cold. It is honest.');
  t(10, 0, '"Does the sergeant ever sleep?"', '{nm}, {pl}. Once. In 1967. He did not like it.');
  t(11, 0, '"My mother says I am taller"', 'writes {nm} of {pl}. You are not. You stand up straight now.');
  t(12, A(12, c => c.green < 4), '"Could we have more trees?"', '{nm}, {pl}. A good question. Shade costs little and makes everybody friendlier.');
  t(13, 0, '"Thank you"', '{nm} of {pl} wrote only this one word. We print it anyway.');
}

/* ================= small ads ================= */
{ const t = (n, f, h, x) => pa('ad', 0, 'boots', 12, c => c.N && (!f || f(c)) ? c.any('a' + n) : null, h, x);
  t(1, 0, 'Lost: one left sock', 'Green, with a story. Please hand it to {nm}, {pl}. The right one is lonely.');
  t(2, 0, 'Swap: curry for chocolate', 'One pack of chicken curry against one bar of chocolate. No questions. {nm}, {pl}.');
  t(3, 0, 'Found: half a map', 'It shows the way there, but not the way back. Ask {nm}, {pl}.');
  t(4, 0, 'For sale: guitar, five strings', 'The sixth is at the pier. {nm}, {pl}, after nine, quietly.');
  t(5, 0, 'Wanted: a quiet neighbour', '{nm} of {pl} would like to change beds. The one on the left talks in his sleep. About food.');
  t(6, 0, 'Lost: my temper', 'Yesterday, behind the bunk. If you find it, please do not bring it back. {nm}, {pl}.');
  t(7, 0, 'Lessons: how to fold a shirt', 'Ten seconds, four corners. {nm} of {pl} shows you for two biscuits.');
  t(8, 0, 'Found: one front tooth', 'It says it belongs to {pl}. {nm} keeps it in a matchbox.');
  t(9, 0, 'Looking for: the person who whistles', 'Every night at eleven. Always the same song. We only want the second verse. {nm}, {pl}.');
}

/* ================= the Sergeant Major says ================= */
for (const [h, x] of [['"Early is on time"', 'On time is late. Late is a story you tell to the mop.'], ['"Slow is smooth"', 'And smooth is fast. Say it while you clean the rifle.'], ['"A dry sock is worth a medal"', 'Always carry two. The third one is for the friend who did not listen.'], ['"The mirror does not lie"', 'It also does not shave you. Do both before six.'], ['"Nobody marches alone"', 'If the one beside you gets slower, look at his pack, not at your watch.'], ['"The map is right"', 'If the map and the ground do not agree, turn the map.'], ['"Silence is a skill"', 'You practise it best in the last row.'], ['"Mud washes off"', 'Giving up does not.'], ['"Drink before you are thirsty"', 'When you feel it, it is already too late. Half a litre. Now.'], ['"Look after your feet"', 'They were with you before the army and will be with you after it.']]) pa('say', 0, 'grad75', 13, c => c.N ? {} : null, h, x);
const MONL7 = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------- the newspaper office ---------- */
const Paper = {
  st() { return S.pap = S.pap || { n: 0, told: [], L: [], un: 0 }; },
  /* all articles that are true now */
  open(extra) {
    const c = pctx(extra), st = this.st(), told = st.told, L = []; P7.forEach((a, i) => { let r = null; try { r = a.c(c); } catch (e) { r = null; } if (!r) return; const k = told.lastIndexOf(i), age = k < 0 ? 99 : told.length - k; L.push({ i, a, r, w: a.w + (age < 45 ? -34 - (45 - age) : age < 90 ? -9 : 0) + Math.random() * 11 }); }); this.c = c; return L.sort((a, b) => b.w - a.w);
  },
  /* print it: one big story, the pride of the week, one more view, one short piece */
  make(extra) {
    if (!S || S.demo) return null; const L = this.open(extra), st = this.st(), c = this.c, out = [], sec = new Set(), take = f => { const e = L.find(x => !out.includes(x) && !sec.has(x.a.s) && f(x)); if (e) { out.push(e); sec.add(e.a.s); } return e; }, news = x => !['let', 'ad', 'say'].includes(x.a.s);
    if (extra) { if (!take(x => x.a.s === 'post' && x.a.w >= 90) && !take(x => x.a.w >= 72 && (x.a.s === 'ev' || x.a.s === 'lead'))) return null; } else { const l = take(news); if (!l) return null; take(x => x.a.s === 'top'); if (c.N) { const g = l.a.g; take(x => news(x) && x.a.g === (g > 0 ? -1 : 1) && x.a.w >= 38) || take(news); } take(x => !news(x)); if (out.length < 4) take(news); }
    const A = out.map(e => { const r = { ...e.r }; if (r.job) r.jobp = /son$/.test(r.job) ? `is a ${r.job}` : `was a ${r.job} before`; if (e.r.fem !== undefined || r.his) r.His7 = r.his ? r.his.charAt(0).toUpperCase() + r.his.slice(1) : 'His'; r.he7 = r.He ? r.He.toLowerCase() : 'he'; r.pl7 = c.L.length ? clsName(c.L[S.day % c.L.length]) : 'anybody'; const f = x => { const s = fill7(x, r, c).replace(/([.!?:]"? )([a-z])/g, (m, a, b) => a[0] === ':' ? m : a + b.toUpperCase()); return s.charAt(0).toUpperCase() + s.slice(1); }; const t = f(e.a.t); return { s: e.a.s, g: e.a.g, a: e.r.a7 || e.a.a, h: f(e.a.h), t: /^asks |^writes /.test(fill7(e.a.t, r, c)) ? fill7(e.a.t, r, c) : t, f: r.face !== undefined && r.face >= 0 && ['ppl', 'lead', 'top', 'grad', 'test'].includes(e.a.s) ? r.face : -1, n: r.nm || '' }; });
    st.n++; st.told.push(...out.map(e => e.i)); if (st.told.length > 200) st.told.splice(0, 60); const v = STATS.map(k => c.N ? Math.round(c.st.find(e => e[0] === k)[1]) : 0), p = { n: st.n, d: S.day, x: extra ? 1 : 0, A, v, o: st.v || null, N: c.N }; if (!extra) st.v = c.N ? v : null; st.L.push(p); if (st.L.length > 16) st.L.shift(); st.un = 1;
    const g = A[0].g; p.fx = !c.N || !g ? null : g > 0 ? { mood: 2 } : { mood: -1, disc: .5 }; if (p.fx) fxAll(p.fx); return p;
  },
  html(p) {
    const A = p.A, art = (a, i) => `<article class="${i ? 'sm7' : 'ld7'}">${i ? '' : pic7(a.a, { x: a.f >= 0 ? { w: { face: a.f, nm: a.n || ' ', cn: a.n || ' ' } } : null })}<span class="se7 ${a.g > 0 ? 'gd' : a.g < 0 ? 'bd' : ''}">${PSEC[a.s]}</span><h3>${esc(a.h)}</h3><p>${esc(a.t)}</p></article>`;
    const bars = p.N ? `<div class="st7">${STATS.map((k, i) => { const d = p.o ? p.v[i] - p.o[i] : 0; return `<span data-tip="s:${k}">${pic(SN[k][1])}<b>${p.v[i]}</b>${d ? `<em class="${d > 0 ? 'gd1' : 'bd1'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</em>` : ''}</span>`; }).join('')}</div>` : '';
    return `<div class="pap7 ${p.x ? 'ex7' : ''}"><header><b>The Island Times</b><span>${p.x ? 'Extra' : `No. ${p.n}`}</span><i>${dstr(p.d, 1)}</i></header><div class="co7 ${A.length < 2 ? 'one7' : ''}">${art(A[0], 0)}${A.length > 1 ? `<div class="sd7">${A.slice(1).map((a, i) => art(a, i + 1)).join('')}</div>` : ''}</div>${bars ? `<footer><small>Our school this week</small>${bars}</footer>` : ''}</div>`;
  },
  show(p) { return new Promise(res => { p = p || this.st().L.slice(-1)[0]; if (!p) return res(); this.st().un = 0; UI.modal(`${this.html(p)}<button class="btn sun wide" data-a="paperx">${pic('check')}Read${p.fx ? `<span class="fx">${fxH(p.fx)}</span>` : ''}</button>`, 'papm7'); Sfx.play('page'); this.res = () => { this.res = null; UI.unmodal(); res(); }; }); },
  /* the shelf with the old ones */
  shelf() { const L = this.st().L.slice().reverse(); return L.length ? `<div class="old7">${L.map((p, i) => `<button class="oi7 tap ${p.x ? 'ex7' : ''}" data-a="paper" data-v="${p.n}"><i class="oa7">${pic7(p.A[0].a)}</i><span><small>${p.x ? 'Extra, ' : ''}${dstr(p.d, 1)}</small><b>${esc(p.A[0].h)}</b></span>${!i && this.st().un ? '<u class="rd7"></u>' : ''}${pic('right')}</button>`).join('')}</div>` : `<p class="note">The first paper comes on Sunday morning.</p>`; },
  /* the newest paper lies on the desk, never two at once */
  post(p, h) { const e = e6(); e.td = e.td.filter(t => t.k !== 'pap'); Ev6.add('pap', p.n, h); },
  /* early in the day: is there something to print? */
  morning() {
    if (!S || S.demo) return; const st = this.st(), f = (S.pf || []).filter(e => e[0] >= S.day - 1 && (e[1] === 'met' || e[1] === 'mis' || e[1] === 'vip' && e[2].top || e[1] === 'hire' && e[2].r === 4) && e[2].x7 !== 1), sun = dateOf(S.day).wd === 6; if (f.length && !sun) { const p = this.make(1); for (const e of f) e[2].x7 = 1; if (p) { this.post(p, 7.05); warm7(p.A[0].a); } return; } if (sun && S.flags.first && S.day - S.flags.first >= 5 && st.last !== S.day) { st.last = S.day; const p = this.make(0); for (const e of f) e[2].x7 = 1; if (p) { this.post(p, 7.4); warm7(p.A[0].a); } }
  }
};
A.paperx = () => { if (Paper.res) { Sfx.play('tap'); Paper.res(); } };
A.paper = v => { const p = Paper.st().L.find(e => e.n === +v); if (!p) return; Paper.show(p).then(() => UI.refresh && UI.refresh()); };
on('phase', k => { if (k === 'up') Paper.morning(); });
/* stories that stay private: nobody reads about them at breakfast */
const PRIV7 = new Set(['father', 'homesick', 'letter', 'letters5', 'quietone', 'cannotswim', 'child', 'thread', 'theft', 'donor']);
on('incend', (e, x, c, ex) => { if (PRIV7.has(e.id)) return; const C = she6(c[0], e, x), own = /x\.nm/.test(e.t.toString()); fact7('inc', { n: e.n, nl: e.n.charAt(0).toLowerCase() + e.n.slice(1), C, c: C.charAt(0).toLowerCase() + C.slice(1), g: ex === 'happy' ? 1 : ex === 'ok' ? 0 : -1, nm: own ? x.nm : '', pl: clsName(x.q) }); });
