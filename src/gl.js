const M = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; },
  persp(f, a, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  ortho(w, h, n, z) { return new Float32Array([1 / w, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, 2 / (n - z), 0, 0, 0, (z + n) / (n - z), 1]); },
  look(e, c) {
    const s = (a, b) => a.map((v, i) => v - b[i]), n = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const z = n(s(e, c)), X = n(x([0, 1, 0], z)), Y = x(z, X); return new Float32Array([X[0], Y[0], z[0], 0, X[1], Y[1], z[1], 0, X[2], Y[2], z[2], 0, -d(X, e), -d(Y, e), -d(z, e), 1]);
  }
};
const SOLID = 1 << 24, GLOW = 1 << 25;
const hx = s => typeof s === 'number' ? s | SOLID : parseInt(s.slice(1, 7), 16) | SOLID | (s[7] === '*' ? GLOW : 0);
const shade = (c, k) => { const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return (c & ~0xffffff) | f(c >> 16 & 255) << 16 | f(c >> 8 & 255) << 8 | f(c & 255); };
let seed = 7; const sr = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff, (seed >> 8 & 65535) / 65536);
const vox = (w, h, d) => ({ w, h, d, c: new Int32Array(w * h * d) });
const put = (v, x, y, z, c) => { if (x >= 0 && y >= 0 && z >= 0 && x < v.w && y < v.h && z < v.d) v.c[x + v.w * (y + v.h * z)] = c; };
function box(v, x, y, z, w, h, d, c) { const f = typeof c === 'function' ? c : null, k = f || c === 0 ? 0 : hx(c); for (let k3 = z; k3 < z + d; k3++) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(v, i, j, k3, f ? f(i, j, k3) : k); return v; }
function ball(v, x, y, z, r, c, ry = r) { const f = typeof c === 'function' ? c : null, k = f ? 0 : hx(c); for (let q = Math.floor(z - r); q <= z + r; q++) for (let j = Math.floor(y - ry); j <= y + ry; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (((i - x) / r) ** 2 + ((j - y) / ry) ** 2 + ((q - z) / r) ** 2 <= 1) put(v, i, j, q, f ? f(i, j, q) : k); return v; }
function flat(rows, pal, deep = 0) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), rad = rows.map(r => { const o = []; for (let i = 0; i < w; i++) { if (!r[i] || r[i] === '.') { o.push(0); continue; } let a = i, b = i; while (a > 0 && r[a - 1] !== '.') a--; while (b < w - 1 && r[b + 1] && r[b + 1] !== '.') b++; const m = (a + b) / 2, R = (b - a + 1) / 2; o.push(deep || Math.max(1, Math.round(Math.sqrt(Math.max(.3, R * R - (i - m) ** 2)) * .8))); } return o; }), D = 2 * Math.max(1, ...rad.flat()), v = vox(w, h, D);
  rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') for (let k = -rad[j][i]; k < rad[j][i]; k++) put(v, i, h - 1 - j, D / 2 + k, hx(pal[c])); })); return v;
}
function verts(v, o = {}) {
  const S = [v.w, v.h, v.d], s = o.s || 1, off = o.at || [v.w / 2, 0, v.d / 2], st = [1, v.w, v.w * v.h], out = [];
  for (let a = 0; a < 3; a++) for (const sg of [1, -1]) {
    const u = (a + 1) % 3, w = (a + 2) % 3, mask = new Int32Array(S[u] * S[w]);
    for (let l = 0; l < S[a]; l++) {
      for (let j = 0; j < S[w]; j++) for (let i = 0; i < S[u]; i++) { const q = l * st[a] + i * st[u] + j * st[w], n = l + sg; mask[j * S[u] + i] = v.c[q] && (n < 0 || n >= S[a] || !v.c[q + sg * st[a]]) ? v.c[q] : 0; }
      if (a === 1 && sg < 0 && l === 0 && !o.under) continue;
      for (let j = 0; j < S[w]; j++) for (let i = 0; i < S[u];) {
        const c = mask[j * S[u] + i]; if (!c) { i++; continue; } let W = 1, H = 1; while (i + W < S[u] && mask[j * S[u] + i + W] === c) W++;
        grow: while (j + H < S[w]) { for (let k = 0; k < W; k++) if (mask[(j + H) * S[u] + i + k] !== c) break grow; H++; }
        for (let y = 0; y < H; y++) mask.fill(0, (j + y) * S[u] + i, (j + y) * S[u] + i + W);
        const P = (x, y) => { const p = [0, 0, 0]; p[a] = l + (sg > 0 ? 1 : 0); p[u] = i + x; p[w] = j + y; return p.map((q, k) => (q - off[k]) * s); }, q = [P(0, 0), P(W, 0), P(W, H), P(0, H)]; if (sg < 0) q.reverse();
        out.push([q, a, sg, c]); i += W;
      }
    }
  } return out;
}
let gl, R = null;
const VS_COMMON = `uniform vec4 cz;vec4 bent(vec3 w,mat4 VP){float d=max(0.,cz.x-w.z-70.);w.y-=d*d*cz.y;return VP*vec4(w,1.);}`;
const V_OBJ = `#version 300 es
precision highp float;layout(location=0)in vec3 P;layout(location=1)in vec4 C;layout(location=2)in vec4 N;layout(location=3)in vec4 a;layout(location=4)in vec4 b;layout(location=5)in vec4 c;layout(location=6)in vec4 tint;layout(location=7)in vec4 fx;
uniform mat4 VP;uniform float T,wind;uniform vec3 hero;${VS_COMMON}out vec3 w,n;out vec4 col;out vec4 f;
void main(){vec4 p=vec4(P,1.);w=vec3(dot(a,p),dot(b,p),dot(c,p));if(fx.x>0.){float h=max(0.,w.y);vec2 o=vec2(sin(T*1.7+a.w*.045+c.w*.03)+.45*sin(T*4.1+a.w*.2),cos(T*1.3+c.w*.05)*.35)*wind;vec2 d=vec2(a.w,c.w)-hero.xz;float l=length(d);o+=d/(l+.1)*max(0.,1.-l/15.)*7.;w.xz+=o*fx.x*h*.07;}
n=normalize(vec3(dot(a.xyz,N.xyz),dot(b.xyz,N.xyz),dot(c.xyz,N.xyz)));col=vec4(mix(C.rgb,tint.rgb,tint.a),C.a);f=fx;gl_Position=bent(w,VP);}`;
const LIGHT = `uniform highp sampler2DShadow shm;uniform mat4 SVP;uniform vec3 sun,sd,amb,gnd,hero;uniform vec4 L[8];uniform vec3 LC[8];uniform float snow,rain,T,clip;uniform vec3 eye,fogc;uniform float fogd;
float NZ(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float VN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(NZ(i),NZ(i+vec2(1.,0.)),f.x),mix(NZ(i+vec2(0.,1.)),NZ(i+1.),f.x),f.y);}
float SH(vec3 w,vec3 n){vec4 q=SVP*vec4(w+n*.7+sd*.35,1.);vec3 p=q.xyz*.5+.5;if(p.x<.005||p.y<.005||p.x>.995||p.y>.995||p.z>1.)return 1.;float s=0.;const float e=.75/2048.;s+=texture(shm,p+vec3(e,e,0.));s+=texture(shm,p+vec3(-e,e,0.));s+=texture(shm,p+vec3(e,-e,0.));s+=texture(shm,p+vec3(-e,-e,0.));return s*.25;}
vec3 lit(vec3 c,vec3 w,vec3 n,float em){float cl=.72+.28*smoothstep(.3,.62,VN(w.xz*.006+T*.03));vec3 l=mix(gnd,amb,n.y*.5+.5)+sun*max(0.,dot(n,sd))*SH(w,n)*cl;for(int i=0;i<8;i++){vec3 d=L[i].xyz-w;float r=L[i].w,D=length(d);if(r<1.||D>r)continue;float k=1.-D/r;l+=LC[i]*k*k*(.35+.65*max(0.,dot(n,d/(D+.01))));}
vec3 o=mix(c*l,c*1.5,em);float fg=1.-exp(-max(0.,length(eye-w)-fogd)*.0022);return mix(o,fogc,fg*.9);}`;
const F_OBJ = `#version 300 es
precision highp float;in vec3 w,n;in vec4 col,f;out vec4 o;${LIGHT}
void main(){if(w.y<clip)discard;vec3 N=normalize(n);vec3 c=col.rgb;float s=snow*f.z*smoothstep(.5,.9,N.y);s*=step(.25,VN(floor(w.xz)*.31)+snow*.6-.35);c=mix(c,vec3(.93,.96,1.),s);c*=mix(1.,.82,f.z*(1.-smoothstep(0.,7.,w.y)));vec3 r=lit(c,w,N,max(f.y,col.a));vec3 v=normalize(eye-w);float rim=pow(1.-max(0.,dot(v,N)),3.)*max(0.,dot(-v,sd)*.5+.5);r+=sun*c*rim*.35;if(rain>0.)r+=amb*.16*rain*smoothstep(.6,1.,N.y);o=vec4(r,1.);}`;
const V_GND = `#version 300 es
precision highp float;layout(location=0)in vec3 P;uniform mat4 VP;${VS_COMMON}out vec3 w;void main(){w=P;gl_Position=bent(P,VP);}`;
const F_GND = `#version 300 es
precision highp float;in vec3 w;out vec4 o;uniform sampler2D tex,mir;uniform vec4 map;uniform vec2 res;uniform float water,mirr;${LIGHT}
vec3 G(vec2 p){return texture(tex,(floor(p)+.5-map.xy)/map.zw).rgb;}float U(vec2 p){return dot(G(p),vec3(.35,.5,.15));}
float RP(vec2 p){float s=0.;for(int k=0;k<2;k++){vec2 g=p/15.+float(k)*3.7,i=floor(g);float h=NZ(i+float(k)*9.),t=fract(T*.9+h);vec2 c=(i+.3+.4*vec2(h,NZ(i.yx+3.))-g)*15.;float d=length(c);s+=sin((d-t*9.)*1.6)*exp(-abs(d-t*9.)*.9)*(1.-t);}return s;}
void main(){vec2 p=floor(w.xz)+.5;
if(water>.5){vec2 q=w.xz;vec2 g=vec2(cos(q.x*.19+q.y*.08+T*1.2)+cos(q.x*.12-q.y*.2-T*1.6),cos(q.y*.24-q.x*.06+T)+cos(q.y*.15+q.x*.17-T*1.4))*.16;if(rain>0.){float r=RP(p);g+=vec2(r,RP(p+vec2(0.,1.)))*.5*rain;}
vec3 n=normalize(vec3(-g.x*.5,1.,-g.y*.5)),v=normalize(eye-w);float fr=pow(1.-max(0.,dot(n,v)),3.);vec3 base=lit(mix(vec3(.10,.33,.42),vec3(.16,.48,.52),VN(p*.07+T*.1)),w,vec3(0.,1.,0.),0.);vec3 rf=mirr>.5?texture(mir,clamp(gl_FragCoord.xy/res+g*.022,vec2(.002),vec2(.998))).rgb:fogc;vec3 c=mix(base,rf,.34+.55*fr);vec3 h=normalize(v+sd);c+=sun*pow(max(0.,dot(n,h)),90.)*1.6*SH(w,n);float ice=snow;if(ice>.5){float cr=smoothstep(.03,.0,abs(VN(p*.05)-.5));c=mix(c,lit(vec3(.74,.86,.94)-cr*.12,w,vec3(0.,1.,0.),0.),.72);}o=vec4(c,1.);return;}
vec3 c=G(w.xz);vec3 n=normalize(vec3((U(p-vec2(1.,0.))-U(p+vec2(1.,0.)))*2.2,1.,(U(p-vec2(0.,1.))-U(p+vec2(0.,1.)))*2.2));
float sn=snow*step(.36,VN(p*.05)*.5+VN(p*.21)*.3+snow*.42);c=mix(c,vec3(.90,.94,1.)-VN(p*.4)*.05,sn);n=normalize(mix(n,vec3(0.,1.,0.),sn*.7));
float pd=0.;if(rain>0.){c*=1.-.24*rain;pd=smoothstep(.66,.69,VN(p*.035)*.7+VN(p*.11)*.3)*rain;}
vec3 r=lit(c,w,n,0.);if(pd>0.){float k=RP(p);r=mix(r,fogc*(.85+k*.5),pd*.55);}o=vec4(r,1.);}`;
const V_FS = `#version 300 es
precision highp float;layout(location=0)in vec2 q;out vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,.9999,1.);}`;
const F_SKY = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec3 top,low;uniform vec4 orb;uniform float T,night,cloud,asp;uniform vec3 orbc;float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float V(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(N(i),N(i+vec2(1.,0.)),f.x),mix(N(i+vec2(0.,1.)),N(i+1.),f.x),f.y);}
void main(){vec2 p=floor(vec2(v.x*asp,v.y)*300.)/300.;float h=clamp((v.y-orb.w)/(1.-orb.w),0.,1.);vec3 c=mix(low,top,h);if(night>0.){vec2 g=floor(p*150.);float s=step(.988,N(g));c+=s*night*(.45+.55*sin(T*2.+N(g+7.)*40.))*vec3(.9,.95,1.);c+=night*vec3(.12,.12,.22)*smoothstep(.45,.8,V(p*vec2(3.,7.)+vec2(p.y*4.,0.)))*V(p*30.);}
float d=length(p-vec2(orb.x*asp,orb.y));c=mix(c,orbc,step(d,orb.z));c+=orbc*.3*exp(-max(0.,d-orb.z)*9.);float k=smoothstep(.52,.72,V(p*vec2(5.,14.)+vec2(T*.02,0.))*.7+V(p*vec2(13.,30.)+vec2(T*.03,3.))*.3);c=mix(c,mix(low,vec3(1.),.35)*(1.-night*.75),k*cloud);o=vec4(c,1.);}`;
const F_BLOOM = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tex;uniform vec2 dir;uniform float first;vec3 S(vec2 p){vec3 c=texture(tex,p).rgb;if(first>.5){float m=max(c.r,max(c.g,c.b));return c*smoothstep(.93,1.15,m);}return c;}void main(){vec3 c=S(v)*.2;for(int i=1;i<6;i++){float f=float(i),w=.16-.024*f;c+=(S(v+dir*f)+S(v-dir*f))*w;}o=vec4(c,1.);}`;
const F_POST = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tex,glow;uniform vec3 tint;uniform float tilt,fade,focus,asp;uniform vec2 iris;
void main(){vec3 c=texture(tex,v).rgb;float b=smoothstep(.2,.55,abs(v.y-focus))*tilt;if(b>.02){float r=b*.0042;vec2 a=vec2(1./asp,1.);for(int i=0;i<8;i++){float t=float(i)*.785;c+=texture(tex,v+vec2(cos(t),sin(t))*r*a).rgb;}c/=9.;}
c+=texture(glow,v).rgb*.75;c=mix(c,c*tint,.7);float g=dot(c,vec3(.33));c=mix(vec3(g),c,1.14);c=c/(1.+max(vec3(0.),c-.8)*.55);vec2 q=v-.5;c*=1.05-dot(q,q)*.55;if(iris.x<2.){float d=length((v-vec2(.5,focus))*vec2(asp,1.));c*=step(d,iris.x);}c*=1.-fade;o=vec4(c,1.);}`;
function glInit(cv) {
  gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false; const g = gl;
  const prog = (vs, fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = g.getUniformLocation(p, n); } return { p, u }; };
  R = { cv, scale: 1, slow: 0, warm: 0, last: 0, w: 0, h: 0, ms: new Map(), obj: prog(V_OBJ, F_OBJ), dep: prog(V_OBJ, '#version 300 es\nprecision highp float;out vec4 o;void main(){o=vec4(1.);}'), gnd: prog(V_GND, F_GND), sky: prog(V_FS, F_SKY), bloom: prog(V_FS, F_BLOOM), post: prog(V_FS, F_POST) };
  R.fs = g.createVertexArray(); g.bindVertexArray(R.fs); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  R.sht = tex(2048, 2048, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_COMPARE_FUNC, g.LEQUAL); R.shf = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, R.shf); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, R.sht, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE);
  R.mir = target(360, 640, true); R.inst = g.createBuffer(); R.gtex = null; R.grounds = {}; g.bindVertexArray(null); return true;
}
function tex(w, h, i, f, t, m) { const g = gl, x = g.createTexture(); g.activeTexture(g.TEXTURE0 + 7); g.bindTexture(g.TEXTURE_2D, x); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, m], [g.TEXTURE_MAG_FILTER, m], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); return x; }
function target(w, h, depth) { const g = gl, t = tex(w, h, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.LINEAR), b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let d; if (depth) { d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d); } return { t, b, w, h, d }; }
function mesh(name) {
  let m = R.ms.get(name); if (m) return m; const g = gl, q = MODEL(name), n = q.length, buf = new ArrayBuffer(n * 80), f = new Float32Array(buf), u = new Uint8Array(buf), s8 = new Int8Array(buf), ix = new Uint32Array(n * 6);
  q.forEach(([p, a, sg, c], i) => { p.forEach((P, k) => { const o = i * 4 + k; f.set(P, o * 5); u.set([c >> 16 & 255, c >> 8 & 255, c & 255, c & GLOW ? 255 : 0], o * 20 + 12); s8[o * 20 + 16 + a] = 127 * sg; }); ix.set([0, 1, 2, 0, 2, 3].map(k => k + i * 4), i * 6); });
  const va = g.createVertexArray(), b = g.createBuffer(), ib = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, buf, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 20, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.UNSIGNED_BYTE, true, 20, 12); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.BYTE, true, 20, 16);
  for (let i = 3; i < 8; i++) { g.enableVertexAttribArray(i); g.vertexAttribDivisor(i, 1); } g.bindVertexArray(null); m = { va, n: n * 6, list: [], quads: n }; R.ms.set(name, m); return m;
}
const NOFX = [0, 0, 1, 0], NOTINT = [0, 0, 0, 0];
function add(name, x, y, z, yaw = 0, s = 1, fx = NOFX, tint = NOTINT) { const c = Math.cos(yaw) * s, n = Math.sin(yaw) * s; mesh(name).list.push(c, 0, n, x, 0, s, 0, y, -n, 0, c, z, ...tint, ...fx); }
function addM(name, m, fx = NOFX, tint = NOTINT) { mesh(name).list.push(m[0], m[4], m[8], m[12], m[1], m[5], m[9], m[13], m[2], m[6], m[10], m[14], ...tint, ...fx); }
const X4 = {
  t: (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]), s: (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]),
  x: a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, y: a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, z: a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  of: (...m) => m.reduce(M.mul)
};
function groundMesh(id, x0, z0, w, h, skip, wet) {
  const g = gl, v = [], S = 16; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const pond = skip(i, j); if (wet ? !pond : 0) continue; const y = wet ? -3 : pond ? -11 : 0, X = x0 + i * S, Z = z0 + j * S; v.push(X, y, Z, X, y, Z + S, X + S, y, Z + S, X, y, Z, X + S, y, Z + S, X + S, y, Z); }
  const va = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null); return { va, n: v.length / 3 };
}
function groundTex(cv, dirty) { const g = gl; g.activeTexture(g.TEXTURE0 + 1); if (!R.gtex || R.gw !== cv.width || R.gh !== cv.height) { if (R.gtex) g.deleteTexture(R.gtex); R.gtex = tex(cv.width, cv.height, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, g.NEAREST); R.gw = cv.width; R.gh = cv.height; dirty = 1; } if (dirty) { g.activeTexture(g.TEXTURE0 + 1); g.bindTexture(g.TEXTURE_2D, R.gtex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, cv); } }
function resize() {
  const c = R.cv, d = Math.min(window.devicePixelRatio || 1, 2.5) * R.scale, k = Math.min(1, 1700 / (c.clientHeight * d)), w = Math.max(2, Math.round(c.clientWidth * d * k)), h = Math.max(2, Math.round(c.clientHeight * d * k)); if (w === R.w && h === R.h) return; const g = gl; R.w = c.width = w; R.h = c.height = h;
  for (const t of ['scn', 'b1', 'b2']) if (R[t]) { g.deleteTexture(R[t].t); g.deleteFramebuffer(R[t].b); } if (R.fb) { g.deleteFramebuffer(R.fb); g.deleteRenderbuffer(R.rc); g.deleteRenderbuffer(R.rd); }
  R.scn = target(w, h); R.b1 = target(w >> 2, h >> 2); R.b2 = target(w >> 2, h >> 2); const n = Math.min(4, g.getParameter(g.MAX_SAMPLES)); R.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, R.fb); R.rc = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, R.rc); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.RGBA8, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, R.rc); R.rd = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, R.rd); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.DEPTH_COMPONENT24, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, R.rd);
}
function render(o) {
  const g = gl, now = performance.now(); if (g.isContextLost()) return; if (R.last && now - R.last < 200) { R.slow = R.slow * .98 + (now - R.last) * .02; if (R.slow > 42 && R.warm > 300 && R.scale > .5) { R.scale -= .15; R.warm = 0; } } R.last = now; R.warm++; resize();
  const all = []; let total = 0; for (const m of R.ms.values()) if (m.list.length) { m.off = total; m.c = m.list.length / 20; total += m.list.length; all.push(m); } if (!R.arr || R.arr.length < total) R.arr = new Float32Array(total * 1.5 | 0); for (const m of all) { R.arr.set(m.list, m.off); m.list.length = 0; }
  g.bindBuffer(g.ARRAY_BUFFER, R.inst); g.bufferData(g.ARRAY_BUFFER, R.arr.subarray(0, total), g.DYNAMIC_DRAW);
  const objs = () => { for (const m of all) { g.bindVertexArray(m.va); g.bindBuffer(g.ARRAY_BUFFER, R.inst); for (let i = 0; i < 5; i++) g.vertexAttribPointer(3 + i, 4, g.FLOAT, false, 80, m.off * 4 + i * 16); g.drawElementsInstanced(g.TRIANGLES, m.n, g.UNSIGNED_INT, 0, m.c); } };
  const { cam } = o, asp = R.w / R.h, e = [cam.x + Math.sin(cam.a) * Math.cos(cam.p) * cam.d, cam.y + Math.sin(cam.p) * cam.d, cam.z + Math.cos(cam.a) * Math.cos(cam.p) * cam.d], V = M.look(e, [cam.x, cam.y, cam.z]), P = M.persp(cam.f, asp, 20, 4000); P[9] = cam.sh || 0; const VP = M.mul(P, V); R.vp = VP; R.eye = e;
  const sz = o.span || 330, tx = 2 * sz / 2048, SV0 = M.look(o.sd, [0, 0, 0]), px = SV0[0] * cam.x + SV0[4] * cam.y + SV0[8] * (cam.z - 30), py = SV0[1] * cam.x + SV0[5] * cam.y + SV0[9] * (cam.z - 30), pz = SV0[2] * cam.x + SV0[6] * cam.y + SV0[10] * (cam.z - 30); SV0[12] = -Math.round(px / tx) * tx; SV0[13] = -Math.round(py / tx) * tx; SV0[14] = -pz; const SVP = M.mul(M.ortho(sz, sz, -900, 900), SV0);
  const cz = [cam.z, o.bend || 0], vs = (u, vp) => { g.uniformMatrix4fv(u.VP, false, vp); g.uniform1f(u.T, o.T); g.uniform1f(u.wind, o.wind); g.uniform3fv(u.hero, o.hero); };
  g.enable(g.DEPTH_TEST); g.depthMask(true); g.enable(g.CULL_FACE); g.bindFramebuffer(g.FRAMEBUFFER, R.shf); g.viewport(0, 0, 2048, 2048); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(R.dep.p); vs(R.dep.u, SVP); g.uniform4f(R.dep.u.cz, 0, 0, 0, 0); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 2); objs(); g.disable(g.POLYGON_OFFSET_FILL);
  const bind = (n, t) => { g.activeTexture(g.TEXTURE0 + n); g.bindTexture(g.TEXTURE_2D, t); }; bind(0, R.sht); bind(1, R.gtex);
  const L = new Float32Array(32), LC = new Float32Array(24); o.lights.slice(0, 8).forEach((l, i) => { L.set(l.slice(0, 4), i * 4); LC.set(l[4], i * 3); });
  const li = (u, clip) => { g.uniform1i(u.shm, 0); g.uniformMatrix4fv(u.SVP, false, SVP); g.uniform3fv(u.sun, o.sun); g.uniform3fv(u.sd, o.sd); g.uniform3fv(u.amb, o.amb); g.uniform3fv(u.gnd, o.gnd); g.uniform4fv(u.L, L); g.uniform3fv(u.LC, LC); g.uniform1f(u.snow, o.snow); g.uniform1f(u.rain, o.rain); g.uniform1f(u.T, o.T); g.uniform1f(u.clip, clip); g.uniform3fv(u.eye, e); g.uniform3fv(u.fogc, o.fog); g.uniform1f(u.fogd, cam.d + (o.fogd || 200)); g.uniform4f(u.cz, cz[0], cz[1], 0, 0); };
  const sky = () => { g.disable(g.DEPTH_TEST); g.useProgram(R.sky.p); const u = R.sky.u; g.uniform3fv(u.top, o.top); g.uniform3fv(u.low, o.low); g.uniform4fv(u.orb, o.orb); g.uniform3fv(u.orbc, o.orbc); g.uniform1f(u.T, o.T); g.uniform1f(u.night, o.night); g.uniform1f(u.cloud, o.cloud); g.uniform1f(u.asp, asp); g.bindVertexArray(R.fs); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.DEPTH_TEST); };
  const scene = (vp, clip, W, H, wet) => {
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if (o.sky) sky(); g.useProgram(R.obj.p); vs(R.obj.u, vp); li(R.obj.u, clip); objs();
    if (o.ground) { g.useProgram(R.gnd.p); const u = R.gnd.u; g.uniformMatrix4fv(u.VP, false, vp); li(u, clip); g.uniform1i(u.tex, 1); g.uniform1i(u.mir, 2); g.uniform4fv(u.map, o.map); g.uniform2f(u.res, W, H); if (wet) { g.uniform1f(u.water, 0); g.bindVertexArray(o.ground.va); g.drawArrays(g.TRIANGLES, 0, o.ground.n); if (o.water && o.water.n) { g.uniform1f(u.water, 1); g.uniform1f(u.mirr, o.mirror ? 1 : 0); g.bindVertexArray(o.water.va); g.drawArrays(g.TRIANGLES, 0, o.water.n); } } }
  };
  g.clearColor(...o.low, 1); bind(2, null); if (o.mirror) { const F = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, -6, 0, 1]); g.bindFramebuffer(g.FRAMEBUFFER, R.mir.b); g.viewport(0, 0, R.mir.w, R.mir.h); g.frontFace(g.CW); scene(M.mul(VP, F), -2.5, R.mir.w, R.mir.h, 0); g.frontFace(g.CCW); bind(2, R.mir.t); }
  g.bindFramebuffer(g.FRAMEBUFFER, R.fb); g.viewport(0, 0, R.w, R.h); scene(VP, -99, R.w, R.h, 1);
  g.bindFramebuffer(g.READ_FRAMEBUFFER, R.fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, R.scn.b); g.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, g.COLOR_BUFFER_BIT, g.NEAREST); g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE); g.bindVertexArray(R.fs);
  const pass = (p, to, t, f) => { bind(3, t); g.useProgram(p.p); g.bindFramebuffer(g.FRAMEBUFFER, to ? to.b : null); g.viewport(0, 0, to ? to.w : R.w, to ? to.h : R.h); g.uniform1i(p.u.tex, 3); f(p.u); g.drawArrays(g.TRIANGLES, 0, 3); };
  pass(R.bloom, R.b1, R.scn.t, u => { g.uniform2f(u.dir, 1.4 / R.b1.w, 0); g.uniform1f(u.first, 1); }); pass(R.bloom, R.b2, R.b1.t, u => { g.uniform2f(u.dir, 0, 1.4 / R.b1.h); g.uniform1f(u.first, 0); }); bind(4, R.b2.t);
  pass(R.post, null, R.scn.t, u => { g.uniform1i(u.glow, 4); g.uniform3fv(u.tint, o.tint); g.uniform1f(u.tilt, o.tilt); g.uniform1f(u.fade, o.fade || 0); g.uniform1f(u.focus, o.focus || .5); g.uniform1f(u.asp, asp); g.uniform2f(u.iris, o.iris === undefined ? 9 : o.iris, 0); }); bind(3, null); bind(4, null); g.bindVertexArray(null);
}
function project(x, y, z) { const m = R.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2]; }
