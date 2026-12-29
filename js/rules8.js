'use strict';
/* ---------- Version 8 rules: names, block numbers, intakes that come no matter what, special batches, food that counts, nature around a place,
   the General's own skills, graduates who come back, favourites, records. No drawing here ---------- */

/* ---- names of companies: English letters only, ten at most, nothing rude. The list is written backwards in the alphabet so that nobody has to read it ---- */
const NAMEMAX = 10, R13 = s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97));
const BADIN = R13('shpx shx sphx cuhpx fuvg cvff phag qvpx pbpx chffl ergneq avttre avttn snttb gjng onfgneq onfgreq juber fyhg cravf intvan graqvr obbo gvgf ahgfnpx encr encvfg encvat cbea frkl frkk nahf nany fpebg fcrez phzfubg phzzre wvmm qvyqb betl betnfz znfghe jnax gbffre obyybpx nefrubyr nffubyr nffung ohggubyr pbpxfhpx znqreshpx ovngpu ovgpu qnzavg uvgyre anmv urvyuvg fnqqnz bfnzn wvunq trabpvq xxx ehffvncvt puvax tbbx xvxr fcvp cnxv jrgonpx pbba genaal qlxr zbatby fcnfgvp fcnm erqarpx pnbavzn pvonv puvonv puronv xnanvan ynawvnb xnavan aabu ynap whvpr chxvzn cnagng xbagby ohgbu onov nawvat ynapnh cryvpvc fhaqny zngvw gvhavnzn xbghen gnzcnv xryvat puncnynat wvnxyvnbovat fvnyna oynapv zreqr chgn chgb cvaqhpunz obyuvb').split(' ').filter(w => w.length > 2);
const BADEX = new Set(R13('nff nefr phz frk gvg gvgf snt cvf cvff ubzb urgreb qnza uryy penc qhzo vqvbg zbeba fghcvq ybfre xvyy xvyyre qrngu fhvpvqr zheqre pbeafr oybbql qrivy fngna fnyny fgnyva znb qeht qehtf pbpnvar urebva zrgu jrrq cbg ivehf pnapre cynthr pbivq qrnq htyl sng sngfb cvt cvtf qbt qbtf znqh ybaptnat nugbat naugbat').split(' '));
const cleanName = s => { const t = String(s || '').replace(/[^A-Za-z]/g, '').slice(0, NAMEMAX); return t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : ''; };
/* '' when the name is fine */
function nameBad(s, id) { const t = cleanName(s).toLowerCase(), u = t.replace(/(.)\1+/g, '$1'); if (t.length < 2) return 'short'; if (BADEX.has(t) || BADEX.has(u) || BADIN.some(w => t.includes(w) || u.includes(w.replace(/(.)\1+/g, '$1')) && w.length > 3)) return 'rude'; if (S.coys.some(c => c.id !== id && c.name.toLowerCase() === t)) return 'taken'; return ''; }
const NAMEW = { short: 'Two letters or more', rude: 'Please choose another name', taken: 'Another company has this name' };

/* ---- every house gets a block number when it is built, and keeps it ---- */
const NOBLK = new Set(['jetty', 'parade', 'field', 'track', 'fit', 'soc', 'range', 'grenade', 'battle', 'urban', 'pool', 'seas', 'climb', 'tower']);
const blkOf = b => { if (!b || BLD[b.t].cat === 'green' || NOBLK.has(b.t) || b.tn) return 0; if (!b.bn) { let n = 1; const u = new Set(S.blds.map(e => e.bn)); while (u.has(n)) n++; b.bn = n; } return b.bn; };
const coyNm = b => { const c = b && b.coy && ['parade', 'bunk', 'wash', 'office'].includes(b.t) ? coyOf(b.coy) : null; return c ? c.name : ''; };

/* ---- the headquarters: the next level opens after 60, 120, 240 ... graduates ---- */
{ const G = [0, 60, 120, 240, 480, 960, 1920, 3840], T = [0, 0, 2, 3, 5, 7, 9, 11], O = [
    ['parade', 'office', 'bunk', 'wash', 'cook', 'fit', 'class', 'range', 'barber', 'd_tree', 'd_bush', 'd_flower', 'd_bench', 'd_lamp'],
    ['store', 'field', 'canteen', 'med', 'guard', 'd_palm', 'd_board', 'd_garden'],
    ['soc', 'arm', 'power', 'water', 'track', 'd_pink', 'd_rock', 'd_flag'],
    ['rec', 'quiet', 'climb', 'db', 'd_frangi', 'd_pond'],
    ['grenade', 'gym', 'seas', 'visit', 'd_gun'],
    ['pool', 'tower', 'sim'], ['battle', 'lab', 'd_statue'], ['urban']];
  HQ.forEach((h, i) => { h.need = i ? { grad: G[i], ...(T[i] ? { team: T[i] } : {}) } : undefined; h.open = O[i]; h.roles = h.roles.filter(r => r !== 'rsm'); }); HQ[0].roles.push('rsm'); }

