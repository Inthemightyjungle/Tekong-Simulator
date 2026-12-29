'use strict';
/* ---------- The island ----------
   One world unit is one tile. The coastline is the real outline of Pulau Tekong as it is today, traced from
   OpenStreetMap (map data (c) OpenStreetMap contributors), turned so that the ferry bay at Ladang opens towards +z:
   +z is west and +x is south. The area names are old villages and camps, each at its real place on the island.
   The ground never changes through the years: new areas are opened with money. */
const MAP = 384, WK = 1.5, WATER_Y = -.34; /* the island is drawn one and a half times as wide and as long as before: more than twice the land */
const COAST = [20.3,199.7,22.2,200.1,22.5,204.1,25,204.1,25.6,204.7,25.6,208.8,28.4,209.7,28.4,211.9,32.5,216.3,37.2,215.7,37.8,216.3,37.8,219.1,38.4,220.1,41.3,221,41.6,224.1,44.7,224.4,44.4,229.4,47.5,232.6,48.8,232.9,49.1,234.4,52.2,234.8,54.4,236.9,55.9,237.3,55.9,241,57.8,241,58.1,239.8,60.9,239.8,64.1,241,70.6,241,71,243.8,74.7,243.5,75,242.6,78.8,242.3,78.8,240.1,80.3,239.1,82.8,238.8,83.1,238.2,89.1,238.8,90,237.6,92.5,237.6,92.8,236,97.2,236,97.5,234.8,100,234.1,100,232.3,99.1,231.9,99.1,229.1,103.1,228.8,104.1,204.4,103.1,203.8,103.1,198.8,106,198.2,106,188.8,108.5,188.5,110.3,186,113.8,185.4,114.4,184.7,117.2,184.7,120.3,186.9,123.5,194.1,123.5,198.8,122.8,199.4,123.5,204.4,122.5,204.7,122.5,206.6,123.8,208.5,123.2,214.4,123.5,225.1,126.9,225.7,140,221.3,145.7,218.2,148.8,217.2,156.6,212.2,157.2,211.3,158.5,211,168.8,201.6,181.9,185.7,181.9,182.5,185,182.2,206.6,156.3,216.3,145.7,216.9,144.1,217.9,143.8,224.7,135.7,225.7,133.8,228.2,131.6,245.7,111,245.7,108.8,164.7,37.2,161.9,37.2,161.6,33.8,162.5,26.6,143.8,16.2,142.8,16.2,142.5,15.6,138.5,14.1,131.3,12.5,119.7,12.5,115.7,13.4,112.8,15,110.7,17.2,108.5,20.9,107.5,24.1,104.7,24.1,104.4,22.2,102.8,22.2,100.6,20.6,97.8,20.6,96.9,21.9,95.6,21.9,95,23.4,93.1,24.1,90.3,26.2,88.5,26.2,79.4,31.6,75.6,32.8,75.6,33.4,72.5,35.9,71.6,38.4,66.9,44.7,62.5,49.1,55.9,57.5,55.9,59.7,53.8,60.3,48.8,67.8,48.4,70.6,47.5,71.3,45.9,75.3,45.9,77.2,45.3,77.5,42.5,83.8,42.5,87.5,40.9,87.8,38.4,93.5,38.4,96,37.5,96.3,36.9,97.2,36.9,99.1,35.9,99.7,35.6,109.7,34.7,111.3,31.9,111.3,30.3,113.5,30.3,115.3,31.3,116.3,31.3,119.1,29.4,119.4,29.4,121.3,30.9,121.6,30.9,127.8,28.1,128.2,28.1,130.3,27.5,130.7,27.8,136.6,26.2,136.9,25.6,138.8,23.4,139.1,22.8,140.3,20.6,141,20,141.9,17.5,141.9,17.2,141,15.3,141,13.1,142.8,13.4,148.5,12.5,148.8,12.5,151.6,11.9,151.9,11.9,157.2,10,157.5,10,160.4,12.8,160.7,12.8,163.8,11.2,164.1,11.2,166.3,12.2,166.6,12.2,169.1,14.1,169.1,15.3,170.7,16.9,177.9,17.5,178.2,17.5,180.7,15.6,181,15.6,183.2,16.6,183.5,17.2,188.8,18.7,189.1,18.7,193.2,21.6,193.5,21.6,196.9,20.3,197.2].map(v => v * WK);
/* lakes as fat lines: x, z, radius, x, z, radius. The reservoir in the middle, the lagoon beside Ladang */
const LAKES = [[90, 147, 8, 86, 143, 7], [86, 143, 5, 66, 142, 2.2], [88, 142, 4.5, 73, 131, 2.6], [92, 142, 5, 97, 129, 3], [88, 150, 4, 87, 158, 1.6], [128, 175, 4.4, 134, 169, 5.6], [134, 169, 5.6, 144, 161, 4.6], [144, 161, 4.6, 150, 157, 3]].map(q => q.map((v, i) => i % 3 === 2 ? v * 1.35 : v * WK));
/* bare: land won from the sea, hardly any trees. lv: headquarters level that opens it */
const ZONES = [
  { id: 'ladang', name: 'Ladang', x: 106, z: 167, cost: 0, lv: 1, w: 12 },
  { id: 'pahang', name: 'Kampong Pahang', x: 136, z: 145, cost: 18000, lv: 2 },
  { id: 'selabin', name: 'Selabin', x: 74, z: 181, cost: 22000, lv: 2 },
  { id: 'estate', name: 'Chia Tong Quah', x: 106, z: 122, cost: 30000, lv: 2, w: 2 },
  { id: 'rocky', name: 'Rocky Hill', x: 134, z: 108, cost: 38000, lv: 3 },
  { id: 'permatang', name: 'Permatang', x: 50, z: 163, cost: 45000, lv: 3 },
  { id: 'kechil', name: 'Tekong Kechil', x: 72, z: 214, cost: 55000, lv: 4 },
  { id: 'camp', name: 'Dogra', x: 174, z: 140, cost: 65000, lv: 4, bare: 1 },
  { id: 'unum', name: 'Unum', x: 48, z: 120, cost: 75000, lv: 4 },
  { id: 'west', name: 'West fields', x: 152, z: 198, cost: 85000, lv: 5, bare: 1 },
  { id: 'fields', name: 'Lorong fields', x: 166, z: 94, cost: 95000, lv: 5 },
  { id: 'belang', name: 'Sungei Belang', x: 72, z: 78, cost: 105000, lv: 5 },
  { id: 'sanyongkong', name: 'Sanyongkong', x: 134, z: 58, cost: 120000, lv: 6 },
  { id: 'polder', name: 'The polder', x: 34, z: 202, cost: 135000, lv: 6, bare: 1 },
  { id: 'samak', name: 'Ayer Samak', x: 90, z: 48, cost: 145000, lv: 7 },
  { id: 'pasir', name: 'Tanjong Pasir', x: 122, z: 24, cost: 155000, lv: 7 },
  { id: 'south', name: 'South point', x: 214, z: 110, cost: 180000, lv: 7, bare: 1 }
];
for (const z of ZONES) { z.x *= WK; z.z *= WK; if (z.w) z.w *= WK; }
const ZI = Object.fromEntries(ZONES.map((z, i) => [z.id, i]));
const HILLS = [[120, 137, 8, 3.8], [146, 92, 9, 4.0], [92, 100, 11, 5.6], [112, 74, 10, 4.4], [70, 98, 8, 3.0], [60, 146, 6, 2.4], [84, 62, 9, 3.6], [122, 42, 8, 3.0], [54, 90, 7, 2.6], [156, 70, 7, 2.6]].map(([a, b, r, h]) => [a * WK, b * WK, r * 1.35, h * 1.2]);
const HOT_SPRING = { x: 87, z: 170 };
/* one old place in every area: [x, z, which way it looks, how much ground it takes, which model]. Nobody can build on it */
const OLD8 = { ladang: [150, 292.5, .95, 3.3, 'gun'], pahang: [203.5, 204.5, .785, 3.4, 'house'], selabin: [110.5, 258.5, .785, 3.9, 'town'], estate: [155.5, 169.5, .785, 4.2, 'rubber'], rocky: [210.5, 151.5, -.2, 3.5, 'tunnel'], permatang: [74.5, 232.5, .785, 3.6, 'dig'], kechil: [119.5, 353.5, .6, 3.4, 'cove'], camp: [257.5, 196.5, .785, 3.4, 'stone'], unum: [87, 170, .785, 3.7, 'bath'], west: [224.5, 283.5, .785, 4.2, 'wreck'], fields: [245.5, 128.5, .785, 3, 'well'], belang: [76.6, 104.7, -1.99, 3, 'hut'], sanyongkong: [197.5, 73.5, .785, 4, 'temple'], polder: [37.5, 294.5, -1.4, 3.4, 'pump'], samak: [131.5, 59.5, .785, 3.5, 'school'], pasir: [178.5, 24.5, .785, 3.4, 'mast'], south: [339.5, 145.5, .785, 3.4, 'capsule'] }, OLDL = Object.values(OLD8).concat([[72.6, 102.9, 0, 2.3]]);
/* where the ferry comes in: the pier stands in the bay at Ladang */
const JETTY = { x: 170, z0: 0, z1: 0 };

