'use strict';
/* ---------- Version 9: what the new buildings do, twenty more clusters that grow with their houses, and old places that help
   everything in a wide circle once their story has ended well ---------- */

/* ---- who looks after the new places. There is only one of each person, so they travel ---- */
Object.assign(KSAME, { lib: 'class', combat: 'fit', band: 'parade', motor: 'store', hall: 'fit', olym: 'seas', nav: 'field', farm: 'cook', cine: 'rec', kennel: 'guard', radio: 'sim', helip: 'med', stad: 'fit' });

/* ---- more clusters ---- */
CLUS.push(
  { id: 'city', n: 'Sports city', ic: 'trophy', m: { stad: 1, hall: 1, olym: 1 }, r: 50, e: { eff: .30, mood: 4 }, t: 'All three +30%, morale +4' },
  { id: 'dream', n: 'Olympic dream', ic: 'medal', m: { olym: 1, track: 1, gym: 1 }, r: 40, e: { eff: .22 }, t: 'All three +22%' },
  { id: 'tria', n: 'Triathlon', ic: 'goggles', m: { pool: 1, track: 1, fit: 1 }, r: 30, e: { eff: .15, heat: -.1 }, t: 'All three +15%, less heat' },
  { id: 'fight', n: 'Fight club', ic: 'dumbbell', m: { combat: 1, gym: 1, med: 1 }, r: 28, e: { eff: .16, risk: -.2 }, t: 'Hall and gym +16%, safer' },
  { id: 'hard', n: 'The hard way', ic: 'boot', m: { soc: 1, combat: 1, battle: 1 }, r: 42, e: { eff: .15 }, t: 'All three +15%' },
  { id: 'lost', n: 'Never lost', ic: 'path', m: { nav: 1, field: 1, climb: 1 }, r: 40, e: { eff: .16, risk: -.1 }, t: 'Field places +16%, safer' },
  { id: 'frog', n: 'Frogmen', ic: 'goggles', m: { seas: 1, pool: 1, tower: 1 }, r: 42, e: { eff: .16, risk: -.1 }, t: 'Water and heights +16%' },
  { id: 'march', n: 'Marching band', ic: 'guitar', m: { band: 1, parade: 2 }, r: 30, e: { eff: .14, mood: 2 }, t: 'Squares +14%, morale +2' },
  { id: 'hero', n: 'Street of heroes', ic: 'star', m: { mus: 1, parade: 1, d_statue: 1, d_flag: 2 }, r: 32, e: { eff: .12, mood: 3 }, t: 'Square and hall +12%, morale +3' },
  { id: 'gent', n: 'Officers’ corner', ic: 'offcap', m: { lib: 1, band: 1, office: 1 }, r: 26, e: { eff: .10, crs: .10, mood: 1 }, t: 'Courses +10%, morale +1' },
  { id: 'study', n: 'Study garden', ic: 'bookbulb', m: { lib: 1, class: 2, d_tree: 2 }, r: 24, e: { eff: .16 }, t: 'Lessons and books +16%' },
  { id: 'farmt', n: 'Farm to table', ic: 'mess', m: { farm: 1, cook: 1, canteen: 1 }, r: 24, e: { eff: .18, mood: 1 }, t: 'Food +18%, morale +1' },
  { id: 'film', n: 'Film night', ic: 'screen', m: { cine: 1, canteen: 1, rec: 1 }, r: 26, e: { eff: .18, mood: 2 }, t: 'Evenings +18%, morale +2' },
  { id: 'picnic', n: 'Sunday picnic', ic: 'palm', m: { visit: 1, farm: 1, d_flower: 2 }, r: 26, e: { eff: .18, mood: 2 }, t: 'Visits +18%, morale +2' },
  { id: 'past', n: 'Living history', ic: 'medal', m: { mus: 1, visit: 1, d_gun: 1 }, r: 28, e: { eff: .20, mood: 2 }, t: 'Visitors +20%, morale +2' },
  { id: 'ears', n: 'Eyes and ears', ic: 'radio', m: { radio: 1, guard: 2, kennel: 1 }, r: 38, e: { eff: .15, sec: 1 }, t: 'Guards +15%, very safe' },
  { id: 'resc', n: 'Rescue chain', ic: 'aid', m: { helip: 1, med: 1, guard: 1 }, r: 30, e: { eff: .20 }, t: 'Healing +20%' },
  { id: 'sky', n: 'Sky watch', ic: 'drone', m: { lab: 1, radio: 1, helip: 1 }, r: 36, e: { eff: .16 }, t: 'All three +16%' },
  { id: 'wheel', n: 'Rolling wheels', ic: 'truck', m: { motor: 1, store: 1, power: 1 }, r: 30, e: { eff: .14, up: -.10 }, t: 'Support +14%, costs −10%' },
  { id: 'deep', n: 'Sleep well', ic: 'moon', m: { bunk: 4, wash: 2, med: 1 }, r: 28, e: { rest: .10, mood: 1 }, t: 'Bunks: much better sleep' }
);
/* a cluster is as strong as its weakest house: all on level 3 or on level 5 makes it much stronger */
const CLK9 = L => L >= 5 ? [2, 'III'] : L >= 3 ? [1.5, 'II'] : [1, 'I'];
const clK = (b, ids) => { let l = b.L || 1; for (const id of ids) { const q = RT.byId.get(id); if (q && BLD[q.t].cat !== 'green') l = Math.min(l, q.L || 1); } return CLK9(BLD[b.t].cat === 'green' ? 1 : l); };
const clE = (C, k) => { const o = {}; for (const q in C.e) o[q] = C.e[q] * k; return o; };
/* many different clusters: the whole camp is well planned */
const plan9 = () => { const k = `${S.day}|${S.blds.length}|${RT.near.size ? 1 : 0}|${Math.floor(S.h)}`; if (RT.pl9 && RT.pl9.k === k) return RT.pl9.v; const v = { n: 0, p: 0 }; RT.pl9 = { k, v }; v.n = clusHave().size; v.p = Math.min(24, Math.floor(v.n / 3) * 3); return v; };