/* ---- the call-up: special batches ---- */
/* batches with something special about them. add: how they start, goal: what the Ministry hopes for, sg: the thing they are good at, wk: the thing they are bad at */
const SPB = {
  ath: { n: 'Sportsmen', ic: 'run', t: 'Runners, swimmers, footballers. Fit, but not used to orders.', add: { fit: 18, disc: -6 }, sg: 'fit', wk: 'disc', goal: ['fit', 76] },
  tec: { n: 'Technicians', ic: 'wrench', t: 'They repair everything. They run from nothing.', add: { mind: 12, tec: 14, fit: -6 }, sg: 'mind', wk: 'fit', goal: ['mind', 74] },
  sho: { n: 'Shooting club', ic: 'target', t: 'Quiet boys with very steady hands.', add: { aim: 20 }, sg: 'aim', wk: 'field', goal: ['aim', 80] },
  sea: { n: 'Sons of fishermen', ic: 'fnet', t: 'They know the wind, the tide and the stars. A classroom scares them.', add: { sea: 22, field: 12, mind: -7 }, sg: 'field', wk: 'mind', goal: ['field', 74] },
  trb: { n: 'The difficult ones', ic: 'warn', t: 'Three schools gave up on them. The Ministry asks: can you?', add: { disc: -13, mo: -10, fit: 5 }, sg: 'fit', wk: 'disc', goal: ['disc', 68] },
  sch: { n: 'Scholars', ic: 'gradcap', t: 'Top marks in everything except push-ups.', add: { mind: 20, ld: 12, fit: -8 }, sg: 'mind', wk: 'fit', goal: ['mind', 80] },
  hvy: { n: 'The heavy batch', ic: 'scale', t: 'They stay seventeen weeks and want to lose weight.', kind: 'fit', add: {}, sg: 'disc', wk: 'fit', goal: ['fit', 60] }
};
/* who comes when: rules9.js */

/* ---- tents: when beds are missing the engineers put up tents beside the square. They are free, wet and loud ---- */
const isTent = b => !!(b && b.tn);
function pitch(c) { /* only as many tents as beds are missing for sixty more: thirty places each */
  const miss = bedNeed(c)[0] + Math.ceil(PLT / SEC) - c.bbm.length; let n = 0; for (let k = 0; k < Math.ceil(miss / 2); k++) { let best = null, bd = 1e9; const s = c.sq; for (const r of [0, 1]) { const [w, d] = dims('bunk', r); for (let z = Math.floor(s.z - COYR + 2); z < s.z + s.d + COYR - 2 - d; z++) for (let x = Math.floor(s.x - COYR + 2); x < s.x + s.w + COYR - 2 - w; x++) { const e = Math.hypot(x + w / 2 - s.cx, z + d / 2 - s.cz); if (e >= bd || whyNot('bunk', x, z, r)) continue; bd = e; best = [x, z, r]; } } if (!best) break; const b = place('bunk', best[0], best[1], best[2], true, { tn: 1, b: 1 }); b.sp = 0; n++; } syncMap(); return n;
}
/* tents that nobody needs are folded up again */
function foldTents() { let n = 0; for (const b of S.blds.filter(isTent)) { const c = coyOf(b.coy); if (!c || !c.bbm) { S.blds = S.blds.filter(q => q !== b); n++; syncMap(); continue; } const [m] = bedNeed(c), real = c.bunks.filter(e => !e.tn && !e.fw && e.b >= 1).reduce((a, e) => a + bedsOf(e) / SEC, 0), tn = c.bunks.filter(isTent), left = m - real; if (left <= 0 || tn.length > Math.ceil(left / 2)) { S.blds = S.blds.filter(q => q !== b); n++; syncMap(); } } if (n) emit('fold', n); return n; }
const inTents = q => { const e = q && bedOf(q, 0); return !!(e && e[0].tn); };
const tentMen = () => S.cls.reduce((n, q) => n + (q.st === 'train' && inTents(q) ? q.n : 0), 0);

