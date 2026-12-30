'use strict';
/* ---------- Version 9.2: a very big school. One more company for every complete school, test days spread over the week,
   and, if you like, one big batch for the whole island ---------- */

/* ---- at the highest headquarters level every complete school may run one more company ---- */
function coyLim(L = hqL()) { return HQ[L - 1].coy + (L >= 8 && S.schf ? S.schf.length : 0); }

/* ---- when many companies train at once they cannot all have the same test on the same morning. A third of them is a little earlier,
   a third a little later; field camp is a whole week earlier or later. q.ts: 0 as always, 1 later, 2 earlier ---- */
const TS92 = [0, 1, -1];
/* the week of field camp, and what stood in that week moves to the week that became free */
const fldW92 = q => Math.round(q.weeks * .72) - 1 + TS92[q.ts || 0], swW92 = (q, w) => { const a = Math.round(q.weeks * .72) - 1, f = fldW92(q); return w === f ? a : w === a ? f : w; };
const TST92 = { fit: q => [swW92(q, Math.round(q.weeks * .34) - 1), 3 + TS92[q.ts]], aim: q => [swW92(q, Math.round(q.weeks * .58) - 1), 3 + TS92[q.ts]], fit2: q => [q.weeks - 2, 2 - q.ts], aim2: q => [q.weeks - 2, 4 - q.ts], march: q => [q.weeks - 1, 2] };
{ const T0 = testDay; testDay = function (q, day = S.day) { if (!q.ts) return T0(q, day); const w = Math.floor((day - q.mon) / 7), wd = (day - q.mon) % 7; if (w === fldW92(q)) return wd < 5 ? 'field' : ''; for (const k in TST92) { const [a, b] = TST92[k](q); if (w === a && wd === b) return k.replace('2', ''); } return ''; }; }
{ const M0 = msDay; msDay = function (q, m) { if (!q.ts || m.id === 'oath' || m.id === 'pop') return M0(q, m); if (m.test) { const [w, d] = m.test === 'field' ? [fldW92(q), 0] : TST92[m.test](q); return q.mon + w * 7 + d; } const n = M0(q, m) - q.mon, w = swW92(q, Math.floor(n / 7)); let d = clamp(n % 7 + TS92[q.ts], 0, 4); for (let k = 0; k < 4 && testDay(q, q.mon + w * 7 + d); k++) d = (d + 1) % 5; return q.mon + w * 7 + d; }; }
/* the live-fire evening: half a company tonight, the other half tomorrow */
{ const M0 = msDay; msDay = function (q, m) { const d = M0(q, m); return m.id === 'bic' && q.ts !== undefined && q.p > 2 ? d + 1 : d; }; }
{ const P0 = newPlt; newPlt = function (c, ...a) { const q = P0(c, ...a); if (q && !S.demo && RT.coys.filter(e => e.ok).length >= 6) q.ts = (c.i || 0) % 3; return q; }; }

/* ---- one big batch: everybody comes on one day and everybody graduates on one day ---- */
const big92 = () => !!(S.big1 && hqL() >= 8);
{ const P0 = planCoys; planCoys = function () {
  if (!big92()) return P0(); const N = S.nx = S.nx || {}, C = RT.coys.filter(canHost); for (const k in N) if (!C.some(c => c.id === +k)) delete N[k]; if (!C.length) return N;
  const d = nextDay(Math.max(S.bigd || 0, ...C.map(freeOn)), isIntake); for (const c of C) { const e = N[c.id] || (N[c.id] = { sp: '', more: 0 }); e.d = d; e.p = clamp(c.plts, 1, 4); e.fx = 1; e.more = 0; e.sp = ''; } return N; }; }
{ const P0 = postpone; postpone = function (day) { if (!big92()) return P0(day); S.bigd = nextDay(day + 1, isIntake); S.mo.x = clamp((S.mo.x || 0) - 3, -14, 14); RT.ferry = nextFerry(); return S.bigd; }; }

/* ---- a big island has one tower and one climbing wall, not one for each company. Companies close by train there; the others do something else,
   and nobody calls that a shortage. Lessons in the evening are spread over the week ---- */
