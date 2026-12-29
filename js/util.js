'use strict';
/* ---------- small maths + random helpers shared by every file ---------- */
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

function mulberry(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
let rand = mulberry((Date.now() ^ 0x5f3759df) >>> 0);
const rnd = (a = 1, b) => b === undefined ? rand() * a : a + rand() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(rand() * a.length)];
const chance = p => rand() < p;
const gauss = (m = 0, s = 1) => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* a picture, asked for up to three times: a weak phone line must not stop the game; null when it never came */
async function loadPic(u, n = 3) { for (let k = 1; ; k++) { const i = new Image(); i.src = u; try { await i.decode(); return i; } catch (e) { if (i.complete && i.naturalWidth) return i; if (k >= n) { console.warn('picture', u); return null; } await new Promise(r => setTimeout(r, 500 * k)); } } }

/* value noise, stable for a given position */
function hash2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
const fbm = (x, y, o = 4) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / n; };

/* ---------- 4x4 matrices, column-major for WebGL ---------- */
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  look(e, c, u = [0, 1, 0]) {
    const z = V3.norm(V3.sub(e, c)), x = V3.norm(V3.cross(u, z)), y = V3.cross(z, x), o = new Float32Array(16);
    o[0] = x[0]; o[4] = x[1]; o[8] = x[2]; o[1] = y[0]; o[5] = y[1]; o[9] = y[2]; o[2] = z[0]; o[6] = z[1]; o[10] = z[2];
    o[12] = -V3.dot(x, e); o[13] = -V3.dot(y, e); o[14] = -V3.dot(z, e); o[15] = 1; return o;
  },
  inv(m) {
    const o = new Float32Array(16), a = m;
    const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
    const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
    o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
    o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
    o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
    return o;
  },
  xf(m, x, y, z) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; }
};
const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
};
/* colours are written 0xRRGGBB everywhere */
const rgb = c => [c >> 16 & 255, c >> 8 & 255, c & 255];
const rgbf = c => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
const lin = c => rgbf(c).map(v => Math.pow(v, 2.2));
const mixc = (a, b, t) => { const A = rgb(a), B = rgb(b); return (Math.round(lerp(A[0], B[0], t)) << 16) | (Math.round(lerp(A[1], B[1], t)) << 8) | Math.round(lerp(A[2], B[2], t)); };
const shadeC = (c, k) => { const A = rgb(c); return (clamp(Math.round(A[0] * k), 0, 255) << 16) | (clamp(Math.round(A[1] * k), 0, 255) << 8) | clamp(Math.round(A[2] * k), 0, 255); };
const css = c => '#' + c.toString(16).padStart(6, '0');
/* money and numbers */
const fmt$ = n => { const s = n < 0 ? '-' : ''; n = Math.abs(Math.round(n)); return s + '$' + (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M' : n >= 1e5 ? Math.round(n / 1e3) + 'k' : n.toLocaleString('en-SG')); };
const plural = (n, w, p) => n + ' ' + (n === 1 ? w : p || w + 's');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* raw deflate */
const inflate = (s, N) => { /* raw deflate */
  const o = new Uint8Array(N); let p = 0, b = 0, n = 0, q = 0; const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const bits = k => { while (n < k) { b |= s[p++] << n; n += 8; } const v = b & (1 << k) - 1; b >>>= k; n -= k; return v; };
  const tree = L => { const c = new Uint16Array(16), of = new Uint16Array(16), sy = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) of[i] = of[i - 1] + c[i - 1]; for (let i = 0; i < L.length; i++) if (L[i]) sy[of[L[i]]++] = i; const T = new Int32Array(1 << 10).fill(-1); /* quick table for codes up to 10 bits */ let code = 0, k = 0; for (let l = 1; l <= 10; l++) { for (let i = 0; i < c[l]; i++, k++, code++) { let r = 0; for (let j = 0; j < l; j++) if (code >> j & 1) r |= 1 << l - 1 - j; for (let j = r; j < 1024; j += 1 << l) T[j] = sy[k] << 4 | l; } code <<= 1; } return { c, sy, T }; };
  const sym = t => { while (n < 16 && p < s.length) { b |= s[p++] << n; n += 8; } const h = t.T[b & 1023]; if (h >= 0) { b >>>= h & 15; n -= h & 15; return h >> 4; } let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.c[l]; if (code - c < first) return t.sy[idx + code - first]; idx += c; first = first + c << 1; code <<= 1; } return -1; };
  for (; ;) { const fin = bits(1), ty = bits(2); if (ty === 0) { p -= n >> 3; b = 0; n = 0; const l = s[p] | s[p + 1] << 8; p += 4; o.set(s.subarray(p, p + l), q); q += l; p += l; } else { let L, D; if (ty === 1) { const a = new Uint8Array(288).fill(8); a.fill(9, 144, 256); a.fill(7, 256, 280); L = tree(a); D = tree(new Uint8Array(30).fill(5)); } else { const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19), O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let i = 0; i < hc; i++) cl[O[i]] = bits(3); const C = tree(cl), a = new Uint8Array(hl + hd); for (let i = 0; i < hl + hd;) { const v = sym(C); if (v < 16) a[i++] = v; else { let r, w = 0; if (v === 16) { w = a[i - 1]; r = 3 + bits(2); } else if (v === 17) r = 3 + bits(3); else r = 11 + bits(7); while (r--) a[i++] = w; } } L = tree(a.subarray(0, hl)); D = tree(a.subarray(hl)); }
      for (; ;) { let v = sym(L); if (v < 256) o[q++] = v; else if (v === 256) break; else { v -= 257; const l = LB[v] + bits(LE[v]), d = sym(D), e = DB[d] + bits(DE[d]); for (let i = 0; i < l; i++, q++) o[q] = o[q - e]; } } } if (fin) return o; }
};
/* a sign on a board of its own stays when the roof is lifted, one painted on a wall goes with the wall */
const sign7 = (q, cut) => q.rf ? cut > 90 : q.y < cut + .4 || q.style === 'hang' && !(q.f && (q.f - 1) * FH > cut - .3);