ferryDay = function () {
  const f = RT.ferry; if (!f || f.day !== S.day || !f.L.length && !f.lost) return; const y = dateOf(S.day), nm = `${String(y.m + 1).padStart(2, '0')}/${String(y.y).slice(2)}`, L = [];
  for (const [id, p, w, no] of f.L) { const c = coyOf(id); if (!c || pltAt(c, p)) continue; if (no) pitch(c); const kd = c.kind; if (f.sp && SPB[f.sp].kind) c.kind = SPB[f.sp].kind; const q = arrive(c, p, w); c.kind = kd; q.itk = nm; if (f.sp) special(q, f.sp); L.push(q); }
  if (f.lost) { S.mo.x = clamp((S.mo.x || 0) - 5, -14, 14); S.tot.lost = (S.tot.lost || 0) + f.lost; emit('turned', f.lost); } if (!L.length) { RT.ferry = nextFerry(); return; } emit('ferry', L); if (!S.wait) for (const q of L) landed(q); RT.ferry = nextFerry(); RT.chk = 1;
};
function special(q, k) { const A = SPB[k], T = q.T; q.spb = k; for (let i = 0; i < q.n; i++) { const o = i * TK; for (const s in A.add) T[o + F_[s]] = clamp(T[o + F_[s]] + A.add[s] * (.6 + hash2(i, q.id) * .8), 1, 82); for (let j = 0; j < 5; j++) T[o + 10 + j] = T[o + j]; } q.sf = q.sf || null; }
/* three ways to train a special batch: what they are good at, what they are bad at, or a little of everything */
const SPWAY = k => { const A = SPB[k]; return [[`Make them masters`, { [A.sg]: 1.35 }], ['Work on the weak side', { [A.wk]: 1.45 }], ['A little of everything', { fit: 1.1, aim: 1.1, field: 1.1, disc: 1.1, mind: 1.1 }]]; };
const spK = (q, s) => (q.sf && q.sf[s]) || 1;

/* ---- the plate counts: what they eat changes how they learn. 1 = as usual ---- */
function foodK(s) { const P = S.plate, g = [-.03, 0, .04][S.ingr], v = { fit: (P.meat - 2.5) * .05 - Math.max(0, P.sweet - 1) * .05, field: (P.rice - 2.5) * .045 + (P.meat - 2.5) * .015, aim: (P.veg - 2.5) * .035 + (P.fruit - 1) * .02, mind: (P.fruit - 1) * .05 + (P.veg - 2.5) * .02 - Math.max(0, P.rice - 4) * .03, disc: plateOk() ? .03 : -.03 }[s]; if (v === undefined) return 1; const M = RT.mp, fed = M && nIn() ? 1 - Math.min(1, M.lack / Math.max(1, nIn())) : ofType('cook').length ? 1 : 0; return clamp(1 + v + g, .82, 1.2) * lerp(.8, 1, fed); }
const FOODW = { fit: 'meat', field: 'rice', aim: 'vegetables', mind: 'fruit', disc: 'a full plate' };
/* everything that makes a platoon learn one thing faster */
const gainK8 = (q, s) => bdgK(q, s) * best9K(q, s) * foodK(s) * spK(q, s) * awK(q, s) * (s === 'disc' ? sqK(q) : 1) * polX(s) * polX('all') * (s === 'mind' ? 1 + mPerk('medu') : 1);

/* ---- the parade square: how many people fit, and what a higher level adds ---- */
const PARL = [null, null, ['Drill stand', 'A drill instructor can work here'], ['Seats for families', 'Graduation lifts the whole camp'], ['Lights', 'Drill also in the evening'], ['Band stand', 'Flag raising lifts morale every day']];
const sqMen = b => { const c = coyOf(b.id); return c ? clsOf(c).filter(q => q.st === 'train' && !isAway(q)).reduce((a, q) => a + q.n, 0) : 0; };
/* too many people on a small square: those at the back see nothing */
const sqK = q => { const c = coyOf(q.coy), b = c && c.sq; if (!b) return 1; const n = sqMen(b), v = capRaw(b); return n > v ? clamp(v / n, .6, 1) : 1; };
const drillS = c => c && c.sq && c.sq.L >= 2 ? postS('d:' + c.id) : null;