const isBig92 = () => RT.coys.length >= 6, SOFT92 = new Set(['visit', 'garden', 'navi', 'spar', 'sports', 'swim', 'climb', 'seas', 'tower']), FAR92 = 72;
const nigh92 = (c, a) => { const m = RT.ng92 && RT.ng92.v === RT.v ? RT.ng92 : RT.ng92 = { v: RT.v, m: new Map() }, k = c.id + a; let r = m.m.get(k); if (r === undefined) m.m.set(k, r = !c.sq || S.blds.some(b => b.b >= 1 && ACT[a].at.includes(b.t) && Math.hypot(b.cx - c.sq.cx, b.cz - c.sq.cz) < FAR92)); return r; };
{ const W0 = weekCell; weekCell = function (c, ...r) { let a = W0(c, ...r), n = 0; if (c && isBig92()) while (SOFT92.has(a) && !nigh92(c, a) && INSTEAD[a] && n++ < 4) a = INSTEAD[a]; return a; }; }
const EV92 = [null, ['class', 'admin', 'free', 'class', 'free', 'free'], ['admin', 'free', 'class', 'free', 'free', 'class']];
{ const P0 = planFor; planFor = function (q, day = S.day) { const P = P0(q, day); if (!q.ts || P.first || P.last || P.test || P.away || P.sun || P.dep || P.a1 === 'home' || day - q.d0 < 2 || !['free', 'class', 'admin'].includes(P.ev)) return P; const wd = (day - q.mon) % 7, e = EV92[q.ts][wd]; return e && e !== P.ev ? { ...P, ev: e === 'class' && !hasFor('class') ? 'admin' : e } : P; }; }

/* ---- how green the island is, seen from above. The numbers were measured from straight above: how much of each plot is roof, stone or water ---- */
const CV92 = { hq: .47, parade: .92, bunk: .96, wash: .78, office: .78, cook: .80, canteen: .80, med: .80, barber: .91, rec: .80, quiet: .66, visit: .93, store: .96, arm: 1, power: .90, water: .90, guard: .98, db: 1, fit: .88, track: .47, gym: .82, soc: .90, climb: .86, seas: .94, pool: .96, class: .82, range: .42, grenade: .80, field: .45, tower: .87, sim: .95, lab: .92, battle: .85, urban: .92, lib: .80, combat: .83, band: .84, mus: .84, motor: .90, kennel: .52, radio: .90, helip: .89, farm: .31, cine: .90, nav: .11, hall: .89, olym: .90, stad: .66 },
  /* the green years: planted roofs, lawns instead of tarmac and beaten earth */ CG92 = { hq: .34, parade: .17, bunk: .14, wash: .52, office: .54, cook: .52, canteen: .74, med: .66, rec: .60, quiet: .54, power: .85, fit: .36, gym: .62, soc: .30, climb: .31, class: .62, grenade: .40, field: .15, tower: .55, battle: .27, lib: .60, cine: .23 };
const Green92 = {
  k: '', v: 100, land: 0,
  /* the share of the land that is not built on. Trees that hang over a road hide it */
  get() {
    const k = `${RT.v}|${RT.tv || 0}|${S.blds.length}|${S.roads.length}|${yr() >= 2030 ? 1 : 0}`; if (this.k === k) return this.v; this.k = k; if (!this.land) for (let i = 0; i < MAP * MAP; i++) if (W.zone[i] !== 255) this.land++; const gy = yr() >= 2030; let a = 0; for (const b of S.blds) { if (BLD[b.t].cat === 'green' || b.t === 'jetty') continue; const c = gy && CG92[b.t] !== undefined ? CG92[b.t] : CV92[b.t] === undefined ? .9 : CV92[b.t]; a += (b.w || 0) * (b.d || 0) * c; }
    const cov = new Uint8Array(MAP * MAP); for (const t of W.trees) { if (t.cut || t.t === 'rock') continue; const x = t.x | 0, z = t.z | 0, r = 1; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Z = z + j; if (X >= 0 && Z >= 0 && X < MAP && Z < MAP && Math.hypot(X + .5 - t.x, Z + .5 - t.z) < .95 * (t.s || 1)) cov[Z * MAP + X] = 1; } }
    for (const [q] of S.roads) if (!cov[q]) a++; return this.v = Math.round((1 - a / Math.max(1, this.land)) * 1000) / 10;
  }
};

