'use strict';
/* ---------- A second copy of the progress that follows the player to other devices ----------
   Uses the page's own store when the viewer has one. Without it the game simply saves in this browser. */
const zip = async t => { const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let q = ''; for (let i = 0; i < b.length; i += 8192) q += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(q); };
const unzip = async z => { const q = atob(z), b = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) b[i] = q.charCodeAt(i); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); };
const Cloud = {
  doc: null, ready: false, busy: false, last: -1e9,
  async start() {
    try {
      const c = window.claude; if (!c || !c.use || !window.CompressionStream || !window.DecompressionStream) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
      const at = 'data/users/' + id + '/', doc = db.doc(at + 'camp9') /* a name of its own: older saves stay as they are */, s = await doc.get(), d = s.exists ? s.data() : null; this.sd = i => db.doc(at + 'save9-' + i); this.slots(); if (d && d.v === 9 && typeof d.z === 'string' && typeof d.at === 'number') await this.merge(d); await this.own(); this.doc = doc; this.ready = true; /* nothing is written until this first answer is in */
    } catch (e) { this.doc = null; }
  },
  /* the six places of your own: the newer one wins on both sides */
  sd: null, async slots() { for (let i = 1; i <= 6; i++) try { const s = await this.sd(i).get(), d = s.exists ? s.data() : null, m = Save9.get(i); if (d && d.v === 9 && d.at > (m ? m.at : (+Main.read('x' + i) || 0))) { if (d.z) Main.write('s' + i, await unzip(d.z)); else Main.drop('s' + i); } } catch (e) { return; } if (UI.modalOn && document.querySelector('.sv9')) A.saves(); },
  async slot(i, t) { if (!t) Main.write('x' + i, String(Date.now())); if (!this.sd) return; try { const z = t ? await zip(t) : ''; if (z.length < 250000) await this.sd(i).set({ v: 9, at: t ? JSON.parse(t).at : Date.now(), z }); } catch (e) { /* it is safe in this browser */ } },
  /* every school also has a place of its own there, so a game in free building never takes the place of the own school. The newer one wins on both sides */
  async own() { for (const k of ['camp', 'free']) try { const s = await this.sd(k).get(), d = s.exists ? s.data() : null, t = Main.read(k); let mine = 0; try { mine = (JSON.parse(t || 'null') || {}).at || 0; } catch (e) { mine = 0; } if (d && d.v === 9 && d.z && d.at > mine + 4000) { if (!(Main.mode === 'play' && Main.slot === k)) Main.write(k, await unzip(d.z)); } else if (t && mine > (d ? d.at || 0 : 0) + 4000) await this.put(k, t); } catch (e) { return; } if (Main.mode === 'title' && !UI.modalOn) Main.menu(); },
  async put(k, t) { const z = await zip(t); if (z.length < 250000) await this.sd(k).set({ v: 9, at: JSON.parse(t).at || Date.now(), z }); },
  /* the best scores of both, and the school that was played last */
  async merge(d) { const o = JSON.parse(await unzip(d.z)), p = o.p || {}; for (const k in p.mg || {}) Prof.mg[k] = Math.max(Prof.mg[k] || 0, p.mg[k]); for (const k in p.seen || {}) Prof.seen[k] = Math.max(Prof.seen[k] || 0, p.seen[k]); if (o.k && o.c && JSON.parse(o.c).v === 90) { let mine = 0; try { mine = (JSON.parse(Main.read(o.k) || 'null') || {}).at || 0; } catch (e) { mine = 0; } if ((d.at || 0) > mine + 4000 && !(Main.mode === 'play' && Main.slot === o.k)) { Main.write(o.k, o.c); Prof.last = o.k; } } Main.write('p', JSON.stringify(Prof)); if (Main.mode === 'title') Main.menu(); },
  async save(now) { if (!this.doc || !this.ready || this.busy || !now && performance.now() - this.last < 60000 || performance.now() - this.last < 4000) return; this.busy = true; try { const k = Main.slot && Main.slot !== 'demo' ? Main.slot : Prof.last && Prof.last !== 'demo' ? Prof.last : Main.info('camp') ? 'camp' : '', t = k ? Main.read(k) : '', z = await zip(JSON.stringify({ p: Prof, k, c: t })); if (t && (k === 'camp' || k === 'free')) await this.put(k, t); if (z.length < 250000) { await this.doc.set({ v: 9, at: Date.now(), y: S ? yr() : 0, g: S ? S.tot.grad : 0, z }); this.last = performance.now(); } } catch (e) { if (e && ['invalid_argument', 'revoked', 'not_granted', 'quota_exceeded'].includes(e.code)) this.doc = null; } this.busy = false; }
};
