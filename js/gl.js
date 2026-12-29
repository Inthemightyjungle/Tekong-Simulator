'use strict';
/* ---------- WebGL2 renderer, version 5 ----------
   A small planet: the ground wraps round a sphere, so the sea ends in a real horizon with haze, sky,
   sun, moon, stars and clouds above it. Surfaces use photographed-looking textures, trees use leaf
   pictures, and everything shares one sun, one shadow map and one filmic tone curve. */
const LMAP = 768; /* lamp light map */
const FH = 1.62; /* height of one storey */
/* surface textures: 4x4 sheet in img/surf.webp and 4x2 in img/surf2.webp (from THATCH on), stored as one texture array */
const TEX = { GRASS: 0, LITTER: 1, DIRT: 2, SAND: 3, ASPH: 4, CONC: 5, ROCK: 6, BARK: 7, PLAST: 8, BOARD: 9, ZINC: 10, TILE: 11, ATTAP: 12, TERRA: 13, PLANK: 14, CANVAS: 15, THATCH: 16, OLDWOOD: 17, WEAVE: 18, MOSS: 19, LEAVES: 20, YARD: 21, CLAY: 22, POND: 23 };
const TEX_MEAN = [[.0769, .1398, .0294], [.0665, .0422, .0250], [.5446, .2226, .0914], [.6984, .5892, .4460], [.1227, .1207, .1143], [.4891, .4753, .4465], [.2184, .2096, .1851], [.1209, .1062, .0796], [.7231, .7230, .7097], [.3987, .3754, .3378], [.2122, .2228, .2195], [.3629, .1428, .0699], [.2295, .1851, .1455], [.3949, .3511, .2767], [.1198, .0502, .0222], [.5838, .5838, .5838], [0.2386, 0.1854, 0.1166], [0.2158, 0.1717, 0.1217], [0.3915, 0.2891, 0.1393], [0.0887, 0.1224, 0.0294], [0.1476, 0.1006, 0.0494], [0.3055, 0.2308, 0.1378], [0.2870, 0.0979, 0.0550], [0.0889, 0.1386, 0.1071]];
const TEX_SCALE = [.42, .40, .36, .30, .40, .28, .32, .8, .34, .62, .5, .5, .5, .5, .5, 1.1, .8, .95, 1.1, .55, .42, .36, .62, .30]; /* repeats per world unit */
const f4 = v => v.toFixed(4);
const GLSL_FRAME = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision mediump sampler2DArray;
layout(std140) uniform Frame{ mat4 uVP; mat4 uSVP; vec4 uCam; vec4 uSun; vec4 uSunCol; vec4 uSky; vec4 uGnd; vec4 uFog; vec4 uFogHi; vec4 uMisc; vec4 uFocus; vec4 uRight; vec4 uUp; vec4 uBend; };
#define uTime uCam.w
#define uNight uSky.w
/* flat map -> planet. uBend.x is 1/radius, the point uFocus sits on top of the globe */
vec3 bend(vec3 w){ vec2 d=w.xz-uFocus.xy; float K=uBend.x,a=length(d)*K,s=a<.001?1.:sin(a)/a,h=sin(a*.5); s*=1.+K*w.y; return vec3(uFocus.x+d.x*s,w.y*cos(a)-2.*h*h/max(K,1e-7),uFocus.y+d.y*s); }
vec4 BP(vec3 w){ return uVP*vec4(bend(w),1.); }
/* how far away something looks: the locked view has no distance, only a zoom */
float vdist(vec3 v){ return uBend.x<1e-6?uFocus.z*1.1:max(length(v)-uBend.z,0.); }
`;
const GLSL_LIT = `
uniform sampler2DShadow uShadow; uniform sampler2D uLight; uniform sampler2D uNoise; uniform sampler2DArray uSurf;
const vec3 TM[24]=vec3[24](${TEX_MEAN.map(m => `vec3(${m.map(f4)})`).join(',')});
const float TS[24]=float[24](${TEX_SCALE.map(f4).join(',')});
vec3 txg(int l,vec2 p,vec2 dx,vec2 dy,float s){ s*=TS[l]; return textureGrad(uSurf,vec3(p*s,float(l)),dx*s,dy*s).rgb/TM[l]; }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(uNoise,(i+f+.5)/256.).r; }
vec2 vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(uNoise,(i+f+.5)/256.).rg; }
float bayer(){ ivec2 q=ivec2(gl_FragCoord.xy)&3; int i=q.x+q.y*4; float m[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i]+.5)/16.; }
float shadowAt(vec3 w, vec3 n){
  vec4 s=uSVP*vec4(w+n*uFocus.w*1.7,1.); vec3 p=s.xyz*.5+.5; if(p.x<.002||p.y<.002||p.x>.998||p.y>.998||p.z>1.) return 1.;
  float t=1./float(textureSize(uShadow,0).x), r=0.; p.z-=.00030;
  r+=texture(uShadow,vec3(p.xy+vec2(-.75,-.3)*t*1.5,p.z)); r+=texture(uShadow,vec3(p.xy+vec2(.3,-.75)*t*1.5,p.z)); r+=texture(uShadow,vec3(p.xy+vec2(.75,.3)*t*1.5,p.z)); r+=texture(uShadow,vec3(p.xy+vec2(-.3,.75)*t*1.5,p.z));
  float e=smoothstep(.0,.08,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));
  return mix(1.,r*.25,uSun.w*e);
}
float cloudAt(vec2 p){ float c=vn(p*.028+vec2(uTime*.022,uTime*.010))*.62+vn(p*.075+vec2(uTime*.034,0.))*.38; return 1.-uMisc.x*smoothstep(.48,.70,c); }
vec3 lampAt(vec3 w){ vec3 l=texture(uLight,w.xz/${MAP}.).rgb; l*=l; l/=1.+l*.55; /* bright rooms keep their colours */ return l*vec3(1.16,.84,.52)*uNight*1.18*exp(-max(w.y-1.1,0.)*.42); }
vec3 hazeCol(vec3 d){ float s=max(dot(d,uSun.xyz),0.); return uFog.rgb+uSunCol.rgb*(pow(s,5.)*.045+pow(s,40.)*.08)*(1.-uNight); }
/* v: from the point to the camera */
vec3 fogV(vec3 c, vec3 v){ float d=length(v), f=1.-exp(-pow(max(d-uFogHi.w,0.)*uFog.w,1.2)); return mix(c,hazeCol(-v/d),min(f,1.)); }
vec3 fogIt(vec3 c, vec3 w){ return fogV(c,uCam.xyz-bend(w)); }
/* the soft film look: a little more contrast, warm lights, cool shadows. uUp.w is 1 when nothing comes after this */
vec3 grade(vec3 c){ float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,.94); c=mix(c,c*c*(3.-2.*c),.22); return c*mix(vec3(.985,1.,1.03),vec3(1.025,1.,.965),smoothstep(.25,.75,l)); }
vec3 tone(vec3 c){ c*=uSunCol.w; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(.4545)); return uUp.w>.5?grade(c):c; }
vec3 skyRef(float y){ return mix(uGnd.rgb*.8,mix(uFog.rgb,uFogHi.rgb,smoothstep(0.,.55,y)),smoothstep(-.12,.02,y)); }
vec3 lit(vec3 alb, vec3 n, vec3 w, vec3 V, float ao, float emi, float gloss, float soft){
  float sh=shadowAt(w,n)*cloudAt(w.xz), nl=dot(n,uSun.xyz), wr=clamp(nl*.5+.5,0.,1.);
  float d=mix(max(nl,0.),wr*wr*1.05,soft);
  vec3 c=alb*(mix(uGnd.rgb,uSky.rgb,n.y*.5+.5)*ao+uSunCol.rgb*d*sh*(.55+.45*ao));
  c+=alb*uSunCol.rgb*.055*ao*clamp(.5-n.y,0.,1.);
  { float up=smoothstep(.35,.85,abs(n.y)); vec3 q=w+vec3(n.x,0.,n.z)*.75*(1.-up); /* a wall takes the light in front of it, softly: white houses stay readable at night */ vec3 lp=alb*lampAt(q)*(.35+.65*ao)*mix(.40,1.,up); c+=lp/(1.+lp*mix(1.6,.35,up)); }
  float g=max(gloss,uMisc.y*.42*smoothstep(.55,.95,n.y));
  if(g>.01){ vec3 h=normalize(V+uSun.xyz); float p=mix(10.,220.,g*g); c+=uSunCol.rgb*sh*max(nl,0.)*pow(max(dot(n,h),0.),p)*(.08+p*.012)*g*.5; c+=skyRef(reflect(-V,n).y)*(pow(1.-max(dot(n,V),0.),5.)*.8+.03)*g*ao; }
  return c+alb*emi*uGnd.w;
}
vec3 lit(vec3 alb, vec3 n, vec3 w, float ao, float emi, float gloss, float soft){ return lit(alb,n,w,normalize(uCam.xyz-bend(w)),ao,emi,gloss,soft); }
`;

const SH = {};
/* aNor.w: 0 always shown; k = belongs to storey k (hidden while the cut is below it). aMat.w: kind + 8*(texture+1) */
const GLSL_CUT = `
 float kt=floor(aMat.w*255.+.5), tl=floor(kt/8.), k=kt-tl*8., w=aMat.z, fl=floor(aNor.w*127.+.5); if(fl>.5&&(fl-1.)*${FH.toFixed(2)}>uCut-.3){ gl_Position=vec4(2.,2.,2.,1.); return; }
 float bs=floor(max(uCut-.31,0.)/${FH.toFixed(2)})*${FH.toFixed(2)};
 if(k==1.) p.y=min(p.y,uCut); else if(k==6.) p.y=min(p.y,uCut+.02); else if(k==7.&&p.y>uCut){ if(uCut-bs<1.3) { gl_Position=vec4(2.,2.,2.,1.); return; } else p.y=uCut; }`;
SH.staticV = GLSL_FRAME + `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=2) in vec4 aCol; layout(location=3) in vec4 aMat;
layout(location=4) in vec4 iPos; layout(location=5) in vec4 iScl; layout(location=6) in vec4 iTint;
uniform float uCut; uniform float uLift; out vec3 vW; out vec3 vN; out vec4 vC; out vec4 vM; out vec3 vV; out vec3 vO; out vec3 vK; flat out float vAl; flat out int vT;
void main(){ vAl=iTint.a; vec3 p=aPos; vW=vec3(0.); vN=vec3(0.,1.,0.); vC=vec4(0.); vM=vec4(0.); vV=vec3(0.,1.,0.); vO=vec3(0.); vK=vec3(0.,1.,0.); vT=0; ${GLSL_CUT}
 vO=p; vK=aNor.xyz; vT=int(tl);
 if(k==5.){ float a=uTime*9.*uMisc.w,c=cos(a),s=sin(a); p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c); }
 p*=iScl.xyz; p.y+=uLift;
 if(k==2.){ p.z+=sin(uTime*5.5-w*7.+iPos.x)*.13*w; p.y+=sin(uTime*3.7-w*5.)*.05*w; }
 else if(w>0.){ float t=uTime*(1.+uMisc.y*1.4); p.x+=(sin(t*1.25+iPos.x*.35+iPos.z*.27)+.45*sin(t*2.9+iPos.x+p.y*2.))*w*(.05+.12*uMisc.y); p.z+=cos(t*1.05+iPos.z*.4)*w*.04; }
 float c=cos(iPos.w),s=sin(iPos.w); vW=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iPos.xyz; vN=vec3(aNor.x*c+aNor.z*s,aNor.y,-aNor.x*s+aNor.z*c);
 vC=vec4(aCol.rgb*iTint.rgb,aCol.a); vM=vec4(aMat.xy,w,k); vec3 b=bend(vW); vV=uCam.xyz-b; gl_Position=uVP*vec4(b,1.); }`;
SH.staticF = GLSL_FRAME + GLSL_LIT + `
in vec3 vW; in vec3 vN; in vec4 vC; in vec4 vM; in vec3 vV; in vec3 vO; in vec3 vK; flat in float vAl; flat in int vT; uniform float uFade; uniform float uReveal; uniform vec4 uGhost; out vec4 o;
void main(){ bool sf=uFade>1.5; float af=sf?uFade-2.:min(uFade,vAl); if(!sf&&af<.995&&bayer()>af) discard; if(vO.y>uReveal) discard;
 vec3 a=pow(vC.rgb,vec3(2.2)), n=normalize(vN), V=normalize(vV), q=normalize(vK); float e=vM.x, g=vM.y, ao=vC.a;
 vec2 uv=vO.xz; if(abs(q.y)<(vT>16?.9995:.93)){ vec3 t=normalize(vec3(q.z,0.,-q.x)); uv=vec2(dot(vO,t),-dot(vO,cross(q,t))); }
 vec2 dx=dFdx(uv),dy=dFdy(uv); vec3 ox=dFdx(vO),oy=dFdy(vO); if(max(dot(dx,dx),dot(dy,dy))>4.){ dx=dy=vec2(0.); }
 if(vT>0){ int L=vT-1; vec3 t; /* round things (rocks, heaps, moss) get the picture from three sides, so it has no seams */ if(L==6||L<3||L==19){ vec3 b3=pow(abs(q),vec3(4.)); b3/=b3.x+b3.y+b3.z; t=txg(L,vO.zy,ox.zy,oy.zy,1.)*b3.x+txg(L,vO.xz,ox.xz,oy.xz,1.)*b3.y+txg(L,vO.xy,ox.xy,oy.xy,1.)*b3.z; } else t=txg(L,uv,dx,dy,1.); a*=mix(vec3(1.),t,L==8||L==15?.8:.92);
  if((L==8||L==5||L==9)&&abs(q.y)<.4){ float st=vn(vec2(uv.x*2.6+vO.z,uv.y*.42)); a*=1.-.20*smoothstep(.5,.95,st); float lo=smoothstep(.55,.02,vO.y)*(.35+.65*vn(vec2(uv.x*2.3,uv.y*5.))); a=mix(a,a*vec3(.62,.52,.40),lo*.7); }
  else if(q.y>.35&&L!=8) a*=.82+.36*vn(vO.xz*.55+3.); }
 bool leaf=vM.z>0.&&vM.w==0.; if(leaf){ float dd=vdist(vV),lf=vn(vec2(vO.x*7.+vO.y*4.,vO.z*7.-vO.y*5.)),l2=vn(vec2(vO.x*17.-vO.y*11.,vO.z*17.+vO.y*13.)); if(abs(dot(n,V))<.34&&l2>.4+abs(dot(n,V))*1.7&&dd<60.) discard; a*=.55+.9*l2*lf+.35*lf; n=normalize(n+vec3(lf-.5,.2,l2-.5)*1.1); }
 if(vM.w==3.){ float b=vn(vec2(vO.x*3.+vO.z*3.,vO.y*14.+floor(uTime*2.)*3.)); a*=.55+b*1.1; }
 ao=ao*ao*.45+ao*.55; vec3 c=lit(a,n,vW,V,ao,e,g,leaf?.75:vM.w==2.?.55:.06);
 bool win=g>.7&&e>.2&&vM.w!=3.; if(win) c+=mix(vec3(1.,.62,.28),vec3(.9,.85,.72),step(.6,fract(sin(dot(floor(vW.xz*.8),vec2(12.9,78.2)))*437.5))*.5)*e*uNight*uNight*1.5;
 if(g>.55&&!leaf){ float f=.05+.95*pow(1.-max(dot(n,V),0.),4.); vec3 r=reflect(-V,n); c=mix(c,skyRef(r.y),clamp(f+.10,0.,.92)*(1.-min(1.,e*uGnd.w))); }
 if(uReveal<90.){ float g2=smoothstep(.35,0.,uReveal-vO.y); c+=vec3(1.,.6,.2)*g2*.8; }
 c=tone(fogV(c,vV)); c=mix(c,uGhost.rgb,uGhost.a*(.75+.25*n.y)); o=vec4(c,sf?af:1.); }`;
SH.staticD = GLSL_FRAME + `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=3) in vec4 aMat; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iScl;
uniform float uCut; uniform float uLift; out float vY;
void main(){ vec3 p=aPos; vY=0.; ${GLSL_CUT} vY=p.y; p*=iScl.xyz; p.y+=uLift;
 float c=cos(iPos.w),s=sin(iPos.w); gl_Position=uSVP*vec4(vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iPos.xyz,1.); }`;
SH.depthF = `#version 300 es
precision highp float; in float vY; uniform float uReveal; uniform float uFade; void main(){ if(vY>uReveal) discard; if(uFade<.5) discard; }`;
SH.plainF = `#version 300 es
precision highp float; in float vY; void main(){ if(vY>1.) discard; }`;

/* ---- plants: solid bark plus leaf pictures. aCor is the corner of a card that always faces the viewer ---- */
const GLSL_FLORA = `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=2) in vec2 aUv; layout(location=3) in vec4 aCol; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iScl; layout(location=6) in vec4 iTint; layout(location=7) in vec2 aCor;
vec3 place(out vec3 nn){ vec3 p=aPos*iScl.xyz; float w=aNor.w,t=uTime*(1.+uMisc.y*1.5),am=.055+.13*uMisc.y; p.x+=(sin(t*1.1+iPos.x*.35+iPos.z*.27)+.4*sin(t*2.7+iPos.x+p.y*1.7))*w*am+iScl.w*w*sin(uTime*24.)*.12; p.z+=cos(t*.95+iPos.z*.4+p.y)*w*am*.8;
 float c=cos(iPos.w),s=sin(iPos.w); nn=vec3(aNor.x*c+aNor.z*s,aNor.y,-aNor.x*s+aNor.z*c); return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+iPos.xyz; }