/* ---- the choice between many small batches and one big one, at the ferry ---- */
const coysNm = L => L.length > 3 ? `${L.length} companies` : L.map(i => coyOf(i)).filter(Boolean).map(c => c.name).join(' and ');
A.big92 = v => { S.big1 = +v ? 1 : 0; S.nx = {}; S.bigd = 0; RT.ferry = nextFerry(); Sfx.play('tap'); UI.hudH = {}; UI.hud(); UI.draw(true); };
const bigH92 = () => hqL() < 8 || !S.flags.first ? '' : `<h3>Batches</h3><div class="opt b92"><button class="${S.big1 ? '' : 'on'}" data-a="big92" data-v="0">${pic('flag')}<span>Company by company</span></button><button class="${S.big1 ? 'on' : ''}" data-a="big92" data-v="1">${pic('people')}<span>The whole island at once</span></button></div>`;

/* ---- a very big school is put together bit by bit behind a bar, so that the page never stands still ---- */
const Warm92 = {
  on: 0, done: Promise.resolve(),
  start(slot) {
    const seen = new Set(), L = S.blds.filter(b => { const k = MOD.key(b); if (seen.has(k) || MOD.cache.has(k)) return false; seen.add(k); return true; }); if (L.length < 70) return; this.on = 1;
    this.done = (async () => {
      try { UI.modal(`<h2 class="om95">One moment</h2><p class="lead">${slot === 'demo' ? 'The ferry brings you to a finished island.' : 'Your island is getting ready.'}</p><div class="wm92"><i></i></div>`); const bar = $('.wm92 i'); let t = performance.now();
        for (let i = 0; i < L.length; i++) { MOD.of(L[i]); if (performance.now() - t < 40) continue; if (bar) bar.style.width = Math.round((i + 1) / L.length * 100) + '%'; await new Promise(r => setTimeout(r, 8)); t = performance.now(); if (Main.mode !== 'play') break; } } catch (e) { console.warn('warm', e); }
      UI.unmodal(); this.on = 0; Main.last = performance.now();
    })();
  }
};

