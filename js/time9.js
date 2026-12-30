'use strict';
/* ---------- Version 9: time and saved games ----------
   Three speeds to look at the camp, two that let the days fly, jumps that always arrive, and saves you can see. */

/* two more plain signs */
ICON.save = 'M3 3h14.500L21 6.500V21H3zM7 5v5.200h9V5zM12.700 6h2.100v3.200h-2.100zM6.500 13.200V19h11v-5.800z';
ICON.load = 'M2.500 4.500H9l2.200 2.300H20v2.700H6.500L4.300 17.500V9.500H2.500zM7.700 11H22.500L19.500 20H4.500z';
ICON.stop = 'M5 5h14v14H5z';
for (const n of ['save', 'load', 'stop']) PLAIN.add(n);

const Fast = {
  done: 0,
  /* is this one of the two fast steps, and is it allowed now? */
  flies: sp => !!(FILM[sp] && S && !S.demo && !(Story.busy()) && !View.place && !View.paint),
  /* something that can wait may stop the film once in twelve days, and never a jump */
  may() { return !Main.sk && S.day - (S.fst === undefined ? -99 : S.fst) >= 12; },
  /* a small thing: the sergeant on duty settles it, and it stands in the evening report */
  inc() {
    const o = S.inc; S.inc = null; const q = o && classOf(o.q), e = o && INC5.find(a => a.id === o.id); if (!q || q.st !== 'train' || !e) return; const w = who(q, o.i), p = Inc.spot(e, q);
    S.told.push(e.id); if (e.once) S.told.push(e.id + '!'); if (S.told.length > 160) S.told.splice(0, 40); Inc.auto(e, { q, i: o.i, w, nm: firstN(w.nm), c: coyOf(q.coy), self: 1, p: p || [0, 0, null], b: p && p[2] || null }, 1); this.done++;
  },
  /* 0: go on. 1: something is open already. 2: something opens now */
  look() {
    if (S.wait || S.hold || UI.modalOn || Show.on || Inc.open || Ev6.open || Min8.open || Talk.cur && !Talk.cur.mini) return 1;
    if (Warn9.due()) return 2; { const a = Ask9.due(); if (a && (a.k === 'best' || this.may())) { if (a.k === 'duel') S.fst = S.day; return 2; } } if (Inc.due()) { if (this.may() && !S.told.includes(S.inc.id)) { S.fst = S.day; return 2; } this.inc(); }
    const e = e6(); if (e.td.length) for (const t of e.td.filter(t => t.d < S.day || t.d === S.day && S.h >= t.h)) { const gone = () => { e.td = e.td.filter(a => a !== t); };
      if (t.k === 'wx') gone(); else if (t.k === 'ms') { if (e.seen[t.id] || Main.sk) { gone(); Ev6.plain(t); } else return 2; } else if (t.k === 'vipday') return 2; else if (this.may()) { S.fst = S.day; return 2; } else if (t.k === 'news' && e.td.filter(a => a.k === 'news').length > 1) gone(); else t.d = S.day + 1; }
    if (S.min8 && Min8.due() && this.may()) { S.fst = S.day; return 2; } return 0;
  },
  nextGrad() { return S.cls.filter(q => q.st === 'train').sort((a, b) => lastDay(a) - lastDay(b))[0] || null; },
  /* what a jump brought: read before and after */
  snap() { this.done = 0; const q = {}; for (const c of trainQ()) q[c.id] = { n: c.n, v: STATS.map(k => avgOf(c, k)), s: classAvg(c) }; return { c: S.cash, g: S.tot.grad, q }; },
  diff(a) { const o = STATS.map(() => 0); let n = 0; for (const c of trainQ()) { const p = a.q[c.id]; if (!p) continue; STATS.forEach((k, i) => { o[i] += (avgOf(c, k) - p.v[i]) * c.n; }); n += c.n; } return n ? o.map(x => x / n) : null; },
  report(k) {
    const d = S.day - k.d0, D = this.diff(k.s), m = S.cash - k.s.c, g = this.nextGrad(), gr = S.tot.grad - k.s.g; if (d < 2 && !gr) { if (Math.abs(m) > 1) UI.toast('coin', `${plural(d, 'day')} later: ${m > 0 ? '+' : ''}${k$(m)}`, m < 0 ? 'bad' : ''); return; }
    const chip = (ic, t, c = '') => `<i class="${c}">${pic(ic)}${t}</i>`, L = []; if (gr) L.push(chip('cap', `${gr} graduated`, 'gd1')); if (D) STATS.forEach((s, i) => { if (Math.abs(D[i]) >= .5) L.push(chip(SN[s][1], plus(D[i]), D[i] > 0 ? 'gd1' : 'bd1')); }); if (Math.abs(m) >= 50) L.push(chip('coin', `${m > 0 ? '+' : ''}${k$(m)}`, m > 0 ? 'gd1' : 'bd1')); if (this.done) L.push(chip('sgt', `${this.done} settled`));
    UI.card(`${pic('calendar')}<span class="wk9"><b>${plural(d, 'day')} later</b><span>${L.join('') || 'A quiet time'}</span>${g ? `<small>${esc(coyOf(g.coy) ? coyOf(g.coy).name : clsName(g))} graduates ${dueD(lastDay(g))}</small>` : ''}</span>`, 12);
  }
};
/* a big day that needs no question any more: it simply happens */
Ev6.plain = t => { const q = classOf(t.q), m = MS6.find(a => a.id === t.id); if (!q || !m || q.st !== 'train') return; if (m.test === 'field') q.camp6 = S.day + 4; note(m.ic, `${m.n}: ${clsName(q)}`); if (!Main.sil) UI.toast(m.ic, `${m.n}: ${clsName(q)}`, '', 4200); };
{ const T0 = Ev6.tick; Ev6.tick = function (dt) { if (S && !S.demo) { const e = e6(); if (e.td.length) for (const t of e.td.filter(t => t.k === 'ms' && e.seen[t.id] && t.d === S.day && S.h >= t.h)) { e.td = e.td.filter(a => a !== t); this.plain(t); } } return T0.call(this, dt); }; }