class World {
  constructor() { this.sd = new Float32Array(MAP * 2 * MAP * 2); this.zone = new Uint8Array(MAP * MAP).fill(255); this.hill = new Uint8Array(MAP * MAP); this.trees = []; this.rebuildShape(); }
  /* land or water on a half-tile grid */
  outline(n) {
    const P = new Uint8Array(n * n), m = COAST.length / 2; for (let j = 0; j < n; j++) { const z = (j + .5) / 2, X = []; for (let i = 0; i < m; i++) { const k = (i + 1) % m, ax = COAST[i * 2], az = COAST[i * 2 + 1], bx = COAST[k * 2], bz = COAST[k * 2 + 1]; if ((az <= z) !== (bz <= z)) X.push(ax + (z - az) / (bz - az) * (bx - ax)); } X.sort((a, b) => a - b); for (let q = 0; q + 1 < X.length; q += 2) for (let i = Math.max(0, Math.ceil(X[q] * 2 - .5)); i < Math.min(n, X[q + 1] * 2 - .5); i++) P[j * n + i] = 1; }
    /* the drawn line is loosened a little: only points near a shore need that */
    const on = P.slice(), H = 5, wob = (x, z, a) => (noise2(x * .34 + a, z * .34) - .5) * 3 + (noise2(x * 1.1 + a + 9, z * 1.1) - .5) * 1.6; for (let j = H; j < n - H; j++) for (let i = H; i < n - H; i++) { const o = j * n + i, c = P[o]; if (P[o - H] === c && P[o + H] === c && P[o - H * n] === c && P[o + H * n] === c) continue; const x = i / 2, z = j / 2; on[o] = P[clamp(Math.round(j + wob(x, z, 50)), 0, n - 1) * n + clamp(Math.round(i + wob(x, z, 0)), 0, n - 1)]; }
    for (const [ax, az, ar, bx, bz, br] of LAKES) { const R = Math.max(ar, br) + 2, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz; for (let j = Math.floor((Math.min(az, bz) - R) * 2); j < (Math.max(az, bz) + R) * 2; j++) for (let i = Math.floor((Math.min(ax, bx) - R) * 2); i < (Math.max(ax, bx) + R) * 2; i++) { const x = i / 2, z = j / 2, t = clamp(((x - ax) * dx + (z - az) * dz) / L2); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < lerp(ar, br, t) + (noise2(x * .5 + 20, z * .5) - .5) * 1.8) on[j * n + i] = 0; } }
    /* the bay is dug a little wider and round at its end, so the ferry can turn */ for (let j = 540; j < n; j++) for (let i = 270; i < 416; i++) { const x = i / 2, z = j / 2, q = Math.max(0, 300 - z); if (Math.hypot(x - 171, q) < 18 + Math.max(0, z - 300) * .12 + (noise2(x * .4, z * .4) - .5) * 2.4) on[j * n + i] = 0; } return on;
  }
  /* signed distance to the coast on a half-tile grid, positive inland */
  rebuildShape() {
    const n = MAP * 2, on = this.outline(n);
    /* keep only land and lakes of some size */ { const id = new Int32Array(n * n).fill(-1), q = new Int32Array(n * n); for (let s = 0; s < n * n; s++) { if (id[s] >= 0) continue; const k = on[s]; let h = 0, t = 0; q[t++] = s; id[s] = s; while (h < t) { const c = q[h++], x = c % n; for (const d of [x ? c - 1 : -1, x < n - 1 ? c + 1 : -1, c - n, c + n]) if (d >= 0 && d < n * n && id[d] < 0 && on[d] === k) { id[d] = s; q[t++] = d; } } if (t < (k ? 900 : 500)) for (let i = 0; i < t; i++) on[q[i]] = 1 - k; } }
    const edt = want => {
      const INF = 1e8, g = new Float32Array(n * n), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), zz = new Float64Array(n + 1);
      const run = () => { let k = 0; v[0] = 0; zz[0] = -INF; zz[1] = INF; for (let q = 1; q < n; q++) { let s; do { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= zz[k] && --k > -1); k++; v[k] = q; zz[k] = s; zz[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (zz[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; } };
      for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) f[y] = on[y * n + x] === want ? 0 : INF; run(); for (let y = 0; y < n; y++) g[y * n + x] = d[y]; }
      for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) f[x] = g[y * n + x]; run(); for (let x = 0; x < n; x++) g[y * n + x] = d[x]; }
      return g;
    };
    const out = edt(0), inn = edt(1); for (let i = 0; i < n * n; i++) this.sd[i] = on[i] ? Math.sqrt(out[i]) / 2 - .25 : -Math.sqrt(inn[i]) / 2 + .25;
    { let z = 262; while (this.sdAt(JETTY.x, z) > 1.2) z += .5; JETTY.z0 = Math.floor(z); JETTY.z1 = JETTY.z0 + 15; }
    for (let z = 0; z < MAP; z++) for (let x = 0; x < MAP; x++) {
      const k = z * MAP + x, s = this.sdAt(x + .5, z + .5); if (s < .4) { this.zone[k] = 255; this.hill[k] = 0; continue; } this.hill[k] = this.hillAt(x + .5, z + .5) > .12 ? 1 : 0; let best = 0, bd = 1e9; const wx = x + (noise2(x * .07, z * .07) - .5) * 13, wz = z + (noise2(x * .07 + 40, z * .07) - .5) * 13;
      for (let i = 0; i < ZONES.length; i++) { const d = Math.hypot(wx - ZONES[i].x, wz - ZONES[i].z) - (ZONES[i].w || 0); if (d < bd) { bd = d; best = i; } } this.zone[k] = best;
    }
  }
  sdAt(x, z) {
    const n = MAP * 2, fx = clamp(x * 2, 0, n - 1.001), fz = clamp(z * 2, 0, n - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, s = this.sd, o = j * n + i; let d = lerp(lerp(s[o], s[o + 1], u), lerp(s[o + n], s[o + n + 1], u), v); if (x < 0 || z < 0 || x > MAP || z > MAP) d -= Math.max(-x, x - MAP, -z, z - MAP, 0); return d;
  }
  hillAt(x, z) { let h = 0; for (const [a, b, r, H] of HILLS) { const dx = x - a, dz = z - b; if (dx > r || dx < -r || dz > r || dz < -r) continue; const d = Math.hypot(dx, dz) / r; if (d < 1) { const k = 1 - d * d; h = Math.max(h, H * k * k * (1 + (fbm(x * .4, z * .4, 2) - .5) * .5)); } } return h; }
  height(x, z) {
    const s = this.sdAt(x, z); let h; if (s >= 2.3) h = 0; else if (s >= 0) { const t = 1 - s / 2.3; h = WATER_Y * (t * t * (3 - 2 * t) * .35 + t * .65); } else h = WATER_Y + Math.max(s * .2 - Math.min(0, s + 5) * -.04, -3.2);
    if (s > 1.5) h += this.hillAt(x, z); if (s < 0) h += (noise2(x * .3, z * .3) - .5) * .12; return h;
  }
  /* can a building stand here? */
  flat(x, z) { if (x < 0 || z < 0 || x >= MAP || z >= MAP) return false; const k = z * MAP + x; return this.zone[k] !== 255 && !this.hill[k] && this.sdAt(x + .5, z + .5) >= 2.2 && this.free8(x + .5, z + .5, .2); }
  /* not on an old place */
  /* room to look at it: no tall trees between the old place and the eye */
  clear8(x, z) { for (const p of OLDL) { const dx = x - p[0], dz = z - p[1], d = Math.hypot(dx, dz); if (d < p[3] + 5.6 && (dx + dz) * .7071 > d * .30) return true; } return false; }
  free8(x, z, m = 0) { for (const p of OLDL) { const dx = x - p[0], dz = z - p[1], r = p[3] + m; if (dx < r && dx > -r && dz < r && dz > -r && dx * dx + dz * dz < r * r) return false; } return true; }
  walk(x, z) { if (x < 0 || z < 0 || x >= MAP || z >= MAP) return false; const k = z * MAP + x; return this.zone[k] !== 255 && !this.hill[k] && this.sdAt(x + .5, z + .5) > .8 && this.free8(x + .5, z + .5, -.1); }
  /* scatter plants once; the game removes what is built over */
  plant() {
    const R = mulberry(1987), T = [], st = 1.72; let id = 0;
    for (let j = 0; j < MAP / st; j++) for (let i = 0; i < MAP / st; i++) {
      const x = (i + .12 + R() * .76) * st, z = (j + .12 + R() * .76) * st, s = this.sdAt(x, z), k = R(), v = R(), sc = .86 + R() * .5, rot = R() * TAU;
      if (s < .5) { if (s > -1.4 && x < 99 && z < 264 && k < .42) T.push({ id: id++, x, z, t: 'mangrove', s: sc * .9, r: rot, zone: ZI.unum }); continue; }
      const xi = x | 0, zi = z | 0, zn = this.zone[zi * MAP + xi]; if (zn === 255 || !this.free8(x, z, .35)) continue;
      const hill = this.hill[zi * MAP + xi], dens = fbm(x * .055, z * .055, 2); let t = null;
      if (s < 2.6) t = k < .22 ? 'palm' : k < .32 ? 'bush' : k < .36 ? 'rock' : null;
      else if (hill) t = k < .26 ? 'rock' : k < .56 ? 'rain' : k < .68 ? 'bush' : null;
      else if (ZONES[zn].bare) t = k < .09 ? 'bush' : k < .13 ? 'fern' : k < .13 + dens * .08 ? 'round' : null;
      else { const open = zn === ZI.ladang ? smooth(50, 24, Math.hypot((x - 159) * .85, (z - 254) * .9)) : 0, p = lerp(.44 + dens * .42, .06, open); t = k < p * .62 ? (v < .10 ? 'palm' : v < .38 ? 'rain' : v < .68 ? 'jungle' : v < .84 ? 'round' : v < .89 ? 'pink' : v < .95 ? 'durian' : 'banana') : k < p * .78 ? 'bush' : k < p * .85 ? 'fern' : k < p * .92 ? 'flower' : null; }
      if (Math.abs(x - JETTY.x) < 4 && z > JETTY.z0 - 8) t = null; if (t && !['bush', 'fern', 'flower', 'rock'].includes(t) && this.clear8(x, z)) t = v < .3 ? 'fern' : null; if (t) T.push({ id: id++, x, z, t, s: sc, r: rot, zone: zn, hill: !!hill, edge: s < 3.4 });
    }
    this.trees = T; return T;
  }
}
