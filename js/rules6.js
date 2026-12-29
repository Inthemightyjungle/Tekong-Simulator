'use strict';
/* ---------- Version 6 rules: abilities, powers, courses, clusters, company chains, the wings of the headquarters. No drawing here ---------- */
const perkL = s => s && s.pk ? s.pk.map(k => PERK[k]).filter(Boolean) : [];
/* an ability has three steps; each step makes it a third stronger */
const pkL = (s, p) => clamp((s.pl && s.pl[p]) || 1, 1, 3), pkK = (s, p) => [1, 1.35, 1.7][pkL(s, p) - 1];
const perkE = (s, k) => { if (!s || !s.pk || s.crsd) return 0; let v = 0; for (const p of s.pk) { const e = PERK[p]; if (e && e.e[k]) v += e.e[k] * pkK(s, p); } return v; };
const pkB = (b, k) => perkE(staffOf(b), k);
/* abilities that work for the whole school: everybody with a post counts */
const stfE = k => { let v = 0; for (const s of S.staff) if (s.post) v += perkE(s, k); return v; };
/* where somebody works: his building, the square of his company, or headquarters */
const spotOf = s => { if (!s.post) return null; if (typeof s.post === 'number') return RT.byId.get(s.post) || null; if (s.post.startsWith('r:')) return hq(); const c = coyOf(+s.post.split(':')[1]); return c && c.sq || null; };
const kindOf = b => BLD[b.t].sk;
/* ultra rare people lift everything around them, legends the whole island and most of all their own kind of building */
function aurasOn(b) { const L = []; if (BLD[b.t].cat === 'green' || b.t === 'jetty') return L; for (const s of S.staff) { if (s.r < 3 || !s.post || s.crsd) continue; const p = spotOf(s); if (!p) continue; if (s.r === 3) { if (p !== b && Math.hypot(p.cx - b.cx, p.cz - b.cz) - (p.w + p.d + b.w + b.d) / 8 < AURAR * reachF(p.L)) L.push({ s, v: AURAV }); } else if (p !== b) L.push({ s, v: ISLV + (kindOf(b) === s.sk ? ISLK : 0) }); } return L.sort((a, c) => c.v - a.v).slice(0, 5); }
/* what an ability means in words, with the extra one of ultra rare people and legends */
const auraT = s => s.r === 3 ? { n: AURA6[s.sk][0], ic: AURA6[s.sk][1], t: `Every building close by +${AURAV}%` } : s.r === 4 ? { n: AURA6[s.sk][0], ic: AURA6[s.sk][1], t: `Every building on the island +${ISLV}%, ${SKILL[s.sk][0].toLowerCase()} +${ISLV + ISLK}%` } : null;
const abilOf = s => { const L = (s.pk || []).filter(k => PERK[k]).map(k => { const p = PERK[k], l = pkL(s, k); return { n: p.n + (l > 1 ? ' ' + ['', 'II', 'III'][l - 1] : ''), ic: p.ic, t: p.t + (l > 1 ? `, ${l > 2 ? '70' : '35'}% stronger` : '') }; }), a = auraT(s); if (a) L.push({ ...a, big: 1 }); return L; };

/* ---- a chain of buildings that belongs to one company ---- */
const OWNT = new Set(['cook', 'canteen', 'med', 'barber', 'rec', 'quiet', 'store', 'arm', 'fit', 'track', 'gym', 'soc', 'pool', 'climb', 'seas', 'class', 'range', 'grenade', 'field', 'tower', 'sim', 'lab', 'battle', 'urban']);
const chainOf = c => S.blds.filter(b => b.b >= 1 && b.own === c.id), chainN = c => chainOf(c).length;
const ownK = b => { const id = b.own || (['bunk', 'wash', 'office', 'parade'].includes(b.t) ? b.coy : 0), c = id && coyOf(id); return c ? Math.min(18, chainN(c) * 3) : 0; };
function setOwn(b, id) { b.own = id || 0; RT.fn.clear(); RT.mp = RT.wp = null; RT.chk = 1; if (S.nk && S.now) S.now = assign(S.nk); emit('own', b); }