/* ---- awards that do what they say. S.awx: [effect, who, until] ---- */
const AWX = { up: ['The weakest quarter learns 40% faster for a week', 'trend'], top: ['Everybody in the platoon learns 12% faster for a week', 'star'], disc: ['Discipline grows 60% faster in the whole camp for a week', 'shield'] };
const awK = (q, s) => { let v = 1; for (const a of S.awx || []) { if (a.till < S.day) continue; if (a.k === 'top' && a.q === q.id) v *= 1 + .12 * (1 + Tree9.g('sow')); if (a.k === 'disc' && s === 'disc') v *= 1 + .6 * (1 + Tree9.g('sow')); } return v; };
const awLow = q => (S.awx || []).some(a => a.k === 'up' && a.q === q.id && a.till >= S.day);
/* the lowest quarter of a platoon today */
const lowQ = q => { const L = []; for (let i = 0; i < q.n; i++) L.push([i, scoreOf(q.T, i * TK)]); L.sort((a, b) => a[1] - b[1]); return new Set(L.slice(0, Math.ceil(q.n / 4)).map(e => e[0])); };

/* ---- records of the school. When two are equal, the better record decides ---- */
const REC8 = { run: ['Fastest 2.4 km', 'run', 1], sit: ['Most sit-ups', 'fit', 0], shot: ['Best shooting', 'aim', 0], obs: ['Fastest obstacle course', 'soc', 1], all: ['Best result', 'crown', 0] };
/* numbers of one recruit that belong to his abilities, always the same for the same person */
function feats(q, i) { const T = q.T, o = i * TK, h = k => (hash2(i * 13 + k, q.id) - .5), f = clamp((T[o] + h(1) * 9 + (23 - T[o + 8]) * 1.1) / 100, .02, 1.04), a = clamp((T[o + 1] + h(2) * 8) / 100, 0, 1.03); return { run: +lerp(15.8, 8.05, f).toFixed(3), sit: Math.round(lerp(12, 66, clamp(f + h(3) * .1, 0, 1.05))), shot: Math.round(clamp(8 + a * 33 + h(4) * 3, 0, 40)), obs: +lerp(17.5, 7.9, clamp((T[o] * .5 + T[o + 2] * .5) / 100 + h(5) * .08, 0, 1.03)).toFixed(3) }; }
/* a number that also tells those with a full score apart: result first, then the run, then shooting */
const rank8 = (q, i) => { const e = feats(q, i); return scoreOf(q.T, i * TK) + (16 - e.run) * .055 + e.shot * .003; };
function keepRecs(q) { const R = S.recs = S.recs || {}, out = []; for (const k of ['run', 'sit', 'shot', 'obs', 'all']) { const low = REC8[k][2]; let b = -1, v = low ? 1e9 : -1; for (let i = 0; i < q.n; i++) { if (q.T[i * TK + 7] > 0) continue; const x = k === 'all' ? scoreOf(q.T, i * TK) : feats(q, i)[k]; if (low ? x < v : x > v) { v = x; b = i; } } if (b < 0) continue; const o = R[k]; if (!o || (low ? v < o.v - 1e-6 : v > o.v + 1e-6)) { const p = who(q, b); R[k] = { v, nm: p.nm, face: p.face, from: clsName(q), d: S.day }; if (o) out.push([k, b, v, o.v]); } } return out; }
const recT = (k, v) => k === 'run' || k === 'obs' ? mmss(v) + ' min' : k === 'all' ? v.toFixed(1) : k === 'shot' ? `${v} of 40` : String(v);

/* first the result as everybody sees it, then the 2.4 km, then shooting */
const cmp8 = (q, a, b) => { const T = q.T, x = Math.round(scoreOf(T, a * TK)), y = Math.round(scoreOf(T, b * TK)); if (x !== y) return y - x; const e = feats(q, a), f = feats(q, b); return e.run - f.run || f.shot - e.shot; };

/* ---- the sergeant major of the island is there from the first day, like Nadia ---- */
const rsmWho = () => ({ nm: 'Karam Singh', g: 's', face: -2, fem: 0 });