/* ---- the time bar ---- */
UI.tbar = () => { if (Main.mode !== 'play' || !S || S.demo || Show.on || Story.busy() && Story.step() < Story.at('clock')) return false; const wide = innerWidth >= 1000 && innerHeight >= 560; return (Prof.opt.tb === undefined ? wide : !!Prof.opt.tb) && !(UI.kind && !wide); };
UI.spdH = function () {
  const f = RT.ferry, ok = Main.canSkip(), fl = !Story.busy(), g = Fast.nextGrad(), on_ = v => v < 0 ? Main.paused : !Main.paused && Main.speed === v, s = (v, ic, t, sm = '', off = 0) => `<button class="${on_(v) ? 'on' : ''} ${off ? 'dimm' : ''} ${sm ? 'w9' : ''}" data-a="spd" data-v="${v}" aria-pressed="${!!on_(v)}" ${v < 0 ? 'aria-label="Pause"' : ''}>${ic ? pic(ic) : ''}${t ? `<b>${t}</b>` : ''}${sm ? `<small>${sm}</small>` : ''}</button>`, j = (k, ic, t, sm) => `<button data-a="skip" data-v="${k}">${pic(ic)}<b>${t}</b>${sm ? `<small>${sm}</small>` : ''}</button>`, dd = n => n - S.day <= 0 ? 'today' : `${n - S.day} d`;
  this.set('spd', `<div class="ts9" role="group" aria-label="Speed">${s(-1, Main.paused ? 'play' : 'pause', '')}${s(0, '', '×1')}${s(1, '', '×4')}${s(2, '', '×12')}${s(3, 'ff', 'Week', '10 s', !fl)}${s(4, 'fff', 'Month', '1 min', !fl)}</div><div class="tj9 ${ok ? '' : 'dimm'}" role="group" aria-label="Jump ahead">${j('day', 'sun', 'Next day')}${j('week', 'plan', 'Next week')}${f && f.L.length ? j('ferry', 'boat', 'Ferry', dd(f.day)) : ''}${g ? j('grad', 'cap', 'Graduation', dd(lastDay(g))) : ''}</div>`);
};
A.speed = () => { UI.pop(null); const wide = innerWidth >= 1000 && innerHeight >= 560; Prof.opt.tb = UI.tbar() ? 0 : 1; if (UI.kind && !wide) UI.close(true); UI.hudH.spd = ''; Main.keep(); Sfx.play('tap'); UI.hud(); };
A.spd = v => {
  v = +v; if (v > 2 && Story.busy()) { Sfx.play('no'); return UI.toast('book', 'After the lessons with Nadia', '', 2600); } if (Main.skw) Main.skw = null; if (v < 0) Main.paused = Main.paused ? 0 : 1; else { const was = Main.speed; Main.paused = 0; Main.speed = v; /* out of the fast days in the middle of the night: on to the next morning */ if (FILM[was] && !FILM[v] && (S.h > 21.5 || S.h < 5.6) && !S.wait && !S.hold) { let g = 0; while (g++ < 60 && (S.h > 21.5 || S.h < 5.58) && !S.wait && !S.hold) step(Math.min(.25, S.h > 21.5 ? 24.01 - S.h : 5.6 - S.h)); } } Sfx.play('tick'); UI.hud(); Story.poke('speed'); };
