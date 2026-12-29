/* TEKONG SIMULATOR 8 - the soundtrack: fourteen pieces, written for this game. The day chooses, or you do.
   m: when it fits. y0, y1: from which year, until which year */
'use strict';
const TRK8 = [
  { id: 'm01', n: 'Morning Ferry', s: 'Guitar, flute and a cello', m: ['title', 'morn', 'eve'], l: 128 },
  { id: 'm02', n: 'First Parade', s: 'A march with trumpets', m: ['march'], l: 137 },
  { id: 'm03', n: 'Kopi at Ten', s: 'Bossa nova', m: ['day', 'eve', 'office', 'title'], l: 106 },
  { id: 'm04', n: 'Jungle Path', s: 'Thumb piano, bronze, bamboo flute', m: ['day', 'find'], l: 113 },
  { id: 'm05', n: 'Six Rounds', s: 'Funk for the running track', m: ['game', 'day'], l: 114 },
  { id: 'm06', n: 'Rain on the Tin Roof', s: 'Piano', m: ['rain', 'night', 'office'], l: 118 },
  { id: 'm07', n: 'Evening on the Square', s: 'A waltz', m: ['eve'], l: 95 },
  { id: 'm08', n: 'Night Guard', s: 'Music box and cello', m: ['night'], l: 108 },
  { id: 'm09', n: 'Sixties Radio', s: 'Electric guitar', m: ['game', 'day'], y1: 1979, l: 95 },
  { id: 'm10', n: 'Hands and Hammers', s: 'Ukulele and whistling', m: ['morn', 'day', 'title'], l: 118 },
  { id: 'm11', n: 'Old Stones', s: 'Cello, piano, voices', m: ['old'], l: 123 },
  { id: 'm12', n: 'Caps in the Air', s: 'The whole orchestra', m: ['caps', 'title'], l: 103 },
  { id: 'm13', n: 'City Lights', s: 'Synthesizers', m: ['day', 'eve', 'game'], y0: 1980, y1: 2015, l: 108 },
  { id: 'm14', n: 'Tomorrow', s: 'The years to come', m: ['day', 'night', 'title'], y0: 2012, l: 109 }
];
const Mus8 = {
  buf: new Map(), heard: [], want: '', busy: 0, bad: 0, VOL: [.28, .5, .85],
  o() { const o = Prof.opt.mu = Prof.opt.mu || {}; if (o.vol === undefined) o.vol = 1; o.off = o.off || []; o.way = o.way || 'day'; return o; },
  gain() { return this.VOL[this.o().vol] || .5; },
  /* what the moment is like */
  now(mode = Sfx.mode) { if (mode === 'day') { if (typeof S === 'undefined' || !S || S.demo) return 'title'; if (typeof Room !== 'undefined' && Room.on) return 'office'; if (typeof Old8 !== 'undefined' && Old8.open) return 'old'; if (Scene.rain > .35 || S.wx === 'r' || S.wx === 't') return 'rain'; const h = S.h; return h < 5.2 || h >= 21.2 ? 'night' : h < 8.6 ? 'morn' : h < 17.6 ? 'day' : 'eve'; } return mode; },
  fits(id, k) { const t = TRK8.find(e => e.id === id), y = S && !S.demo ? yr() : 1967; return !!t && t.m.includes(k) && !(k !== 'title' && (t.y0 > y || t.y1 < y)); },
  pick() {
    const o = this.o(), k = this.now(), H = this.heard; if (this.want) { const id = this.want; this.want = ''; return id; } const on = TRK8.filter(t => !o.off.includes(t.id)), fixed = ['march', 'caps', 'game', 'old'].includes(k); if (!on.length) return ''; if (o.way === 'line' && !fixed) { const i = TRK8.findIndex(t => t.id === H[0]); for (let j = 1; j <= TRK8.length; j++) { const t = TRK8[(i + j + TRK8.length) % TRK8.length]; if (on.includes(t)) return t.id; } }
    if (k === 'title' && !this.said) { this.said = 1; if (on.some(t => t.id === 'm01')) return 'm01'; } let L = on.filter(t => this.fits(t.id, k)); if (!L.length) L = on.filter(t => this.fits(t.id, 'day')); if (!L.length) L = on; const f = L.filter(t => !H.slice(0, Math.min(3, L.length - 1)).includes(t.id)); L = f.length ? f : L; return L[Math.floor(Math.random() * L.length)].id;
  },
  async load(id) {
    if (this.buf.has(id)) return this.buf.get(id); const r = await fetch(`snd/${id}.mp3`); if (!r.ok) throw new Error('no ' + id); const a = await r.arrayBuffer(); let b = null; const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; /* half the memory, the same sound */ try { b = await new OC(2, 32, 32000).decodeAudioData(a.slice(0)); } catch (e) { b = await new Promise((y, n) => { const p = Sfx.s.c.decodeAudioData(a, y, n); if (p && p.then) p.then(y, n); }); } this.buf.set(id, b); for (const k of [...this.buf.keys()]) if (this.buf.size > 2 && k !== id && !(Sfx.song && Sfx.song.id === k)) this.buf.delete(k); return b;
  },
  /* get it, then play it if it is still wanted */
  async start(id) {
    if (this.busy) return; this.busy = 1; const mode = Sfx.mode; try { const b = await this.load(id); if (Sfx.mode !== mode && !this.fits(id, this.now()) && !this.hand || Sfx.song || !Sfx.music || !Sfx.s) { this.busy = 0; return; } const c = Sfx.s.c, g = c.createGain(), s = c.createBufferSource(); s.buffer = b; s.connect(g); g.connect(Sfx.s.mus); const t = c.currentTime + .06; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(Lib94.vol(id), t + .05); s.start(t); Sfx.song = { notes: [], i: 0, t0: t, len: b.duration, g, src: s, id, el8: 1, hand: this.hand }; this.hand = 0; this.heard.unshift(id); this.heard.length = Math.min(this.heard.length, 6); this.bad = 0; this.chip(id); this.fresh(); } catch (e) { /* no file: the old instruments play instead */ this.bad++; if (this.bad > 1) this.dead = 1; Sfx.rest = 2; } this.busy = 0;
  },
  chip(id) { const t = TRK8.find(e => e.id === id); let e = $('#np8'); if (!e) { e = document.createElement('div'); e.id = 'np8'; document.body.append(e); } if (!t || Game.on || !Main.mode || Show.on || Talk.cur && !Talk.cur.mini || UI.modalOn || UI.kind) return; e.innerHTML = `${pic('music')}<span>${esc(Lib94.name(id))}</span>`; e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(this.ct); this.ct = setTimeout(() => { e.className = ''; }, 5200); },
  fresh() { if ($('.trk8') || $('.tk94')) A.trk(1); }
};
/* hook into the old music box: it still counts the pauses and fades */
{ const S0 = Sfx.startSong, F0 = Sfx.stopSong, W0 = Sfx.want, P0 = Sfx.start; Sfx.startSong = function () { if (Mus8.dead) return S0.call(this); if (Mus8.busy) return; const id = Mus8.pick(); if (!id) { this.rest = 6; return; } Mus8.start(id); };
  Sfx.stopSong = function (t) { const q = this.song; F0.call(this, t); if (q && q.src) setTimeout(() => { try { q.src.stop(); } catch (e) { /* over */ } }, t * 1000 + 200); };
  Sfx.want = function (m) { if (this.mode === m) return; if (Mus8.dead) return W0.call(this, m); const q = this.song; this.mode = m; if (q && q.el8 && (q.hand && m !== 'caps' || Mus8.fits(q.id, Mus8.now(m)))) return; if (q) this.stopSong(m === 'day' || m === 'title' ? 1.8 : .8); this.rest = m === 'day' ? 2.5 : m === 'title' ? .6 : .2; };
  Sfx.start = function () { const had = !!this.s; P0.call(this); if (this.s && !had) this.s.mus.gain.value = this.music ? Mus8.gain() : 0; };
  Sfx.setMusic = function (v) { this.music = v; this.start(); if (this.s) this.fade(this.s.mus, v ? Mus8.gain() : 0, .4); if (v && !this.song) this.rest = .3; };
}
Object.assign(A, {
  mus() { A.trk(); }, trk(q) { if (!q) Sfx.play('page'); const o = $('.trk8') && $('#modal .pan'), y = o ? o.scrollTop : 0, y2 = $('#modal').scrollTop; UI.modal(Mus8.page()); const n = $('#modal .pan'); if (o && n) { n.scrollTop = y; $('#modal').scrollTop = y2; } },
  muson(v) { Sfx.setMusic(!!+v); Main.keep(); Sfx.play('tick'); A.trk(1); if (Main.mode === 'title') Main.menu(); }, musvol(v) { Mus8.o().vol = +v; Main.keep(); if (Sfx.s) Sfx.fade(Sfx.s.mus, Sfx.music ? Mus8.gain() : 0, .3); Sfx.play('tick'); A.trk(1); }, musway(v) { Mus8.o().way = v; Main.keep(); Sfx.play('tick'); A.trk(1); },
  musplay(id) { Sfx.start(); if (Sfx.song && Sfx.song.id === id) { Sfx.stopSong(.5); Sfx.rest = 12; return A.trk(1); } if (!Sfx.music) { Sfx.setMusic(true); Main.keep(); } if (Sfx.song) Sfx.stopSong(.5); Mus8.want = id; Mus8.hand = 1; Sfx.rest = .25; if (!Sfx.mode) Sfx.mode = Main.mode === 'title' ? 'title' : 'day'; A.trk(1); },
  musoff(id) { const o = Mus8.o(); o.off = o.off.includes(id) ? o.off.filter(k => k !== id) : o.off.concat(id); Main.keep(); Sfx.play('tick'); A.trk(1); }
});
/* the old places have a tune of their own */
{ const R0 = Old8.run; Old8.run = async function (z) { const D_ = SEC8[z], q = D_ && !Story.busy(); if (q) Sfx.want('old'); try { return await R0.call(this, z); } finally { if (q) Sfx.want('day'); } }; }
