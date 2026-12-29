'use strict';
/* ---------- Version 9: careers. Everybody begins on level 1. On level 10 he is ready for the next rank, and you decide how he goes on:
   lead people, train people, or work for the staff. The ladders and the courses follow the real careers in the Singapore Armed Forces ---------- */

/* t: what he is called on a grade; c: the course for that grade [name, days]; w: which posts it helps */
const PATHS = {
  s: {
    cmd: { n: 'Command', ic: 'sgt', say: 'Leads people', w: 'Posts in a company', t: g => g < 1 ? 'Section commander' : g < 4 ? 'Platoon sergeant' : g < 7 ? 'Company sergeant major' : g < 9 ? 'Regimental sergeant major' : 'Division sergeant major', c: g => g < 4 ? ['Platoon sergeant course', 14] : g < 7 ? ['Company sergeant major course', 21] : g < 9 ? ['Regimental sergeant major course', 28] : ['Senior leadership course', 35] },
    trn: { n: 'Training', ic: 'target', say: 'Teaches others', w: 'Ranges, halls and tracks', t: g => g < 3 ? 'Instructor' : g < 5 ? 'Senior trainer' : g < 7 ? 'Chief trainer' : g < 9 ? 'Master trainer' : 'Chief master trainer', c: g => g < 3 ? ['Instructor course', 14] : g < 7 ? ['Senior instructor course', 21] : ['Master instructor course', 28] },
    stf: { n: 'Staff', ic: 'clip', say: 'Plans and supplies', w: 'Desks at headquarters', t: g => g < 4 ? 'Operations specialist' : g < 7 ? 'Operations warrant officer' : 'Regimental quartermaster', c: g => g < 4 ? ['Operations course', 14] : g < 7 ? ['Quartermaster course', 21] : ['Joint leadership course', 28] }
  },
  o: {
    cmd: { n: 'Command', ic: 'offcap', say: 'Leads people', w: 'Posts in a company', t: g => ['Platoon commander', 'Platoon commander', 'Company commander', 'Company commander', 'Battalion commander', 'Brigade commander'][g] || 'Brigade commander', c: g => g < 2 ? ['Platoon commander course', 14] : g < 3 ? ['Company tactics course', 21] : g < 4 ? ['Company command course', 28] : g < 5 ? ['Command and staff course', 42] : ['War college', 60] },
    trn: { n: 'Training', ic: 'bookbulb', say: 'Teaches others', w: 'Ranges, halls and tracks', t: g => ['Officer instructor', 'Officer instructor', 'Course commander', 'Head of training', 'School commander', 'Commander, training institute'][g] || 'School commander', c: g => g < 3 ? ['Instructor course', 14] : ['Senior instructor course', 28] },
    stf: { n: 'Staff', ic: 'clip', say: 'Plans and supplies', w: 'Desks at headquarters', t: g => ['Staff officer', 'Staff officer', 'Operations officer', 'Branch head', 'Head of department', 'Chief of staff'][g] || 'Staff officer', c: g => g < 4 ? ['Staff course', 21] : ['Command and staff course', 42] }
  }
};
const ladder = s => PATHS[s.k === 'o' ? 'o' : 's'];
/* which career a post belongs to */
const pathOf = key => key === undefined || key === null || key === 0 ? '' : typeof key === 'number' ? 'trn' : String(key).startsWith('r:') ? 'stf' : 'cmd';
/* every promotion on a path makes posts of that kind a tenth better */
const PATHV = .10, pathK = (s, key) => { const p = pathOf(key === undefined ? s.post : key); return 1 + PATHV * Math.min(6, (p && s.pv && s.pv[p]) || 0); };
const rankStep = s => .5 * (RAR[s.r][3] - RAR[s.r][2]) + 5;
/* the title he has now, in words */
const titleOf = s => s.npc ? (s.job || SKILL[s.sk][0]) : s.pt ? ladder(s)[s.pt].t(s.rk || 0) : s.k === 'o' ? 'Officer' : /WO/.test(rankOf(s)) ? 'Warrant officer' : 'Sergeant';
const ready9 = s => !!s && s.lv >= 10 && !s.crsd && !s.npc && !s.nad && !s.rsm && nextG(s) > 0;
const readyL = () => S.staff.filter(ready9);
/* ---- abilities: a new one, or one of his own gets better ---- */
const PKMAX = s => s.r + 3;
const newPerk = s => { const have = new Set(s.pk || []), own = shuffle(perksFor(s.sk)).filter(k => !have.has(k)), gen = shuffle(PERKG.slice()).filter(k => !have.has(k)), k = own[0] || gen[0]; if (!k || have.size >= PKMAX(s)) return ''; (s.pk = s.pk || []).push(k); return k; };
/* after a course: an ability goes up one step; who has none gets his first, by chance */
function better(s) { const L = (s.pk || []).filter(k => pkL(s, k) < 3); if (!L.length) { if (!(s.pk || []).length && chance(.5)) { const k = newPerk(s); if (k) s.nw = { k, d: S.day, first: 1 }; return k; } s.ef = (s.ef || 0) + 4; s.nw = { ef: 4, d: S.day }; return ''; } const k = pick(L); s.pl = s.pl || {}; s.pl[k] = pkL(s, k) + 1; s.nw = { k, d: S.day, l: s.pl[k] }; return k; }
/* the next rank. crs: he comes from the course for it: then the chance of a new ability is four times as high */
const NEWP = [.10, .40];
function promote(s, pt, crs) {
  const g = nextG(s); if (g < 0) return null; const old = rankOf(s), r = { s, old, b0: bonusOf(s, s.sk), nw: '', ef: 0, bt: '' }; s.rk = g; s.lv = 1; s.xp = 0; s.pt = pt || s.pt || 'cmd'; s.pv = s.pv || {}; s.pv[s.pt] = (s.pv[s.pt] || 0) + 1; s.ef = Math.round((s.ef || 0) + rankStep(s)); s.pr = (s.pr || 0) + 1;
  if (chance(NEWP[crs ? 1 : 0])) r.nw = newPerk(s); if (!r.nw) { r.ef = 6; s.ef += 6; } if (crs) { const k = (s.pk || []).find(q => pkL(s, q) < 3 && q !== r.nw); if (k) { s.pl = s.pl || {}; s.pl[k] = pkL(s, k) + 1; r.bt = k; } if (s.pt === 'cmd') { s.crs = s.crs || {}; if (s.k === 'o') { if (g >= 2) s.crs.occ = 1; if (g >= 4) s.crs.coc = 1; } else if (g >= 4) s.crs.smc = 1; } }
  s.prd = S.day; RT.fn.clear(); sums(); S.tot.prom = (S.tot.prom || 0) + 1; emit('promoted', s, r); return r;
}
/* the course before the promotion: price and days */
const proCost = (s, pt) => Math.round((900 + 700 * nextG(s)) * (s.k === 'o' ? 1.6 : 1) * (1 + S.ch * .05) / 50) * 50;
const proDays = (s, pt) => Math.max(3, Math.round(ladder(s)[pt].c(nextG(s))[1] / (1 + wingV('acad'))));
function sendPro(s, pt) { if (!ready9(s)) return false; const c = proCost(s, pt), n = proDays(s, pt); if (!canPay(c)) return false; pay(-c, 'event'); s.crsd = { k: 'pro', pt, till: S.day + n, n, nm: ladder(s)[pt].c(nextG(s))[0] }; RT.fn.clear(); emit('course', s, 'pro'); return true; }
const crsNm = s => s.crsd ? s.crsd.nm || SCRS[s.crsd.k].n : '';

