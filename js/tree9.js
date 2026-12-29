'use strict';
/* ---------- Version 9: the General's own way. Five areas grow when you do things in them. At 32, 46, 60, 74 and 88 points a step
   opens, and every step is a choice between two things. You take one, the other one stays closed for good, so no two Generals are alike ---------- */
const TP9 = [32, 46, 60, 74, 88];
/* [id, name, sign, words, what it does] */
const TR9 = {
  led: { how: 'Graduations, tests, promotions, hard days', t: [
    [['iron', 'Iron hand', 'whistle', 'Discipline grows 15% faster. Morale −2', { disc: 1.15, mood: -2 }], ['bro', 'Big brother', 'heart', 'Morale +4. Discipline grows 5% slower', { mood: 4, disc: .95 }]],
    [['boots', 'Boots first', 'boot', 'Fitness and field skill grow 9% faster', { fit: 1.09, field: 1.09 }], ['eyes', 'Eyes and books', 'target', 'Shooting and knowledge grow 9% faster', { aim: 1.09, mind: 1.09 }]],
    [['nobody', 'Nobody left behind', 'aid', '35% fewer accidents', { risk: .65 }], ['limit', 'To the limit', 'dumbbell', 'Everything is learned 8% faster. 25% more accidents', { all: 1.08, risk: 1.25 }]],
    [['cmd', 'School of commanders', 'offcap', 'Sergeants and officers learn 50% faster', { xp: .5 }], ['last', 'The last ones first', 'trend', 'The weakest quarter of every platoon learns 25% faster', { low: .25 }]],
    [['legend', 'A living legend', 'crown', 'On the 1st of every month a whole platoon is inspired', { plat: 1 }], ['calm', 'The calm General', 'moon', 'Training makes people 15% less tired', { tire: .85 }]]] },
  pln: { how: 'Building, upgrading, small things, discoveries', t: [
    [['brick', 'Cheap bricks', 'crate', 'New buildings cost 10% less', { build: .10 }], ['fast', 'Fast hands', 'tools', 'Building and upgrading take a third less time', { fast: 1 }]],
    [['corner', 'Every corner', 'room', 'One more small thing fits into every building', { slot: 1 }], ['wide', 'Wide circles', 'target', 'The circles of all buildings reach 15% further', { circ: .15 }]],
    [['net', 'All connected', 'puzzle', 'Clusters are 30% stronger', { clus: .3 }], ['lone', 'Lone houses', 'home', 'A place without any cluster works 15% better', { lone: 15 }]],
    [['thrift', 'Thrift', 'coin', 'All places cost 15% less every month', { run: .15 }], ['higher', 'Always higher', 'upgrade', 'Upgrades and floors cost 15% less', { upg: .15 }]],
    [['land', 'Friend of the land', 'island', 'New land costs 30% less, roads half', { land: .7, road: .5 }], ['master', 'Master plan', 'map', 'Every place works 8% better', { fn: 8 }]]] },
  neg: { how: 'Pay days, orders of the units, ministers', t: [
    [['hard', 'Hard bargain', 'coins', 'The Ministry pays 6% more every month', { pay: 1.06 }], ['units', 'Friend of the units', 'medal', 'Orders of the units pay 20% more', { ord: .2 }]],
    [['market', 'Early at the market', 'mess', 'Food costs 20% less', { food: .8 }], ['wages', 'Modest wages', 'sgt', 'Wages are 15% lower', { wage: .15 }]],
    [['results', 'Paid for results', 'cap', 'Graduates bring 15% more money', { grad: .15 }], ['safe', 'Safety net', 'shield', 'A bad month is paid like a B', { net: 1 }]],
    [['choosy', 'Tough choice', 'lens', 'Hiring and new names cost 40% less', { hire: .4 }], ['spons', 'Sponsors', 'gift', '$45 a month for every recruit with A or S', { spons: 45 }]],
    [['golden', 'Golden handshake', 'crown', 'The Ministry pays another 9% more', { pay: 1.09 }], ['stage', 'The island is a stage', 'skyline', 'Guests bring 60% more money', { guest: .6 }]]] },
  com: { how: 'Newspaper, hiring, awards, visitors', t: [
    [['press', 'Friend of the press', 'mega', 'Good news works twice as well', { good: 1 }], ['thick', 'Thick skin', 'shield', 'Bad news does nothing to us', { thick: 1 }]],
    [['scout', 'Talent scout', 'lens', 'Rare people apply much more often', { rare: .35 }], ['word', 'Word of mouth', 'boat', 'Graduates come back twice as often', { back: 1 }]],
    [['open', 'Open doors', 'shake', 'Morale +3. The visitors’ house works 25% better', { mood: 3, visit: 25 }], ['closed', 'Closed gates', 'lock', 'Discipline grows 9% faster. Nobody gets in', { disc: 1.09, sec: 1 }]],
    [['speech', 'A good speech', 'medal', 'Soldier of the week and best recruit help twice as much', { sow: 1 }], ['orders', 'Clear orders', 'chev', 'All your people give 8% more', { staff: .08 }]],
    [['nation', 'Voice of the nation', 'star', 'New recruits land with +4 in everything', { start: 4 }], ['known', 'Known everywhere', 'crown', 'Legends come twice as often', { leg: 1 }]]] },
  cou: { how: 'Praise, worries, a happy camp', t: [
    [['ear', 'An open ear', 'heart', 'Morale +3', { mood: 3 }], ['fair', 'Hard but fair', 'dumbbell', 'Training makes people 8% less tired', { tire: .92 }]],
    [['health', 'Healthy camp', 'aid', '25% fewer fevers', { sick: .75 }], ['heal', 'Quick healing', 'syringe', 'Sick people are back a third sooner', { heal: 1 }]],
    [['spark', 'The spark', 'star', 'Inspiration lasts twice as long', { insp: 1 }], ['floor', 'Nobody gives up', 'happy', 'Morale never falls under 38', { floor: 38 }]],
    [['second', 'Second chance', 'rotate', 'Whoever is under 50 points learns 15% faster', { under: .15 }], ['room', 'Room for the best', 'trophy', 'Whoever is over 75 points learns 25% faster', { over: .25 }]],
    [['isl', 'Heart of the island', 'heart', 'Everything is learned 6% faster. Morale +2', { all: 1.06, mood: 2 }], ['rival', 'Best of rivals', 'shoe', 'S recruits challenge you more often, and it brings twice as much', { duel: 1 }]]] }
};
const Tree9 = {
  c: null, k: '',
  all() { return S.tr9 = S.tr9 || {}; },
  /* what was chosen in an area: a letter for each step, a or b */
  at(k, i) { return S && S.tr9 && S.tr9[k] && S.tr9[k][i] || ''; },
  own(k) { return Math.floor(gOwn(k)); },
  /* 1 can be chosen now, 0 not yet, 2 done */
  st(k, i) { return this.at(k, i) ? 2 : this.own(k) >= TP9[i] && (!i || this.at(k, i - 1)) ? 1 : 0; },
  open() { const L = []; if (!S || S.demo) return L; for (const k in GSK) for (let i = 0; i < 5; i++) if (this.st(k, i) === 1) L.push([k, i]); return L; },
  /* everything together: x multiplies, g is added up */
  sum() { const key = S && S.tr9 ? JSON.stringify(S.tr9) : ''; if (this.c && this.k === key) return this.c; const x = {}, g = {}; if (S && S.tr9) for (const k in TR9) TR9[k].t.forEach((p, i) => { const w = this.at(k, i); if (!w) return; const e = p[w === 'a' ? 0 : 1][4]; for (const q in e) if (XK9.has(q)) x[q] = (x[q] || 1) * e[q]; else g[q] = (g[q] || 0) + e[q]; }); this.k = key; return this.c = { x, g }; },
  x(k) { return S && S.tr9 ? this.sum().x[k] || 1 : 1; }, g(k) { return S && S.tr9 ? this.sum().g[k] || 0 : 0; },
  take(k, i, w) { if (this.st(k, i) !== 1) return false; const A_ = this.all(); (A_[k] = A_[k] || [])[i] = w; this.c = null; RT.fn.clear(); RT.near.clear(); sums(); emit('tree9', k, i, w); return true; },
  n() { let n = 0; if (S && S.tr9) for (const k in S.tr9) for (const e of S.tr9[k]) if (e) n++; return n; }
};
const XK9 = new Set(['disc', 'fit', 'field', 'aim', 'mind', 'all', 'risk', 'sick', 'food', 'land', 'road', 'pay', 'tire']);