/* ---- the General himself: five skills that grow with use. The staff adds its own; together they can pass 100 ---- */
const GSK = {
  neg: ['Negotiation', 'shake', 'Ministries, money and contracts', ['fin', 'pr', 'co']], com: ['Communication', 'mega', 'Press, parents and speeches', ['sec', 'pr', 'scout']], cou: ['Counselling', 'heart', 'Sad, scared and angry people', ['care', 'mo', 'rsm']],
  led: ['Leadership', 'flag', 'Danger, storms and hard days', ['rsm', 'co', 'trn']], pln: ['Planning', 'knight', 'Searches, projects and discoveries', ['trn', 'eng', 'log', 'secu']]
};
const gsk0 = () => ({ neg: 18, com: 22, cou: 18, led: 30, pln: 22 });
const gOwn = k => (S.gsk = S.gsk || gsk0())[k] || 0;
const gTeam = k => { let v = 0; for (const r of GSK[k][3]) { const s = roleS(r); if (s) v += Math.min(34, 6 + bonusOf(s, ROLE[r].k) * .11 + s.lv * .3 + (s.rk || 0)); } if (k === 'cou' && ofType('quiet').length) v += 8 + ofType('quiet')[0].L * 3; if (k === 'com' && ofType('visit').length) v += 6; return Math.round(v * (1 + (S.room && S.room.sc || 0) * .003) + Off8.g(k)); };
const gVal = k => Math.round(gOwn(k)) + gTeam(k);
/* chance that something works out. lv: how hard it is, 0-100. Over 100 points the effect grows, up to three times */
const gChance = (k, lv) => clamp(.5 + (gVal(k) - lv) / 100 * .62, .06, .97), gBig = k => { const v = gVal(k); return v <= 100 ? 1 : Math.min(3, 1 + (v - 100) / 35); };
function gGrow(k, n = 1) { if (!GSK[k]) return; const v = gOwn(k), w = Math.min(100, v + n * Math.pow(clamp((108 - v) / 90, .06, 1), 1.6)); S.gsk[k] = w; if (Math.floor(w / 10) > Math.floor(v / 10)) emit('gskill', k, Math.floor(w)); }
/* the rank of the General grows with the school: one star, two stars, three stars */
const GRK = [['BG', 'Brigadier-General', 1], ['MG', 'Major-General', 2], ['LG', 'Lieutenant-General', 3]], gRank = () => GRK[!S || S.demo ? 0 : hqL() >= 8 ? 2 : hqL() >= 5 ? 1 : 0];

/* ---- favourites: five of the staff, five recruits ---- */
const FAV = 5, favs = () => S.fav = S.fav || { s: [], r: [] };
const isFavS = id => favs().s.includes(id), isFavR = (q, i) => favs().r.some(e => e.q === q.id && e.i === i);
function favS(id) { const L = favs().s; if (L.includes(id)) { favs().s = L.filter(x => x !== id); return 0; } if (L.length >= FAV) return -1; L.push(id); return 1; }
function favR(q, i) { const F = favs(); if (isFavR(q, i)) { F.r = F.r.filter(e => !(e.q === q.id && e.i === i)); return 0; } if (F.r.length >= FAV) return -1; const p = who(q, i); F.r.push({ q: q.id, i, nm: p.nm, face: p.face, d: S.day }); q.T[i * TK + F_.fl] |= FL.watch; return 1; }

/* ---- posting: a wish for one recruit. When the points are there on the last day, he goes there ---- */
const wishOf = (q, i) => q.wish && q.wish[i] || '';
function setWish(q, i, u) { q.wish = q.wish || {}; if (q.wish[i] === u || !u) delete q.wish[i]; else q.wish[i] = u; }