A.skip = v => { UI.pop(null); if (Main.paused) Main.paused = 0; Main.skip(v); };
A.skipx = () => { const k = Main.sk; if (!k) return; Main.sk = null; Main.skipOff(); UI.hud(); Sfx.play('tap'); Fast.report(k); };

/* ---- saved games: one that keeps itself, and six places of your own ---- */
const SLOTS9 = 6;
const Save9 = {
  key: i => 's' + i,
  get(i) { try { const o = JSON.parse(Main.read(this.key(i)) || 'null'); return o && o.v === 90 && typeof o.o === 'string' ? o : null; } catch (e) { return null; } },
  list() { return Array.from({ length: SLOTS9 }, (_, k) => this.get(k + 1)); },
  /* a small picture of the camp as it stands */
  pic() { try { const c = $('#gl'), W_ = 192, H_ = 116, o = document.createElement('canvas'), x = o.getContext('2d'); o.width = W_; o.height = H_; View.frame(0, 0, { stop: 1, now: 1 }); const k = Math.max(W_ / c.width, H_ / c.height) * 1.02, w = W_ / k, h = H_ / k; x.drawImage(c, (c.width - w) / 2, (c.height - h) * .46, w, h, 0, 0, W_, H_); return o.toDataURL('image/jpeg', .66); } catch (e) { return ''; } },
  can: () => Main.mode === 'play' && S && !S.demo && !Show.on && !S.wait && !Inc.open && !Ev6.open && !Min8.open && !Ask9.open,
  put(i) {
    if (!this.can()) return false; const p = this.pic(), o = { v: 90, at: Date.now(), y: yr(), m: dateOf(S.day).m, hq: hqL(), g: S.tot.grad, n: nIn(), sl: Main.slot || 'camp', nm: (RT.coys[0] || {}).name || '', p, o: pack() }, t = JSON.stringify(o); let ok = Main.write(this.key(i), t); if (!ok) { o.p = ''; ok = Main.write(this.key(i), JSON.stringify(o)); } Cloud.slot(i, t); return ok ? 1 : 2;
  },
  load(i) { const o = this.get(i); if (!o) return false; const s = o.sl === 'free' ? 'free' : o.sl === 'demo' ? 'demo' : 'camp'; if (Main.mode === 'play') Main.save(1); /* what was running stays in the place before */ const cur = Main.read(s); if (cur && Main.mode === 'play' && Main.slot === s) Main.write('b' + s, cur); Main.write(s, o.o); UI.unmodal(); if (Main.mode === 'play') { Main.slot = ''; Main.home(); } Main.enter(s); Main.save(1); return true; },
  del(i) { Main.drop(this.key(i)); Cloud.slot(i, ''); }
};
const when9 = t => { const d = new Date(t), n = new Date(), p = v => String(v).padStart(2, '0'), day = d.toDateString() === n.toDateString() ? 'Today' : new Date(n - 864e5).toDateString() === d.toDateString() ? 'Yesterday' : `${d.getDate()} ${MON[d.getMonth()]}`; return `${day} ${p(d.getHours())}:${p(d.getMinutes())}`; };
A.saves = () => {
  const play = Main.mode === 'play', L = Save9.list(), ask = Save9.ask || 0; UI.close(true); UI.modal(`<button class="x" data-a="${play ? 'unmodal' : 'svback'}" aria-label="Close">${pic('close')}</button><h2>${play ? 'Save your school' : 'Saved schools'}</h2><p class="note sv0">${pic('check')} ${play ? 'The game also saves itself all the time.' : 'Choose one to go on.'}</p><div class="sv9">${L.map((o, k) => { const i = k + 1; if (!o) return play ? `<button class="sv1 em" data-a="svput" data-v="${i}"><span class="sp9">${pic('save')}</span><span><b>Save here</b><small>Place ${i} is empty</small></span></button>` : ''; return `<div class="sv1"><span class="sp9" ${o.p ? `style="background-image:url(${o.p})"` : ''}>${o.p ? '' : pic('flag')}</span><span><b>${MON[o.m]} ${o.y}</b><small>HQ level ${o.hq}, ${num(o.g)} graduates${o.sl === 'free' ? ', free building' : o.sl === 'demo' ? ', demo island' : ''}</small><small>${when9(o.at)}</small></span><div class="svb9">${ask === i ? `<button class="btn sun sm" data-a="svput" data-v="${i}">${pic('save')}Yes, save over it</button><button class="btn paper sm" data-a="svask" data-v="0">No</button>` : ask === -i ? `<button class="btn sun sm" data-a="svdel" data-v="${i}">${pic('trash')}Yes, delete</button><button class="btn paper sm" data-a="svask" data-v="0">No</button>` : `${play ? `<button class="btn paper sm" data-a="svask" data-v="${i}">${pic('save')}Save</button>` : ''}<button class="btn sun sm" data-a="svload" data-v="${i}">${pic('load')}Load</button><button class="btn paper sm ic" data-a="svask" data-v="${-i}" aria-label="Delete">${pic('trash')}</button>`}</div></div>`; }).join('') || '<p class="lead">Nothing saved yet.</p>'}</div>`, 'w');
};
A.svask = v => { Save9.ask = +v; Sfx.play('tap'); const m = $('#modal .pan'), y = m ? m.scrollTop : 0; A.saves(); const n = $('#modal .pan'); if (n) n.scrollTop = y; };
A.svput = v => { Save9.ask = 0; const r = Save9.put(+v); if (!r) { Sfx.play('no'); return UI.toast('warn', 'Finish this first, then save', 'bad'); } Sfx.play('star'); A.saves(); UI.toast('check', r === 1 ? `Saved in place ${v}` : 'Saved, but only until you close this page', r === 1 ? 'good' : 'bad'); };
A.svload = v => { Save9.ask = 0; Sfx.play('page'); if (!Save9.load(+v)) UI.toast('warn', 'This one cannot be read', 'bad'); else UI.toast('check', 'Loaded', 'good'); };
A.svdel = v => { Save9.ask = 0; Save9.del(+v); Sfx.play('snip'); A.saves(); };
A.svback = () => { UI.unmodal(); Main.menu(); };
/* on a small screen the time bar folds away again after its lesson */
{ const f = TUT.find(t => t.id === 'ferry'); if (f) { const e0 = f.end; f.end = function () { if (Ph96.on) { Ph96.tb = 0; UI.hudH.spd = ''; } else if (!(innerWidth >= 1000 && innerHeight >= 560)) { Prof.opt.tb = 0; UI.hudH.spd = ''; } return e0 && e0.call(this); }; } }
