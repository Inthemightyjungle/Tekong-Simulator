'use strict';
/* ---------- Version 9.2: every generation is different, and once in a few years a whole year is special ----------
   A generation changes slowly: what boys did at home is what they bring to the island. Every three to five years comes a year of its own kind.
   Nadia tells you a month before, with the places that help. ---------- */
const GEN92 = [
  { to: 1974, id: 'kamp', n: 'Kampong boys', ic: 'palm', t: 'They climb trees, swim and carry water. Many left school early.', add: { fit: 11, field: 8, sea: 8, mind: -10, tec: -3 }, bmi: -1.4, fat: .01, help: ['class', 'lib', 'med'] },
  { to: 1984, id: 'town', n: 'New town boys', ic: 'home', t: 'From new flats and factory benches. Used to a whistle.', add: { fit: 5, disc: 6, tec: 2, mind: -4, field: -2 }, bmi: -.5, fat: .03, help: ['class', 'field'] },
  { to: 1994, id: 'exam', n: 'Exam years', ic: 'bookbulb', t: 'They sat and studied. They know a lot and run little.', add: { mind: 8, disc: 3, fit: -4, field: -4 }, bmi: .5, fat: .07, help: ['fit', 'soc', 'field'] },
  { to: 2004, id: 'comp', n: 'Computer club', ic: 'monitor', t: 'They type faster than they walk.', add: { mind: 9, tec: 8, fit: -7, field: -5 }, bmi: 1.1, fat: .11, help: ['fit', 'track', 'field'] },
  { to: 2014, id: 'game', n: 'Gamers', ic: 'target', t: 'Quick eyes, quick thumbs. The rest of the body needs time.', add: { aim: 9, tec: 9, mind: 6, fit: -10, disc: -4 }, bmi: 1.7, fat: .15, help: ['fit', 'gym', 'parade'] },
  { to: 2026, id: 'phone', n: 'Smartphone years', ic: 'phone', t: 'They know everything in ten seconds and wait for nothing.', add: { mind: 11, tec: 13, fit: -7, field: -6, disc: -7 }, bmi: 1.3, fat: .13, help: ['parade', 'soc', 'field'] },
  { to: 2038, id: 'gymb', n: 'Gym and screens', ic: 'dumbbell', t: 'Strong arms, long shifts online. The jungle is news to them.', add: { fit: 3, mind: 12, tec: 17, field: -10, disc: -5 }, bmi: .6, fat: .09, help: ['field', 'nav', 'parade'] },
  { to: 9999, id: 'robo', n: 'Children of robots', ic: 'chip', t: 'Machines carried everything for them. Minds like knives.', add: { mind: 16, tec: 23, fit: -12, field: -10 }, bmi: 2.0, fat: .17, help: ['fit', 'gym', 'field'] }
];
/* years of their own kind. from and to: when they can come */
const WAVE92 = {
  heavy: { n: 'The sweet drinks year', ic: 'scale', from: 1984, t: 'Four of ten are too heavy.', say: 'The school doctors are worried, General. Four of ten in next year\'s class are too heavy.', add: { fit: -9, field: -3 }, bmi: 3.4, fat: .40, help: ['fit', 'gym', 'pool', 'cook'], tip: 'More fitness places, and less rice on the plate' },
  sharp: { n: 'The clever year', ic: 'gradcap', from: 1969, t: 'Top marks. Weak legs.', say: 'Next year\'s class has the best school marks ever, General. And the slowest runners.', add: { mind: 15, tec: 6, fit: -8, field: -3 }, help: ['fit', 'track', 'soc'], tip: 'Running track and obstacles' },
  tough: { n: 'The strong year', ic: 'dumbbell', from: 1969, t: 'They lift each other for fun. Books scare them.', say: 'Next year\'s class is strong, General. Very strong. Their teachers say: do not ask about the books.', add: { fit: 14, field: 6, mind: -11, tec: -4 }, help: ['class', 'lib', 'sim'], tip: 'Lecture halls and a library' },
  wild: { n: 'The restless year', ic: 'warn', from: 1970, t: 'Fast, loud and never on time.', say: 'I spoke to the headmasters, General. Next year\'s class does not like rules. At all.', add: { disc: -14, mo: -5, fit: 5 }, help: ['parade', 'barber', 'office', 'db'], tip: 'Drill, leaders and a good barber' },
  shy: { n: 'The homesick year', ic: 'heart', from: 1970, t: 'Good boys. They miss their beds.', say: 'Next year\'s class is quiet, General. Many never slept away from home.', add: { mo: -15, ld: -5, mind: 4 }, help: ['quiet', 'visit', 'canteen', 'rec'], tip: 'Quiet room, visitors, gardens' },
  dry: { n: 'Nobody can swim', ic: 'goggles', from: 1974, t: 'The pools were closed. They are afraid of water.', say: 'The public pools were closed for repairs, General. Hardly anybody in next year\'s class can swim.', add: { sea: -12, field: -5, aim: 3 }, help: ['pool', 'seas', 'olym'], tip: 'A pool, before the sea' },
  blur: { n: 'The year with glasses', ic: 'bulb', from: 1976, t: 'Half of them cannot see the target.', say: 'The eye doctors called, General. Half of next year\'s class wears thick glasses.', add: { aim: -10, mind: 9 }, help: ['range', 'sim', 'med'], tip: 'More time on the range and in the simulator' },
  city: { n: 'City children', ic: 'city', from: 1986, t: 'They have seen a jungle. On a screen.', say: 'Next year\'s class grew up between tall houses, General. They think a jungle is a shopping mall.', add: { field: -12, tec: 8 }, help: ['field', 'nav', 'climb'], tip: 'Field camp and trail' },
  owls: { n: 'The night owls', ic: 'moon', from: 1996, t: 'Awake at two, asleep at eight.', say: 'Next year\'s class goes to bed at three in the morning, General. Reveille will be a surprise.', add: { disc: -6, tec: 7, fit: -3 }, en: -18, help: ['bunk', 'wash', 'rec'], tip: 'Better bunks, enough rest' }
};
const genOf = y => GEN92.find(g => y <= g.to);
/* which year is special: the same for the whole game, different in every game */
const Wave92 = {
  c: null, list() { const s = (S.seed || 1) % 99991; if (this.c && this.s === s) return this.c; const L = [], used = []; let y = 1969 + Math.floor(hash2(s, 5) * 2), i = 0; while (y < 2110) { const K = Object.keys(WAVE92).filter(k => WAVE92[k].from <= y && !used.slice(-3).includes(k)), k = K[Math.floor(hash2(s + i * 7, 31) * K.length)]; L.push({ y, k }); used.push(k); y += 3 + Math.floor(hash2(s + i * 13, 17) * 3); i++; } this.s = s; return this.c = L; },
  at(y) { const e = this.list().find(q => q.y === y); return e ? e.k : ''; }, next(y) { return this.list().find(q => q.y > y) || null; }
};
/* what a class brings with it: the generation, and the year when it is special */
function shape92(q) {
  const G = genOf(q.y), k = Wave92.at(q.y), V = k ? WAVE92[k] : null, T = q.T, A = {}; for (const e of [G, V]) if (e) for (const s in e.add) A[s] = (A[s] || 0) + e.add[s]; const bm = (G.bmi || 0) + (V && V.bmi || 0), fat = V && V.fat ? V.fat : G.fat || 0; q.gen = G.id; if (k) q.wv = k;
  for (let i = 0; i < q.n; i++) { const o = i * TK; if (T[o + F_.fl] & FL.star) continue; for (const s in A) { const f = F_[s]; if (f === undefined) continue; T[o + f] = clamp(T[o + f] + A[s] * (.55 + hash2(i * 3 + f, q.id) * .9), 1, 72); } if (q.kind !== 'fit') { T[o + F_.bmi] = clamp(T[o + F_.bmi] + bm * .7, 15.6, 38); if (hash2(i, q.id + 77) < fat) { T[o + F_.bmi] = Math.max(T[o + F_.bmi], 27.4 + hash2(i, q.id + 5) * 6.5); T[o] = Math.max(2, T[o] - 6); } } if (V && V.en) T[o + F_.en] = clamp(T[o + F_.en] + V.en, 20, 100); for (let j = 0; j < 5; j++) T[o + 10 + j] = T[o + j]; T[o + F_.b0] = T[o + F_.bmi]; }
}
{ const P0 = newPlt; newPlt = function (...a) { const q = P0.apply(this, a); if (q && !S.demo) { shape92(q); RT.mp = RT.wp = null; sums(); } return q; }; }
/* what helps with a year or a generation: places one can build, or build better */
const chipG = A => Object.entries(A).filter(([k]) => SN[k] || SKN92[k]).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const N = SN[k] || SKN92[k]; return `<span class="${v > 0 ? 'gd1' : 'bd1'}" data-tip="s:${k}">${pic(N[1])}${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`; }).join('');
const SKN92 = { sea: ['Water skills', 'swim'], tec: ['Tech', 'chip'], aid: ['First aid', 'med'], ld: ['Leadership', 'sgt'], mo: ['Morale', 'happy'], en: ['Energy', 'bolt'] };
const helpG = L => L.filter(t => BLD[t] && (isOpen(t) || S.blds.some(b => b.t === t))).slice(0, 4);
function genCard92(y, o = {}) {
  const G = o.q && GEN92.find(g => g.id === o.q.gen) || genOf(y), k = o.q ? o.q.wv : Wave92.at(y), V = k ? WAVE92[k] : null, E = V || G, H = helpG(E.help), n = t => S.blds.filter(b => b.t === t && b.b >= 1).length;
  return `<div class="gn92 ${V ? 'wv' : ''}"><div class="gt92">${pic(E.ic)}<span><b>${V ? V.n : G.n}</b><small>${V ? `${y}. ${V.t}` : G.t}</small></span></div><div class="gs92">${chipG(V ? { ...V.add, ...(V.en ? { en: V.en } : {}) } : G.add)}${(V && V.fat || 0) > .2 ? `<span class="bd1">${pic('scale')}heavy</span>` : ''}</div>${H.length && !o.short ? `<div class="gh92"><small>${V ? V.tip : 'What helps them'}</small><div>${H.map(t => `<button data-a="${n(t) ? 'showb' : 'wantb'}" data-v="${t}">${pic(TYPEI[t] || BLD[t].ic)}<b>${BLD[t].n}</b><small>${n(t) ? `you have ${n(t)}` : 'build'}</small></button>`).join('')}</div></div>` : ''}</div>`;
}
/* in the calendar: this year, and the next one as soon as it is known */
const genBox92 = () => { if (S.demo) return ''; const d = dateOf(S.day), nx = S.gn && S.gn.w === d.y + 1 && Wave92.at(d.y + 1); return `<h3>The recruits of ${d.y}</h3>${genCard92(d.y)}${nx ? `<h3>Next year</h3>${genCard92(d.y + 1)}` : ''}`; };
/* Nadia tells it in December; a new generation is told in January */
const Gen92 = {
  open: 0, due() { if (this.open || !S || S.demo || !S.flags.first || S.h < 8.6 || S.h > 19.5) return 0; const d = dateOf(S.day), t = S.gn || (S.gn = { w: 0, g: '' }); if (d.m === 11 && Wave92.at(d.y + 1) && t.w !== d.y + 1) return 1; if (!t.g) { t.g = genOf(d.y).id; return 0; } if (t.g !== genOf(d.y).id) return 2; return 0; },
  tick() { const w = this.due(); if (!w) return; if (Main.sk || Main.flm) { const d = dateOf(S.day); if (w === 1) { S.gn.w = d.y + 1; const V = WAVE92[Wave92.at(d.y + 1)]; note(V.ic, `${d.y + 1}: ${V.n}. ${V.tip}`, ''); } else { S.gn.g = genOf(d.y).id; note(genOf(d.y).ic, `A new generation: ${genOf(d.y).n.toLowerCase()}. ${genOf(d.y).t}`, ''); } return; } if (Ev6.calm()) this.run(w); },
  async run(w) {
    const d = dateOf(S.day), y = w === 1 ? d.y + 1 : d.y, k = Wave92.at(y), V = w === 1 ? WAVE92[k] : null, G = genOf(y); if (w === 1) S.gn.w = y; else S.gn.g = G.id; this.open = 1; S.hold = 1; UI.close(true); UI.pop(null); let v = -1; const H = helpG((V || G).help).filter(t => canPay(priceOf(t))).slice(0, 2);
    try { Sfx.play('page'); v = await Talk.say({ who: 'nadia', ex: V ? 'worry' : 'ok', t: [{ t: V ? V.say : `There is a new generation at the pier, General. ${G.t}`, ex: 'ok' }, { t: V ? `That starts in January. ${V.tip}: that helps.` : 'They bring other things than their brothers did. We should look at our buildings.', ex: 'ok' }], pics: `<span class="gs92">${chipG((V || G).add)}</span>`, ch: [...H.map(t => ({ t: `Build: ${BLD[t].n.toLowerCase()}`, ic: TYPEI[t] || BLD[t].ic, fx: `<span class="nt1">${pic('coin')}${k$(priceOf(t))}</span>` })), { t: 'Good to know', c: 'sun', ic: 'check' }] }); } catch (e) { console.warn('gen', e); if (Talk.cur) Talk.drop(); }
    this.open = 0; S.hold = 0; if (v >= 0 && v < H.length) { if (typeof FILM !== 'undefined' && FILM[Main.speed]) Main.speed = 0; A.wantb(H[v]); } Main.dirty = 1; UI.hudH = {}; UI.hud();
  }
};
{ const T0 = Inc.tick; Inc.tick = function (dt) { T0.call(this, dt); Gen92.tick(); }; const B0 = UI.busy; UI.busy = function () { return B0.call(this) || !!Gen92.open; }; const D0 = Inc.due; Inc.due = function () { return !Gen92.open && D0.call(this); }; }