vec2 corner(){ float f=sin(uTime*(1.7+uMisc.y*2.)+iPos.x*1.3+aPos.y*3.+aPos.x*5.)*(.035+.07*uMisc.y)*aNor.w; float c=cos(f),s=sin(f); return vec2(aCor.x*c-aCor.y*s,aCor.x*s+aCor.y*c)*iScl.x; }`;
SH.floraV = GLSL_FRAME + GLSL_FLORA + `
out vec3 vW; out vec3 vN; out vec3 vV; out vec2 vU; out vec4 vC; flat out float vAl; flat out float vB;
void main(){ vec3 n; vW=place(n); vec3 b=bend(vW); vB=aNor.w<=0.&&aCor==vec2(0.)&&aCol.a>.998?1.:0.; if(aCor!=vec2(0.)){ vec2 q=corner(); vec3 d=uRight.xyz*q.x+uUp.xyz*q.y; b+=d; vW+=d; n=normalize(n+d/max(length(q),.001)*.55); } vN=n; vU=aUv*(vB>.5?8.:1.); vC=vec4(aCol.rgb*iTint.rgb,aCol.a); vAl=iTint.a; vV=uCam.xyz-b; gl_Position=uVP*vec4(b,1.); }`;
SH.floraF = GLSL_FRAME + GLSL_LIT + `
in vec3 vW; in vec3 vN; in vec3 vV; in vec2 vU; in vec4 vC; flat in float vAl; flat in float vB; uniform sampler2D uLeaf; uniform float uA2C; out vec4 o;
void main(){ float fa=1.; if(vAl<.995){ if(uA2C>.5) fa=clamp(vAl*1.25+(bayer()-.5)*.22,0.,1.); else if(bayer()>vAl) discard; } vec2 dx=dFdx(vU),dy=dFdy(vU); vec3 V=normalize(vV),n=normalize(vN),a,c; float al=1.,ao=vC.a;
 if(vB>.5){ a=vC.rgb*vC.rgb*textureGrad(uSurf,vec3(vU,7.),dx,dy).rgb/TM[7]; c=lit(a,n,vW,V,clamp(.35+vW.y*.3,.4,1.),0.,0.,.1); }
 else { vec4 t=textureGrad(uLeaf,vU,dx,dy); float fw=max(fwidth(t.a),.04); al=clamp((t.a-.45)/fw+.5,0.,1.); if(al<(uA2C>.5?.06:.5)) discard; a=t.rgb*vC.rgb*vC.rgb*2.;
  if(!gl_FrontFacing) n=-n; float sh=shadowAt(vW+uSun.xyz*.55,n)*cloudAt(vW.xz),nl=dot(n,uSun.xyz),wr=clamp(nl*.55+.45,0.,1.); vec3 amb=mix(uGnd.rgb,uSky.rgb,n.y*.5+.5)*ao;
  c=a*(amb+uSunCol.rgb*wr*wr*sh*(.35+.65*ao)); float tr=pow(max(dot(-V,uSun.xyz),0.),3.); c+=a*vec3(1.25,1.2,.5)*uSunCol.rgb*sh*(.10+.55*tr)*ao; c+=a*lampAt(vW)*ao; float g=.05+.35*uMisc.y; c+=skyRef(.4)*pow(1.-max(dot(n,V),0.),4.)*g*ao*.35; }
 o=vec4(tone(fogV(c,vV)),uA2C>.5?al*fa:1.); }`;
SH.floraD = GLSL_FRAME + GLSL_FLORA + `
out vec2 vU; flat out float vB; void main(){ vec3 n; vec3 w=place(n); vB=aNor.w<=0.&&aCor==vec2(0.)&&aCol.a>.998?1.:0.; if(aCor!=vec2(0.)){ vec2 q=corner()*.92; w+=normalize(vec3(uSVP[0][0],uSVP[1][0],uSVP[2][0]))*q.x+normalize(vec3(uSVP[0][1],uSVP[1][1],uSVP[2][1]))*q.y; } vU=aUv; gl_Position=iTint.a<.5?vec4(2.,2.,2.,1.):uSVP*vec4(w,1.); }`;
SH.floraDF = `#version 300 es
precision highp float; in vec2 vU; flat in float vB; uniform sampler2D uLeaf; void main(){ if(vB<.5&&texture(uLeaf,vU).a<.45) discard; }`;

/* ---- ground ---- */
SH.terrV = GLSL_FRAME + `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=2) in float aSd; layout(location=3) in vec2 aAlt; uniform float uMorph;
out vec3 vW; out vec3 vN; out vec3 vV; out float vS; void main(){ vW=vec3(aPos.x,mix(aPos.y,aAlt.x,uMorph),aPos.z); vN=aNor.xyz; vS=mix(aSd,aAlt.y,uMorph); vec3 b=bend(vW); vV=uCam.xyz-b; gl_Position=uVP*vec4(b,1.); }`;
SH.terrF = GLSL_FRAME + GLSL_LIT + `
in vec3 vW; in vec3 vN; in vec3 vV; in float vS; uniform sampler2D uTile; uniform sampler2D uTileB; uniform float uGrid; uniform float uEra; out vec4 o;
void main(){ vec2 p=vW.xz,dx=dFdx(p),dy=dFdy(p); float dist=length(vV); vec3 V=vV/dist,N=normalize(vN);
 vec2 q=vn2(p*1.6)-.5; float m1=vn(p*.085+4.),m2=vn(p*.27+9.),c1=vn(p*2.3),c2=vn(p*5.7+3.);
 vec4 t=texture(uTile,(p+q*.5)/${MAP}.),t0=texture(uTile,p/${MAP}.),u=texture(uTileB,(p+q*.10)/${MAP}.),uu=texture(uTileB,(p+q*.8)/${MAP}.);
 /* grass: two sizes of the same photo and broad natural patches */
 mat2 rt=mat2(.78,.62,-.62,.78); vec3 gt=txg(0,p,dx,dy,1.)*.62+txg(0,rt*p,rt*dx,rt*dy,.31)*.38;
 vec3 g=mix(vec3(.072,.112,.026),vec3(.120,.152,.040),smoothstep(.28,.74,m1)); g=mix(g,vec3(.170,.155,.062),smoothstep(.62,.95,m2)*.55); g=mix(g,vec3(.052,.092,.026),smoothstep(.62,.95,1.-m2)*.5); g*=gt;
 /* forest floor */
 float fo=smoothstep(.12,.62,t.b+(c1-.5)*.35); if(fo>.01) g=mix(g,vec3(.050,.044,.024)*txg(1,p,dx,dy,1.)*(.75+.5*m2)+vec3(.012,.022,.004)*c1,fo*.92);
 float slope=1.-N.y,rk=smoothstep(.12,.30,slope+(c1-.5)*.14); if(rk>.01) g=mix(g,vec3(.20,.185,.16)*txg(6,vW.xy*vec2(.7,1.)+vW.zy*vec2(.7,0.),dFdx(vW.xy*vec2(.7,1.)+vW.zy*vec2(.7,0.)),dFdy(vW.xy*vec2(.7,1.)+vW.zy*vec2(.7,0.)),1.),rk);
 /* trodden earth round buildings and tracks */
 float yd=smoothstep(.36,.66,t.g+(c1-.5)*.34+(c2-.5)*.16),ea=yd*.62;
 bool dt=texelFetch(uTile,ivec2(floor(p)),0).r>.5; if(ea>.01) g=mix(g,mix(vec3(.225,.185,.110),vec3(.250,.190,.118),m2)*txg(2,p,dx,dy,1.),ea);
 /* swept sand and gravel round an old place: the tile carries it in red, below one half, where no road is */
 float ow=texelFetch(uTile,ivec2(floor(p)),0).r; if(ow>.004&&ow<.49){ float sn=smoothstep(.36,.62,min(t.r,.49)*2.15+(c1-.5)*.34+(c2-.5)*.18); g=mix(g,mix(vec3(.335,.290,.205),vec3(.390,.338,.245),m2)*mix(vec3(1.),txg(3,p,dx,dy,1.),.85)*(.90+.20*c2),sn*.93); }
 /* beach */
 float sd=vS+(c1-.5)*.6+(m2-.5)*.8,sa=smoothstep(2.35,1.75,sd); if(sa>.01){ vec3 s=mix(vec3(.50,.415,.29),vec3(.58,.49,.355),c1)*txg(3,p,dx,dy,1.); s*=mix(1.,.45,smoothstep(.62,.08,vS+(c1-.5)*.2)); float dr=smoothstep(.05,0.,abs(vS-1.12-(vn(p*.6)-.5)*.5)-.02)*step(.35,c2); s*=1.-.6*dr; g=mix(g,s,sa); }
 /* roads: straight clean edges measured from the tiles themselves, a kerb, a narrow drain, then smooth concrete slabs or tarmac with paint */
 float rm=0.; vec4 u0=texture(uTileB,p/${MAP}.);
 if(u0.g>.004){ ivec2 I=ivec2(floor(p)); vec2 F=fract(p),G=1.-F; const float r=.34;
#define RD(a,b) (texelFetch(uTileB,I+ivec2(a,b),0).g>.5)
  float eo=9.; bool C=RD(0,0),L=RD(-1,0),R=RD(1,0),U=RD(0,-1),D=RD(0,1),q1=RD(-1,-1),q2=RD(1,-1),q3=RD(-1,1),q4=RD(1,1); float e;
  if(C){ vec2 a=vec2(min(L?9.:F.x,R?9.:G.x),min(U?9.:F.y,D?9.:G.y)); e=min(a.x,a.y); eo=e; if(a.x<r&&a.y<r) e=r-length(vec2(r)-a); if(L&&U&&!q1) e=min(e,length(F)+.14); if(R&&U&&!q2) e=min(e,length(vec2(G.x,F.y))+.14); if(L&&D&&!q3) e=min(e,length(vec2(F.x,G.y))+.14); if(R&&D&&!q4) e=min(e,length(G)+.14); }
  else { float d=9.; if(L) d=min(d,F.x); if(R) d=min(d,G.x); if(U) d=min(d,F.y); if(D) d=min(d,G.y); if(q1&&!L&&!U) d=min(d,length(F)); if(q2&&!R&&!U) d=min(d,length(vec2(G.x,F.y))); if(q3&&!L&&!D) d=min(d,length(vec2(F.x,G.y))); if(q4&&!R&&!D) d=min(d,length(G)); e=-d; if(L&&U) e=max(e,length(max(vec2(r)-F,0.))-r); if(R&&U) e=max(e,length(max(vec2(r)-vec2(G.x,F.y),0.))-r); if(L&&D) e=max(e,length(max(vec2(r)-vec2(F.x,G.y),0.))-r); if(R&&D) e=max(e,length(max(vec2(r)-G,0.))-r); }
  if(!C) eo=e; else eo=min(eo,max(e,0.)+(e<0.?0.:9.)); eo+=.085; e+=.085; float w=clamp((fwidth(p.x)+fwidth(p.y))*.36,.003,.09),kb=smoothstep(-w,w,eo)*(1.-smoothstep(-w,w,e-.095)),dr=smoothstep(-w,w,e-.095)*(1.-smoothstep(-w,w,e-.128)); rm=smoothstep(-w,w,e-.128); dt=t0.r>.5*u0.g;
  /* lanes: what the island knows about this tile */ int lc=int(texelFetch(uTileB,I,0).a*255.+.5); bool box=lc==255,wd8=lc>127&&!box,az8=(lc&1)==1; vec2 lu=az8?F.yx:F; float lw8=(fwidth(p.x)+fwidth(p.y))*.5,ln8=0.;
  if(lc>0&&!box){ int l0=(lc>>1)&3,l1=(lc>>3)&3; float ds8=smoothstep(.2-lw8,.2+lw8,lu.x)*(1.-smoothstep(.8-lw8,.8+lw8,lu.x)),h=max(.020,lw8*.45); if(l0==1) ln8=max(ln8,ds8*(1.-smoothstep(h,h+lw8+.006,lu.y))); if(l1==1) ln8=max(ln8,ds8*(1.-smoothstep(h,h+lw8+.006,1.-lu.y))); if(l0==2) ln8=max(ln8,1.-smoothstep(.014,.014+lw8+.004,abs(lu.y-.050))); if(l1==2) ln8=max(ln8,1.-smoothstep(.014,.014+lw8+.004,abs(1.-lu.y-.050)));
   float in8=smoothstep(.10,.13,lu.y)*(1.-smoothstep(.87,.90,lu.y)); if((lc&32)!=0) ln8=max(ln8,in8*(1.-smoothstep(.045,.045+lw8,abs(lu.x-.10)))); if((lc&64)!=0) ln8=max(ln8,in8*(1.-smoothstep(.045,.045+lw8,abs(.90-lu.x)))); }
  float bx8=0.; if(box){ float g1=abs(fract(p.x+p.y+.5)-.5),g2=abs(fract(p.x-p.y+.5)-.5); bx8=max(1.-smoothstep(.024,.024+lw8*1.4,g1),1.-smoothstep(.024,.024+lw8*1.4,g2));
#define BX(k1,k2) (texelFetch(uTileB,I+ivec2(k1,k2),0).a>.998)
   float eb=9.; if(!BX(-1,0)) eb=min(eb,F.x); if(!BX(1,0)) eb=min(eb,G.x); if(!BX(0,-1)) eb=min(eb,F.y); if(!BX(0,1)) eb=min(eb,G.y); bx8=max(bx8*step(.05,eb),(1.-smoothstep(.028,.028+lw8,abs(eb-.05)))); }
  bool hz=(L||R)&&!(U||D)||wd8&&!az8,vt=(U||D)&&!(L||R)||wd8&&az8; g*=1.-.36*smoothstep(-.20,0.,eo)*(1.-smoothstep(-w,w,eo)); float kj=step(.045,fract((p.x+p.y)*1.)); vec3 kc=(dt?vec3(.47,.46,.43):vec3(.36,.355,.335))*(.94+.12*vn(p*1.7+31.))*(.74+.26*kj); g=mix(g,kc,kb); g=mix(g,dt?vec3(.150,.145,.130):vec3(.052,.052,.050),dr);
  if(dt){ vec3 cr=vec3(.345,.332,.302)*mix(vec3(1.),txg(5,p,dx,dy,1.),.55)*(.92+.16*vn(p*.45+11.)); float lw=clamp(fwidth(p.x)+fwidth(p.y),.004,.2),jt=smoothstep(.5-lw*.55-.006,.5,hz?abs(F.x-.5):vt?abs(F.y-.5):max(abs(F.x-.5),abs(F.y-.5))),la=hz?F.y:vt?F.x:.5; cr*=1.-.30*jt; cr*=1.-.07*smoothstep(.14,.04,abs(abs(la-.5)-.2)); float we8=.55+.45*smoothstep(.25,.6,c2*.6+c1*.4); cr=mix(cr,vec3(.80,.79,.74),ln8*we8*.9); cr=mix(cr,vec3(.74,.55,.10),bx8*we8*.85); g=mix(g,cr,rm); }
  else { vec3 as=vec3(.070,.070,.069)*txg(4,p,dx,dy,1.)*(.82+.36*vn(p*.5+20.)); float pt=smoothstep(.72,.78,vn(p*.33+50.)); as*=1.-.22*pt; float wear=.45+.55*smoothstep(.25,.6,c2*.6+c1*.4),ds=0.; if(hz) ds=smoothstep(.030,.020,abs(F.y-.5))*step(.2,F.x)*step(F.x,.8); else if(vt) ds=smoothstep(.030,.020,abs(F.x-.5))*step(.2,F.y)*step(F.y,.8); if(wd8) ds=0.; ds=max(ds,ln8); as=mix(as,vec3(.60,.43,.06),bx8*wear*.85);
   as=mix(as,vec3(.62,.61,.57),ds*wear*.85); g=mix(g,as,rm); } }
 /* covered walkways: concrete paving */
 float lk=smoothstep(.44,.5,u0.b); if(lk>.01){ vec2 tc=fract(p*2.); float gr=smoothstep(.455,.49,max(abs(tc.x-.5),abs(tc.y-.5))); vec3 pv=vec3(.33,.325,.305)*txg(5,p,dx,dy,1.)*(1.-.45*gr)*(.88+.24*texture(uNoise,(floor(p*2.)+.5)/256.).r); g=mix(g,pv,lk); }
 float hard=max(rm*(dt?.6:1.),lk),ao=1.-uu.r*.55; ao*=1.-.45*fo; float wet=uMisc.y; g*=1.-wet*mix(.42,.30,hard);
 vec3 n=N;
 vec3 c=lit(g,n,vW,V,ao,0.,wet*(.12+.7*hard)+hard*.10,.04);
 if(wet>.05){ float pd=smoothstep(.60,.70,vn(p*.7+3.)*.75+c1*.25)*wet*step(2.3,vS)*clamp(1.-slope*8.,0.,1.); vec3 rn=normalize(vec3((vn(p*9.+uTime*3.)-.5)*.12,1.,(vn(p*9.-uTime*3.+7.)-.5)*.12)); vec3 r=reflect(-V,rn); float f=.10+.90*pow(1.-max(dot(rn,V),0.),4.); c=mix(c,skyRef(r.y)*.9,pd*f*.95); vec2 ic=floor(p*3.),fc2=fract(p*3.)-.5; float ph=fract(uTime*1.6+texture(uNoise,(ic+.5)/256.).r*9.); float rr=smoothstep(.05,.0,abs(length(fc2)-ph*.45))*(1.-ph)*uBend.y; c+=uSky.rgb*rr*.35*smoothstep(40.,8.,vdist(vV)); }
 if(vS<0.) c*=mix(vec3(1.),vec3(.35,.46,.42),smoothstep(0.,-3.5,vS));
 c=tone(fogV(c,vV));
 if(uGrid>0.){ vec2 e=abs(fract(p)-.5); float gl=smoothstep(.465,.49,max(e.x,e.y)); float ok=t0.a; c=mix(c,vec3(1.),gl*uGrid*.38*ok); c=mix(c,c*vec3(1.05,.52,.45),uGrid*.5*(1.-ok)*step(.3,vS)); }
 o=vec4(c,1.); }`;

/* ---- sea: a disc of rings that follows the camera ---- */
SH.waterV = GLSL_FRAME + `layout(location=0) in vec2 aPos; uniform float uTide; out vec3 vW; out vec3 vV; void main(){ vW=vec3(uFocus.x+aPos.x,${WATER_Y.toFixed(3)}+uTide,uFocus.y+aPos.y); vec3 b=bend(vW); vV=uCam.xyz-b; gl_Position=uVP*vec4(b,1.); }`;
SH.waterF = GLSL_FRAME + GLSL_LIT + `
in vec3 vW; in vec3 vV; uniform sampler2D uSd; uniform sampler2D uSdB; uniform float uMorph; uniform float uTide; out vec4 o;
vec2 wv(vec2 p,float t){ float e=.35; float a=vn(p+t),b=vn(p+vec2(e,0.)+t),c=vn(p+vec2(0.,e)+t); return vec2(a-b,a-c)/e; }
/* glints of the sun: always a few pixels small, however near the camera is */
float gq(vec2 q){ return smoothstep(.66,.86,vn(q+uTime*vec2(1.1,.7))*.56+vn(q*1.93-uTime*vec2(.8,1.2))*.44); }
float glint(vec2 p,vec3 V){ vec2 r=normalize(vec2(-V.z,V.x)+1e-5),q=vec2(dot(p,r),dot(p,vec2(-r.y,r.x))*2.4); float f=log2(.15/max(max(length(dFdx(p)),length(dFdy(p))),1e-4)),a=floor(f),k=exp2(a); return mix(gq(q*k),gq(q*k*2.),f-a)*smoothstep(.40,.66,vn(p*.15+uTime*.04)*.6+vn(p*.39-uTime*.06)*.4); }
void main(){ vec2 p=vW.xz,uv=clamp(p,.5,${(MAP - .5).toFixed(1)}); float dist=length(vV); vec3 V=vV/dist; float s=mix(texture(uSd,uv/${MAP}.).r,texture(uSdB,uv/${MAP}.).r,uMorph)-distance(p,uv)-uTide*6.5,dep=-s;
 vec2 fd=p-uFocus.xy; float fa=length(fd)*uBend.x; vec3 up=vec3(fd/max(length(fd),.001)*sin(fa),cos(fa)).xzy;
 float lod=1./(1.+max(vdist(vV),1.)*.018),st=1.+uMisc.y*.9; vec2 w=wv(p*.42,uTime*.22)*.55+wv(p*1.05+7.,-uTime*.36)*.40*lod+wv(p*2.6+3.,uTime*.62)*.30*lod*lod; w+=wv(p*.11,uTime*.05)*.25; w*=.30*st*mix(.35,1.,lod)*smoothstep(-.2,1.6,dep);
 vec3 n=normalize(vec3(w.x,1.,w.y)+up-vec3(0.,1.,0.)); float big=vn(p*.035+uTime*.006),sil=vn(p*.12+9.);
 vec3 sh=vec3(.120,.165,.110),md=vec3(.030,.105,.098),de=vec3(.008,.040,.058); vec3 b=mix(sh,md,smoothstep(.1,3.4,dep+(sil-.5)*1.6)); b=mix(b,de,smoothstep(3.,15.,dep+(big-.5)*9.));
 float shd=shadowAt(vW,vec3(0.,1.,0.))*cloudAt(p); vec3 c=b*(uSky.rgb*1.05+uSunCol.rgb*(.18+.62*shd)*max(uSun.y,.12)); c+=b*lampAt(vW)*2.;
 float nv=max(dot(n,V),0.),fr=.02+.98*pow(1.-nv,5.); vec3 r=reflect(-V,n); float ry=max(dot(r,up),0.); vec3 sk=mix(hazeCol(r),uFogHi.rgb,smoothstep(0.,.5,ry)); sk*=1.-.25*uMisc.x*(1.-shd); c=mix(c,sk,min(fr,.88));
 float rs=max(dot(r,uSun.xyz),0.); float gb=smoothstep(.86,1.,rs); gb*=gb; c+=uSunCol.rgb*shd*(gb*(.010+.60*glint(p,V))+pow(rs,18.)*.02)*(1.-uBend.w*.8); { vec2 lp=texture(uLight,(p+r.xz*2.)/${MAP}.).rg; c+=vec3(1.1,.75,.4)*lp.r*lp.r*uNight*fr*3.; }
 float wob=(vn(p*1.3+uTime*.10)-.5),bt=sin(uTime*.55+vn(p*.10)*7.),fx=vn(p*3.7+uTime*.15)*.6+vn(p*8.-uTime*.1)*.4; float l1=smoothstep(.20,.02,abs(dep-.40-bt*.26+wob*.6))*smoothstep(.30,.62,fx),l2=smoothstep(.13,.0,abs(dep-1.35-bt*.32+wob*.9))*smoothstep(.42,.70,fx)*.7,eg=smoothstep(.24,.05,dep+bt*.10+wob*.2)*smoothstep(-.16,.02,dep)*.8; float wc=smoothstep(.74,.86,vn(p*.9+vec2(uTime*.35,0.))*.6+fx*.4)*uMisc.y*.5*lod; float fm=clamp(max(max(l1,l2),max(eg,wc)),0.,1.);
 c=mix(c,vec3(.72,.76,.75)*(uSky.rgb*.8+uSunCol.rgb*.38*shd),fm*.75);
 float al=mix(.35,.985,smoothstep(.0,2.2,dep)); al=max(max(al,fm*.8),fr*.9); al*=smoothstep(-.28,.05,dep);
 o=vec4(tone(fogV(c,vV)),al); }`;

/* ---- sky seen from above a small planet: haze at the limb, blue above it, dark space beyond ---- */
SH.skyV = GLSL_FRAME + `layout(location=0) in vec2 aPos; uniform mat4 uIVP; out vec3 vD; void main(){ vec4 a=uIVP*vec4(aPos,1.,1.); vD=a.xyz/a.w-uCam.xyz; gl_Position=vec4(aPos,.99999,1.); }`;
SH.skyF = GLSL_FRAME + GLSL_LIT + `in vec3 vD; out vec4 o; void main(){ vec3 d=normalize(vD); float K=max(uBend.x,1e-5),R=1./K; vec3 co=uCam.xyz-vec3(uFocus.x,-R,uFocus.y); float rc=length(co); vec3 up=co/rc; float mu=dot(d,up),a0=max(mu<0.?rc*sqrt(max(1.-mu*mu,0.))-R:rc-R,0.),e=max(mu,0.);
 float hz=exp(-a0/7.)*exp(-e*5.5),bl=exp(-a0/46.)*(1.-.30*smoothstep(0.,.9,e)); vec3 sp=vec3(.0025,.005,.016); vec3 c=mix(sp,uFogHi.rgb,bl); vec3 hc=hazeCol(d); c=mix(c,mix(uFogHi.rgb*1.25,hc,.55),exp(-a0/18.)*exp(-e*2.6)*.75); c=mix(c,hc,hz);
 /* thin high cloud, thick grey sheets in bad weather */
 float t=(26.-0.)/max(mu+.16,.05); vec2 q=(d.xz*t+uCam.xz)*.02+vec2(uTime*.004,0.); float cl=vn(q*1.6)*.5+vn(q*3.7+3.)*.3+vn(q*8.1+uTime*.01)*.2; float ov=uBend.w; float cv=smoothstep(mix(.60,.22,ov),mix(.86,.62,ov),cl)*mix(.35,.9,ov)*exp(-a0/60.)*smoothstep(-.02,.16,mu+(1.-ov)*.0); c=mix(c,mix(uFog.rgb*1.12+uSunCol.rgb*.10,uFog.rgb*(.62+.7*cl),ov),cv);
 float s=max(dot(d,uSun.xyz),0.); float dim=(1.-ov*.92); if(uNight<.6) c+=uSunCol.rgb*(smoothstep(.99955,.9998,s)*9.+pow(s,900.)*1.1+pow(s,60.)*.12+pow(s,9.)*.035)*dim; else { float md=smoothstep(.99945,.9996,s); vec2 mp=(d-uSun.xyz*s).xz*90.; c+=vec3(1.05,1.02,.92)*md*(.55+.5*vn(mp*1.3+4.))*dim*.9; c+=vec3(.10,.13,.20)*pow(s,120.)*dim; }
 float na=max(uNight,smoothstep(20.,70.,a0)*.8); if(na>.25){ vec2 sq=vec2(atan(d.x,d.z)*60.,asin(clamp(d.y,-1.,1.))*62.),si=floor(sq),sf=fract(sq)-.5; vec4 r=texture(uNoise,(si+.5)/256.); float st=smoothstep(.10+.08*r.g,.0,length(sf-(r.rg-.5)*.7))*step(.90,r.b); c+=vec3(.9,.95,1.)*st*(na-.25)*(1.-hz)*(1.-cv)*(.45+.4*sin(uTime*2.+r.a*40.))*dim; }
 o=vec4(tone(c),1.); }`;

/* ---- clouds: pictures that drift over the sea, lit by the same sun ---- */
SH.cloudV = GLSL_FRAME + `layout(location=0) in vec2 aPos; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iPar; layout(location=6) in vec4 iCol; out vec2 vU; out vec2 vP; out vec3 vV; flat out float vA; flat out vec3 vL;
void main(){ vec3 b=bend(iPos.xyz); vec2 d=iPos.xz-uFocus.xy; float a=length(d)*uBend.x; vec3 u3=normalize(vec3(d.x/max(length(d),.01)*sin(a),cos(a),d.y/max(length(d),.01)*sin(a))); vec3 f=normalize(uCam.xyz-b); vec3 R=normalize(cross(u3,f)),U=normalize(mix(cross(f,R),u3,.35)); b+=R*aPos.x*iPos.w*iPar.y+U*aPos.y*iPos.w*iPar.z; vP=aPos; vec2 q=vec2(aPos.x*(iPar.x<0.?-.5:.5)+.5,.5-aPos.y*.5); float ce=abs(iPar.x)-1.; vec4 r=ce<.5?vec4(0.,0.,.375,.5):ce<1.5?vec4(.375,0.,.375,.5):ce<2.5?vec4(0.,.5,.375,.5):ce<3.5?vec4(.375,.5,.375,.5):vec4(.75,0.,.25,.5926); vU=r.xy+q*r.zw; vA=iPar.w; vV=uCam.xyz-b; vL=iCol.rgb; gl_Position=uVP*vec4(b,1.); }`;
SH.cloudF = GLSL_FRAME + GLSL_LIT + `in vec2 vU; in vec2 vP; in vec3 vV; flat in float vA; flat in vec3 vL; uniform sampler2D uCloud; out vec4 o;
void main(){ vec4 t=texture(uCloud,vU); if(t.a<.01) discard; float l=dot(t.rgb,vec3(.3,.6,.1)); vec3 c=mix(uSky.rgb*.62+uFog.rgb*.22,uSky.rgb*.55+uSunCol.rgb*.42+uFog.rgb*.15,smoothstep(.12,.80,l))*(.55+.55*l)*vL; float s=max(dot(-normalize(vV),uSun.xyz),0.); c+=uSunCol.rgb*pow(s,10.)*(1.-t.a*.6)*.5; c=fogV(c,vV*.55); o=vec4(tone(c),t.a*vA); }`;

/* ---- soft sprites, ground marks, signs, rain ---- */
SH.sprV = GLSL_FRAME + `layout(location=0) in vec2 aPos; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iPar; layout(location=6) in vec4 iCol; out vec2 vU; out vec4 vC; flat out float vT; flat out float vS;
void main(){ float r=iPar.y,c=cos(r),s=sin(r); vec2 q=aPos; vT=iPar.x; vS=iPar.z; vU=aPos*.5+.5; if(vT==2.) q.y*=abs(sin(r*1.7+iPar.z))*.9+.1; vec2 k=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*iPos.w; vC=iCol; vec3 b=bend(iPos.xyz)+uRight.xyz*k.x+uUp.xyz*k.y*iPar.w; gl_Position=uVP*vec4(b,1.); if(vT==4.) gl_Position.z-=.02*gl_Position.w; if(vT==9.) gl_Position.z-=.0024*gl_Position.w; if(vT==8.) gl_Position.z-=.004*gl_Position.w; }`;
SH.sprF = GLSL_FRAME + GLSL_LIT + `in vec2 vU; in vec4 vC; flat in float vT; flat in float vS; uniform sampler2D uAtlas; uniform sampler2D uCloud; out vec4 o;
void main(){ vec2 p=vU*2.-1.; float r=length(p); vec4 c=vC; if(vT==4.||vT==9.){ vec2 cell=vec2(mod(vS,8.),floor(vS/8.)); vec4 t=texture(uAtlas,(cell+vec2(vU.x,1.-vU.y))/vec2(16.,16.)); o=vec4(t.rgb,t.a*vC.a); if(o.a<.02) discard; return; }
 if(vT==8.){ vec2 cell=vec2(mod(vS,6.),floor(vS/6.)); vec4 t=texture(uAtlas,vec2(.5,0.)+(cell*170.+1.+vec2(vU.x,1.-vU.y)*168.)/2048.); if(t.a<.04) discard; vec3 k=pow(t.rgb,vec3(2.2))*(uSky.rgb*.95+uSunCol.rgb*.62); o=vec4(tone(k),t.a*vC.a); return; }
 if(vT==0.) c.a*=smoothstep(1.,.2,r); else if(vT==1.){ float k=mod(floor(vS*7.),3.); vec4 t=texture(uCloud,vec2(k<.5?0.:k<1.5?.375:0.,k<1.5?0.:.5)+vec2(.02+vU.x*.335,.02+(1.-vU.y)*.46)); c.a*=t.a*smoothstep(1.,.45,r); c.rgb*=.62+.55*dot(t.rgb,vec3(.33)); } else if(vT==3.){ float a=atan(p.y,p.x); float st=.5+.35*cos(a*5.); c.a*=smoothstep(st+.08,st-.04,r); } else if(vT==5.){ c.a*=smoothstep(1.,.86,r)*smoothstep(.62,.78,r); } else if(vT==6.){ c.a*=smoothstep(1.,0.,abs(p.x))*smoothstep(1.,.3,abs(p.y)); } else if(vT==7.){ float k=max(0.,1.-abs(p.x)*6.*(.2+abs(p.y)))*(1.-abs(p.y))+max(0.,1.-abs(p.y)*6.*(.2+abs(p.x)))*(1.-abs(p.x)); c.a*=clamp(k,0.,1.); }
 if(c.a<.01) discard; vec3 k=pow(c.rgb,vec3(2.2)); if(vT==1.||vT==2.) k*=uSky.rgb+uSunCol.rgb*.45; o=vec4(vT==1.||vT==2.?tone(k):c.rgb,c.a); }`;

SH.decV = GLSL_FRAME + `layout(location=0) in vec2 aPos; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iPar; layout(location=6) in vec4 iCol; out vec2 vU; out vec2 vZ; out vec4 vC; flat out float vT;
void main(){ float c=cos(iPar.z),s=sin(iPar.z); vec2 h=iPar.xy*.5; vec2 q=aPos*h; vU=q; vZ=h; vC=iCol; vT=iPar.w; vec3 w=vec3(iPos.x+q.x*c+q.y*s,iPos.y,iPos.z-q.x*s+q.y*c); gl_Position=BP(w); gl_Position.z-=.0008*gl_Position.w; }`;
SH.decF = GLSL_FRAME + `in vec2 vU; in vec2 vZ; in vec4 vC; flat in float vT; out vec4 o; float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec4 c=vC; float a=0.; if(vT==0.){ float d=box(vU,vZ-.05,.12); float an=(vU.x+vU.y)*3.2-uTime*1.6; float ds=smoothstep(-.1,.1,sin(an)); a=smoothstep(.03,-.03,d)*.16+smoothstep(.055,.02,abs(d+.05))*(.45+.45*ds); } else if(vT==1.){ float r=length(vU)/vZ.x, an=atan(vU.y,vU.x)+uTime*.9; a=smoothstep(1.,.95,r)*smoothstep(.80,.85,r)*(.4+.6*smoothstep(-.1,.1,sin(an*4.))); a=max(a,smoothstep(1.,.2,r)*.16); }
 else if(vT==2.){ vec2 p=vU/vZ; float d=abs(p.x)-(1.-p.y)*.5; a=step(p.y,.95)*step(-.9,p.y)*smoothstep(.06,-.02,d); } else if(vT==3.){ float r=length(vU)/vZ.x; a=smoothstep(1.,.97,r)*.10+smoothstep(.02,0.,abs(r-.985))*.7; } else if(vT==4.){ float r=length(vU/vZ); a=smoothstep(1.,.1,r); } else if(vT==5.){ vec2 p=vU/vZ; a=(1.-smoothstep(.0,1.,abs(p.x)))*(1.-smoothstep(.2,1.,p.y))*smoothstep(-1.,-.8,p.y); a*=.5+.5*sin(vU.y*9.-uTime*7.+abs(vU.x)*6.); } else if(vT==6.){ float d=box(vU,vZ-.02,.06); a=smoothstep(.02,-.02,d); } else if(vT==7.){ vec2 p=vU/vZ; a=smoothstep(1.,.5,abs(p.y))*(.55+.45*step(.5,fract(vU.x*1.6-uTime*1.4)));}
 a*=c.a; if(a<.004) discard; o=vec4(c.rgb,a); }`;

SH.signV = GLSL_FRAME + `layout(location=0) in vec2 aPos; layout(location=4) in vec4 iPos; layout(location=5) in vec4 iPar; layout(location=6) in vec4 iUv; out vec2 vU; out vec3 vW; out vec3 vN;
void main(){ float c=cos(iPos.w),s=sin(iPos.w); vec2 q=aPos*iPar.xy*.5; vW=iPos.xyz+vec3(q.x*c,q.y,-q.x*s); vN=vec3(s,0.,c); vU=vec2(mix(iUv.x,iUv.z,aPos.x*.5+.5),mix(iUv.w,iUv.y,aPos.y*.5+.5)); gl_Position=BP(vW); gl_Position.z-=.0006*gl_Position.w; }`;
SH.signF = GLSL_FRAME + GLSL_LIT + `in vec2 vU; in vec3 vW; in vec3 vN; uniform sampler2D uAtlas; out vec4 o; void main(){ vec4 t=texture(uAtlas,vU); if(t.a<.4) discard; vec3 c=lit(pow(t.rgb,vec3(2.2)),normalize(vN),vW,1.,.2,.05,.4); o=vec4(tone(fogIt(c,vW)),1.); }`;

SH.rainV = GLSL_FRAME + `layout(location=0) in vec2 aPos; uniform float uAmt; out float vA; out vec2 vU; void main(){ float id=float(gl_InstanceID); vec3 h=fract(sin(vec3(id*12.99,id*78.23,id*37.7))*43758.5); float R=uFocus.z*.8; float sp=1.5+h.z*.7; float y=1.-fract(uTime*sp+h.y*7.); vec3 w=vec3(uFocus.x+(h.x-.5)*R*1.9,y*R*.62,uFocus.y+(fract(h.z*7.7)-.5)*R*1.9); float L=R*(.030+.022*h.z); vec3 d=normalize(vec3(.16,1.,.06))*L; w+=d*aPos.y+uRight.xyz*aPos.x*R*.0009; vU=aPos; vA=(.16+.22*h.y)*uAmt; gl_Position=uVP*vec4(w,1.); }`;
SH.rainF = GLSL_FRAME + `in float vA; in vec2 vU; out vec4 o; void main(){ o=vec4(clamp(uFog.rgb*uSunCol.w*.8+.30,0.,1.),vA*(1.-abs(vU.x))*(1.-abs(vU.y))); }`;

SH.quadV = `#version 300 es
precision highp float; layout(location=0) in vec2 aPos; out vec2 vU; void main(){ vU=aPos*.5+.5; gl_Position=vec4(aPos,0.,1.); }`;
SH.blurF = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform vec2 uD; out vec4 o; void main(){ vec3 c=texture(uT,vU).rgb*.227; c+=(texture(uT,vU+uD*1.385).rgb+texture(uT,vU-uD*1.385).rgb)*.316; c+=(texture(uT,vU+uD*3.231).rgb+texture(uT,vU-uD*3.231).rgb)*.0703; o=vec4(c,1.); }`;
/* uP: focus line, sharp half-height, lens blur amount, corner shade. uQ: glow threshold, glow, white-out, aspect */
SH.postF = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D uT; uniform sampler2D uB; uniform vec4 uP; uniform vec4 uQ; out vec4 o;
void main(){ vec3 a=texture(uT,vU).rgb,b=texture(uB,vU).rgb; vec3 c=mix(a,b,smoothstep(uP.y,uP.y+.3,abs(vU.y-uP.x))*uP.z); c+=max(b-uQ.x,0.)*uQ.y; vec2 q=(vU-.5)*vec2(min(uQ.w,1.4),1.); c*=1.-dot(q,q)*uP.w; float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,.94); c=mix(c,c*c*(3.-2.*c),.22); c*=mix(vec3(.985,1.,1.03),vec3(1.025,1.,.965),smoothstep(.25,.75,l)); c=mix(c,vec3(1.),uQ.z); float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(c+(n-.5)/200.,1.); }`;

const GFX = {
  gl: null, prog: {}, quality: 'high', scale: 1, frame: new Float32Array(16 * 2 + 4 * 12), shadowSize: 2048,
  init(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: this.aa = (window.devicePixelRatio || 1) < 1.75, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return false; this.canvas = canvas; this.maxS = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const P = (n, v, f) => this.prog[n] = this.compile(v, f, n);
    P('static', SH.staticV, SH.staticF); P('staticD', SH.staticD, SH.depthF); P('terr', SH.terrV, SH.terrF); P('water', SH.waterV, SH.waterF); P('sky', SH.skyV, SH.skyF); P('flora', SH.floraV, SH.floraF); P('floraD', SH.floraD, SH.floraDF); P('cloud', SH.cloudV, SH.cloudF);
    P('spr', SH.sprV, SH.sprF); P('dec', SH.decV, SH.decF); P('sign', SH.signV, SH.signF); P('rain', SH.rainV, SH.rainF); P('blur', SH.quadV, SH.blurF); P('post', SH.quadV, SH.postF); P('fill', SH.quadV, `#version 300 es
