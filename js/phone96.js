'use strict';
/* ---------- Version 9.6, phones, tablets and small windows: the island fills the screen ----------
   A thin line on top, round buttons below, short messages that go by themselves, and one list for everything that waits.
   While a finger moves the map the controls step aside. A big window on a computer keeps what it had. */
const Ph96 = {
  on: 0, tall: 1, asks: null, mv: 0, tb: 0,
  /* phones, tablets, and every window that has no room for the big plates: beside a chat, for example */
  small: () => innerWidth < 1000 || innerHeight < 560 || Ph96.finger() && Math.min(innerWidth, innerHeight) < 900,
  finger: () => { try { return matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } },
  /* what lives somewhere else on a phone: [what, where] */
  MV: [['bWide', 'hRight'], ['hCls', 'left'], ['lesson', 'msg96'], ['guide', 'msg96'], ['card', 'msg96'], ['toasts', 'msg96']],

  make() {
    if (this.made) return; this.made = 1; const add = (tag, id, at, how, h = '', x = {}) => { const e = document.createElement(tag); e.id = id; for (const k in x) e.setAttribute(k, x[k]); e.innerHTML = h; $(at)[how](e); return e; };
    add('span', 'd96', '#hDate', 'append'); add('button', 'f96', '#hDate', 'after', '', { class: 'plate', 'data-a': 'ferry', 'aria-label': 'The next ferry', hidden: '' }); add('div', 'msg96', '#hTop', 'after'); add('button', 'w96', '#msg96', 'append', '', { class: 'plate', 'data-a': 'needs', 'aria-label': 'Not enough of something', hidden: '' });
    add('button', 'bTask', '#bPeople', 'after', `${pic('clip')}<span>To do</span><em id="n96" hidden></em>`, { 'data-a': 'todo', 'aria-label': 'To do: missions, questions, companies' });
    add('div', 'th96', '#left', 'prepend', `<b>To do</b><button class="x" data-a="todo" aria-label="Close">${pic('close')}</button>`); add('div', 'adv96', '#left', 'append', '', { hidden: '' });
    for (const b of document.querySelectorAll('#dock button')) { const t = b.querySelector('span'); if (t && t.textContent && b.id !== 'bSpeed') b.title = t.textContent; }
    for (const m of this.MV) { const e = $('#' + m[0]); m[2] = document.createComment(m[0]); e.before(m[2]); }
    /* whatever is chosen in the list opens over it, so the list goes away */
    $('#left').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (this.on && b && !/^(todo|misfold)$/.test(b.dataset.a)) this.list(0); });
    /* a finger on the island closes the list and the time buttons */
    document.addEventListener('pointerdown', e => { if (!this.on || Main.mode !== 'play') return; if (document.body.classList.contains('td96') && !e.target.closest('#left,#bTask')) { this.list(0); this.ate = e.target.id === 'gl' ? performance.now() : 0; } if (Ph96.tb && !Story.busy() && !e.target.closest('#spd,#bSpeed')) { Ph96.tb = 0; UI.hudH.spd = ''; UI.hud(); } }, true);
  },
  /* phone or not: asked again whenever the size changes */
  fit() {
    this.make(); const on = this.small() ? 1 : 0, B = document.body.classList; /* sideways is only what is low: a panel at the side. All others have it below */ this.tall = innerWidth > innerHeight && innerHeight < 600 ? 0 : 1; B.toggle('p96', !!on); B.toggle('l96', !!on && !this.tall); B.toggle('m96', !!on && Math.min(innerWidth, innerHeight) >= 600); if (on === this.on) return; this.on = on; this.list(0);
    for (const [id, to, mark] of this.MV) { const e = $('#' + id); if (!on) mark.after(e); else if (id === 'bWide') $('#bMenu').before(e); else $('#' + to).append(e); } UI.hudH = {}; const g = $('#guide'); if (!g.hidden) Guide.hide(); if (typeof S !== 'undefined' && S && Main.mode === 'play') { UI.shift(); UI.hud(); }
  },
  /* the list of everything that waits */
  list(on) { const B = document.body.classList, was = B.contains('td96'); if (was === !!on) return; B.toggle('td96', !!on); $('#bTask').classList.toggle('on', !!on); if (on) { this.advice(); $('#left').scrollTop = 0; } },
  advice() { const L = !S || S.demo || Story.busy() ? [] : Story.advice().slice(0, 3); this.L = L; UI.set('adv96', L.length ? `<b class="ah96">Nadia says</b>${L.map((e, i) => `<button class="ar96 ${e[3]}" data-a="adv96" data-v="${i}">${pic(e[0])}<span>${esc(e[1])}</span>${pic('right')}</button>`).join('')}` : ''); $('#adv96').hidden = !L.length; },

  /* ---- the top line and the numbers on the buttons, five times a second ---- */
  hud() {
    const d = dateOf(S.day), p = PHN[phaseNow()] || PHN.sleep, fl = Main.flm, busy = Story.busy(), st = Story.step(); UI.set('d96', `<b>${d.d} ${MON[d.m]}<u> ${d.y}</u></b>${pic(fl ? 'hourglass' : p[1])}${fl ? '' : `<i>${clockTx(S.h)}</i>`}`);
    /* the ferry: how long still. Red when somebody would find no bed */
    const f = RT.ferry, t = f && f.L.length ? (f.day - S.day) * 24 + 8.25 - S.h : 0, bad = f && (!f.L.length || !f.first && (f.short || f.lost)), F = $('#f96'); UI.set('f96', f ? `${pic('boat')}<b>${!f.L.length ? pic('bed') : t <= 0 ? 'now' : t < 24 ? Math.max(1, Math.ceil(t)) + ' h' : Math.round(t / 24) + ' d'}</b>` : ''); F.hidden = !f || busy && st < Story.at('boat') || !!S.free && !f.L.length; F.classList.toggle('bad', !!bad);
    /* supplies only when they run low */ const sd = supDays(), M = $('#hMoney'); M.classList.toggle('low96', !S.free && sd < 5 && nIn() > 0);
    const N = busy && st < Story.at('fit') ? [] : needs(), W_ = $('#w96'); UI.set('w96', N.length ? pic('warn') + N.slice(0, 3).map(x => pic(x.ic)).join('') : ''); W_.hidden = !N.length || !!UI.kind || !!View.place || !!View.paint;
    this.line(); this.lesson(busy ? st : -1); this.back.tick(); $('#bSpeed').classList.toggle('pz96', !!Main.paused);
    /* sideways an event lies on the right, so the place where it happens moves to the left */ const q = !this.tall && document.body.classList.contains('inc') ? 1 : 0; if (q !== (this.iq || 0)) { this.iq = q; if (q) View.shiftX = -.56; else UI.shift(); }
    /* questions and visitors that wait: a number on the list, and one short word when somebody new comes */
    const Q = [...document.querySelectorAll('#hAsk button,#hAsk9 button')], K = Q.map(e => e.dataset.a + ':' + e.dataset.v), n = Q.length + (N.length ? 1 : 0), e = $('#n96'); if (e.textContent !== String(n)) e.textContent = n; e.hidden = !n; if (this.asks && !Main.sil) for (let i = 0; i < Q.length; i++) if (!this.asks.includes(K[i])) { this.call(Q[i]); break; } this.asks = K;
    /* in the first lessons only the buttons that are known already */ const D = $('#dock'), l = busy && st < Story.at('clock') ? st < Story.at('lead') ? 'l1' : 'l2' : ''; if (D.dataset.l !== l) D.dataset.l = l; if (document.body.classList.contains('td96')) { if ((this.at = (this.at || 0) + 1) % 10 === 0) this.advice(); }
  },
  /* a new lesson: the whole sentence for some seconds, then only its name. In the first one the bar below says nothing twice */
  lesson(k) { const e = $('#lesson'), n = performance.now(); if (k !== this.lst) { this.lst = k; this.lbT = k < 0 ? 0 : n + 6500; const t = TUT[k], h = UI.popOn && t && t.hand && t.hand(); if (UI.popOn && k >= 0 && !(typeof h === 'string' && h.startsWith('#pop'))) UI.pop(null); } const big = n < this.lbT; if (e.classList.contains('big96') !== big) e.classList.toggle('big96', big); document.body.classList.toggle('les96', k >= 0); },
  /* the thin line must fit: first the clock goes, then the sign of the day, then the year. Beside an open panel also the map button and the ferry */
  line() { const T = $('#hTop'), k = innerWidth + (UI.kind && !this.tall ? 's' : '') + '|' + T.textContent.length + ($('#f96').hidden ? '' : 'f') + ($('#hMoney').classList.contains('low96') ? 'l' : ''); if (k === this.lk) return; this.lk = k; const w = T.getBoundingClientRect().right + .5; for (let i = 0; i < 6; i++) { T.dataset.t = i; if ($('#hRight').getBoundingClientRect().right <= w) break; } },
  call(b) { const l = b.getAttribute('aria-label') || b.textContent.trim(), k = b.dataset.a, t = k === 'keep' ? `${l.split(':')[0]} needs you` : l.length < 44 ? l : 'Somebody waits for you'; UI.toast(k === 'sec8' ? 'compass' : k === 'visit92' ? 'calendar' : 'people', t, '', 2600); const e = $('#bTask'); e.classList.remove('hey'); void e.offsetWidth; e.classList.add('hey'); },

  /* ---- Android's back gesture closes what is open. Without this it would leave the game ---- */
  back: {
    w: null, what: () => UI.modalOn ? 'modal' : typeof Room !== 'undefined' && Room.on ? 'room' : UI.kind ? 'sheet' : document.body.classList.contains('td96') ? 'list' : UI.popOn ? 'pop' : View.place ? 'place' : View.paint ? 'paint' : Ph96.tb ? 'time' : '',
    tick() { if (!('CloseWatcher' in window)) return; const k = Ph96.on && Main.mode === 'play' && this.what(); if (k && !this.w) { try { const w = this.w = new CloseWatcher(); w.onclose = () => { if (this.w === w) this.w = null; this.shut(); }; } catch (e) { this.w = null; } } else if (!k && this.w) { const w = this.w; this.w = null; w.onclose = null; w.destroy(); } },
    shut() { const k = this.what(), q = c => { const b = document.querySelector(c); if (b) b.click(); return b; }; if (k === 'modal') q('#modal .x'); else if (k === 'room') Room.close(); else if (k === 'sheet') q('#sheet .hd [data-a="back"]') || UI.close(); else if (k === 'list') Ph96.list(0); else if (k === 'pop') UI.pop(null); else if (k === 'place') A.pno(); else if (k === 'paint') UI.stopPaint(); else if (k === 'time') { Ph96.tb = 0; UI.hudH.spd = ''; } UI.hud(); }
  },

  /* ---- where the arrow points when the thing itself waits in the list ---- */
  hand(t) { if (t === '#hFer') return '#f96'; if (/^#(hCls|hMis|hNeed|hAsk)/.test(t)) return document.body.classList.contains('td96') ? t : '#bTask'; return t; },
  /* ---- a moving finger: the controls step aside, and come back when it rests ---- */
  move() { const m = this.on && (View.drag || View.drag2 && View.drag2 !== 2) && !View.place && !View.paint ? 1 : 0; if (m) this.rest = performance.now() + 260; const h = m || this.on && performance.now() < (this.rest || 0) ? 1 : 0; if (h !== this.mv) { this.mv = h; document.body.classList.toggle('mv96', !!h); } }
};

/* ---- what the older parts do differently on a phone ---- */
{
  const H0 = UI.hud; UI.hud = function (...a) { H0.apply(this, a); if (Ph96.on && S && !$('#hud').hidden) Ph96.hud(); };
  /* the missions are always unfolded in the list */
  const L0 = UI.left; UI.left = function () { if (!Ph96.on) return L0.call(this); const o = Prof.opt.mis; Prof.opt.mis = 1; try { L0.call(this); } finally { if (o === undefined) delete Prof.opt.mis; else Prof.opt.mis = o; } };
  /* names over houses only from close by: when a house is big on the screen */
  const B0 = UI.labels; UI.labels = function () { Ph96.move(); if (!Ph96.on || innerHeight / (2 * Scene.cam.half) > 26) return B0.call(this); const o = Prof.opt.lab; Prof.opt.lab = 0; try { B0.call(this); } finally { if (o === undefined) delete Prof.opt.lab; else Prof.opt.lab = o; } };
  const O0 = UI.open; UI.open = function (...a) { if (Ph96.on) Ph96.list(0); return O0.apply(this, a); };
  /* the island moves up exactly as far as the panel covers it */
  const S0 = UI.shift; UI.shift = function () { S0.call(this); if (!Ph96.on || !this.kind) return; const e = $('#sheet'), w = e.offsetWidth, h = e.offsetHeight; if (Ph96.tall) { View.shiftX = 0; View.shiftY = clamp(h / innerHeight, .1, .6) * .8; } else { View.shiftX = -clamp((w + 8) / innerWidth, .2, .6); View.shiftY = 0; } };
  /* the menu of a building lies at the bottom, in place of the buttons */
  const P0 = UI.pop; UI.pop = function (id) { const r = P0.call(this, id); document.body.classList.toggle('pop96', !!this.popOn); if (Ph96.on && this.popOn) Ph96.list(0); return r; };
  const A0 = UI.popAt; UI.popAt = function (first) {
    if (!Ph96.on) return A0.call(this, first); const b = RT.byId.get(this.popOn), e = $('#pop'); if (!b || View.place || this.kind || Show.on) return this.pop(null); if (!first) { this.popT = (this.popT || 0) + 1; if (this.popT % 30 === 0) this.popH(); return; } e.style.transform = ''; e.classList.remove('dn');
    const p = Scene.project(b.cx, .5, b.t === 'jetty' ? JETTY.z1 : b.cz), low = innerHeight - e.offsetHeight - 40; if (p.y > low || p.y < 60 || p.x < 20 || p.x > innerWidth - 20) View.goB(b, Scene.cam.thalf);
  };
  /* Nadia's advice in one line. The whole sentence is in the list */
  const G0 = Guide.tick; Guide.tick = function (dt) { const was = this.on; G0.call(this, dt); if (Ph96.on && this.on && this.on !== was) { const c = this.on; this.t = 9; $('#guide').innerHTML = `${Pics.av('nadia', c.ex || (c.bad ? 'worry' : 'ok'))}<button class="gt96" data-a="gshow"><span>${esc(c.s || c.t)}</span>${pic('right')}</button><button class="x" data-a="gno" aria-label="Later">${pic('close')}</button>`; } };
  /* the small cards do not stay as long */
  const C0 = UI.card; UI.card = function (h, s) { return C0.call(this, h, Ph96.on && h ? Math.min(s || 9, 6) : s); };
  /* the evening report: on a phone one line, and only about tomorrow */
  const E0 = Eve.show; Eve.show = function () { if (!Ph96.on) return E0.call(this); const f = RT.ferry, D = S.day + 1; let t = null; if (f && f.L.length && f.day === D) t = ['boat', `Tomorrow: ${num(f.n)} recruits come`]; const g = S.cls.find(q => q.st === 'train' && lastDay(q) === D); if (!t && g) t = ['cap', `Tomorrow: ${coyOf(g.coy) ? coyOf(g.coy).name : clsName(g)} graduates`]; if (!t && payIn() === 1) t = ['gift', 'Tomorrow is pay day']; if (t) UI.toast(t[0], t[1], '', 3000); };
  /* the arrow never lies over a text: messages make room for it, and in the list the glowing frame is enough */
  const T0 = Hand.at; Hand.at = function (t) { if (!Ph96.on) return T0.call(this, t); if (typeof t === 'string') t = Ph96.hand(t); const r = T0.call(this, t), h = $('#hand'), e = !h.hidden && typeof t === 'string' && document.querySelector(t); if (e && e.closest('#left')) h.lastChild.hidden = true; document.body.classList.toggle('ha96', !!(e && e.closest('#hTop'))); return r; };
  const T1 = Hand.hide; Hand.hide = function () { document.body.classList.remove('ha96'); return T1.call(this); };
  /* the time buttons are folded away here, and remember that by themselves: the bar of a big window stays as it is */
  const B1 = UI.tbar; UI.tbar = function () { if (!Ph96.on) return B1.call(this); if (Main.mode !== 'play' || !S || S.demo || Show.on || Story.busy() && Story.step() < Story.at('clock')) return false; return !!Ph96.tb && !UI.kind; };
  const S1 = A.speed; A.speed = function () { if (!Ph96.on) return S1.call(this); UI.pop(null); Ph96.tb = UI.tbar() ? 0 : 1; if (UI.kind) UI.close(true); Ph96.list(0); UI.hudH.spd = ''; Sfx.play('tap'); UI.hud(); };
  /* one press on a time button is enough */
  for (const k of ['spd', 'skip']) { const F0 = A[k]; A[k] = function (...a) { const r = F0.apply(this, a); if (Ph96.on && Ph96.tb) { Ph96.tb = 0; UI.hudH.spd = ''; UI.hud(); } return r; }; }
}
A.todo = () => { const on = !document.body.classList.contains('td96'); UI.pop(null); if (UI.kind) UI.close(true); if (Ph96.tb) { Ph96.tb = 0; UI.hudH.spd = ''; } Ph96.list(on); Sfx.play(on ? 'pop' : 'tap'); UI.hud(); };
A.adv96 = v => { const e = (Ph96.L || [])[+v]; if (!e) return; Sfx.play('tap'); A[e[4]](e[5]); };

/* ---- the shelf with plants: one size at a time ---- */
{ const B0 = Sheet.build; Sheet.build = () => {
    const o = B0(); if (!o || !Ph96.on || !Ph96.tall || UI.tab.build !== 'green') return o; const P = o.h.split(/(?=<h3 class="gs91">)/), G = P.slice(1), N = G.map(g => (g.match(/<h3 class="gs91">([^<]*)/) || [])[1] || ''); if (G.length < 2) return o; const i = clamp(UI.tab.gs96 || 0, 0, G.length - 1); const last = G[G.length - 1], k = last.indexOf('<h3>Later</h3>'), later = k < 0 ? '' : last.slice(k); if (k >= 0) G[G.length - 1] = last.slice(0, k);
    o.hx = `<span class="gs96">${N.map((n, j) => `<button class="${i === j ? 'on' : ''}" data-a="gs96" data-v="${j}">${n}</button>`).join('')}</span>`; o.h = P[0] + G[i].replace(/^<h3 class="gs91">[^<]*<\/h3>/, '') + later; return o; }; }
A.gs96 = v => { UI.tab.gs96 = +v; Sfx.play('tick'); UI.draw(2); };
/* a row of cards starts at its beginning when another kind is chosen, and stays where it was when it is only drawn again */
{ const D0 = UI.draw; UI.draw = function (f) { const q = Ph96.on && this.kind === 'build' && document.querySelector('#sheet .grid'), k = UI.tab.build + (UI.tab.gs96 || 0), x = q && this.bk96 === k ? q.scrollLeft : 0; const r = D0.call(this, f); this.bk96 = k; if (x) { const n = document.querySelector('#sheet .grid'); if (n) n.scrollLeft = x; } return r; }; }

/* ---- a panel follows the finger on its head: down closes it, up makes it taller ---- */
{
  let d = null, ate = 0; const S_ = () => $('#sheet');
  document.addEventListener('pointerdown', e => { if (!Ph96.on || !Ph96.tall || !e.target.closest) return; const h = e.target.closest('#sheet .hd'); if (!h || e.target.closest('.x,input,.gs96')) return; d = { id: e.pointerId, y: e.clientY, t: performance.now(), dy: 0, on: 0 }; });
  document.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; d.dy = e.clientY - d.y; const s = S_(); if (!d.on) { if (Math.abs(d.dy) < 8) return; d.on = 1; /* the head may be drawn anew under the finger: the panel itself holds on to it */ try { s.setPointerCapture(e.pointerId); } catch (x) { } s.style.transition = 'none'; } s.style.transform = `translateY(${d.dy > 0 ? d.dy : d.dy * .25}px)`; });
  const up = e => { if (!d || e.pointerId !== d.id) return; const q = d, s = S_(), v = q.dy / Math.max(1, performance.now() - q.t); d = null; if (!q.on) return; ate = performance.now(); s.style.transition = 'transform .16s'; s.style.transform = ''; setTimeout(() => { s.style.transition = ''; }, 180); if (e.type === 'pointercancel') return; if (q.dy > 80 || q.dy > 26 && v > .5) { if (s.classList.contains('tall96') && q.dy < 260) { s.classList.remove('tall96'); UI.tall96 = 0; UI.shift(); } else { UI.tall96 = 0; UI.close(); } } else if (q.dy < -36) { UI.tall96 = 1; s.classList.add('tall96'); UI.shift(); } };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  /* the finger let go over a button: that was no press */ document.addEventListener('click', e => { if (performance.now() - ate < 350 && e.target.closest && e.target.closest('#sheet')) { e.stopPropagation(); e.preventDefault(); } }, true);
  const O1 = UI.open; UI.open = function (k, ...a) { if (this.kind !== k) this.tall96 = 0; const r = O1.call(this, k, ...a); if (Ph96.on && this.tall96) S_().classList.add('tall96'); return r; };
}