/* ---- the old places. t: what they help. Everything inside the circle gets it: 36 metres after a good end, 24 after half a one ---- */
const Z9 = {
  ladang: { n: 'The old gun', t: ['range', 'arm', 'grenade', 'sim', 'guard'], e: { eff: .18 }, w: 'Shooting places and guards +18%' }, pahang: { n: 'The lamp house', t: ['bunk', 'quiet', 'visit'], e: { rest: .10, mood: 4 }, w: 'Bunks: better sleep, morale +4' }, selabin: { n: 'The old town', t: ['canteen', 'visit', 'rec', 'cine', 'urban', 'barber'], e: { eff: .20, mood: 2 }, w: 'Free time +20%, morale +2' }, estate: { n: 'The rubber trees', t: ['field', 'nav', 'battle', 'soc', 'climb'], e: { eff: .18 }, w: 'Field training +18%' },
  rocky: { n: 'The room under the hill', t: ['arm', 'store', 'power', 'radio', 'office', 'lab', 'motor'], e: { eff: .18 }, w: 'Support and offices +18%' }, permatang: { n: 'The glass house', t: ['class', 'lib', 'mus', 'office'], e: { eff: .20 }, w: 'Lessons and books +20%' }, kechil: { n: 'The light', t: ['guard', 'kennel', 'seas', 'jetty', 'radio'], e: { eff: .20, sec: 1 }, w: 'Guards and sea station +20%' }, camp: { n: 'The stone', t: ['parade', 'office', 'band', 'combat', 'barber'], e: { eff: .16 }, w: 'Drill +16%' },
  unum: { n: 'The hot spring', t: ['med', 'wash', 'pool', 'olym', 'quiet', 'gym'], e: { eff: .20, mood: 2 }, w: 'Healing and water +20%, morale +2' }, west: { n: 'The old ship', t: ['seas', 'pool', 'olym', 'visit', 'mus', 'jetty'], e: { eff: .20 }, w: 'Sea and visitors +20%' }, fields: { n: 'The well', t: 0, e: { eff: .07, mood: 1 }, w: 'Everything +7%, morale +1' }, belang: { n: 'The hut of the ferryman', t: ['cook', 'canteen', 'farm', 'jetty'], e: { eff: .20, up: -.10 }, w: 'Kitchens +20%, costs −10%' },
  sanyongkong: { n: 'The temple', t: 0, e: { risk: -.25, mood: 1 }, w: 'Fewer accidents everywhere, morale +1' }, polder: { n: 'The new wall', t: ['water', 'power', 'farm', 'motor', 'store'], e: { eff: .20, up: -.10 }, w: 'Water, power and garden +20%' }, samak: { n: 'The village school', t: ['class', 'lib', 'sim', 'lab', 'visit'], e: { eff: .20 }, w: 'Lessons +20%' }, pasir: { n: 'The old radio', t: ['radio', 'sim', 'lab', 'guard', 'field', 'nav'], e: { eff: .18 }, w: 'Radio, lab and field +18%' }, south: { n: 'The seventeen stones', t: 0, e: { eff: .12, mood: 3 }, w: 'Everything +12%, morale +3' }
};
const ZR9 = { ok: 38, mid: 25 }, zr9 = z => { const e = S && S.sec8 && S.sec8[z]; return e && ZR9[e.st] || 0; };
/* every solved old place that reaches this building */
function zone9(b) { const L = []; if (!S.sec8 || BLD[b.t].cat === 'green') return L; for (const z in S.sec8) { const R = zr9(z), D = Z9[z], p = OLD8[z]; if (!R || !D || !p || D.t && !D.t.includes(b.t)) continue; if (Math.hypot(Math.max(0, Math.abs(p[0] - b.cx) - b.w / 2), Math.max(0, Math.abs(p[1] - b.cz) - b.d / 2)) < R) L.push(z); } return L; }
/* how many places a circle helps right now */
const zoneN9 = z => { const R = zr9(z) || ZR9.ok, D = Z9[z], p = OLD8[z]; return S.blds.filter(b => b.b >= 1 && BLD[b.t].cat !== 'green' && b.t !== 'hq' && (!D.t || D.t.includes(b.t)) && Math.hypot(Math.max(0, Math.abs(p[0] - b.cx) - b.w / 2), Math.max(0, Math.abs(p[1] - b.cz) - b.d / 2)) < R).length; };
const zoneT9 = (z, k = 'ok') => `<span class="gd1">${pic('target')}${ZR9[k]} m around it: ${Z9[z].w}</span>`;