precision highp float; uniform vec4 uC; out vec4 o; void main(){ o=uC; }`);
    this.ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, this.ubo); gl.bufferData(gl.UNIFORM_BUFFER, this.frame.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, this.ubo);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.quadVao = gl.createVertexArray(); gl.bindVertexArray(this.quadVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    const nz = new Uint8Array(256 * 256 * 4), r = mulberry(5); for (let i = 0; i < nz.length; i++) nz[i] = r() * 256;
    this.noise = this.tex(256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, nz, gl.LINEAR, gl.REPEAT);
    this.light = this.tex(LMAP, LMAP, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(LMAP * LMAP * 4), gl.LINEAR);
    this.makeShadow(); this.sprBuf = this.instBuf(4096, 12); this.decBuf = this.instBuf(2400, 12); this.cloudBuf = this.instBuf(160, 12);
    this.sprVao = this.quadInst(this.sprBuf); this.decVao = this.quadInst(this.decBuf); this.cloudVao = this.quadInst(this.cloudBuf);
    /* plain stand-ins until the pictures have loaded */
    const s = this.surf = gl.createTexture(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D_ARRAY, s); const px = new Uint8Array(24 * 4); TEX_MEAN.forEach((m, i) => { for (let k = 0; k < 3; k++) px[i * 4 + k] = Math.pow(m[k], .4545) * 255; px[i * 4 + 3] = 255; }); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.SRGB8_ALPHA8, 1, 1, 24, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.leaf = this.tex(1, 1, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([70, 100, 50, 255])); this.cloud = this.tex(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 0])); gl.activeTexture(gl.TEXTURE0);
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); return true;
  },
  /* the pictures: im.surf (2048 sheet, 16 surfaces), im.leaf, im.cloud */
  pictures(im) {
    const gl = this.gl, an = t => { if (this.aniso) gl.texParameterf(t, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(6, gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.activeTexture(gl.TEXTURE8);
    const P0 = this.sf = this.sf || {}; if (im.surf) P0.a = im.surf; if (im.surf2) P0.b = im.surf2;
    if (P0.a && (im.surf || im.surf2)) { const S = this.quality === 'low' ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }), k = P0.a.width / 4; gl.deleteTexture(this.surf); this.surf = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.surf); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(S) + 1, gl.SRGB8_ALPHA8, S, S, 24); for (let i = 0; i < 24; i++) { if (i < 16) x.drawImage(P0.a, (i % 4) * k, (i >> 2) * k, k, k, 0, 0, S, S); else if (P0.b) { const q = P0.b.width / 4; x.drawImage(P0.b, (i % 4) * q, ((i - 16) >> 2) * q, q, q, 0, 0, S, S); } else { x.fillStyle = `rgb(${TEX_MEAN[i].map(v => Math.round(Math.pow(v, .4545) * 255)).join()})`; x.fillRect(0, 0, S, S); } gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(x.getImageData(0, 0, S, S).data.buffer)); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b); an(gl.TEXTURE_2D_ARRAY); }
    const two = (img, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); an(gl.TEXTURE_2D); return t; };
    /* sheets for people: heights of folds, cloth, faces and the painted uniforms */
    const cells = (img, w, h, W, H, n, at, f, wrap) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(W, H))) + 1, f, W, H, n); for (let i = 0; i < n; i++) { const [m, sx, sy] = at(i); if (!m) continue; x.clearRect(0, 0, W, H); x.drawImage(m, sx, sy, w, h, 0, 0, W, H); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv); } gl.generateMipmap(gl.TEXTURE_2D_ARRAY); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b); an(gl.TEXTURE_2D_ARRAY); return t; };
    if (im.bake) this.skin = cells(im.bake, 512, 512, 512, 512, 24, i => [im.bake, (i % 3) * 512, Math.floor(i / 3) * 512], gl.RGBA8);
    if (im.cloth) this.cloth = cells(im.cloth, 512, 512, 512, 512, 3, i => [im.cloth, i * 512, 0], gl.SRGB8_ALPHA8, gl.REPEAT);
    if (im.faces) this.faces = cells(im.faces, 192, 144, 192, 144, 32, i => [im.faces, (i % 8) * 192, (i >> 3) * 144], gl.SRGB8_ALPHA8);
    if (im.p0) { const S = this.quality === 'low' ? 512 : 1024; this.pics = cells(im.p0, 1024, 1024, S, S, 10, i => [im['p' + i], 0, 0], gl.SRGB8_ALPHA8); }
    if (im.leaf) { gl.deleteTexture(this.leaf); this.leaf = two(im.leaf, gl.SRGB8_ALPHA8); } if (im.cloud) { gl.deleteTexture(this.cloud); this.cloud = two(im.cloud, gl.RGBA8); } gl.activeTexture(gl.TEXTURE0);
  },
  compile(vs, fs, name) {
    const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ' link: ' + gl.getProgramInfoLog(p));
    const o = { p, u: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); const l = gl.getUniformLocation(p, a.name); if (l) o.u[a.name.replace('[0]', '')] = l; }
    const b = gl.getUniformBlockIndex(p, 'Frame'); if (b !== gl.INVALID_INDEX && b !== 0xffffffff) gl.uniformBlockBinding(p, b, 0);
    gl.useProgram(p); const T = { uShadow: 0, uLight: 1, uNoise: 2, uPose: 3, uTile: 4, uTileB: 5, uSd: 4, uSdB: 5, uAtlas: 6, uSkin: 7, uSurf: 8, uLeaf: 9, uCloud: 10, uCloth: 11, uFaces: 12, uPics: 13, uT: 4, uB: 5 }; for (const k in T) if (o.u[k]) gl.uniform1i(o.u[k], T[k]);
    return o;
  },
  tex(w, h, ifmt, fmt, type, data, filter, wrap) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); const f = filter || gl.LINEAR, wr = wrap || gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); return t; },
  setTex(t, w, h, ifmt, fmt, type, data) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); },
  makeShadow() {
    const gl = this.gl, n = this.shadowSize; if (this.shTex) { gl.deleteTexture(this.shTex); gl.deleteFramebuffer(this.shFbo); }
    const t = this.shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.shFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  /* the canvas, and a separate board for shows and turning that is never larger than it needs to be */
  size(w, h) { this.cw = w; this.ch = h; if (!this.w) { this.w = w; this.h = h; } },
  off() { const k = Math.min(1, Math.sqrt((this.offCap || 2.6e6) / (this.cw * this.ch))); this.resize(Math.max(2, Math.round(this.cw * k)), Math.max(2, Math.round(this.ch * k))); },
  resize(w, h) {
    const gl = this.gl; if (this.w === w && this.h === h && this.fbQ === this.quality) return; this.w = w; this.h = h; this.fbQ = this.quality;
    for (const k of ['msFbo', 'rsFbo', 'b1Fbo', 'b2Fbo']) if (this[k]) gl.deleteFramebuffer(this[k]); for (const k of ['msC', 'msD']) if (this[k]) gl.deleteRenderbuffer(this[k]); for (const k of ['rsT', 'b1T', 'b2T']) if (this[k]) gl.deleteTexture(this[k]);
    const smp = this.quality === 'low' ? 0 : this.maxS, rb = f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, smp, f, w, h); return r; };
    this.msC = rb(gl.RGBA8); this.msD = rb(gl.DEPTH_COMPONENT24); this.msFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.msFbo); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.msC); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.msD);
    const fb = (W, H) => { const t = this.tex(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return [f, t]; };
    [this.rsFbo, this.rsT] = fb(w, h); this.bw = Math.max(2, w >> 2); this.bh = Math.max(2, h >> 2);[this.b1Fbo, this.b1T] = fb(this.bw, this.bh);[this.b2Fbo, this.b2T] = fb(this.bw, this.bh);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  /* group triangles by layer so the inside of a closed house is never drawn */
  sortLayers(g) { if (!g.runs.length) return null; const R = g.runs.slice(), I = g.I, by = new Map(); if (R[0][0] > 0) R.unshift([0, 0]); for (let i = 0; i < R.length; i++) { const a = R[i][0], b = i + 1 < R.length ? R[i + 1][0] : I.length; if (b <= a) continue; if (!by.has(R[i][1])) by.set(R[i][1], []); by.get(R[i][1]).push([a, b]); } const out = [], rg = {}; for (const l of [...by.keys()].sort((a, b) => a - b)) { const s = out.length; for (const [a, b] of by.get(l)) for (let i = a; i < b; i++) out.push(I[i]); rg[l] = [s, out.length - s]; } g.I = out; g.runs = []; return rg; },
  /* upload a Geo */
  mesh(g) {
    const rg = this.sortLayers(g); const gl = this.gl, n = g.nv, buf = new ArrayBuffer(n * 24), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf);
    for (let i = 0; i < n; i++) { f[i * 6] = g.P[i * 3]; f[i * 6 + 1] = g.P[i * 3 + 1]; f[i * 6 + 2] = g.P[i * 3 + 2]; const b = i * 24; for (let k = 0; k < 3; k++) i8[b + 12 + k] = clamp(Math.round(g.N[i * 3 + k] * 127), -127, 127); i8[b + 15] = g.F[i] || 0; for (let k = 0; k < 4; k++) { u8[b + 16 + k] = g.C[i * 4 + k]; u8[b + 20 + k] = g.M[i * 4 + k]; } }
    const vb = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n > 65535 ? new Uint32Array(g.I) : new Uint16Array(g.I), gl.STATIC_DRAW);
    const m = { vb, ib, rg, n: g.I.length, type: n > 65535 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, b: g.nv ? g.bounds() : [[0, 0, 0], [0, 0, 0]], tris: g.I.length / 3 }; m.vao = this.meshVao(m, null); return m;
  },
  meshVao(m, inst, layout) {
    const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 24, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 24, 20);
    if (inst) this.instAttr(inst, layout); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null); return v;
  },
  instAttr(b, layout) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); const L = layout || [[4, 4], [5, 4], [6, 4]]; let o = 0; for (const [loc, n, type] of L) { gl.enableVertexAttribArray(loc); if (type === 'u8') { gl.vertexAttribPointer(loc, 4, gl.UNSIGNED_BYTE, true, b.stride, o); o += 4; } else { gl.vertexAttribPointer(loc, n, gl.FLOAT, false, b.stride, o); o += n * 4; } gl.vertexAttribDivisor(loc, 1); } },
  instBuf(max, floats) { const gl = this.gl, buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, max * floats * 4, gl.DYNAMIC_DRAW); const ab = new ArrayBuffer(max * floats * 4); return { buf, f: new Float32Array(ab), u: new Uint8Array(ab), n: 0, max, fl: floats, stride: floats * 4 }; },
  flush(b) { const gl = this.gl; if (!b.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.f, 0, b.n * b.fl); },
  quadInst(b) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.instAttr(b); gl.bindVertexArray(null); return v; },
  use(n) { const p = this.prog[n]; this.gl.useProgram(p.p); return p.u; },
  bindCommon() { const gl = this.gl, B = (u, t, k) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(k || gl.TEXTURE_2D, t); }; B(0, this.shTex); B(1, this.light); B(2, this.noise); if (this.pose) B(3, this.pose); if (this.skin) B(7, this.skin, gl.TEXTURE_2D_ARRAY); B(8, this.surf, gl.TEXTURE_2D_ARRAY); B(9, this.leaf); B(10, this.cloud); if (this.cloth) B(11, this.cloth, gl.TEXTURE_2D_ARRAY); if (this.faces) B(12, this.faces, gl.TEXTURE_2D_ARRAY); if (this.pics) B(13, this.pics, gl.TEXTURE_2D_ARRAY); }
};
