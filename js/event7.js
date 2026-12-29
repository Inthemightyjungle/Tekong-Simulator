'use strict';
/* ---------- Version 7 events: first a large picture of what happens, then the place on the map, then the decision ----------
   Every painting of the earlier versions is used again. A story about one recruit shows his face on the picture. */
const ART7 = {
  fever: 'mc', belly: 'mc', snake: 'g_jungle', hair: 'g_square', phone: 'phone', radio: 'radio', late: 'laju', rust: 's6_sar', smoke: 'haze', cards: 'football', theft: 'fight', idcard: 'g_jungle', back: 'g_square', harsh: 'heat', prank: 'boots', fence: 'night', lady: 'lady', bedturn: 'leak', child: 's_letter', thread: 'home', otter: 'ferry', kfire: 'g_cook', dark: 'leak', tree: 'storm', stray: 'gun', press: 'donor', fast: 's6_dish', robber: 's_fog', pink: 'boots', song: 'talent', leftover: 's6_dish', cannotswim: 'coast', bees: 'g_square', dog: 'coast', poles: 'camp', lost: 'bridge', tide: 'coast', quarrel: 'g_cook', wave: 's6_aid', gradback: 'handshake', chessf: 'snack', glasses: 'g_track', silent: 'march', wedding: 'fam', poach: 'donor', forms: 'ns67', cement: 'g_square', durian: 'g_jungle', paybag: 'ns67', caps: 'fam', curry: 'camp', round: 'gun', graves: 'g_jungle', bugle: 'grad75', stones: 'march', mud: 'bic', volunteer: 'slim', storekey: 'boots', nightlight: 's_fog', jukebox: 'talent', crooked: 'g_square', pingpong: 'football', quietone: 'home', cousins: 's6_hug', gecko: 'leak', tankswim: 'water', passes: 'vip', cooksrace: 's_run', bigweight: 'slim', lowwall: 's6_soc', poolbottom: 'mozzie', dud: 'g_bay', halfway: 's6_soc', hiscore: 'screen', soupdrone: 'drone', smokeold: 'bic', stamp: 'ns67', scarecrow: 'g_square', mapjoke: 'dig', nightheat: 'sleep', soup: 's6_hug', heat: 'heat', hot3: 'water', leftboots: 'boots', shake: 'handshake', final: 'football', homesick: 'home'
};
/* pictures that need the night, and those where a fire glows */
const NIGHT7 = new Set(['lady', 'bedturn', 'thread', 'dark', 'gecko', 'nightlight', 'robber', 'late', 'houselight', 'quietone', 'march3', 'nightheat']), FIRE7 = new Set(['kfire', 'smoke', 'smokeold']);
const WART7 = { squall: 'storm', fog: 's_fog', spout: 'storm', tide: 'flood', heatw: 'heat', gale: 'storm', rainbow: 's_rainbow', stars: 's_stars', glow: 'coast', monsoon6: 'sand', haze7: 'haze', cool: 'slim' };
const FITART = { eleph: 'eleph' };
const artF = (k, y) => { k = artK9(k, y); return suf9(CELL[k] ? CELL[k][0] : /^(s6?|g|z|o)_/.test(k) ? k : 's_' + k, y); };
/* one wide picture. The small square paintings lie like a photo on their own blurred colours */
function pic7(art, o = {}) {
  art = artK9(art, o.y); const cls = `ip7 ${o.night ? 'nt' : ''} ${o.fire ? 'fr' : ''}`, face = o.x && o.x.w ? `<span class="fc7">${Pics.face(o.x.w.face, '', o.ex || '')}<b>${esc(o.x.w.cn || callN(o.x.w.nm))}</b></span>` : '';
  if (CELL[art]) { const c = cellC(art, o.y); return `<div class="${cls} cel7"><i class="bk7" style="${c}"></i><i class="ph7" style="${c}"></i>${face}</div>`; } return `<div class="${cls}"><i class="bg7p ${/^g_/.test(art) ? 'gd7' : ''}" style="background-image:url(img/${artF(art, o.y)}.webp)"></i>${face}</div>`;
}
const incArt = e => ART7[e.id] || e.art || { cook: 'g_cook', range: 'g_range', field: 'dig', square: 'g_square', forest: 'g_jungle', pier: 'ferry', beach: 'coast', bunk: 'home', road: 'march', wash: 'leak', med: 'mc', store: 'boots', hq: 'vip', office: 'ns67', fit: 'slim' }[e.at] || 'g_square';
/* pictures are fetched in the morning, so nobody waits for them */
const warm7 = a => { if (!a) return; const im = new Image(); im.src = `img/${artF(a)}.webp`; };
const Inc7 = {
  /* the big card. The camp waits; behind it the camera is already there */
  card(e, x) {
    const own = /x\.nm/.test(e.t.toString()), t = she6(e.t(x), e, x), sad = { sad: 'sad', worry: 'sad', tired: 'tired', scared: 'sad', angry: 'sad', happy: 'happy' }[e.ex] || ''; return `${pic7(incArt(e), { night: NIGHT7.has(e.id) || e.dark, fire: FIRE7.has(e.id), x: own ? x : null, ex: sad })}<div class="it7"><span class="ik7">${pic(e.ic)}${clockTx(S.h)}, ${PLACEN[e.at] || 'in the camp'}</span><h2>${e.n}</h2><p>${esc(t)}</p><small>${esc(clsLong(x.q))}</small></div><div class="ib"><button class="btn sun" data-a="incgo" data-v="1">${pic('walkie')}Go there and decide</button><button class="btn paper" data-a="incgo" data-v="0">${pic('sgt')}Leave it to the sergeant</button></div>`;
  }
};
on('phase', k => { if (k !== 'up' || !S || S.demo || Main.mode !== 'play') return; setTimeout(() => { if (S && S.inc) { const e = INC5.find(a => a.id === S.inc.id); if (e) warm7(incArt(e)); } const t = S && S.e6 && S.e6.td || []; for (const q of t) { const a = q.k === 'news' ? (NEWS6.find(n => n.id === q.id) || {}).art : q.k === 'wx' ? WART7[q.id] : q.k === 'ms' ? (MS6.find(m => m.id === q.id) || {}).art : ''; if (a) warm7(a); } }, 400); });
