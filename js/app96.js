'use strict';
/* ---------- Version 9.6: the game as an app ----------
   The game's own web page can be put on a phone or a PC. The first time somebody opens it, it says so, once.
   Every browser has its own way: some do it with one press, some only in their menu. The card shows what this browser needs. */
Object.assign(ICON, {
  share96: 'M12 1.600l4.700 4.700-1.550 1.550-2.050-2.050V14.800h-2.200V5.800L8.850 7.850 7.300 6.300zM5 9.200h3.800v2.100H7.100v8.900h9.800v-8.900h-1.700V9.200H19v13.100H5z',
  plus96: 'M5.500 2.300h13a3.200 3.200 0 0 1 3.200 3.200v13a3.200 3.200 0 0 1-3.200 3.200h-13a3.200 3.200 0 0 1-3.200-3.200v-13a3.200 3.200 0 0 1 3.200-3.200zM5.500 4.500a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-13a1 1 0 0 0-1-1zM10.900 7.300h2.200v3.600h3.600v2.200h-3.600v3.600h-2.200v-3.600H7.300v-2.200h3.600z',
  dots96: 'M12 2.900a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zM12 9.900a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zM12 16.900a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200z',
  lines96: 'M3 5h18v2.300H3zM3 10.850h18v2.300H3zM3 16.700h18V19H3z',
  inst96: 'M2.500 3.500H11.500v2.200H4.700v9.600h14.600V13.200h2.200v4.300H14v1.700h3v2.100H7v-2.100h3v-1.700H2.500zM16.900 1.800h2.200v5.600l1.950-1.950 1.550 1.550L18 11.600l-4.600-4.600 1.550-1.550 1.950 1.950z',
  full96: 'M3 3h6.600v2.300H5.300v4.300H3zM14.400 3H21v6.600h-2.300V5.300h-4.300zM3 14.400h2.300v4.300h4.300V21H3zM18.700 14.400H21V21h-6.600v-2.300h4.300z',
  out96: 'M13.500 3H21v7.500h-2.300V6.900l-8 8-1.600-1.600 8-8h-3.600zM4 5h6.500v2.300H6.300v10.400h10.400v-4.200H19V20H4z'
});
for (const n of ['share96', 'plus96', 'dots96', 'lines96', 'inst96', 'full96', 'out96']) PLAIN.add(n);