/* ---- a finished island to look at. It has a place of its own; the player's school is not touched ---- */
const Demo92 = {
  load() { return window.DEMO92 ? Promise.resolve(window.DEMO92) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/demo92.js?v=951'; s.onload = () => window.DEMO92 ? ok(window.DEMO92) : no(new Error('empty')); s.onerror = () => no(new Error('not found')); document.head.append(s); }); },
  async start() {
    if (this.busy) return; this.busy = 1; UI.modal(`<h2 class="om95">One moment</h2><p class="lead">The ferry brings you to a finished island.</p>`);
    try { const t = await this.load(), o = JSON.parse(t); o.at = Date.now(); Main.write('demo', JSON.stringify(o)); await new Promise(r => setTimeout(r, 50)); /* the window is on the screen before the work begins */ Main.enter('demo'); await Warm92.done; this.hello(); } catch (e) { console.warn('demo island', e); UI.unmodal(); UI.modal(`<h2>The island did not load</h2><p class="lead">Try again in a moment.</p><button class="btn sun wide" data-a="unmodal">${pic('check')}Good</button>`); } this.busy = 0;
  },
  /* first the whole island from above with its six schools, then down to the square of the headquarters */
  async hello() {
    const n = nIn(), g = Math.round(Green92.get()); Main.speed = 0; Object.assign(Scene.cam, { x: 170, z: 246, tx: 170, tz: 246, half: 46, thalf: 40 }); View.wide(1); await Talk.say({ who: 'nadia', ex: 'happy', t: `This is what our island can become, General. Six schools, ${num(n)} recruits, and ${g}% of it is green.` });
    if (!S || Main.slot !== 'demo') return; if (Scene.cam.map) View.wide(0); await Talk.say({ who: 'nadia', ex: 'ok', t: `They all graduate together ${trainQ()[0] ? dueD(lastDay(trainQ()[0])) : 'soon'}. Look around. Your own school is safe.` });
  }
};
A.demo92 = () => { if (Main.info('demo')) UI.modal(`<button class="x" data-a="unmodal" aria-label="Close">${pic('close')}</button><h2>Demo island</h2><p class="lead">Six schools and 3,000 recruits in the year 2035.</p><div class="r2"><button class="btn paper" data-a="demo92n">${pic('rotate')}From the start</button><button class="btn sun" data-a="demo92c">${pic('play')}Go on</button></div>`); else Demo92.start(); };
A.demo92n = () => { UI.unmodal(); Demo92.start(); }; A.demo92c = () => { UI.unmodal(); Main.enter('demo'); };

/* ---- three thousand at once: one line in the diary instead of fifty, one film with the best company, one report for the whole island ---- */
const Bulk92 = { n: 0, k: '' };
{ const P0 = past7; past7 = function (ic, t, ...a) { if (Bulk92.n && (ic === 'boat' || ic === 'cap')) return; return P0(ic, t, ...a); }; const N0 = note; note = function (ic, t, ...a) { if (Bulk92.n && (ic === 'boat' || ic === 'cap')) return; return N0(ic, t, ...a); }; }
const bulkRun92 = (n, k, f, end) => { if (n <= 8 || S.demo) return f(); Bulk92.n = n; Bulk92.k = k; try { return f(); } finally { Bulk92.n = 0; end(); } };
{ const F0 = ferryDay; ferryDay = function () { const f = RT.ferry, L = f && f.day === S.day ? f.L : [], n = L.length; return bulkRun92(n, 'in', () => F0(), () => { const t = `${num(nIn())} recruits on the island, ${plural(new Set(L.map(e => e[0])).size, 'company', 'companies')}`; past7('boat', t, 'go'); note('boat', t, 'good'); }); }; }
{ const H0 = phase; phase = function (k) { if (k !== 'lu') return H0(k); const Q = S.cls.filter(q => q.st === 'pop'), n = Q.length, a = Show.last.length; return bulkRun92(n, 'out', () => H0(k), () => { const R = Show.film ? Show.last : Show.last.splice(a); if (!R.length) return; const r = merge92(R)[0], t = `${num(r.n)} recruits graduated: ${gradeOf(r.avg)}, score ${r.avg.toFixed(0)}`; past7('cap', t, 'ok'); note('cap', t, 'good'); if (Show.film) return; Show.last.push(r); if (Main.mode === 'play' && !Main.sk) UI.card(`${pic('cap')}<span><b>${num(r.n)} recruits graduated</b><small>${gradeB(gradeOf(r.avg), 's')} Score ${r.avg.toFixed(0)}, ${num(r.g.S)} with S</small></span><button class="btn sun sm" data-a="repopen" data-v="${Show.last.length - 1}">Report</button>`, 14); }); }; }
/* the best company stands for all in the film */
const popT92 = (L, all) => all ? `Graduation of ${num(all.reduce((a, q) => a + q.n, 0))} recruits` : `Graduation: ${L.map(clsName).join(', ')}`;
{ const P0 = Show.pop; Show.pop = function (L) { if (L.length <= 8) { this.all92 = null; return P0.call(this, L); } const G = new Map(); for (const q of L) { if (!G.has(q.coy)) G.set(q.coy, []); G.get(q.coy).push(q); } const av = Q => Q.reduce((a, q) => a + classAvg(q), 0) / Q.length, best = [...G.values()].filter(Q => Q.length > 3).sort((a, b) => av(b) - av(a))[0] || L.slice(0, 4); this.all92 = L; Prof.seen.pop = Math.min(1, Prof.seen.pop || 0); return P0.call(this, best); }; }

/* what the headquarters says about the island as a whole */
const isl92 = () => { const g = Green92.get(), f = (S.schf || []).length, L = [prt('ok', 'palm', `${g.toFixed(0)}% green`, 'Trees, grass and gardens, seen from above')]; if (hqL() >= 8) L.unshift(prt('ok', 'flag', `Room for ${plural(coyLim(), 'company', 'companies')}`, f ? `7, and one more for each complete school: ${f}` : 'One more for every complete school')); const T = S.blds.filter(b => b.b >= 1 && BLD[b.t].cat === 'train'), h = clusHave().size; if (T.length > 2) L.push(prt('ok', 'trend', `Training places at ${num(T.reduce((a, b) => a + fv(b), 0) / T.length)}%`, `The average of all ${T.length}`)); if (h) L.push(prt('ok', 'puzzle', `${h} of ${CLUS.length} combinations`, 'Buildings that help each other'));
  return `<h3>The island</h3>${L.join('')}`; };

/* ---- fifty platoons, one message. In a big island the same news of many platoons is told once, with the names of the companies ---- */
const PLRE92 = /([A-Z][A-Za-z]+)( Company)?,? Platoon \d+(, (?=[A-Z][A-Za-z]+ Platoon \d))?/g;
const Many92 = {
  b: new Map(), d: new Map(), last: 0,
  key: t => t.replace(PLRE92, '@').replace(/[+−-]?\d+/g, '#'), names: s => { const L = [...s]; return L.length > 5 ? `${L.length} companies` : L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}` : L[0]; }, of(t) { const o = []; t.replace(PLRE92, (m, c) => { o.push(c); return m; }); return o; }, put: (t, s) => { let n = 0; return t.replace(PLRE92, () => n++ ? '' : Many92.names(s)); },
  hit: t => typeof t === 'string' && S && !S.demo && isBig92() && t.length < 240 && (PLRE92.lastIndex = 0, PLRE92.test(t)),
  /* notices wait a moment for the others */
  toast(T0, ic, t, a) { const k = this.key(t) + S.day; let e = this.b.get(k); if (!e) { this.b.set(k, e = { s: new Set() }); setTimeout(() => { this.b.delete(k); if (S) T0.call(UI, ic, this.put(t, e.s), ...a); }, 320); } for (const c of this.of(t)) e.s.add(c); },
  /* the diary keeps one line and adds the names */
  line(L, i, t) { const k = this.key(t) + '|' + S.day; let e = this.d.get(k); if (e && L.includes(e.r)) { for (const c of this.of(t)) e.s.add(c); e.r[i] = this.put(e.t, e.s); return true; } if (this.d.size > 200) this.d.clear(); this.d.set(k, e = { s: new Set(this.of(t)), t, r: null }); return e; }
};
{ const T0 = UI.toast; UI.toast = function (ic, t, ...a) { if (Many92.hit(t)) return Many92.toast(T0, ic, t, a); return T0.call(this, ic, t, ...a); }; }
{ const N0 = note; note = function (ic, t, ...a) { if (!Many92.hit(t)) return N0(ic, t, ...a); const e = Many92.line(S.log || [], 3, t); if (e === true) return; N0(ic, t, ...a); const L = S.log || []; e.r = L[L.length - 1]; if (e.r) e.r[3] = Many92.put(t, e.s); }; }
{ const P0 = past7; past7 = function (ic, t, ...a) { if (!Many92.hit(t)) return P0(ic, t, ...a); const e = Many92.line(S.past || [], 2, t); if (e === true) return; P0(ic, t, ...a); const L = S.past || []; e.r = L[L.length - 1]; if (e.r) e.r[2] = Many92.put(t, e.s); }; }
/* the graph of a fitness test opens by itself once in a batch, not for every group */
on('test', (q, r) => { if (r.k !== 'fit' || !isBig92() || S.demo) return; if (S.day - (S.ip92 || -99) < 25) Ippt.q = null; else S.ip92 = S.day; });
/* tomorrow: every test once */
const tom92 = () => { const G = {}; for (const q of S.cls) { if (q.st !== 'train') continue; const t = testDay(q, S.day + 1), k = t && t !== testDay(q, S.day) ? t : lastDay(q) === S.day + 1 ? 'pop' : ''; if (k) (G[k] = G[k] || new Set()).add(coyOf(q.coy).name); } return Object.entries(G).map(([k, s]) => [k === 'pop' ? 'cap' : TEST[k].ic, `${k === 'pop' ? 'Graduation' : TEST[k].n}: ${Many92.names(s)}`]); };
/* with one big batch nobody can send sixty more in between */
for (const e of MIN8) if (e.ch && e.ch.some(c => c[1] && c[1].more)) { const f = e.if; e.if = (...a) => !big92() && (!f || f(...a)); }

/* ---- a name of honour belongs to one legend only ---- */
for (const [k, L] of Object.entries({ fit: ['Long Legs', 'The Piston', 'Never Tired', 'Rubber Band', 'Sunrise Runner'], aim: ['Still Water', 'The Needle', 'Ten Ring', 'Slow Breath', 'Clear Sky'], field: ['Rain Walker', 'The Compass', 'Two Matches', 'The Civet', 'Green Shadow'], lead: ['Last Man Out', 'North Star', 'Straight Back', 'The Anchor', 'Follow Me'], drill: ['The Ruler', 'Brass Button', 'Sharp Crease', 'The Echo', 'The Drum'], teach: ['Chalk Dust', 'Simple Words', 'The Library', 'Red Pen', 'The Owl'], cook: ['Second Helping', 'The Nose', 'Ginger', 'Salt and Fire', 'Sunday Curry'], med: ['No Scars', 'The Plaster', 'Warm Hands', 'Green Bag', 'Night Light'], care: ['Warm Tea', 'Open Door', 'The Umbrella', 'Quiet Chair', 'Good Morning'], guard: ['Third Torch', 'The Fence', 'Password', 'Long Shadow', 'Never Blinks'], log: ['The Abacus', 'Last Crate', 'Exact Change', 'The Stamp', 'Full Shelves'], eng: ['Copper Wire', 'The Welder', 'Good As New', 'Blueprint', 'Old Engine'], admin: ['Blue Folder', 'Two Pens', 'The Calendar', 'Signed and Sealed', 'Before Noon'] })) if (NICK[k]) NICK[k].push(...L);
function nick92(s) { const L = (NICK[s.sk] || []).filter(n => !(s.fem && /Uncle|Brother|Mister|King/.test(n))), U = new Set([...(S.staff || []), ...(S.pool || [])].map(e => e.nick)), F = L.filter(n => !U.has(n)); return pick(F.length ? F : L); }

/* ---- many promotions at once: each goes on in the work he does now ---- */
const proWay92 = s => s.pt || (typeof s.post === 'number' ? 'trn' : String(s.post).startsWith('r:') ? 'stf' : 'cmd');
A.promall = () => { const L = readyL(), n = L.length; if (!n) return; Sfx.play('tap'); UI.modal(`<div class="pm9"><h2>Promote ${n} people</h2><p class="lead">Everybody goes on in the same line of work. ${Math.round(NEWP[0] * 100)}% get a new ability.</p><div class="r2"><button class="btn paper" data-a="unmodal">Not now</button><button class="btn sun" data-a="promallgo">${pic('chev')}Promote all</button></div></div>`); };
A.promallgo = () => {
  const L = readyL(); let nw = 0; Promo.bulk = 1; try { for (const s of L) { const r = promote(s, proWay92(s), 0); if (r && r.nw) nw++; } } finally { Promo.bulk = 0; } UI.unmodal(); if (!L.length) return;
  const t = `${L.length} people have a new rank${nw ? `, ${nw} of them a new ability` : ''}`; note('chev', t, 'good'); S.joy = (S.joy || 0) + Math.min(6, L.length * .3); Sfx.play('fanfare'); UI.toast('chev', t, 'good', 5200); UI.hudH = {}; Main.dirty = 1; if (UI.kind) UI.draw(true);
};
/* and one notice a week for all who are ready */
const Rdy92 = { t: 0, add() { UI.hudH = {}; Main.dirty = 1; if (this.t || S.day - (S.rd92 === undefined ? -99 : S.rd92) < 7) return; S.rd92 = S.day; this.t = 1; setTimeout(() => { this.t = 0; if (!S || Main.mode !== 'play') return; const L = readyL(), n = L.length; if (!n) return; const t = n === 1 ? `${rankOf(L[0])} ${callN(L[0].nm)} is ready for the next rank` : `${n} people are ready for the next rank`; note('chev', t, 'good'); const e = UI.toast('chev', t, 'good', 5200); if (e) { e.classList.add('tap9'); e.onclick = () => n === 1 ? A.promo(L[0].id) : A.people(); } }, 900); } };