/* ---- new faces for money: dearer each time, back to the first price on the first of January ---- */
const rrN = () => S.rr && S.rr.y === yr() ? S.rr.n : 0, rrCost = () => Math.round(400 * (1 - Tree9.g('hire')) * (1 + S.ch * .12) * Math.pow(1.7, rrN()) / 50) * 50;
function reroll(key) { const c = rrCost(); if (!canPay(c)) return false; pay(-c, 'hire'); S.rr = { y: yr(), n: rrN() + 1 }; if (key === undefined) { const keep = S.pool.filter(s => s.org); refreshPool(1); S.pool = [...keep, ...S.pool.filter(s => !s.org)]; } else delete S.off[candId(key)]; return true; }

/* ---- what a post does and what it needs. d: what he does, n: what he needs, r: how it is in the real army ---- */
const JOB9 = {
  p: { d: ['Is with his 60 recruits from morning to night', 'Everything they learn goes faster', 'Without him they learn a quarter slower'], r: 'In the army the platoon sergeant is second to the platoon commander. He looks after discipline, kit and meals.' },
  l: { d: ['Commands one platoon', 'Has a special power that you can use', 'Helps the platoon sergeant'], r: 'A lieutenant leads his platoon right after the Officer Cadet School. It is every young officer\'s first command.' },
  oc: { d: ['Commands up to four platoons', 'All of them learn faster', 'Has a special power for the whole company'], r: 'The officer commanding, the OC, is a captain or a major. He signs for everybody in the company.' },
  csm: { d: ['Keeps order in the whole company', 'More discipline every day', 'Leads the company on the square'], r: 'The company sergeant major, the CSM, is the senior warrant officer or master sergeant of the company. Everybody knows his voice.' },
  d: { d: ['Teaches drill on this square', 'Discipline grows faster'], r: 'Drill instructors learn their trade in a course of their own. They count the time for hundreds of people.' },
  co: { d: ['Second only to you', 'Everything in the school works better', 'Has a special power for the whole school'], r: 'The commanding officer, the CO, is a lieutenant colonel. A school has several hundred people under him.' },
  rsm: { d: ['Watches discipline on the whole island', 'Runs every big parade'], r: 'The regimental sergeant major carries the pace stick. He is the adviser of the commander for everybody who is not an officer.' },
  desk: { r: 'Staff officers and staff specialists plan, pay and supply. Without them nobody gets boots.' }, place: { r: 'Trainers stay for years and know their place better than anybody. Many of them come back as master trainers.' }
};
const jobOf = key => { if (typeof key === 'number') { const b = RT.byId.get(key), B = b && BLD[b.t]; return { ...JOB9.place, d: B ? [`Runs the ${B.n.toLowerCase()}`, 'The place works better for everybody', `${SKILL[B.sk][0]} counts here`] : [] }; } const a = String(key).split(':'); if (a[0] === 'r') { if (JOB9[a[1]]) return JOB9[a[1]]; const R = ROLE[a[1]]; return { ...JOB9.desk, d: [R.say, `${SKILL[R.k][0]} counts here`] }; } return JOB9[a[0] === 'c' ? a[2] : a[0]] || JOB9.p; };
const needOf = key => { const [o, g, c] = postMust(key), sk = postNeed(key)[0], L = [[SKILL[sk][1], `Trained for ${SKILL[sk][0].toLowerCase()}`]]; L.push(['chev', o === -1 ? 'Any rank' : `${RANKT[rankAt(o === 1, g)]} or higher`]); if (c) L.push(['diploma', SCRS[c].n]); return L; };