/* ---- doing things makes you better at them ---- */
{ const live = () => S && !S.demo, G = (k, n) => { if (live()) gGrow(k, n); };
  on('built', b => { if (BLD[b.t].cat !== 'green') G('pln', b.t === 'stad' || b.t === 'olym' ? 5 : .9); }); on('upgraded', () => G('pln', .6)); on('item9', () => G('pln', .18)); on('hq', () => G('pln', 2)); on('land', () => G('neg', .6));
  on('grad', r => { G('led', r.avg >= 57 ? 1.9 : 1.2); G('com', .4); }); on('test', (q, r) => { if (r.p >= 75) G('led', .4); }); on('promoted', () => G('led', .7)); on('best9', () => { G('led', .7); G('com', .5); });
  on('payday', p => G('neg', { S: 1.8, A: 1.3, B: .8, C: .4, D: .2 }[p.g] || .4)); on('order', () => G('neg', 1.1)); on('hire', () => G('com', .3)); on('award', () => { G('com', .4); G('cou', .2); }); on('sowed', () => { G('com', .4); G('cou', .3); });
  on('badge', () => G('cou', .4)); on('week', () => { if (moodNow() >= 58) G('cou', .22); }); on('job', () => G(['led', 'pln', 'com', 'cou', 'neg'][(S.tot.job || 0) % 5], .22)); on('month', () => { if (!live()) return; if (moodNow() >= 62) G('cou', .8); const v = Tree9.g('spons'); if (v) { let n = 0; for (const q of S.cls) if (q.st === 'train') for (let i = 0; i < q.n; i++) if (scoreOf(q.T, i * TK) >= 71) n++; if (n) { pay(n * v, 'gift'); note('gift', `Sponsors: ${k$(n * v)} for ${plural(n, 'recruit')} with A or S`, 'good'); } } if (Tree9.g('plat')) { const L = trainQ(); if (L.length) { const q = L[Math.floor(rand() * L.length)]; for (let i = 0; i < q.n; i++) q.T[i * TK + F_.ins] = Math.max(q.T[i * TK + F_.ins], 5); note('crown', `${clsName(q)} is inspired by you`, 'good'); if (!Main.sk) UI.toast('crown', `${clsName(q)} is inspired`, 'good'); } } });
  on('landed', q => { const v = Tree9.g('start'); if (!v || !live()) return; for (let i = 0; i < q.n; i++) for (const k of STATS) q.T[i * TK + F_[k]] = Math.min(100, q.T[i * TK + F_[k]] + v); });
}
/* a step has opened: say it once */
on('gskill', k => { if (S.demo) return; const L = Tree9.open().filter(e => e[0] === k), t = S.trT = S.trT || {}; for (const [a, i] of L) { const id = a + i; if (t[id]) continue; t[id] = 1; note('star', `${GSK[a][0]}: a new choice in your skill tree`, 'good'); } });