/* ---- what the new buildings do for the camp ---- */
const best9 = t => { let v = 0, L = 0; for (const b of S.blds) if (b.t === t && b.b >= 1 && !noRoad(b)) { const f = fv(b); if (f > v) { v = f; L = b.L; } } return v ? { f: v / 100, L } : null; };
const fnK9 = q => q ? clamp(.6 + .4 * q.f, .5, 1.6) : 0;
/* 0 to about .2: how much cheaper the whole camp runs with a workshop */
const motor9 = () => { const c = RT.mt9; if (c && c.d === S.day && c.n === S.blds.length) return c.v; RT.mt9 = { d: S.day, n: S.blds.length, v: 0 }; const q = best9('motor'); return RT.mt9.v = q ? Math.min(.22, (.05 + .025 * q.L) * fnK9(q)) : 0; };
const farm9 = () => { let v = 0; for (const b of ofType('farm')) if (!noRoad(b)) v += (.07 + .04 * (b.E || 0)) * (1 + .15 * (b.L - 1)) * fnK9({ f: fv(b) / 100 }); return Math.min(.38, v); };
const dogs9 = () => { const q = best9('kennel'); return q ? 1.2 + .06 * q.L : 1; };
const radio9 = () => { const q = best9('radio'); return q ? .05 + .025 * q.L : 0; };
const band9 = () => { const q = best9('band'); return q ? .03 + .015 * q.L : 0; };
/* money from guests, once a month: [building, dollars] */
function guests9() {
  const L = [], k = (1 + S.ch * .05) * (.75 + .5 * clamp(S.rate || 0)) * (1 + Tree9.g('guest')); for (const b of S.blds) { if (b.b < 1 || noRoad(b)) continue; const f = fnK9({ f: fv(b) / 100 }), m = mulS(b, 'inc'), v = b.t === 'stad' ? 14500 * (1 + .25 * (b.L - 1)) : b.t === 'olym' ? 6200 * (1 + .25 * (b.L - 1)) : b.t === 'mus' ? (380 + 340 * Old8.count()) * (1 + .3 * (b.L - 1)) : 0; if (v && m) L.push([b, Math.round(v * f * m * k / 50) * 50]); } return L; }
on('day', () => { if (S.demo || dateOf(S.day).d !== 3) return; const L = guests9(); if (!L.length) return; let t = 0; for (const [b, v] of L) { t += v; pay(v, 'visit'); } const [b0] = L.slice().sort((a, b) => b[1] - a[1])[0]; if (!Main.sk) note('coins', `Guests at the ${BLD[b0.t].n.toLowerCase()}${L.length > 1 ? ' and other places' : ''}: ${k$(t)}`, 'good'); });
/* the badly hurt fly to hospital */
on('ill', (q, i, why) => { const h = best9('helip'); if (!h || why !== 'inj' || S.demo) return; const o = i * TK + 7; if (q.T[o] > 3) { q.T[o] = Math.max(1.5, q.T[o] * clamp(.68 - .05 * h.L, .4, .7)); S.tot.fly = (S.tot.fly || 0) + 1; } });