/* ---- clusters: two places belong together when the one with the higher level reaches the other ---- */
const clusR = (C, a, b) => (C.r - 4) * Math.max(reachF(a.L), reachF(b.L));
function clusAt(C, b, ghost) { const ids = [], me = ghost ? 0 : b.id; for (const t in C.m) { let need = C.m[t], L = []; if (b.t === t) need--; if (need <= 0) continue; for (const q of S.blds) { if (q.t !== t || q.id === me || q.b < (ghost ? 0 : 1)) continue; const e = gap(q, b); if (e < clusR(C, q, b)) L.push([e, q.id]); } if (L.length < need) return null; L.sort((a, c) => a[0] - c[0]); for (let i = 0; i < need; i++) ids.push(L[i][1]); } return ids; }
/* for the ghost of a new building: clusters it would finish, and clusters that still miss something */
function clusFor(t, cx, cz, w, d, L8 = 1) { const g = { t, cx, cz, w, d, id: 0, L: L8 }, on = [], miss = []; for (const C of CLUS) { if (!C.m[t]) continue; const hit = clusAt(C, g, 1); if (hit) { on.push({ C, ids: hit }); continue; } const L = []; for (const k in C.m) { let need = C.m[k] - (k === t ? 1 : 0); if (need <= 0) continue; for (const q of S.blds) if (q.t === k && need > 0 && gap(q, g) < clusR(C, q, g)) need--; if (need > 0) L.push([k, need]); } if (L.length) miss.push({ C, L }); } miss.sort((a, b) => a.L.reduce((n, e) => n + e[1], 0) - b.L.reduce((n, e) => n + e[1], 0)); return { on, miss: miss.slice(0, 2) }; }
const clusHave = () => { const s = new Set(); for (const b of S.blds) if (b.b >= 1) for (const e of nearOf(b).L) if (e.cl) s.add(e.cl); return s; };

/* ---- headquarters: wings ---- */
const wingL = k => { const b = hq(); let v = 0; for (const w of b.wg || []) if (w && w.k === k) v = Math.max(v, w.l || 1); return v; }, wingV = k => { const l = S && S.blds[0] && wingL(k); return l ? WFX[k].v[Math.min(3, l) - 1] : 0; };
/* the bigger plot: the front edge stays where it is, so the road still fits */
function hqAt(b, E = b.E + 1) { if (!FP.hq[E]) return null; const [w, d] = dims('hq', b.r, E), r = b.r & 3, side = r & 1; for (const o of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 8, -8]) { let x, z; if (side) { z = Math.round(b.z + (b.d - d) / 2) + o; x = r === 1 ? b.x + b.w - w : b.x; } else { x = Math.round(b.x + (b.w - w) / 2) + o; z = r === 0 ? b.z + b.d - d : b.z; } if (!whyNot('hq', x, z, r, E, b.id)) return [x, z]; } return null; }
const hqWhy = b => { const n = HQE[(b.E || 0) + 1]; return !n ? 'max' : b.up || b.b < 1 ? 'busy' : b.L < n.L ? 'hq' : !canPay(Math.round(n.c * costK())) ? 'cash' : hqAt(b) ? '' : 'space'; };
function hqGrow(b) { if (hqWhy(b)) return false; const c = Math.round(HQE[b.E + 1].c * costK()); pay(-c, 'build'); b.sp = (b.sp || 0) + c; b.up = { k: 'E', left: S.quick ? .2 : (3 + b.E * 2) / bspd() }; b.up.tot = b.up.left; job('up', 1); emit('work', b); return true; }
const slotsOf = b => b.E ? HQE[b.E].slots : 0;
const wingWhy = (b, i, k) => { const w = (b.wg || [])[i], l = w && w.k ? w.l + 1 : 1; return i >= slotsOf(b) ? 'plot' : b.up || b.b < 1 ? 'busy' : l > 3 ? 'max' : l > 1 && b.L < 3 + l ? 'hq' : (!w || !w.k) && (b.wg || []).some(q => q && q.k === k) ? 'have' : canPay(wingCost(b, l)) ? '' : 'cash'; };
function wingBuild(b, i, k) { const w = b.wg[i]; if (wingWhy(b, i, k)) return false; const l = w && w.k ? w.l + 1 : 1, c = wingCost(b, l); pay(-c, 'build'); b.sp = (b.sp || 0) + c; b.up = { k: 'W', i, w: k || (w && w.k), left: S.quick ? .2 : (1.5 + l) / bspd() }; b.up.tot = b.up.left; job('up', 1); emit('work', b); return true; }
/* a bigger headquarters on another place */
function hqMoveGrow(b, x, z, r) { const E = b.E + 1; if (whyNot('hq', x, z, r, E, b.id)) return false; const c = Math.round(HQE[E].c * costK()); if (!canPay(c)) return false; pay(-c, 'build'); b.sp = (b.sp || 0) + c; b.x = x; b.z = z; b.r = r & 3; b.E = E; syncMap(); const [w, d] = dims('hq', b.r, b.E); cutTrees(x, z, w, d); emit('upgraded', b, 'E'); emit('moved', b); mile('hq', HQE[E].n); return true; }