/* ---------- the page ---------- */
const treeH9 = () => {
  const r = gRank(), nx = GRK[GRK.indexOf(r) + 1], op = Tree9.open(), sel = UI.tr9 && TR9[UI.tr9[0]] ? UI.tr9 : op[0] || null;
  const head = `<div class="you8">${Pics.por('gen', 'ok')}<div><span class="rkl">${rk9(r[0])}<b>${r[1]}</b></span><p>${op.length ? `<b class="op9">${pic('star')}${op.length === 1 ? 'One choice is waiting for you' : `${op.length} choices are waiting for you`}</b>` : `You have made ${plural(Tree9.n(), 'choice')} so far`}</p>${nx ? `<small>${nx[1]} at headquarters level ${nx === GRK[1] ? 5 : 8}</small>` : ''}</div></div>`;
  const det = (k, i) => { const st = Tree9.st(k, i), w = Tree9.at(k, i), P = TR9[k].t[i], one = (p, l) => { const got = w === l, cl = w && !got; return `<div class="od9 ${got ? 'got' : cl ? 'cl' : ''}">${pic(p[2])}<b>${p[1]}</b><p>${p[3]}</p>${got ? `<em>${pic('check')}Yours</em>` : cl ? '<em class="n">Closed</em>' : st === 1 ? `<button class="btn sun" data-a="tr9take" data-v="${k}:${i}:${l}">Choose</button>` : `<em class="n">${pic('lock')}${Tree9.own(k) >= TP9[i] ? 'First the step before' : `At ${TP9[i]} points`}</em>`}</div>`; }; return `<div class="ot9"><div class="ow9">${one(P[0], 'a')}<i>or</i>${one(P[1], 'b')}</div>${st === 1 ? '<small>You can take only one. The other one stays closed.</small>' : ''}</div>`; };
  return head + Object.entries(GSK).map(([k, g]) => { const o = Tree9.own(k), t = gTeam(k), v = o + t, T = TR9[k]; return `<section class="ta9"><div class="th9">${pic(g[1])}<span><b>${g[0]}</b><small>${T.how}</small></span><em>${o}${t ? `<small data-tip="x:Your staff adds ${t} points when something has to be decided">+${t}</small>` : ''}</em></div><div class="tb9"><span class="ln9"><i style="width:${clamp((o - 18) / 70 * 100, 2, 100)}%"></i></span>${T.t.map((p, i) => { const st = Tree9.st(k, i), w = Tree9.at(k, i), on_ = sel && sel[0] === k && sel[1] === i, b = (q, l) => `<span class="${w === l ? 'got' : w ? 'cl' : ''}">${pic(q[2])}</span>`; return `<button class="tn9 s${st} ${on_ ? 'sel' : ''}" data-a="tr9" data-v="${k}:${i}" aria-label="${p[0][1]} or ${p[1][1]}">${b(p[0], 'a')}${b(p[1], 'b')}<u>${st === 2 ? pic('check') : TP9[i]}</u></button>`; }).join('')}</div>${sel && sel[0] === k ? det(sel[0], sel[1]) : ''}</section>`; }).join('');
};
A.tr9 = v => { const [k, i] = v.split(':'); UI.tr9 = UI.tr9 && UI.tr9[0] === k && UI.tr9[1] === +i ? null : [k, +i]; Sfx.play('tap'); UI.draw(true); };
A.tr9take = v => { const [k, i, w] = v.split(':'); if (!Tree9.take(k, +i, w)) return Sfx.play('no'); const p = TR9[k].t[+i][w === 'a' ? 0 : 1]; Sfx.play('fanfare'); UI.toast(p[2], `${p[1]}: ${p[3].charAt(0).toLowerCase() + p[3].slice(1)}`, 'good', 5200); mile('star', `${GSK[k][0]}: ${p[1]}`); UI.tr9 = [k, +i]; UI.draw(true); UI.hudH = {}; UI.hud(); Main.dirty = 1; };
/* the page "You" shows the tree; a red number says how many choices wait */
{ const P0 = Sheet.people; Sheet.people = () => { const r = P0(); if (!r) return r; const n = Tree9.open().length; if (r.tab === 'you') r.h = treeH9(); if (n && r.tabs) r.tabs = r.tabs.map(t => t[0] === 'you' ? [t[0], t[1], t[2], n] : t); return r; }; }
A.you = () => { UI.unmodal(); UI.open('people', 0, 'you'); };
/* Nadia says it when something can be chosen */
const more9 = add => { const L = Tree9.open(); if (L.length) { const [k, i] = L[0]; add('tree' + k + i, 79, 'star', S.tr9 && Object.keys(S.tr9).length ? `Your ${GSK[k][0].toLowerCase()} has reached ${TP9[i]} points. You can choose a new skill.` : `You have learned a lot, sir. Your ${GSK[k][0].toLowerCase()} is at ${Tree9.own(k)} points. You can choose your first skill now: one of two.`, `Choose: ${TR9[k].t[i][0][1]} or ${TR9[k].t[i][1][1]}`, 'you', '', { ex: 'happy', b: 'Choose', cd: 9 }); } };