/* ---- the big days: a stadium opens, the pool is filled ---- */
const OPEN9 = {
  stad: ['s_stad', 'The stadium opens', 'A track, a field, a roof like a wing. I walked the whole round, General. Twice.', { rate: 8, mood: 8 }], olym: ['s_olym', 'Fifty metres of water', 'Ten lanes, General. The first recruit jumped in before the tape was cut.', { rate: 5, mood: 6 }], hall: [null, 'The sports hall is ready', 'It rains, and one hundred and twenty people do not care.', { mood: 4 }], helip: [null, 'The first helicopter', 'It landed exactly on the H. Then it blew away my papers.', { mood: 3 }]
};
on('built', b => { const o = OPEN9[b.t]; if (!o || S.demo || S.flags['op_' + b.t]) return; S.flags['op_' + b.t] = 1; mile('trophy', o[1]); if (Main.sk || Main.mode !== 'play') return; const go = n => { if (!S || Main.mode !== 'play') return; if (n < 30 && (Story.busy() || Talk.cur || Inc.open || Ev6.open || Show.on || Game.on || Min8.open || Old8.open || UI.kind || View.place)) return setTimeout(() => go(n + 1), 1500); S.hold = 1; View.fly(b.cx, b.cz, Math.max(b.w, b.d) * .62); Talk.say({ who: 'nadia', ex: 'happy', t: o[2], art: o[0] && yr() >= 2008 ? o[0] : undefined, at: o[0] && yr() >= 2008 ? o[1] : undefined, pics: Old8.fx(o[3]) }).then(() => { fxAll(o[3]); S.hold = 0; UI.hud(); }).catch(() => { S.hold = 0; }); }; setTimeout(() => go(0), 900); });

/* ---- the circles on the map ---- */
{ const M0 = View.marks; View.marks = function (cam) { M0.call(this, cam); if (!S || S.demo || !S.sec8 || Show.on) return; const b = this.sel && this.sel.k === 'b' && RT.byId.get(this.sel.id), p = this.place, on_ = p || b || this.zn9 && this.rt < this.zn9[1]; if (!on_) return; const t = p ? p.t : b ? b.t : null, x = p ? p.x : b ? b.cx : 0, z = p ? p.z : b ? b.cz : 0; for (const k in S.sec8) { const R = zr9(k), o = OLD8[k], D = Z9[k]; if (!R || !o || !D) continue; const own = this.zn9 && this.rt < this.zn9[1] && this.zn9[0] === k; if (!own && (!t || D.t && !D.t.includes(t) || Math.hypot(o[0] - x, o[1] - z) > R + 45)) continue; this.ringR({ cx: o[0], cz: o[1], w: .2, d: .2 }, R, 0xffb63a, .9); this.icon(o[0], 3.4, o[1], 'medal', clamp(cam.half / 24, 1, 1.5)); } }; }
/* touch an old place: its circle shows for a while, and what it does */
{ const T0 = Old8.touch; Old8.touch = function (z) { const e = this.st(z); if (e && ZR9[e.st]) View.zn9 = [z, View.rt + 14]; return T0.call(this, z); } }
/* the level of a cluster: seen from one of its houses, or the best one in the camp */
const cluL9 = (C, b) => { let r = null; for (const q of b ? [b] : S.blds) { if (!C.m[q.t] || q.b < 1) continue; const e = nearOf(q).L.find(x => x.cl === C.id); if (e && (!r || e.lv[0] > r[0])) r = e.lv; } return r; };
A.zone9 = z => { UI.close(true); const p = OLD8[z]; View.zn9 = [z, View.rt + 16]; View.fly(p[0], p[1], 44); Sfx.play('page'); };
/* the end of a story and the island book say what the circle does */
{ const E0 = End8.show; End8.show = function (o) { if (Old8.cur9 && o.ok) o = { ...o, fx: o.fx + `<b class="ev8">${zoneN9(Old8.cur9[0]) ? `${plural(zoneN9(Old8.cur9[0]), 'place')} in its circle` : 'Build close to it'}</b>` + zoneT9(...Old8.cur9) }; return E0.call(this, o); }; const N0 = Old8.end; Old8.end = async function (z, k) { this.cur9 = k !== 'no' ? [z, k] : null; if (k !== 'no') View.zn9 = [z, View.rt + 40]; RT.near.clear(); try { return await N0.call(this, z, k); } finally { this.cur9 = null; RT.near.clear(); RT.fn.clear(); } }; }