/* ---- officers' powers ---- */
const fxOf = (q, k) => { let v = 0; for (const f of S.fx || []) if (f.till >= S.day && (f.q === q.id || f.c === q.coy || f.s)) v += (POWER[f.k].e || {})[k] || 0; return v; };
const pwReady = s => s && s.pw && s.post && !s.crsd && typeof s.post === 'string' && ({ l: s.post.startsWith('l:'), c: s.post.endsWith(':oc'), s: s.post === 'r:co' })[POWER[s.pw].w] && S.day >= (s.pcd || 0);
const pwMen = s => { const a = String(s.post).split(':'), w = POWER[s.pw].w; return S.cls.filter(q => q.st === 'train' && !isAway(q) && (w === 's' || q.coy === +a[1] && (w === 'c' || q.p === +a[2]))); };
function usePower(s) { if (!pwReady(s)) return 0; const P = POWER[s.pw], L = pwMen(s); if (!L.length) return 0; s.pcd = S.day + Math.round(P.cd * (1 - .08 * s.r)); const k = 1 + .15 * s.r; if (P.now) for (const q of L) { const T = q.T; for (let i = 0; i < q.n; i++) { const o = i * TK; if (P.now.mo) { T[o + 6] = clamp(T[o + 6] + P.now.mo * (P.now.mo > 0 ? k : 1), 0, 100); T[o + F_.mb] = clamp(T[o + F_.mb] + P.now.mo * .7, -20, 22); } if (P.now.en) T[o + 5] = clamp(T[o + 5] + P.now.en, 0, 100); for (const f of STATS) if (P.now[f]) T[o + F_[f]] = Math.min(100, T[o + F_[f]] + P.now[f] * k * Math.pow(clamp((104 - T[o + F_[f]]) / 74, .1, 1), .7)); } } if (P.now && P.now.cash) pay((1200 + nIn() * 9) * k, 'gift'); if (P.d) { const a = s.post.split(':'); (S.fx = S.fx || []).push({ k: s.pw, till: S.day + Math.round(P.d * k) - 1, ...(P.w === 's' ? { s: 1 } : P.w === 'c' ? { c: +a[1] } : { q: L[0].id }) }); } gainXp(s, 20); emit('power', s, L); return L.length; }
const pwsReady = () => S.staff.filter(s => pwReady(s) && pwMen(s).length);