const App96 = {
  WEB: 'https://inthemightyjungle.github.io/Tekong-Simulator/', ev: null, st: '', app: 0, frame: 0, web: 0, asked: 0, r: 0, win: /Windows/.test(navigator.userAgent), osx: /Macintosh/.test(navigator.userAgent),
  /* only the game's own web page has a manifest. In another page's frame nothing can be installed */
  start() {
    const mm = m => { try { return matchMedia(m).matches; } catch (e) { return false; } }; this.app = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => mm(`(display-mode:${m})`)) && !document.fullscreenElement ? 1 : 0; this.touch = mm('(pointer:coarse)') ? 1 : 0;
    try { this.frame = window.top !== window ? 1 : 0; } catch (e) { this.frame = 1; } this.web = document.querySelector('link[rel="manifest"]') && !this.frame ? 1 : 0;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.ev = e; if (this.st === 'steps' && UI.modalOn && $('#modal .ap96')) this.card('now'); else this.redraw(); });
    addEventListener('appinstalled', () => this.done());
    document.addEventListener('fullscreenchange', () => { if (UI.modalOn && $('#modal [data-a="full96"]')) A.menu(); });
    if (this.web) this.keep(); if (this.app) try { navigator.storage.persist().catch(() => { }); } catch (e) { /* the browser decides by itself */ }
    if (!Desk96.busy) this.late(); setInterval(() => this.tick(), 400);
  },
  /* what was seen once also opens without a connection */
  keep() {
    if (!('serviceWorker' in navigator)) return; try { performance.setResourceTimingBufferSize(3000); } catch (e) { /* then fewer */ }
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => { const w = navigator.serviceWorker.controller || r.active; if (w) w.postMessage({ seen: [...new Set(performance.getEntriesByType('resource').map(e => e.name))] }); }, 6000)).catch(() => { });
  },

  /* the answer of the Claude app comes a little later */
  late() { if (Desk96.own && Desk96.st !== 'available') this.app = 1; if (typeof Main === 'undefined' || Main.mode !== 'title') return; if (this.st === 'page' && UI.modalOn && $('#modal .ap96')) { if (this.app || Desk96.st === 'installed') { this.st = ''; UI.unmodal(); } else if (Desk96.st === 'available') this.card(); } const w = this.kind() + this.on(); if (w !== this.lw) { this.lw = w; if (!UI.modalOn && !$('#title').hidden && !(Tit95.on && Tit95.wait)) Main.menu(); } },

  /* ---- which way does this browser have? ---- */
  kind() {
    if (this.app) return ''; if (Desk96.st === 'available') return 'claude'; if (Desk96.st === 'installed') return Desk96.d.install.open ? 'open' : ''; if (!this.web) return 'page'; const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
    if (/FBAN|FBAV|FB_IAB|Instagram|\bLine\/|MicroMessenger|Snapchat|TikTok|musical_ly|Bytedance|LinkedInApp|Pinterest\/|; wv\)/i.test(u) || ios && !/Safari\//.test(u)) return 'inapp';
    if (this.ev || 'install' in navigator) return 'tap'; if (ios) return 'ios';
    if (/Android/i.test(u)) return /SamsungBrowser/.test(u) ? 'samsung' : /Firefox/.test(u) ? 'fxa' : 'android'; if (/Firefox/.test(u)) return 'other'; /* a browser inside another program has no install button */ if (/Chrom/.test(u)) return /\b(Claude|Electron)\//.test(u) ? 'other' : 'pc'; return /Macintosh/.test(u) && /Safari\//.test(u) ? 'mac' : 'other';
  },
  STEPS: {
    claude: [['lines96', 'Open the menu at the <b>name of this page</b>'], ['inst96', 'Choose <b>Install as app</b>', 'It may hide under Details'], ['check', 'Press <b>Install</b>']],
    ios: [['share96', 'Tap <b>Share</b>', 'It may hide behind the three dots'], ['plus96', 'Choose <b>Add to Home Screen</b>', 'Further down. Not there? Open the page in Safari first'], ['check', 'Tap <b>Add</b>']],
    android: [['dots96', 'Tap the <b>three dots</b> of the browser'], ['inst96', 'Choose <b>Add to Home screen</b>'], ['check', 'Tap <b>Install</b>']],
    samsung: [['lines96', 'Tap the <b>three lines</b> below'], ['plus96', 'Choose <b>Add page to</b>, then <b>Home screen</b>'], ['check', 'Tap <b>Add</b>']],
    fxa: [['dots96', 'Tap the <b>three dots</b>'], ['plus96', 'Choose <b>Add to Home screen</b>'], ['check', 'Tap <b>Add</b>']],
    pc: [['inst96', 'Press this sign', 'At the right end of the address bar'], ['check', 'Press <b>Install</b>']],
    mac: [['share96', 'Press <b>Share</b> beside the address'], ['plus96', 'Choose <b>Add to Dock</b>'], ['check', 'Press <b>Add</b>']],
    inapp: [['dots96', 'Tap the <b>three dots</b> on top'], ['out96', 'Choose <b>Open in browser</b>'], ['inst96', 'Press <b>Install</b> there']]
  },
  /* a real phone, whatever the size of the window */
  small() { return !!this.touch && Math.min(screen.width, screen.height) < 600; },

  /* ---- the card ---- */
  card(st = '') {
    const k = this.kind(), ph = this.small(), tab = !ph && this.touch, pc = !ph && !tab, dev = ph ? 'phone' : tab ? 'tablet' : 'PC', no = (t = 'Not now') => `<button class="btn paper wide" data-a="ins96no">${t}</button>`; if (!st) st = k === 'page' ? 'page' : /^(tap|android|pc|claude)$/.test(k) ? 'ask' : 'steps'; this.st = st; let h;
    /* the picture is the icon itself, with its name, as it will lie there */
    const H = (t, l) => `<div class="ic96"><img alt="" src="${ICON96}"><b>${pc ? esc(document.title) : 'Tekong'}</b></div><h2>${t}</h2>${l ? `<p class="lead">${l}</p>` : ''}`, to = this.place(), goes = `This icon goes ${to === 'Applications' ? 'into your Applications' : to === 'Dock' ? 'into your Dock' : `on your ${to}`}. One ${pc ? 'click' : 'tap'} and you play.`;
    const mine = !this.app && this.mine() ? `<button class="btn paper wide" data-a="svfile">${pic('save')}Take my school along</button>` : '', qr = this.phone();
    if (st === 'page') h = H(`Install it on your ${dev}`, `The game has a web page of its own. There it takes one ${pc ? 'click' : 'tap'}.`) + `<a class="btn sun wide" href="${this.WEB}" target="_blank" rel="noopener" data-a="ins96go">${pic('out96')}Open the web page</a>${mine}${no()}${qr}`;
    else if (st === 'ask' || st === 'now') h = H('Install the game', goes) + (this.edge() ? '<p class="note ed96">Edge asks once more: tick <b>Create Desktop shortcut</b></p>' : '') + `<button class="btn sun wide" data-a="ins96">${pic('inst96')}Install</button>${no()}${qr}`;
    else if (st === 'wait') h = H('One moment', '') + `<div class="wt96"><i></i></div>${no('Close')}`;
    else if (st === 'done') h = H('Installed', `Look for this icon ${to === 'Applications' ? 'in your Applications' : to === 'Dock' ? 'in your Dock' : `on your ${to}`}${this.win ? ' or in the Start menu' : ''}. Your schools are there too.`) + `<button class="btn sun wide" data-a="unmodal">${pic('check')}Good</button>${qr}`;
    else { /* every Windows PC has Edge */ const edge = k === 'other' && this.win, L = this.STEPS[k === 'tap' ? this.touch ? 'android' : 'pc' : k]; h = H('Install the game', L ? k === 'inapp' ? '' : goes : 'This browser cannot do it. Chrome and Edge can.') + (L ? `<ol class="sp96">${L.map((q, i) => `<li><em>${i + 1}</em>${pic(q[0])}<span>${q[1]}${q[2] ? `<small>${q[2]}</small>` : ''}</span></li>`).join('')}</ol>` : '') + (/^(android|pc)$/.test(k) ? `<div class="wt96"><i></i><small>Or wait a moment: the button may come here</small></div>` : '') + (k === 'inapp' && /Android/i.test(navigator.userAgent) ? `<a class="btn sun wide" href="intent://${this.WEB.slice(8)}#Intent;scheme=https;package=com.android.chrome;end">${pic('out96')}Open in Chrome</a>` : /^(inapp|other)$/.test(k) ? (edge ? `<a class="btn sun wide" href="microsoft-edge:${this.WEB}">${pic('out96')}Open in Edge</a>` : '') + `<button class="btn ${edge ? 'paper' : 'sun'} wide" data-a="ins96copy">${pic('swap94')}Copy the address</button>` : '') + (k === 'ios' ? mine : '') + no(k === 'ios' ? 'Close' : 'Not now') + (L ? '' : qr); }
    UI.modal(h, 'ap96');
  },
  /* the web page as a code: from the PC's screen straight to the phone */
  phone() { return this.touch ? '' : `<div class="qr96">${QR96}<span><b>And on your phone</b>Point its camera here</span></div>`; },
  /* where the icon will lie */
  place() { return this.touch ? 'home screen' : this.osx ? this.kind() === 'mac' ? 'Dock' : 'Applications' : 'desktop'; },
  edge() { return this.win && !this.touch && /\bEdg\//.test(navigator.userAgent) && this.kind() === 'tap'; },
  /* a school of one's own that could come along */
  mine: () => !!(Main.info('camp') || Main.info('free')),
  redraw() { if (typeof Main !== 'undefined' && Main.mode === 'title' && !UI.modalOn && !$('#title').hidden && !(Tit95.on && Tit95.wait) && !$('#title [data-a="ins96c"]')) Main.menu(); },
  no() { Prof.opt.ins = Prof.opt.ins || 1; Main.keep(); this.st = ''; UI.unmodal(); },
  done() { this.ev = null; if (typeof Main === 'undefined') return; Prof.opt.ins = 2; Main.keep(); if (Main.mode === 'title') { UI.unmodal(); Main.menu(); this.card('done'); } else UI.toast('check', 'Installed. Look for the icon', 'good', 5200); },
  /* offered once by itself: when the start page stands still */
  tick() { if (typeof Main === 'undefined' || this.asked || this.app || Prof.opt.ins || Main.mode !== 'title' || Tit95.on && Tit95.wait || UI.modalOn || document.hidden || $('#title').hidden || !$('#title .tm4')) { this.r = 0; return; } const n = performance.now(); if (!this.r) { this.r = n; return; } if (n - this.r < (Desk96.busy ? 6000 : 900)) return; /* once it is installed there is nothing to offer */ if (!this.kind() || this.kind() === 'open') return; this.asked = 1; this.card(); },

  /* ---- one more button on the start page and in the menu ---- */
  on() { const k = this.kind(); return !this.app && !!k && (/^(claude|open)$/.test(k) || !(Prof.opt.ins === 2 && !this.ev)); },
  tile() { return this.on() ? `<button class="tile" data-a="ins96c">${pic(this.kind() === 'open' ? 'out96' : 'inst96')}<span>${this.kind() === 'open' ? 'Open app' : 'Install'}</span></button>` : ''; },
  row() { const f = !(this.app && this.touch) && this.fsOk() ? `<button class="tile ${document.fullscreenElement ? 'on96' : ''}" data-a="full96">${pic('full96')}<span>Full screen</span></button>` : '', t = this.tile(); return t || f ? `<div class="r3 r96">${t}${f}</div>` : ''; },

  /* ---- a phone's browser gives the whole screen when the game begins ---- */
  fsOk: () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
  full(on) { const d = document, e = d.documentElement; try { const p = on ? (e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen()) : (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => { }); } catch (x) { /* not here */ } },
  play() { if (this.small() && !this.app && Prof.opt.fs !== 0 && this.fsOk() && !document.fullscreenElement) this.full(1); }
};
/* the General as he looks when the game begins */
const yr096 = () => typeof S !== 'undefined' && S && S.blds ? yr() : 1967;
App96.start();