/* ---- what lies around a place: jungle, sea, a hill, quiet. Every kind of place likes something else ---- */
const NAT8 = {
  climb: { hill: 1, forest: .15 }, field: { forest: .85, hill: .3 }, soc: { forest: .5, hill: .35 }, battle: { forest: .5, hill: .5 }, seas: { sea: 1 }, range: { hill: .9, forest: .25 }, grenade: { hill: .8, forest: .3 }, tower: { sea: .5, hill: .5 }, guard: { hill: .6, sea: .4 }, water: { hill: 1 }, power: { sea: 1 },
  bunk: { forest: .55, sea: .45 }, quiet: { forest: .6, sea: .5 }, med: { forest: .5, sea: .5 }, canteen: { sea: .7, forest: .3 }, visit: { sea: .8, forest: .3 }, rec: { sea: .7, forest: .3 }, cook: { sea: .5, forest: .4 }, class: { forest: .8 }, fit: { sea: .6, forest: .4 }, track: { sea: .4, forest: .5 }, pool: { sea: .4, forest: .4 }, urban: { hill: .4, forest: .4 }, parade: { sea: .5, forest: .3 }, jetty: { sea: 1 }
};
const NATW = { forest: ['Jungle', 'jungle'], sea: ['Sea', 'wave'], hill: ['Hill', 'hill'] };
/* 0 to 1 each, inside the circle of the building. R1: the circle at level 1; f: how much bigger it is now */
function natRaw(x, z, w = 8, d = 6, R1 = 10, f = 1) {
  const R = R1 * f, far = (a, b) => Math.hypot(Math.max(0, Math.abs(a - x) - w / 2), Math.max(0, Math.abs(b - z) - d / 2)); let t = 0, h = 0, s = 1e9; for (const q of W.trees) if (!q.cut && far(q.x, q.z) < R) t++;
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) s = Math.min(s, W.sdAt(clamp(x + a * w / 2, 1, MAP - 2), clamp(z + b * d / 2, 1, MAP - 2))); for (const [a, b, r] of HILLS) h = Math.max(h, clamp(1 - (far(a, b) - r) / (R1 * 1.1 * f)));
  return { forest: clamp(t / (.11 * (2 * R1 * (w + d) + PI * R1 * R1) * Math.pow(f, .6))), sea: clamp(1 - (s - 3) / (R1 * 1.3 * f)), hill: h };
}
/* nature only ever helps: nothing around means no bonus, never a loss */
function natOf(t, x, z, w, d, L = 1) { const N = NAT8[t]; if (!N) return null; const r = natRaw(x, z, w, d, Math.min(12, RAD8[t] || 10), reachF(L)); let a = 0, m = 0; for (const k in N) { a += N[k] * r[k]; m += N[k]; } const v = clamp(a / Math.max(.75, Math.min(1, m))); return { v, r, N, e: Math.round(v * 35) }; }
/* the numbers of a building that stands do not change every frame */
const natB = b => { const k = b.id + '|' + b.x + '|' + b.z + '|' + b.L + '|' + (RT.tv || 0); const c = RT.nat = RT.nat || new Map(); let v = c.get(k); if (v === undefined) { if (c.size > 600) c.clear(); c.set(k, v = natOf(b.t, b.cx, b.cz, b.w, b.d, b.L)); } return v; };

/* ---- the guardhouse watches a circle around it. Inside, hardly anybody gets in or out ---- */
const guardR = b => Math.round(RAD8.guard * dogs9() * reachF(b.L) * clamp(mulS(b, 'sec'), .8, 1.5));
/* how much of the camp is watched: 0 to 1 */
function guarded() { const G = ofType('guard'); if (!G.length) return 0; let n = 0, a = 0; for (const b of S.blds) { if (BLD[b.t].cat === 'green' || b.b < 1 || b.t === 'jetty') continue; a++; if (G.some(g => dist2(g.cx, g.cz, b.cx, b.cz) < guardR(g) + 2)) n++; } return a ? n / a : 0; }
const inGuard = (x, z) => ofType('guard').some(g => dist2(g.cx, g.cz, x, z) < guardR(g));

/* ---- graduates who come back. From the officer cadet school one in twenty comes back as a rare officer, one in a hundred as a legend.
   A legend comes at most every second year. The best of the others may come back too, as sergeants or as officers ---- */
const LGAP = 720;
function back8() {
  const L = S.alum.filter(a => !a.used && S.day - a.d > 200), out = []; for (const a of L) { if (a.u !== 'ocs' || a.rl) continue; a.rl = 1; const p = rand(), leg = p < .01 * (1 + Tree9.g('leg')) && S.day - (S.lgd || -9999) > LGAP; if (leg || p < .06 * (1 + Tree9.g('back'))) { a.used = 1; out.push(mkBack(a, leg ? 4 : a.v >= 90 && rand() < .3 ? 3 : 2, 1)); if (leg) { S.lgd = S.day; emit('legend', out[out.length - 1], 'grad'); } } }
  const old = L.filter(a => !a.used && a.u !== 'ocs'); if (old.length && (chance(.3 * (1 + Tree9.g('back'))) || !S.flags.back1)) { S.flags.back1 = 1; const a = old.sort((x, y) => y.v - x.v)[rint(0, Math.min(5, old.length - 1))]; a.used = 1; const off = (a.ld || 0) >= 50 || a.v >= 82 && chance(.45); out.push(mkBack(a, a.v >= 90 || a.star && a.v > 80 ? 2 : a.v >= 76 ? 1 : 0, off)); } return out;
}
function mkBack(a, r, off) { const y = (S.day - a.d) / 365, sk = off ? 'lead' : { fit: 'fit', aim: 'aim', field: 'field', disc: 'lead', mind: 'teach' }[a.b], rk = clamp(Math.floor(y * (off ? .30 : .42) + (r >= 3 ? 1 : 0)), 0, off ? 3 : 6); /* years in the service count for the rank; everybody begins here on level 1 */ return newStaff(r, sk, { nm: a.nm, face: a.face, g: a.g, org: a.from, fem: a.g && isFem(a.g) ? 1 : 0, rk, ...(off ? { k: 'o', crs: rk >= 2 ? { occ: 1 } : {} } : { crs: rk >= 4 ? { smc: 1 } : {} }) }); }
/* chance that a course lifts somebody to the next rarity */
const CRSUP = [.45, .30, .14, .03], crsChance = (s, k) => s.r >= 4 || k === 'refr' && s.r > 1 ? 0 : clamp(CRSUP[s.r] * (k === 'refr' ? .5 : 1) * (1 + wingV('acad')), 0, .7);