/* ---- evening courses for recruits who fit ---- */
const courseAt = C => { let best = null, bv = 0; for (const [t, l] of C.at) for (const b of S.blds) if (b.t === t && b.b >= 1 && b.L >= l) { const v = fv(b); if (v > bv) { bv = v; best = b; } } if (!best && C.id === 'off' && wingL('acad')) return hq(); return best; };
const courseOn = C => !(S.crsOff || {})[C.id] && courseAt(C);
const rowOf = (T, o) => { const r = {}; for (const k of STATS) r[k] = T[o + F_[k]]; return r; };
/* who sits in which course: looked at again every Monday */
function courseSeat(q) { const T = q.T, taken = new Uint8Array(q.n), old = new Uint8Array(q.n); for (let i = 0; i < q.n; i++) { old[i] = T[i * TK + F_.crs]; T[i * TK + F_.crs] = 0; } for (const C of COURSE) { if (!courseOn(C)) continue; const L = []; for (let i = 0; i < q.n; i++) { if (taken[i]) continue; const r = rowOf(T, i * TK); if (C.who(r)) L.push([i, C.val(r) + (old[i] === COURSEI[C.id] ? 9 : 0)]); } L.sort((a, b) => b[1] - a[1]); for (const [i] of L.slice(0, Math.ceil(q.n * C.max))) { taken[i] = 1; T[i * TK + F_.crs] = COURSEI[C.id]; } } q.cw = mondayOf(S.day); }
function courseEve() { for (const q of S.cls) { if (q.st !== 'train' || S.day - q.mon < 7 || isAway(q)) continue; const P = planFor(q); if (P.out || P.a1 === 'home') continue; if (q.cw !== mondayOf(S.day)) courseSeat(q); for (const C of COURSE) { const b = courseOn(C); if (!b) continue; const id = COURSEI[C.id], st = staffOf(b), T = q.T; let cl = 0; for (const e of nearOf(b).L) if (e.cl && e.e.crs) cl += e.e.crs; const m = effM(fv(b)) * (1 + perkE(st, 'crs') + cl + wingV('acad') * .5) * (noRoad(b) ? .6 : 1); let n = 0; for (let i = 0; i < q.n; i++) { const o = i * TK; if (T[o + F_.crs] !== id || T[o + 7] > 0) continue; n++; for (const k in C.g) T[o + F_[k]] = Math.min(100, T[o + F_[k]] + C.g[k] * m * (T[o + 9] || 1) * Math.pow(clamp((105 - T[o + F_[k]]) / 80, .1, 1), .5)); } if (n && st) gainXp(st, .4); } } }
const courseN = C => { const id = COURSEI[C.id]; let n = 0; for (const q of S.cls) if (q.st === 'train') for (let i = 0; i < q.n; i++) if (q.T[i * TK + F_.crs] === id) n++; return n; };

/* ---- courses for sergeants and officers ---- */
const scrsWhy = (s, k) => { const C = SCRS[k]; return s.crsd ? 'busy' : k !== 'refr' && s.crs && s.crs[k] ? 'have' : C.k === 's' && s.k === 'o' ? 'officer' : C.k === 'o' && s.k !== 'o' ? 'sergeant' : (s.rk || 0) < C.rk ? 'level' : !(S.blds.some(b => b.t === 'class' && b.b >= 1) || wingL('acad')) ? 'class' : canPay(Math.round(C.c * (1 + S.ch * .05))) ? '' : 'cash'; };
const scrsDays = k => Math.max(2, Math.round(SCRS[k].days / (1 + wingV('acad'))));
function sendCourse(s, k) { if (scrsWhy(s, k)) return false; pay(-Math.round(SCRS[k].c * (1 + S.ch * .05)), 'event'); s.crsd = { k, till: S.day + scrsDays(k), n: scrsDays(k) }; RT.fn.clear(); emit('course', s, k); return true; }
/* once a day: courses end, powers come back */
function staffDay() { for (const s of S.staff) { if (s.crsd && s.crsd.till <= S.day) { const k = s.crsd.k, cd = s.crsd; delete s.crsd; if (k === 'pro') { promote(s, cd.pt, 1); emit('coursed', s, k, cd.nm); continue; } better(s); if (k === 'refr') gainXp(s, 150); else { s.crs = s.crs || {}; s.crs[k] = 1; const up8 = rand() < crsChance(s, k) && (s.r < 3 || S.day - (S.lgd || -9999) > LGAP); if (up8) { s.r++; if (s.r === 4) { S.lgd = S.day; if (NICK[s.sk] && !s.nick) s.nick = nick92(s); } s.pk = [...new Set([...(s.pk || []), ...rollPerks(s.r, s.sk)])].slice(0, Math.max((s.pk || []).length, s.r + 1)); emit('rarer', s); } else gainXp(s, 110); gainXp(s, 60); if (k === 'ocs') { unpost(s); s.k = 'o'; s.rk = 0; s.pt = ''; s.lv = 1; s.xp = 0; s.pw = pwFor(hash2(s.id, 11), 'l'); } } RT.fn.clear(); emit('coursed', s, k); } } if (S.fx) S.fx = S.fx.filter(f => f.till >= S.day); }