Object.assign(A, {
  ins96c() { const k = App96.kind(); if (k === 'open') { Sfx.play('tap'); try { Desk96.d.install.open().catch(() => { }); } catch (e) { /* it opens from its icon */ } return; } Sfx.play('page'); /* a PC has two ways on one card: here, and on the phone */ if (k === 'claude' || !App96.touch && (App96.ev || k === 'tap')) return App96.card('ask'); if (App96.ev || k === 'tap') return A.ins96(); App96.card(k === 'page' ? 'page' : 'steps'); },
  async ins96() {
    /* the Claude desktop app shows its own question, and this must be the first thing after the click */
    if (App96.kind() === 'claude') { let p, r = ''; try { p = Desk96.d.install.request(); } catch (x) { return App96.card('steps'); } App96.card('wait'); try { r = await p; } catch (x) { r = 'failed'; } await Desk96.ask(); if (r === 'installed') App96.done(); else if (r === 'cancelled') App96.no(); else if (App96.st === 'wait') App96.card('steps'); return; }
    if (App96.ev) { const e = App96.ev; App96.ev = null; let r = null; try { e.prompt(); App96.card('wait'); r = await e.userChoice; } catch (x) { return App96.card('steps'); } if (!r || r.outcome !== 'accepted') App96.no(); return; }
    if ('install' in navigator && App96.web) { let p; try { p = navigator.install(); } catch (x) { return App96.card('steps'); } App96.card('wait'); try { await p; if (App96.st === 'wait') App96.done(); } catch (x) { if (x && x.name === 'AbortError') App96.no(); else App96.card('steps'); } return; }
    App96.card('steps');
  },
  ins96no() { Sfx.play('tap'); App96.no(); }, ins96go() { App96.no(); },
  async ins96copy() { let ok = 0; try { await navigator.clipboard.writeText(App96.WEB); ok = 1; } catch (e) { try { const t = document.createElement('textarea'); t.value = App96.WEB; document.body.append(t); t.select(); ok = document.execCommand('copy') ? 1 : 0; t.remove(); } catch (x) { ok = 0; } } UI.toast(ok ? 'check' : 'warn', ok ? 'Copied. Paste it in Chrome or Edge' : App96.WEB.slice(8), ok ? 'good' : '', 5200); },
  full96() { const on = !document.fullscreenElement; Prof.opt.fs = on ? 1 : 0; Main.keep(); Sfx.play('tick'); App96.full(on); }
});