/* ---- insides: from headquarters level 4 on you decide how close people live, and what they get ---- */
const INLV = 4;
const DENS = { bunk: [['Roomy', .5, { mood: 6, rest: .10, eff: 0 }], ['Normal', 1, {}], ['Tight', 1.5, { mood: -9, rest: -.14, germ: .25 }]], cook: [['Small tables', .75, { mood: 4 }], ['Long tables', 1, {}], ['Standing', 1.5, { mood: -6 }]], class: [['In a circle', .75, { eff: .14 }], ['Rows', 1, {}], ['Packed', 1.5, { eff: -.14 }]], med: [['Single rooms', .5, { heal: .25, mood: 1 }], ['Wards', 1, {}], ['Beds in the corridor', 1.5, { heal: -.2, mood: -2 }]], gym: [['Few machines', .5, { eff: .16 }], ['Normal', 1, {}], ['Full', 1.5, { eff: -.12 }]], rec: [['Sofas', .5, { mood: 2 }], ['Normal', 1, {}], ['Full', 1.5, { mood: -1 }]], wash: [['Own cabins', .5, { mood: 3 }], ['Normal', 1, {}], ['One long pipe', 1.5, { mood: -4 }]] };
/* extras: [name, sign, price for one floor, a month for one floor, effect, first year, words] */
const AMEN = {
  fan: ['Ceiling fans', 'cfan', 900, 20, { rest: .05, mood: 1 }, 0, ['bunk', 'class', 'cook', 'rec', 'office', 'med', 'canteen']], ac: ['Air conditioning', 'aircon', 7800, 170, { rest: .14, mood: 5, eff: .08 }, 1980, ['bunk', 'class', 'rec', 'office', 'med', 'gym', 'sim', 'lab', 'visit', 'cook']],
  mat: ['Thick mattresses', 'mattress', 2400, 0, { rest: .10, mood: 1 }, 0, ['bunk', 'med']], sheet: ['New bed sheets', 'sheets', 1100, 25, { mood: 2, germ: -.15 }, 0, ['bunk', 'med']], lock: ['Own lockers', 'locker', 1600, 0, { mood: 2, disc: .03 }, 0, ['bunk', 'gym']], net: ['Mosquito nets', 'mnet', 500, 5, { germ: -.2 }, 0, ['bunk', 'med']],
  web: ['Internet', 'router', 5200, 120, { mood: 6, disc: -.03 }, 1998, ['bunk', 'rec', 'visit', 'class', 'canteen']], hot: ['Hot water', 'shower', 2600, 60, { mood: 3, germ: -.1 }, 0, ['wash']], radio: ['Radio', 'radio', 700, 5, { mood: 2 }, 0, ['bunk', 'canteen', 'cook', 'rec', 'barber']], tv: ['Television', 'screen', 2200, 20, { mood: 3 }, 1970, ['rec', 'canteen', 'visit']], board: ['New blackboards', 'chart', 900, 0, { eff: .06 }, 0, ['class']], proj: ['Projector', 'projector', 3800, 30, { eff: .12 }, 1975, ['class', 'sim', 'lab']], kit: ['Steel kitchen', 'ladle', 5400, 40, { eff: .15, germ: -.1 }, 0, ['cook', 'canteen']], xray: ['X-ray machine', 'med', 9800, 60, { heal: .25 }, 0, ['med']], play: ['Table football', 'puzzle', 1200, 0, { mood: 2 }, 0, ['rec', 'canteen']], mir: ['Big mirrors', 'lens', 800, 0, { disc: .04 }, 0, ['barber', 'gym', 'bunk']]
};
const amenOf = b => Object.keys(AMEN).filter(k => AMEN[k][6].includes(b.t) && yr() >= AMEN[k][5]);
const hasIn = b => hqL() >= INLV && b.b >= 1 && !b.tn && (DENS[b.t] || amenOf(b).length > 0);
const densOf = b => DENS[b.t] ? DENS[b.t][b.dn === undefined ? 1 : b.dn] : null, amenCost = (b, k) => Math.round(AMEN[k][2] * (b.F || 1) * costK() / 10) * 10;
/* the sum of what the inside does: rest, mood, eff, germ, heal, disc */
function inE(b) { const e = { rest: 0, mood: 0, eff: 0, germ: 0, heal: 0, disc: 0, run: 0 }, d = densOf(b); if (d) for (const k in d[2]) e[k] += d[2][k]; if (b.am) for (const k in b.am) if (b.am[k] && AMEN[k]) { for (const q in AMEN[k][4]) e[q] += AMEN[k][4][q]; e.run += AMEN[k][3] * (b.F || 1); } return e; }
function buyAmen(b, k) { if (b.am && b.am[k]) { b.am[k] = 0; } else { const c = amenCost(b, k); if (!canPay(c)) return false; pay(-c, 'build'); b.sp = (b.sp || 0) + c; (b.am = b.am || {})[k] = 1; } RT.fn.clear(); RT.near.clear(); sums(); return true; }
/* tighter or roomier: people must still have a bed */
function setDens(b, i) { const o = b.dn; b.dn = i; RT.near.clear(); RT.fn.clear(); syncMap(); if (b.t === 'bunk' && RT.coys.some(c => { const [m, w] = bedNeed(c); return (m || w) && (c.bbm.length < m || c.bbw.length < w); })) { b.dn = o; syncMap(); return false; } RT.mp = RT.wp = null; sums(); shortages(); return true; }