/* ---- the fitness test in detail ----
   until 2014: five stations and the run; since 2015: push-ups, sit-ups and the run, with points */
const IPPTS = y => y < 2015 ? [['Sit-ups', '', 12, 50, 0], ['Standing jump', 'cm', 150, 262, 0], ['Sit and reach', 'cm', 14, 56, 0], ['Pull-ups', '', 0, 17, 0], ['Shuttle run', 's', 12.6, 9.4, 1], ['2.4 km run', 'min', 16.2, 8.6, 1]] : [['Push-ups', '', 8, 62, 0], ['Sit-ups', '', 12, 62, 0], ['2.4 km run', 'min', 16.4, 8.5, 1]];
const mmss = v => `${Math.floor(v)}:${String(Math.floor(v % 1 * 60)).padStart(2, '0')}`;
function ipptMake(q, r) { const T = q.T, y = yr(), S6 = IPPTS(y), n = S6.length, st = S6.map(e => ({ n: e[0], u: e[1], sum: 0, best: e[4] ? 1e9 : -1, bi: 0, h: new Array(10).fill(0) })), h = new Array(10).fill(0), sec = [0, 0, 0, 0], sn = [0, 0, 0, 0]; let m = 0; for (let i = 0; i < q.n; i++) { const o = i * TK; if (T[o + 7] > 0) continue; const v = T[o + F_.tf]; m++; h[clamp(Math.floor(v / 10), 0, 9)]++; const s = Math.floor(i / SEC); if (s < 4) { sec[s] += v; sn[s]++; } S6.forEach((e, k) => { const p = clamp((v + (hash2(i * 3 + k, q.id) - .5) * 26 + (k === n - 1 ? (24 - T[o + 8]) * 1.6 : 0)) / 100, 0, 1), x = e[4] ? lerp(e[2], e[3], p) : lerp(e[2], e[3], p); st[k].sum += x; st[k].h[clamp(Math.floor(p * 10), 0, 9)]++; if (e[4] ? x < st[k].best : x > st[k].best) { st[k].best = x; st[k].bi = i; } }); } r.st = st.map(e => ({ n: e.n, u: e.u, avg: +(e.sum / Math.max(1, m)).toFixed(2), best: +e.best.toFixed(2), bi: e.bi, h: e.h })); r.h = h; r.sec = sec.map((v, i) => sn[i] ? Math.round(v / sn[i]) : 0); r.y = y; const L = q.ippt = q.ippt || []; r.was = L.length ? { avg: L[L.length - 1].avg, p: L[L.length - 1].p, st: L[L.length - 1].st.map(e => e.avg), h: L[L.length - 1].h } : null; L.push({ d: S.day, avg: +r.avg.toFixed(1), p: r.p, sil: r.sil, gold: r.gold, st: r.st, h }); (S.ippt = S.ippt || []).push([S.day, +r.avg.toFixed(1), r.p, r.gold, clsName(q)]); if (S.ippt.length > 120) S.ippt.shift(); }

/* ---- what a unit asks for, and how close the school is ---- */
const reqL = u => Object.entries(u.req);
/* how many recruits in the last weeks of the course could join this unit now */
function unitFit(u) { let n = 0, near = 0, all = 0; for (const q of S.cls) { if (q.st !== 'train') continue; for (let i = 0; i < q.n; i++) { const o = i * TK; all++; let ok = 1, cl = 1; for (const k in u.req) { const v = q.T[o + F_[k]]; if (v < u.req[k]) ok = 0; if (v < u.req[k] - 10) cl = 0; } if (ok) n++; else if (cl) near++; } } return { n, near, all }; }
const statAvg = k => { let s = 0, n = 0; for (const q of S.cls) if (q.st === 'train') { s += avgOf(q, k) * q.n; n += q.n; } return n ? s / n : 0; };
/* the places that improve something: those that stand, then those that can be built, then those that come later */
const whereL = k => WHERE[k].map(t => ({ t, have: S.blds.some(b => b.t === t && b.b >= 1), open: isOpen(t) || t === 'jetty', lv: openAt(t) }));