/* ---------- a school as a file: from this page to the app, from the phone to the PC ---------- */
Object.assign(Save9, {
  async give() {
    let o = null; if (this.can()) { const s = S; o = { v: 90, at: Date.now(), y: yr(), m: dateOf(s.day).m, hq: hqL(), g: s.tot.grad, n: nIn(), sl: Main.slot || 'camp', nm: (RT.coys[0] || {}).name || '', p: '', o: pack() }; }
    else if (Main.mode !== 'play') { const k = Prof.last === 'free' && Main.info('free') ? 'free' : Main.info('camp') ? 'camp' : Main.info('free') ? 'free' : '', i = k && Main.info(k); if (i) o = { v: 90, at: Date.now(), y: i.y, m: dateOf(i.d).m, hq: i.hq, g: i.g, n: 0, sl: k, nm: '', p: '', o: Main.read(k) }; }
    if (!o) { Sfx.play('no'); UI.toast('warn', Main.mode === 'play' ? 'Finish this first, then save' : 'There is no school yet', 'bad'); return; } const ok = await Lib94.give(`Tekong school ${o.y}-${String(o.m + 1).padStart(2, '0')}.json`, new Blob([JSON.stringify(o)], { type: 'application/json' })); if (ok) { Sfx.play('star'); UI.toast('check', 'Saved. Open it there under Saved', 'good', 5200); }
  },
  /* only a real school comes in, and only plain text inside it */
  read96(t) { try { const o = JSON.parse(t), c = o && o.v === 90 && typeof o.o === 'string' && o.o.length < 8e6 ? JSON.parse(o.o) : null, N = Number.isFinite; if (!c || c.v !== 90 || !N(c.day) || !N(c.cash) || !Array.isArray(c.blds) || !c.blds.length || !c.blds.every(b => b && BLD[b.t] && N(b.x) && N(b.z)) || c.blds[0].t !== 'hq' || ![c.cls, c.staff, c.roads, c.zones, c.coys].every(Array.isArray) || !c.tot) return null; const w = v => typeof v === 'string' ? v.replace(/[<>]/g, '') : Array.isArray(v) ? v.map(w) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(e => e[0] !== '__proto__').map(e => [w(e[0]), w(e[1])])) : v; const d = dateOf(c.day), h = c.blds[0]; return { v: 90, at: Date.now(), y: d.y, m: d.m, hq: +h.L || 1, g: +c.tot.grad || 0, n: 0, sl: o.sl === 'free' || c.free ? 'free' : 'camp', nm: '', p: '', o: JSON.stringify(w(c)) }; } catch (e) { return null; } },
  async take(f) {
    let o = null; try { o = f.size < 9e6 ? this.read96(await f.text()) : null; } catch (e) { o = null; } if (!o) { Sfx.play('no'); return UI.toast('warn', 'This is not a school from this game', 'bad', 4200); } const i = this.list().findIndex(q => !q) + 1; if (!i) { Sfx.play('no'); return UI.toast('warn', 'All six places are full. Delete one first', 'bad', 4200); }
    const t = JSON.stringify(o); if (!Main.write(this.key(i), t)) { Sfx.play('no'); return UI.toast('warn', 'There is no room for it here', 'bad', 4200); } Cloud.slot(i, t); if (Main.mode !== 'play' && !Main.info(o.sl)) return A.svload(i); Sfx.play('star'); A.saves(); UI.toast('check', `It is in place ${i}`, 'good');
  },
  pick() { let e = $('#in96'); if (e) e.remove(); e = document.createElement('input'); e.type = 'file'; e.id = 'in96'; e.hidden = true; e.accept = '.json,application/json'; e.onchange = () => { const f = e.files[0]; e.remove(); if (f) this.take(f); }; document.body.append(e); e.click(); }
});
Object.assign(A, { svfile() { Sfx.play('tap'); Save9.give(); }, svopen() { Sfx.play('tap'); Save9.pick(); } });
{ const S0 = A.saves; A.saves = () => { S0(); const m = $('#modal .sv9'); if (m) m.insertAdjacentHTML('afterend', `<div class="lb94 fl96"><button class="btn paper" data-a="svfile">${pic('save')}Save a file</button><button class="btn paper" data-a="svopen">${pic('fold94')}Open a file</button></div><p class="note">So a school moves from one phone or PC to another.</p>`); }; }