/* ---- blueprints: a piece of the camp, kept to build again ---- */
const BPLV = 4, BPMAX = 6;
function bpTake(x0, z0, x1, z1) { const B = [], R = []; let mx = 1e9, mz = 1e9, Mx = -1, Mz = -1; const box = (x, z, w, d) => { mx = Math.min(mx, x); mz = Math.min(mz, z); Mx = Math.max(Mx, x + w); Mz = Math.max(Mz, z + d); }; for (const b of S.blds) { if (BLD[b.t].one || b.tn || b.cx < x0 || b.cx > x1 || b.cz < z0 || b.cz > z1) continue; B.push([b.t, b.x, b.z, b.r, b.E || 0]); box(b.x, b.z, b.w, b.d); } for (const [k, t] of S.roads) { const x = k % MAP, z = Math.floor(k / MAP); if (x + .5 < x0 || x + .5 > x1 || z + .5 < z0 || z + .5 > z1) continue; R.push([x, z, t]); box(x, z, 1, 1); } if (!B.length) return null; return { b: B.map(e => [e[0], e[1] - mx, e[2] - mz, e[3], e[4]]), r: R.map(e => [e[0] - mx, e[1] - mz, e[2]]), w: Mx - mx, d: Mz - mz }; }
const bpCost = p => p.b.reduce((a, e) => a + priceOf(e[0]), 0) + p.r.reduce((a, e) => a + roadCost(e[2]), 0);
/* what does not fit at this place: the numbers of the houses and roads in the way */
function bpBad(p, X, Z) { const bad = new Set(); p.b.forEach((e, i) => { if (!isOpen(e[0])) bad.add(i); else { const w = whyNot(e[0], X + e[1], Z + e[2], e[3], 0); if (w) bad.add(i); } }); p.r.forEach((e, i) => { const x = X + e[0], z = Z + e[1], k = z * MAP + x; if (x < 1 || z < 1 || x >= MAP - 1 || z >= MAP - 1 || !owned(k) || !W.walk(x, z) || RT.grid[k] !== -1) bad.add('r' + i); }); return bad; }
function bpBuild(p, X, Z) { const bad = bpBad(p, X, Z), c = bpCost(p); if ([...bad].some(e => typeof e === 'number')) return 'space'; if (!canPay(c)) return 'cash'; for (const [i, e] of p.r.entries()) if (!bad.has('r' + i)) setRoad(X + e[0], Z + e[1], e[2]); for (const e of p.b) place(e[0], X + e[1], Z + e[2], e[3]); syncMap(); RT.ferry = nextFerry(); return ''; }
