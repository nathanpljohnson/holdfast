const SHN = `float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float V(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(N(i),N(i+vec2(1.,0.)),f.x),mix(N(i+vec2(0.,1.)),N(i+1.),f.x),f.y);}float FB(vec2 p){return V(p)*.5+V(p*2.1+3.)*.27+V(p*4.3+7.)*.15+V(p*8.7+1.)*.08;}`;
const F_NEB = `#version 300 es
precision highp float;out vec4 o;uniform float sd;uniform vec2 res;
float H(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 K(float h){return h<.14?vec3(1.,.66,.42):h<.36?vec3(1.,.86,.68):h<.74?vec3(1.,.97,.93):h<.92?vec3(.82,.9,1.):vec3(.64,.77,1.);}
void main(){vec2 px=floor(gl_FragCoord.xy),g=(px-res*.5)/res.y;float a=sd*1.7,y=g.y*cos(a)-g.x*sin(a),bd=exp(-y*y*22.);vec3 c=vec3(0.);
float f=.0036*(.6+1.5*bd)*pow(max(1e-5,1.-H(px+sd*17.)),-.66);c+=K(H(px+5.7+sd))*min(f,.9)*step(.034,f);
for(int k=0;k<9;k++){vec2 ce=floor(px/46.)+vec2(float(k%3)-1.,float(k/3)-1.);float on=H(ce+sd+83.);if(on<.78)continue;vec2 d=px-floor((ce+.15+.7*vec2(H(ce+sd),H(ce+sd+41.)))*46.);float r=length(d),m=pow((on-.78)/.22,3.);c+=K(H(ce+sd+7.))*(step(r,.5)*(.5+m*.8)+step(r,1.1)*m*.3+exp(-r*.9)*.16*m);}
o=vec4(min(c,vec3(1.)),1.);}`;
const F_BLIT = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D nb;uniform vec2 of;uniform float px;void main(){o=vec4(vec3(.0025,.003,.006)+texelFetch(nb,ivec2(floor(gl_FragCoord.xy/px+of)),0).rgb,1.);}`;
const V_AIR = `#version 300 es
precision highp float;layout(location=0)in vec2 q;uniform mat4 VP;uniform vec3 cx,cy;uniform vec4 at;uniform float sz;out vec3 W;void main(){W=at.xyz+(cx*q.x+cy*q.y)*at.w*sz;gl_Position=VP*vec4(W,1.);}`;
const F_AIR = `#version 300 es
precision highp float;in vec3 W;out vec4 o;uniform vec4 at,pm;uniform vec3 eye,col,sl,cx,cy;uniform vec2 res;uniform float T,kind,zc,sz;${DEPTH}${SHN}
float HX(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
void main(){vec3 rd=normalize(W-eye),oc=eye-at.xyz;float b=dot(oc,rd),c=dot(oc,oc)-at.w*at.w,h=b*b-c;vec3 cp=(oc-rd*b)/at.w;float d=length(cp);vec2 d2=vec2(dot(cp,cx),dot(cp,cy)),dd=d2/(d+.0001);float edge=smoothstep(1.,.86,d/sz);
float z=VZ(gl_FragCoord.xy/res);if(z<zc-at.w*1.3)discard;vec3 n=h>0.?(oc+rd*(-b-sqrt(h)))/at.w:cp/d;float fr=pow(1.-max(0.,-dot(n,rd)),2.4),day=smoothstep(-.3,.5,dot(n,sl));
if(kind<.5){if(h>0.){vec3 m=floor(n*26.)/26.;float s=sin(T*.05),k=cos(T*.05);m.xz=mat2(k,s,-s,k)*m.xz;float cl=smoothstep(.5,.62,FB(m.xz*2.4+m.y*1.9+FB(m.zy*2.+T*.02)*1.3))*pm.x;float a=(1.-day)*pm.y;o=vec4(col*fr*(.12+1.2*day)*pm.z+vec3(.95,.97,1.)*cl*day*.5,max(a,cl*.38*(.35+.65*day)));}
else{float e=floor((d-1.)*46.)/46.;o=vec4(col*exp(-max(0.,e)*8.)*(.16+.85*day)*.8*pm.z*edge,0.);}return;}
if(kind<1.5){if(h>0.){vec2 g=floor(d2*30.)/30.;float w=FB(g*3.2+T*.05),f=FB(g*5.+w*2.6-T*.07),sp=smoothstep(.36,.24,FB(g*2.3+7.+T*.012));o=vec4(mix(vec3(.75,.16,.02),vec3(1.5,1.05,.5),smoothstep(.36,.66,f))*.62*(1.-.4*fr)+vec3(1.,.42,.1)*fr*.6,.9);o.rgb*=1.-.6*sp;}
else{float e=floor((d-1.)*40.)/40.,r=FB(dd*2.4+vec2(T*.05,-T*.04)),t=V(dd*13.+vec2(T*.12,-e*2.)),p=smoothstep(.52,.74,FB(dd*3.4+vec2(e*2.6-T*.16,T*.05)))*exp(-e*5.5);float f=exp(-e*(6.5-4.5*r))*(.3+.8*r)+exp(-e*1.9)*.2*t+p*.9;o=vec4(mix(vec3(1.,.3,.07),vec3(1.,.82,.5),exp(-e*5.))*f*edge*pm.x,0.);}return;}
if(kind<2.5){if(h<0.)discard;vec2 u=d2*9.;vec2 r=vec2(1.,1.7320508),a=mod(u,r)-r*.5,e=mod(u-r*.5,r)-r*.5,g=dot(a,a)<dot(e,e)?a:e;vec2 id=u-g;float w=smoothstep(.4,.5,HX(g)),pl=.5+.5*sin(length(id)*1.1-T*3.),tw=step(.82,N(id+floor(T*2.)));o=vec4(col*(fr*1.1+w*(.14+.4*pl*pl)+tw*.14+.05)*pm.x,0.);return;}
{vec2 g=floor(d2*17.)/17.;float t=pm.x,dl=length(g),f=FB(g*2.4+at.x+t*1.6),r=.35+.65*(1.-pow(1.-t,3.)),k=1.-smoothstep(r*(.55+f*.35),r*(.75+f*.5),dl),ht=clamp(1.5-t*1.9-dl*.7+f*.7,0.,1.6);vec3 c=mix(vec3(.10,.07,.08),col,smoothstep(.0,.55,ht));c=mix(c,vec3(1.6,1.25,.7),smoothstep(.55,1.2,ht));float fd=1.-smoothstep(.55,1.,t);float rg=exp(-pow((dl-r*1.25)*14.,2.))*(1.-t)*.9;o=vec4(c*k*fd+col*rg,k*fd*.85);}}`;
const F_GOD = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tex;uniform vec2 sp;${SHN}void main(){vec2 d=(sp-v)/22.;vec2 p=v+d*N(gl_FragCoord.xy);vec3 c=vec3(0.);float w=1.;for(int i=0;i<22;i++){c+=texture(tex,p).rgb*w;w*=.93;p+=d;}o=vec4(min(c/11.,vec3(1.)),1.);}`;
function shineInit(prog) { try { Object.assign(R, { neb: prog(V_FS, F_NEB), blit: prog(V_FS, F_BLIT), air: prog(V_AIR, F_AIR), god: prog(V_FS, F_GOD) }); } catch (e) { R.plain = 1; console.warn(e); } }
function nebPass(o) {
  const g = gl, u = R.neb.u, n = o.neb, px = Math.max(1, Math.round(Math.min(R.w, R.h) / 390)), k = `${n.sd} ${R.w} ${R.h}`;
  if (!R.nb || R.nb.k !== k) { if (R.nb) { g.deleteTexture(R.nb.t); g.deleteFramebuffer(R.nb.b); } const t = R.nb = target(Math.ceil(R.w / px * 1.2), Math.ceil(R.h / px * 1.2)); t.k = k; t.px = px; g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.useProgram(R.neb.p); g.bindFramebuffer(g.FRAMEBUFFER, t.b); g.viewport(0, 0, t.w, t.h); g.uniform1f(u.sd, n.sd); g.uniform2f(u.res, t.w, t.h); g.bindVertexArray(R.fs); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); }
  const t = R.nb, f = n.off || [0, 0], ease = (v, m) => m * (.5 + .46 * v / (1 + Math.abs(v))); t.of = [ease(f[0] * .5, t.w - R.w / px), ease(f[1] * .5, t.h - R.h / px)];
}
function nebDraw() { const g = gl; g.depthMask(false); g.depthFunc(g.LEQUAL); g.useProgram(R.blit.p); g.activeTexture(g.TEXTURE0 + 11); g.bindTexture(g.TEXTURE_2D, R.nb.t); g.uniform1i(R.blit.u.nb, 11); g.uniform2fv(R.blit.u.of, R.nb.of); g.uniform1f(R.blit.u.px, R.nb.px); g.bindVertexArray(R.fs); g.drawArrays(g.TRIANGLES, 0, 3); g.depthMask(true); g.depthFunc(g.LESS); g.bindTexture(g.TEXTURE_2D, null); }
function airPass(o, VP, P, e, cx, cy, cb) { const g = gl, u = R.air.u; g.useProgram(R.air.p); g.uniformMatrix4fv(u.VP, false, VP); g.uniform3fv(u.cx, cx); g.uniform3fv(u.cy, cy); g.uniform3fv(u.eye, e); g.uniform2f(u.res, R.w, R.h); g.uniform1i(u.dep, 6); g.uniform2f(u.pj, P[0], P[5]); g.uniform1f(u.zf, R.zf); g.uniform1f(u.T, o.T % 4000); g.bindVertexArray(R.ava); for (const a of o.air) { g.uniform4f(u.at, a.x, a.y, a.z, a.r); g.uniform4fv(u.pm, a.p || [0, 0, 1, 0]); g.uniform3fv(u.col, a.c); const l = a.sl || o.sd, q = Math.hypot(...l) || 1; g.uniform3f(u.sl, l[0] / q, l[1] / q, l[2] / q); g.uniform1f(u.kind, a.k); g.uniform1f(u.sz, a.k === 1 ? 3.4 : a.k === 2 ? 1.04 : 1.6); g.uniform1f(u.zc, -((a.x - e[0]) * cb[0] + (a.y - e[1]) * cb[1] + (a.z - e[2]) * cb[2])); g.drawArrays(g.TRIANGLES, 0, 6); } }
const nebOf = (o, w, off) => { const at9 = G.orb || G.fleet || G.sky3; if (BOOM.on !== at9) { BOOM.length = 0; BOOM.on = at9; } o.neb = { sd: 3 + [...w].reduce((a, c) => a + c.charCodeAt(0), 0) % 40, off }; o.air = o.air || []; for (const b of BOOM) { b.t += 1 / b.m; o.air.push({ x: b.x, y: b.y, z: b.z, r: b.r, k: 3, c: b.c, p: [Math.min(1, b.t), 0, 0, 0] }); } for (let i = BOOM.length; i--;) if (BOOM[i].t >= 1) BOOM.splice(i, 1); };
const airOf = (o, x, y, z, r, w, sl, cloud = AIR0[w] ? 0 : 1, night = .5) => o.air.unshift({ x, y, z, r, k: 0, c: AIRC[w] || [.5, .65, 1], p: [cloud, night, AIR0[w] ? .45 : .8, 0], sl });
