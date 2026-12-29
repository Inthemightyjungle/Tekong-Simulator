'use strict';
/* ---------- Version 9: the camp band ----------
   Eleven new pieces for bugle, brass, drums, boots and voices, all written for this game. They play first; the older pieces are for the quiet hours.
   And short bugle calls tell the time of day: up, the flag, food, lights out ---------- */
{ const add = (id, n, s, m, l) => TRK8.push({ id, n, s, m, l, mil: 1 }), M = (id, m, mil) => { const t = TRK8.find(e => e.id === id); t.m = m; if (mil) t.mil = 1; };
  add('m15', 'Reveille', 'A bugle, then the whole band', ['title', 'morn', 'march'], 94); add('m16', 'Left, Right', 'A quick march for brass band', ['march', 'day', 'title'], 111); add('m17', 'Boots on Gravel', 'They sing while they march', ['day', 'morn', 'game'], 91); add('m18', 'Drums at the Square', 'Only drums and sticks', ['game', 'day'], 99);
  add('m19', 'The Colours Rise', 'Slow brass, for the flag', ['eve', 'title', 'caps'], 95); add('m20', 'Lights Out', 'A bugle over the water', ['night'], 100); add('m21', 'Field Camp', 'Low strings, a horn, a drum in the bushes', ['day', 'find', 'rain', 'old'], 89); add('m22', 'Fife and Drum', 'Flutes at six in the morning', ['morn', 'day'], 99);
  add('m23', 'Pipes at the Jetty', 'Bagpipes and drums', ['eve', 'march'], 102); add('m24', 'The Long Route March', 'Whistling first, then everybody', ['day', 'eve', 'morn'], 98); add('m25', 'Men of the Island', 'The last parade', ['caps', 'march', 'title'], 89);
  M('m02', ['march', 'day'], 1); M('m12', ['caps', 'title'], 1); M('m01', ['morn', 'eve', 'office']); M('m03', ['office', 'eve']); M('m04', ['day', 'find']); M('m05', ['game']); M('m06', ['rain', 'office']); M('m09', ['office', 'eve']); M('m10', ['day', 'office']); M('m13', ['eve', 'office']); M('m14', ['night', 'office', 'day']);
}
/* the band is four times as likely as the others */
Mus8.pick = function () {
  const o = this.o(), k = this.now(), H = this.heard; if (this.want) { const id = this.want; this.want = ''; return id; } const on_ = TRK8.filter(t => !o.off.includes(t.id)), fixed = ['march', 'caps', 'game', 'old'].includes(k); if (!on_.length) return '';
  if (o.way === 'line' && !fixed) { const Q = this.order(), i = Q.findIndex(t => t.id === H[0]); for (let j = 1; j <= Q.length; j++) { const t = Q[(i + j + Q.length) % Q.length]; if (on_.includes(t)) return t.id; } }
  if (k === 'title' && !this.said) { this.said = 1; if (on_.some(t => t.id === 'm15')) return 'm15'; } let L = on_.filter(t => this.fits(t.id, k)); if (!L.length) L = on_.filter(t => this.fits(t.id, 'day')); if (!L.length) L = on_; const f = L.filter(t => !H.slice(0, Math.min(4, L.length - 1)).includes(t.id)); L = f.length ? f : L; /* files of your own come first of all */ const W_ = t => Lib94.own.has(t.id) ? 7 : t.mil ? 4 : 1; let w = Math.random() * L.reduce((a, t) => a + W_(t), 0); for (const t of L) if ((w -= W_(t)) <= 0) return t.id; return L[0].id;
};
Mus8.order = () => TRK8.filter(t => t.mil).sort((a, b) => a.id < b.id ? -1 : 1).concat(TRK8.filter(t => !t.mil));
/* ---- bugle calls ---- */
const Band9 = {
  b: new Map(), no: 0, end: 0, busy: 0,
  async call(id, v = .5, hand = 0) {
    if (this.busy || this.no > 2 || !Sfx.s || !Sfx.on || Sfx.s.c.state !== 'running') return; const c = Sfx.s.c; if (c.currentTime < this.end) return; let b = this.b.get(id); if (!b) { this.busy = 1; try { const a = await Lib94.raw(id); b = await new Promise((y, n) => { const p = c.decodeAudioData(a, y, n); if (p && p.then) p.then(y, n); }); this.b.set(id, b); } catch (e) { this.no++; return; } finally { this.busy = 0; } if (!hand && !this.free()) return; }
    const t = c.currentTime + .03, s = c.createBufferSource(), g = c.createGain(), G = Mus8.gain(), d = Math.min(b.duration, 15), V = v * Lib94.vol(id); s.buffer = b; g.gain.setValueAtTime(V, t); if (d < b.duration) { g.gain.setValueAtTime(V, t + d - 1.5); g.gain.linearRampToValueAtTime(0, t + d); } s.connect(g); g.connect(Sfx.s.fx); s.start(t); if (d < b.duration) s.stop(t + d + .05); this.end = t + d + 1;
    /* the band waits until the bugler has finished */ if (Sfx.music && Sfx.song) { const m = Sfx.s.mus.gain; try { m.cancelScheduledValues(t); m.setValueAtTime(m.value, t); m.linearRampToValueAtTime(G * .18, t + .4); m.setValueAtTime(G * .18, Math.max(t + .41, t + d - .8)); m.linearRampToValueAtTime(G, Math.max(t + .9, t + d + .6)); } catch (e) { m.value = G; } }
  },
  free: () => Main.mode === 'play' && S && !S.demo && !Main.sil && !Main.sk && Main.speed < 2 && !Main.paused && !Show.on && !Game.on && Scene.cam.half < 60,
  loud: () => Scene.cam.half < 14 ? .42 : Scene.cam.half < 30 ? .34 : .22
};
{ const P0 = Sfx.play; Sfx.play = function (k, o) { if ((k === 'bugle' || k === 'bugle2') && Band9.no < 3) { Band9.call('c2', Band9.loud()); return; } return P0.call(this, k, o); }; }
on('phase', k => { const c = { up: 'c1', lu: 'c3', di: 'c3', sleep: 'c4' }[k]; if (c && S && S.flags.first && Band9.free()) Band9.call(c, Band9.loud()); });
