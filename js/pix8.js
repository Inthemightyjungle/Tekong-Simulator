/* TEKONG SIMULATOR 8 - a light pixel look over the world: people, houses, trees and sea. Faces, words and buttons stay sharp. */
'use strict';
const Pix8 = {
  OPT: [[0, 'Off'], [1, 'Light'], [2, 'Strong']],
  get lv() { const v = Prof.opt && Prof.opt.pix; return v === undefined ? 1 : v; },
  /* one block in screen points: about one and a half (light) or three (strong) */
  size() { const d = GFX.cw / Math.max(1, innerWidth), r = this.lv === 2 ? 3 : 1.6; return Math.max(this.lv === 2 ? 3 : 2, Math.round(d * r)); },
  make() {
    const gl = GFX.gl; if (!GFX.prog.pix8) GFX.prog.pix8 = GFX.compile(SH.quadV, `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec4 uP; uniform vec4 uQ; out vec4 o;
float bay(ivec2 p){ int x=p.x&3,y=p.y&3; int a=(x^y),r=((a&1)<<3)|((y&1)<<2)|((a&2))|((y&2)>>1); return (float(r)+.5)/16.-.5; }
void main(){
  vec2 g=floor((gl_FragCoord.xy+uP.yz)/uP.x), c=(g+.5)*uP.x-uP.yz, d=vec2(uP.x*.25), e=vec2(d.x,-d.y);
  vec3 m=texture(uT,c*uQ.xy).rgb, a=(texture(uT,(c+d)*uQ.xy).rgb+texture(uT,(c-d)*uQ.xy).rgb+texture(uT,(c+e)*uQ.xy).rgb+texture(uT,(c-e)*uQ.xy).rgb)*.25;
  vec3 v=mix(a,m,.4); float l=dot(v,vec3(.299,.587,.114)); v=mix(vec3(l),v,uQ.z);
  v=floor(v*uP.w+.5+bay(ivec2(g))*uQ.w)/uP.w; o=vec4(v,1.);
}`, 'pix8');
    if (this.t && this.w === GFX.cw && this.h === GFX.ch) return; if (this.t) gl.deleteTexture(this.t); this.w = GFX.cw; this.h = GFX.ch; this.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, this.w, this.h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  },
  /* the screen so far is copied and drawn again in blocks. The blocks hang on the ground, so nothing crawls when the view moves */
  pass(free) {
    const k = this.lv; if (!k || this.bad) return; const gl = GFX.gl; if (gl.isContextLost()) return; try { this.make(); } catch (e) { this.bad = 1; return; } const B = this.size(), md = (a, n) => ((a % n) + n) % n;
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, this.w, this.h);
    const u = GFX.use('pix8'), dt = gl.isEnabled(gl.DEPTH_TEST), bl = gl.isEnabled(gl.BLEND), cf = gl.isEnabled(gl.CULL_FACE), dm = gl.getParameter(gl.DEPTH_WRITEMASK); gl.uniform1i(u.uT, 4); gl.uniform4f(u.uP, B, free ? 0 : md(Scene.X0 || 0, B * 4), free ? 0 : md(Scene.Y0 || 0, B * 4), k === 2 ? 20 : 34); gl.uniform4f(u.uQ, 1 / this.w, 1 / this.h, k === 2 ? 1.12 : 1.06, k === 2 ? .8 : .55);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.bindVertexArray(GFX.quadVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (dt) gl.enable(gl.DEPTH_TEST); if (bl) gl.enable(gl.BLEND); if (cf) gl.enable(gl.CULL_FACE); gl.depthMask(dm);
  },
  row() { return `<h3>Pixel look</h3><div class="opt">${this.OPT.map(q => `<button class="${this.lv === q[0] ? 'on' : ''}" data-a="pix8" data-v="${q[0]}">${q[1]}</button>`).join('')}</div>`; }
};