/* ---- the lessons speak of what is really on the screen ---- */
{
  const L = { look: ['This button opens your company. See how platoon 1 is doing.', () => UI.kind === 'coy' ? null : UI.kind ? '#sheet .x[data-a="close"]' : '#bCoy'], mis: ['Everything that waits for you is in this list: missions, questions, companies. Open it and tap a mission.', null], clock: ['All is ready, so time runs again. Here you make it faster, stop it, or jump to the next day.', null], boat: ['The boat up here shows when the recruits come. Tap it.', null] };
  for (const id in L) { const t = TUT.find(e => e.id === id); if (!t) continue; const s0 = t.say, h0 = t.hand, [s, h] = L[id]; t.say = () => Ph96.on ? s : tv7(s0); if (h) t.hand = () => Ph96.on ? h() : h0(); }
}

/* ---- the picture: sharp on a phone from the start. The pixel look is still in the menu ---- */
Object.defineProperty(Pix8, 'lv', { configurable: true, get() { const v = Prof.opt && Prof.opt.pix; return v === undefined ? Ph96.small() ? 0 : 1 : v; } });

/* ---- the menu: what used to stand at the edge of the screen ---- */
Ph96.menuRow = () => { if (!Ph96.on || Main.mode !== 'play') return ''; const t = (k, ic, n, on) => `<button class="tile ${on ? 'on96' : ''}" data-a="${k}">${pic(ic)}<span>${n}</span></button>`; return `<div class="r3 r96">${t('wide96', 'map', 'Island')}${t('turn96', 'rotate', 'Turn')}${t('free96', 'camera', 'Free view', Scene.cam.free)}</div>`; };
A.turn96 = () => { UI.unmodal(); A.turn(); }; A.free96 = () => { UI.unmodal(); A.free(); }; A.wide96 = () => { UI.unmodal(); A.wide(); };
