/**
 * Portfolio v3.0: one WebGL canvas behind the whole page, and the same dust in every section.
 * start() builds everything inside `root` and runs until `signal` is aborted.
 *
 * Page clock (in screens): 0 hero, DS how I think, 3.22 + 1.05 * i projects, JS journey, MID process, END contact.
 */
/* eslint-disable no-sequences, no-unused-expressions, no-mixed-operators, no-loop-func, default-case, array-callback-return, no-lone-blocks */
import * as THREE from 'three';
import { build } from './shapes';
import { CASES } from './cases';
import { person } from '../v3/data';
import lg0 from './media/logo_domore.png';
import lg1 from './media/logo_conv.png';
import portrait from './media/portrait.webp';
import i0 from './media/pointsfly.jpg';
import v0 from './media/pointsfly.mp4';
import i1 from './media/domore.jpg';
import v1 from './media/domore.mp4';
import i2 from './media/realdesk.jpg';
import v2 from './media/realdesk.mp4';
import i3 from './media/devsync.jpg';
import v3 from './media/devsync.mp4';
import i4 from './media/shop.jpg';
import v4 from './media/shop.mp4';
import i5 from './media/conv.jpg';
import v5 from './media/conv.mp4';
const P = [['PointsFly', 'Web + mobile + AI', "India's first AI-native rewards app. I build the web app, the mobile app and AIRA, its rewards agent.", i0, v0], ['DoMore', 'Mobile app + web', 'A focus app and app blocker, live on Android and iOS. I engineered it end to end.', i1, v1], ['RealDesk', 'Web platform', 'A developer internship simulator: real tasks, bug reports, deadlines and client conversations.', i2, v2], ['DevSync', 'Real-time tool', 'Code together in real time: synced files, multi-file editing and shared sessions.', i3, v3], ['Vishti-shop', 'E-commerce', 'A storefront with multi-user login, payments and an admin dashboard for products and orders.', i4, v4], ['VishtiConvertor', 'Browser tool', 'Convert, compress and edit images entirely in the browser. Nothing is ever uploaded.', i5, v5]];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ss = (a, b, v) => {
    v = cl((v - a) / (b - a));
    return v * v * (3 - 2 * v);
  },
  mix = (a, b, t) => a + (b - a) * t;
const H = 4.6,
  W = H * 708 / 1100,
  CY = .85,
  AR = 2.1,
  TAN = Math.tan(Math.PI * 14 / 180);
// four recordings carry a black border and a browser bar: show only the app itself (u0,v0,u1,v1)
const FULL = [0, 0, 1, 1],
  APP = [.0145, .028, .992, .853],
  CROP = [FULL, FULL, APP, APP, APP, APP];
const load = src => new Promise((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});

// The portrait is stored already cut out: colour in the left half of the file, its soft mask in the right half,
// so colour is never premultiplied away at the edges.
function cutout(img) {
  const w = 708,
    h = 1100,
    c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const D = x.getImageData(0, 0, w, h),
    p = D.data,
    M = x.getImageData(w, 0, w, h).data,
    rgb = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = M[i * 4],
      j = (h - 1 - (i / w | 0)) * w + i % w;
    for (let k = 0; k < 3; k++) rgb[j * 4 + k] = p[i * 4 + k];
    rgb[j * 4 + 3] = cl((a - 90) / 110) * 255;
    p[i * 4 + 3] = a > 128 ? 255 : 0;
  }
  c.width = w;
  x.putImageData(D, 0, 0);
  const t = new THREE.DataTexture(rgb, w, h);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return { c, t };
}
// Depth for the portrait: the silhouette inflated, plus a face and nose.
function relief(img) {
  const w = 354,
    h = 550,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', {
    willReadFrequently: true
  });
  x.drawImage(img, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h).data,
    d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = px[i * 4 + 3] > 128 ? 1e4 : 0;
  const at = (X, Y) => Y >= h ? 1e4 : X < 0 || X >= w || Y < 0 ? 0 : d[Y * w + X],
    q = 1.414;
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const i = Y * w + X;
    if (d[i]) d[i] = Math.min(d[i], at(X - 1, Y) + 1, at(X, Y - 1) + 1, at(X - 1, Y - 1) + q, at(X + 1, Y - 1) + q);
  }
  for (let Y = h - 1; Y >= 0; Y--) for (let X = w - 1; X >= 0; X--) {
    const i = Y * w + X;
    if (d[i]) d[i] = Math.min(d[i], at(X + 1, Y) + 1, at(X, Y + 1) + 1, at(X + 1, Y + 1) + q, at(X - 1, Y + 1) + q);
  }
  const inf = (v, r) => r * Math.sqrt(1 - (1 - Math.min(v, r) / r) ** 2),
    ga = (X, Y, a, b, s, t) => Math.exp(-((X - a) ** 2) / (2 * s * s) - (Y - b) ** 2 / (2 * t * t));
  let z = new Float32Array(w * h);
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const i = Y * w + X;
    if (d[i]) z[i] = .62 * inf(d[i], 58) + .42 * inf(d[i], 150) + 16 * ga(X, Y, 172, 95, 36, 48);
  }
  for (let k = 0; k < 5; k++) {
    const o = new Float32Array(w * h),
      r = 4;
    for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
      let s = 0,
        n = 0;
      for (let j = -r; j <= r; j++) {
        const a = k % 2 ? X : X + j,
          b = k % 2 ? Y + j : Y;
        if (a >= 0 && a < w && b >= 0 && b < h && d[b * w + a]) {
          s += z[b * w + a];
          n++;
        }
      }
      o[Y * w + X] = n ? s / n : 0;
    }
    z = o;
  }
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) z[Y * w + X] += 13 * ga(X, Y, 164, 104, 7, 11) - 3 * ga(X, Y, 147, 86, 9, 6) - 3 * ga(X, Y, 190, 86, 9, 6);
  const tex = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const Y = h - 1 - (i / w | 0),
      j = Y * w + i % w;
    tex[i * 4] = cl(z[j] / 150) * 255;
    tex[i * 4 + 1] = cl(d[j] / 60) * 255;
    tex[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(tex, w, h);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return {
    w,
    h,
    d,
    z,
    px,
    t
  };
}
// how the photo's tones become grains
const TONE = { local: [3.6, 1.6], lo: .22, hi: .79, gam: [.5, 1.08], max: .96, size: [1.4, .45] },
  // the lowest point of the finely drawn part (head and neck), from the top of the picture
  FACE = .345;
// a soft copy that never mixes in what is outside the figure
function blurIn(a, px, w, h, r) {
  let v = a.slice();
  for (let pass = 0; pass < 4; pass++) {
    const o = new Float32Array(w * h),
      across = pass % 2 === 0,
      L = across ? w : h,
      S = across ? 1 : w;
    for (let q = 0; q < (across ? h : w); q++) {
      const b = across ? q * w : q;
      let s = 0,
        n = 0;
      for (let i = -r; i < L; i++) {
        const add = b + (i + r) * S,
          sub = b + (i - r - 1) * S;
        if (i + r < L && px[add * 4 + 3] > 127) {
          s += v[add];
          n++;
        }
        if (i - r - 1 >= 0 && px[sub * 4 + 3] > 127) {
          s -= v[sub];
          n--;
        }
        if (i >= 0) o[b + i * S] = n ? s / n : 0;
      }
    }
    v = o;
  }
  return v;
}
const noise = `float hash(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
export async function start({
  root,
  loader,
  signal,
  onSwitch,
  onCase = () => {}
}) {
  let LD = loader;
  const $ = q => root.querySelector(q),
    $$ = q => [...root.querySelectorAll(q)];
  // listeners, timers and frames all end with the visit
  const addEventListener = (t, f, o) => window.addEventListener(t, f, {
      ...(o || {}),
      signal
    }),
    setTimeout = (f, ms) => window.setTimeout(() => {
      if (!signal.aborted) f();
    }, ms),
    requestAnimationFrame = f => window.requestAnimationFrame(t => {
      if (!signal.aborted) f(t);
    });
  // new entries keep the router's own bookkeeping, so its back and forward stay right
  const pushUrl = (url, st) => {
      const h = window.history.state || {};
      window.history.pushState({
        ...h,
        idx: (h.idx || 0) + 1,
        ...st
      }, '', url);
    },
    // a case has the address /project/<slug>; the older /#<slug> links still open it too
    caseAt = () => {
      const h = window.location.hash.slice(1),
        k = h ? -1 : CASES.findIndex(c => '/project/' + c.slug === window.location.pathname.replace(/\/$/, ''));
      return h ? CASES.findIndex(c => c.slug === h) : k;
    };
  if (LD) await LD.sent;
  if (signal.aborted) return;
  const [img, l0, l1] = await Promise.all([portrait, lg0, lg1].map(load));
  await Promise.race([Promise.all(['900 40px Archivo', 'italic 40px "Instrument Serif"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]);
  const cut = cutout(img),
    rel = relief(cut.c),
    k = H / 550 * .5;
  const ren = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  ren.outputColorSpace = THREE.LinearSRGBColorSpace;
  $('#stage').append(ren.domElement);
  const scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(28, 1, .1, 60),
    fig = new THREE.Group();
  scene.add(fig);
  const ptex = cut.t;

  // --- the figure
  const geo = new THREE.PlaneGeometry(W, H, 236, 366),
    pos = geo.attributes.position,
    uvA = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const X = Math.min(353, Math.round(uvA.getX(i) * 353)),
      Y = Math.round((1 - uvA.getY(i)) * 549);
    pos.setZ(i, rel.z[Y * 354 + X] * k);
  }
  geo.computeVertexNormals();
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0);
  // where the dust has lifted off the photo: a small map over the figure that fills under the pointer and settles back
  const rv = { w: 44, h: 68, a: new Float32Array(44 * 68), px: new Uint8Array(44 * 68 * 4), live: false, tap: 0 };
  rv.tex = new THREE.DataTexture(rv.px, rv.w, rv.h);
  rv.tex.minFilter = rv.tex.magFilter = THREE.LinearFilter;
  rv.tex.needsUpdate = true;
  function reveal(uv, dt) {
    if (!uv && !rv.live) return;
    let live = false;
    for (let j = 0; j < rv.h; j++) for (let i = 0; i < rv.w; i++) {
      const k = j * rv.w + i,
        x = (i + .5) / rv.w,
        y = (j + .5) / rv.h,
        d = uv ? Math.hypot((x - uv.x) * W / H, y - uv.y) : 9,
        to = 1 - ss(.07, .19, d),
        c = rv.a[k];
      // it opens outward from the pointer, and closes slower than it opens
      const n = c + (to - c) * (1 - Math.exp(-dt * (to > c ? 7.5 / (1 + d * 5) : 2.1)));
      rv.a[k] = n < .004 && !to ? 0 : n;
      if (rv.a[k]) live = true;
      rv.px[k * 4] = Math.round(Math.min(1, n * 1.03) * 255);
    }
    rv.live = live;
    rv.tex.needsUpdate = true;
  }
  const U = {
    uTex: {
      value: ptex
    },
    uD: {
      value: rel.t
    },
    uDark: {
      value: 0
    },
    uPhoto: {
      value: 0
    },
    uDis: {
      value: 0
    },
    uLines: {
      value: 150
    },
    uT: {
      value: 0
    },
    uRv: {
      value: rv.tex
    },
    uFade: {
      value: 0
    },
    uHolo: {
      value: 1
    },
    uCol: {
      value: 0
    },
    uCut: {
      value: -1
    }
  };
  const body = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    transparent: true,
    vertexShader: `varying vec2 v;varying vec3 n;void main(){v=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `precision highp float;varying vec2 v;varying vec3 n;uniform sampler2D uTex,uD,uRv;uniform float uCut,uHolo,uCol,uDark,uPhoto,uDis,uLines,uT,uFade;${noise}
void main(){float D9=uCut<0.?uDark:0.;if(uCut>=0.&&gl_FragCoord.y>uCut)discard;vec4 t=texture2D(uTex,v);vec2 dd=texture2D(uD,v).rg;if(t.a<.02)discard;if(uFade>.6&&v.y<.2)discard;
 float g=dot(t.rgb,vec3(.299,.587,.114)),tone=smoothstep(.02,.78,pow(g,.72));
 float c=v.y*uLines+tone*1.35+sin(v.x*9.+v.y*4.)*.18;
 float ds=mix(.6*vn(v*vec2(26.,40.))+.4*hash(floor(c)),.3*vn(v*vec2(9.,14.))+.7*h2(floor(v*vec2(354.,550.)*1.3)),step(.5,D9));if(ds<uDis*1.05-.02)discard;
 vec3 paper=vec3(.933,.918,.886),blk=vec3(.055,.051,.047),red=vec3(.93,.24,.17);
 vec3 light=paper;
 vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;
 float px=dd.g*60.,side=smoothstep(-.35,.35,N.x);
 // film light: a soft ivory key from the left, one red kicker from behind on the right
 float lift=pow(g,.86),shape=mix(1.12,.40,smoothstep(-.35,.6,N.x))*mix(.62,1.,smoothstep(.05,.62,v.y));
 vec3 mono=mix(vec3(lift)*vec3(1.,.945,.89),pow(t.rgb,vec3(.92)),uCol);
 vec3 film=mono*mix(shape,1.02,uCol*.7);
 film=mix(film,film*film*(3.-2.*film),.35);
 float edge=exp(-px*.16),wrap=exp(-px*.055);
 film+=red*(edge*(.22+1.5*lift)+wrap*lift*.75)*side*mix(1.,.6,uCol);
 film+=vec3(1.,.9,.8)*edge*(.03+.35*lift)*(1.-side)*.6;
 // the figure as it forms: fine red dust that keeps the photo's own tones
 vec2 cell=floor(v*vec2(354.,550.)*2.1);float rnd=h2(cell+floor(uT*5.)*.013);
 float inten=.02+pow(g,1.05)*1.15*mix(1.,.55,smoothstep(-.2,.6,N.x))+edge*.42;
 vec3 dust=blk*.6+mix(red,vec3(1.,.60,.44),smoothstep(.35,.85,g))*mix(step(rnd,inten),inten,.35)*(.3+.7*clamp(inten,0.,1.));
 dust+=vec3(1.,.34,.2)*smoothstep(1.3,.1,abs(px-.9))*.45*step(.3,rnd);
 float dv=smoothstep(0.,.14,(1.-uHolo)*1.5-hash(floor(c)+7.)*.22-(1.-v.y)*1.05);
 vec3 night=mix(dust,film,dv);
 night=mix(night,blk,uFade*smoothstep(.36,.17,v.y));
 vec3 ph=mix(mix(vec3(g),t.rgb,.35),night,D9);ph=mix(ph,blk,D9*smoothstep(.24,.04,v.y));
 vec3 real=mix(vec3(g),t.rgb,.86);float seen=smoothstep(.34,.80,texture2D(uRv,v).r+(h2(floor(v*vec2(354.,550.)*2.))-.5)*.42);
 vec3 col=mix(light,night,D9);
 float dev=smoothstep(0.,.1,uPhoto*1.6-hash(floor(c)+3.)*.2-(1.-v.y)*1.15);
 col=mix(col,ph,dev);col=mix(col,real,seen*(1.-step(.5,D9)));
 col=mix(col,red*1.1,smoothstep(.09,0.,ds-uDis*1.05+.02)*step(.01,uDis)*(1.-step(.5,D9)));
 gl_FragColor=vec4(col,t.a);}`
  }));
  body.renderOrder = 10;
  fig.add(body);
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({
    visible: false
  }));
  fig.add(flat);

  // --- the particles it breaks into
  const N = 70000,
    a = new Float32Array(N * 3),
    rn = new Float32Array(N * 4);
  let n = 0;
  while (n < N) {
    const X = Math.random() * 354 | 0,
      Y = Math.random() * 550 | 0,
      i = Y * 354 + X;
    if (rel.d[i] < 4) continue;
    const L = rel.px[i * 4] / 255;
    if (Math.random() > .35 + L) continue;
    a.set([(X / 353 - .5) * W, (.5 - Y / 549) * H, 0], n * 3);
    rn.set([Math.random(), Math.random(), Math.random(), L], n * 4);
    n++;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(a, 3));
  pg.setAttribute('r', new THREE.BufferAttribute(rn, 4));
  const PU = {
    uB: {
      value: 0
    },
    uT: U.uT,
    uDark: U.uDark,
    uA: {
      value: 0
    },
    uDust: {
      value: 0
    },
    uP: {
      value: 1
    },
    uForm: {
      value: 0
    },
    uMo: {
      value: 0
    },
    uSpin: {
      value: 0
    },
    uTilt: {
      value: 0
    },
    uC: {
      value: new THREE.Vector3(0, 1.5, 0)
    },
    uS: {
      value: 1
    },
    uMG: {
      value: new THREE.Matrix4()
    },
    uMx: {
      value: 0
    },
    uIt: {
      value: 0
    },
    uWk: {
      value: 0
    },
    uKb: {
      value: new Float32Array(5)
    },
    uEi: {
      value: 0
    },
    uFc: {
      value: 0
    },
    uOw: {
      value: 0
    },
    uCg: {
      value: 0
    },
    uEd: {
      value: 9
    },
    uSet: {
      value: 0
    },
    uAv: {
      value: 0
    },
    uCard: {
      value: new THREE.Vector4()
    },
    uGl: {
      value: new THREE.Color(.82, .216, .17)
    }
  };
  const shapes = build(N, [l0, l1]);
  const setShapes = (a, b) => {
    pg.setAttribute('tA', shapes[a].p);
    pg.setAttribute('nA', shapes[a].n);
    pg.setAttribute('tB', shapes[b].p);
    pg.setAttribute('nB', shapes[b].n);
    pg.setAttribute('cA', shapes[a].c);
    pg.setAttribute('cB', shapes[b].c);
  };
  setShapes(0, 1);
  let sb = 0;
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: PU,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 r,mt,mu;attribute vec3 tA,tB,nA,nB,cA,cB;uniform vec3 uGl;uniform vec4 uCard;uniform mat4 uMG;uniform float uKb[5],uEi,uMx,uWk,uIt;uniform float uFc,uOw,uCg,uEd,uAv,uS,uSet,uB,uT,uDust,uP,uA,uForm,uMo,uSpin,uTilt;uniform vec3 uC;varying float o;varying vec3 k;
void main(){float dust=step(.972,r.x)*uDust;float b=max(uB,dust*.9);vec3 p=position;float am=b*(.25+r.y*r.y*2.6);
 p+=normalize(r.xyz-.5+vec3(0.,.12,.1))*am*1.5;p+=vec3(sin(p.y*2.+uT*.5+r.x*6.),cos(p.x*2.3+uT*.4+r.y*6.),sin(p.x*1.7+uT*.3))*.28*b;
 float an=b*(1.4+r.z*2.2)*.8+dust*uT*.05;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;
 // the sculpture: each grain leaves on its own beat and arcs across to the next form
 float m=smoothstep(0.,1.,clamp(uMo*1.7-r.x*.7,0.,1.)),fly=sin(m*3.14159);
 vec3 q=mix(tA,tB,m),n=mix(nA,nB,step(.5,m));
 q+=(normalize(r.zyx-.5)*(.25+r.y*1.1)+vec3(sin(q.y*3.+r.x*9.),cos(q.x*3.+r.z*9.),0.)*.3)*fly;float w=fly*(.6+r.z*1.6);q.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*q.xz;
 float cs=cos(uSpin),sn=sin(uSpin),ct=cos(uTilt),st=sin(uTilt);mat3 M=mat3(1.,0.,0.,0.,ct,st,0.,-st,ct)*mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);
 q=M*(q*uS)+uC;n=M*n;float edge=1.-step(.01,dot(n,n));if(n.z<0.)n=-n;
 float f=smoothstep(0.,1.,clamp(uForm*1.6-r.z*.6,0.,1.))*(1.-dust);p=mix(p,q,f)+vec3(sin(r.x*40.+p.y*2.),cos(r.y*40.+p.x*2.),0.)*.45*sin(f*3.14159);
 float key=pow(max(0.,dot(n,normalize(vec3(-.62,.62,.48)))),1.5),kick=pow(max(0.,dot(n,normalize(vec3(.9,-.15,.25)))),1.6),fr=pow(1.-abs(n.z),2.5);
 float it=clamp(.16+key*.85+kick*.6+fr*.4+.30/uS*dot(q-uC,vec3(-.55,.6,.3)),0.02,1.);it=mix(it,.75,edge);it=mix(it,.6,fly);
 float on=smoothstep(-.03,.03,it-fract(r.x*7.31+r.y*3.17));
 vec3 bc=mix(cA,cB,m),sc=mix(bc*1.05,vec3(1.,.98,.95),clamp(key*.40+fr*.25,0.,.55)*mix(.35,1.,clamp(min(bc.r,min(bc.g,bc.b))*1.4,0.,1.)));sc=mix(sc,mix(bc,vec3(1.),.42),edge);
 float fc=smoothstep(0.,1.,clamp(uFc*1.7-r.y*.7,0.,1.)),oc=1.;if(uOw>.5){vec3 pc=(uMG*vec4(mt.xyz,1.)).xyz;float xx=smoothstep(0.,1.,clamp(uMx*1.6-r.z*.6,0.,1.)),xs=sin(xx*3.14159);pc=mix(pc,mu.xyz,xx)+xs*vec3((r.x-.5)*.5+.18*sin(pc.y*3.+r.w*9.),(r.y-.4)*.8+.18*cos(pc.x*2.+r.x*9.),(r.w-.5)*.5);float mo=step(mix(mt.w,mu.w,step(.5,xx)),.5);pc.xy+=mo*.12*vec2(sin(uT*.4+r.x*30.),cos(uT*.33+r.y*30.));
  p=mix(p,pc,fc)+vec3(sin(r.x*40.+p.y*2.),cos(r.y*40.+p.x*2.),0.)*.5*sin(fc*3.14159)*(1.-f);oc=mix(1.,mo>.5?.30:uCg,smoothstep(.75,1.,fc));}
 vec4 pv=modelViewMatrix*vec4(p,1.);float ny=(projectionMatrix*pv).y/-pv.z,uDk=step(ny+(r.x-.5)*.12,uEd);uDk*=step(-8.9,uEd);if(uEi>.5)uDk=1.-uDk;float ff=f*(1.-fc);
 vec3 night=mix(uGl*.75,mix(uGl,vec3(1.,.9,.82),.45),smoothstep(.2,.85,r.w)),day=mix(vec3(.055),vec3(.82,.216,.17),step(.7,r.w));
 night=mix(night,mix(vec3(.945,.93,.90),vec3(.90,.24,.17),step(.90,r.w)),uWk);if(mu.w>1.5)day=mix(day,vec3(.82,.216,.17),smoothstep(.5,.9,uMx));k=mix(mix(day,night,uDk),sc*(.55+.6*it),ff);
 vec4 mv=modelViewMatrix*vec4(p,1.);mv.xyz+=normalize(-mv.xyz)*.03*f;gl_Position=projectionMatrix*mv;
 gl_PointSize=uP*mix(.9+r.z*1.5+r.w*.8,(.85+r.y*.95)*mix(1.,.8,uSet),ff)*13./-mv.z;o=max(uA*mix(1.,on*mix(1.,mix(step(.991,r.y)*.6,.05,edge),uSet),ff),dust*.8);if(dust>.5){vec2 c=abs(gl_Position.xy/gl_Position.w-uCard.xy)-uCard.zw;o*=mix(1.,smoothstep(0.,.05,max(c.x,c.y)),uAv);}o*=oc*mix(1.,smoothstep(.66,.34,r.w),uIt*smoothstep(.75,.25,fc));k=mix(k,vec3(.055),uIt);}`,
    fragmentShader: `varying float o;varying vec3 k;void main(){float d=length(gl_PointCoord-.5);if(d>.5||o<.01)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.3,d));}`
  }));

  // --- the portrait itself is dust: fine dark grains placed by tone on a sheet of paper cut to the figure.
  // They breathe, a few keep blowing off the far side, the pointer lifts them off the photo underneath, and the same grains fly off on scroll.
  const HU = {
    uT: U.uT,
    uB: { value: 0 },
    uCut: U.uCut,
    uRv: U.uRv,
    uGa: { value: 1 },
    uAl: { value: 1 },
    uPx: { value: 1 },
    uBd: { value: -.4 }
  };
  const hair = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
    uniforms: HU,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `attribute vec4 r;attribute vec3 fr;uniform float uT,uB,uGa,uAl,uPx,uBd;uniform sampler2D uRv;varying float o;varying vec3 k;
void main(){vec3 p=position;float e=fr.z,red=0.;
 p.xy+=vec2(sin(p.y*6.+uT*.8+r.x*6.3),cos(p.x*6.+uT*.7+r.y*6.3))*.0024;
 // a slow swell loosens the grains as it crosses
 float sw=exp(-pow((p.x*.5+p.y-mix(-4.,4.,fract(uT*.075)))*1.7,2.));p.xy+=(r.yz-.5)*.016*sw;
 // strays: they leave the edge on the light wind, fade, and are home again
 float st=step(r.z,e),lf=fract(uT*(.045+.05*r.y)+r.x*7.13),go=st*lf;
 p.xy+=go*vec2(.25+1.05*r.y,.10+.62*r.w*r.x)*(.35+lf)+go*.10*vec2(sin(p.y*3.+uT*.6+r.x*5.),cos(p.x*3.+uT*.5+r.y*5.));
 float fade=mix(1.,smoothstep(0.,.10,lf)*pow(1.-lf,1.3),st);red=st*step(.72,r.y);
 // under the pointer each grain, on its own beat, turns red, lifts off the photo and drifts out; a few stay in the air
 float hv=texture2D(uRv,position.xy/vec2(${W.toFixed(4)},${H.toFixed(4)})+.5).r,bt=fract(r.x*5.7+r.y*3.3),lv=smoothstep(bt*.55,bt*.55+.42,hv),wa=r.x*6.28+lv*1.6+uT*(.25+.3*r.y);
 p.xy+=lv*(vec2(cos(wa),sin(wa))*(.10+.62*r.y*r.y)+vec2(.16,.30)*(.3+r.z)*lv);
 red=max(red,smoothstep(.02,.16,lv));float air=step(.955,fract(r.y*9.1+r.z*4.7));fade*=1.-smoothstep(.42,1.,lv)*mix(1.,.25,air);
 float am=uB*(.25+r.y*r.y*2.6);p+=normalize(r.xyz-.5+vec3(0.,.12,.1))*am*1.5;p+=vec3(sin(p.y*2.+uT*.5+r.x*6.),cos(p.x*2.3+uT*.4+r.y*6.),sin(p.x*1.7+uT*.3))*.28*uB;
 float an=uB*(1.4+r.z*2.2)*.8;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;
 float f=smoothstep(0.,1.,clamp(uGa*1.7-r.y*.7,0.,1.));p=mix(vec3(fr.xy,0.),p,f)+vec3(sin(r.x*40.+p.y*2.),cos(r.y*40.+p.x*2.),0.)*.45*sin(f*3.14159);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 // red only where it stays red: the surname inverts whatever is under it
 red*=max(smoothstep(uBd,uBd+.12,gl_Position.y/gl_Position.w),uB);k=mix(vec3(.055,.051,.047),vec3(.82,.216,.17),red);gl_PointSize=uPx*mix(1.25,r.w,f)*(1.+.5*uB+.35*st*lf+.25*lv);
 o=uAl*fade*(1.-smoothstep(.45,1.,uB));}`,
    fragmentShader: `uniform float uCut;varying float o;varying vec3 k;void main(){if(uCut>=0.&&gl_FragCoord.y>uCut)discard;float d=length(gl_PointCoord-.5);if(d>.5||o<.01)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.28,d));}`
  }));
  hair.frustumCulled = false;
  hair.renderOrder = 12;
  fig.add(hair);
  // Grains for the part of the figure between two heights, on a grid gh rows tall, k = size of a grain.
  function sow(gh, y0, y1, k, B) {
    const gw = Math.round(gh * W / H),
      c = document.createElement('canvas');
    c.width = gw;
    c.height = gh;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(cut.c, 0, 0, gw, gh);
    const px = x.getImageData(0, 0, gw, gh).data;
    c.width = c.height = 0;
    const n = gw * gh,
      lum = new Float32Array(n),
      top = Math.max(0, y0 * gh | 0),
      end = Math.min(gh, Math.ceil(y1 * gh));
    for (let i = 0; i < n; i++) lum[i] = Math.pow((px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114) / 255, .6);
    // what stands out from its surroundings: folds in the cloth, the eyes, the glasses
    const soft = blurIn(lum, px, gw, gh, Math.round(gh / 46)),
      ink = new Float32Array(n),
      at = rel.d;
    for (let i = top * gw; i < end * gw; i++) {
      if (px[i * 4 + 3] < 128) continue;
      const X = i % gw,
        Y = i / gw | 0,
        ed = at[Math.min(549, Y * 550 / gh | 0) * 354 + Math.min(353, X * 354 / gw | 0)],
        skin = ss(.28, .5, soft[i]),
        g = lum[i] + (lum[i] - soft[i]) * mix(TONE.local[0], TONE.local[1], skin);
      ink[i] = Math.max(.05, Math.min(TONE.max, Math.pow(1 - ss(TONE.lo, TONE.hi, g), mix(TONE.gam[0], TONE.gam[1], skin)))) * (ed < 2 ? .5 : 1);
    }
    // error diffusion, walked back and forth: evenly spaced grains that hold every tone
    for (let Y = top; Y < end; Y++) {
      const dir = Y % 2 ? -1 : 1;
      for (let q = 0; q < gw; q++) {
        const X = dir > 0 ? q : gw - 1 - q,
          i = Y * gw + X;
        if (px[i * 4 + 3] < 128) continue;
        const v = ink[i],
          on = v > .5 + (Math.random() - .5) * .2,
          er = v - (on ? 1 : 0),
          put = (a, b, m) => {
            if (a >= 0 && a < gw && b < gh) ink[b * gw + a] += er * m;
          };
        put(X + dir, Y, .4375);
        put(X - dir, Y + 1, .1875);
        put(X, Y + 1, .3125);
        put(X + dir, Y + 1, .0625);
        // the two grids blend into each other instead of meeting at a line
        const h = (Y + .5) / gh;
        if (!on || Math.random() > (k < 1 ? ss(y1, y1 - .024, h) : ss(y0, y0 + .024, h))) continue;
        const u = (X + .5 + (Math.random() - .5) * .6) / gw,
          w = (Y + .5 + (Math.random() - .5) * .6) / gh,
          ed = at[Math.min(549, w * 550 | 0) * 354 + Math.min(353, u * 354 | 0)];
        const g = B.n++;
        B.p[g * 3] = (u - .5) * W;
        B.p[g * 3 + 1] = (.5 - w) * H;
        for (let j = 0; j < 3; j++) B.r[g * 4 + j] = Math.random();
        B.r[g * 4 + 3] = (TONE.size[0] + Math.random() * TONE.size[1]) * k;
        // how likely it is to blow off: only near the edge of the figure, mostly its far side
        B.f[g * 3 + 2] = (ed < 16 ? 1 - ed / 16 : 0) * (u > .5 ? .34 : .07) * ss(.12, .4, w) + .003;
      }
    }
  }
  let hairKey = '',
    hairRows = 1;
  // draw9 has a W and H of its own
  const W0 = W,
    H0 = H;
  function dustHero() {
    const tall = H / (2 * dist * TAN / vh),
      pr = ren.getPixelRatio(),
      gh = Math.round(cl(tall / (pr < 1.5 ? 1.2 : .88), 300, 860)),
      fine = pr < 1.5 ? 1.25 : 1.55,
      key = gh + 'x' + fine,
      band = $('.h2').getBoundingClientRect();
    HU.uPx.value = pr * tall / gh;
    HU.uBd.value = 1 - 2 * (band.top + band.height * .1) / vh;
    if (key === hairKey) return;
    hairKey = key;
    hairRows = gh;
    const fh = Math.round(gh * fine),
      most = Math.ceil(gh * gh * W / H * (1.03 - FACE) + fh * fh * W / H * (FACE + .03)),
      B = { n: 0, p: new Float32Array(most * 3), r: new Float32Array(most * 4), f: new Float32Array(most * 3) };
    sow(gh, FACE - .012, 1.01, 1, B);
    sow(fh, 0, FACE + .012, 1 / fine, B);
    const g = hair.geometry;
    g.dispose();
    g.setAttribute('position', new THREE.BufferAttribute(B.p.slice(0, B.n * 3), 3));
    g.setAttribute('r', new THREE.BufferAttribute(B.r.slice(0, B.n * 4), 4));
    g.setAttribute('fr', new THREE.BufferAttribute(B.f.slice(0, B.n * 3), 3));
  }
  // a dark solid core gives each sculpture weight and hides what is behind it
  const holder = new THREE.Group();
  scene.add(holder);
  const cores = shapes.map(q => {
    const u = {
      a: {
        value: 0
      }
    };
    const m = new THREE.Mesh(q.g, new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexColors: true,
      vertexShader: `varying vec3 n,e,c;void main(){c=color;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform float a;varying vec3 n,e,c;void main(){if(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=a)discard;vec3 N=normalize(n);if(dot(N,e)<0.)N=-N;float f=pow(1.-max(0.,dot(N,e)),3.);
 vec3 h=normalize(normalize(vec3(-.6,.7,.5))+e);float s=pow(max(0.,dot(N,h)),26.);float side=smoothstep(-.1,.9,N.x);
 float df=max(0.,dot(N,normalize(vec3(-.5,.62,.62))));gl_FragColor=vec4(vec3(.02)+c*(.40+.72*df)+c*f*.35+vec3(1.,.98,.95)*s*.16,1.);}`
    }));
    m.visible = false;
    m.u = u;
    holder.add(m);
    return m;
  });
  // brand-coloured light behind everything
  const GU = {
    gc: {
      value: new THREE.Vector3(210 / 255, 55 / 255, 44 / 255)
    },
    o: {
      value: 0
    },
    asp: {
      value: 1
    },
    pulse: {
      value: 0
    }
  };
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: GU,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 v;uniform vec3 gc;uniform float o,asp,pulse;void main(){vec2 a=(v-vec2(.5,.38))/vec2(.60,.44),b=(v-vec2(.5,.80))/vec2(.48,.34);float k=.36*pow(max(0.,1.-length(a)),2.)*(1.+pulse*.5)+.15*pow(max(0.,1.-length(b)),1.5);
 k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;gl_FragColor=vec4(gc,max(0.,k)*o);}`
  }));
  glow.frustumCulled = false;
  glow.renderOrder = -5;
  scene.add(glow);
  pts.frustumCulled = false;
  pts.renderOrder = 20;
  fig.add(pts);

  // --- the living screen: one large display made of glass tiles. Between projects the tiles let go,
  // circle the stage as a ring, and land again as the next website.
  const GY = 30,
    GX = Math.round(AR * GY),
    NT = GX * GY,
    RAD = 1.02;
  const tg = new THREE.InstancedBufferGeometry(),
    bx0 = new THREE.BoxGeometry(1, 1, 1);
  tg.index = bx0.index;
  tg.setAttribute('position', bx0.attributes.position);
  tg.setAttribute('normal', bx0.attributes.normal);
  tg.instanceCount = NT;
  {
    const c = new Float32Array(NT * 2),
      q = new Float32Array(NT * 4);
    for (let i = 0; i < NT; i++) {
      c[i * 2] = (i % GX + .5) / GY - AR / 2;
      c[i * 2 + 1] = ((i / GX | 0) + .5) / GY - .5;
      for (let k = 0; k < 4; k++) q[i * 4 + k] = Math.random();
    }
    tg.setAttribute('iP', new THREE.InstancedBufferAttribute(c, 2));
    tg.setAttribute('iR', new THREE.InstancedBufferAttribute(q, 4));
  }
  const TU = {
    uM: {
      value: 0
    },
    uG: {
      value: 0
    },
    uA: {
      value: 0
    },
    uT: U.uT,
    mA: {
      value: null
    },
    mB: {
      value: null
    },
    cA: {
      value: new THREE.Vector4()
    },
    cB: {
      value: new THREE.Vector4()
    },
    aA: {
      value: 1.6
    },
    aB: {
      value: 1.6
    },
    gc: GU.gc,
    uH: {
      value: new THREE.Vector3()
    },
    oA: {
      value: new THREE.Vector4(0, 0, 0, 1)
    },
    oB: {
      value: new THREE.Vector4(0, 0, 0, 1)
    },
    rA: {
      value: new THREE.Vector4(0, 0, 0, 1)
    },
    rB: {
      value: new THREE.Vector4(0, 0, 0, 1)
    },
    fA: {
      value: new THREE.Vector2(-.52, 1)
    },
    fB: {
      value: new THREE.Vector2(-.52, 1)
    },
    uWv: {
      value: 0
    }
  };
  const tile = ref => new THREE.ShaderMaterial({
    uniforms: {
      ...TU,
      ref: {
        value: ref
      }
    },
    transparent: true,
    side: ref ? THREE.DoubleSide : THREE.FrontSide,
    vertexShader: `attribute vec2 iP;attribute vec4 iR;// oA/oB: x,y,z,size. rA/rB: yaw, pitch, 1 = phone, loose edges. fA/fB: floor, reflection
uniform float uM,uG,uT,ref,uWv;uniform vec3 uH;uniform vec4 oA,oB,rA,rB;uniform vec2 fA,fB;varying vec2 v,l,dm;varying vec3 n,w;varying float b,sw,fc,lift,fl,e0,uFl,rfl;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){float cell=1./${GY}.;
 float dl=.62*(iP.x/${AR}+.5)+.20*(.5-iP.y)+.18*iR.x;float t=clamp(uM*1.75-dl*.75,0.,1.),e=t*t*t*(t*(t*6.-15.)+10.);
 b=smoothstep(0.,.24,e)*(1.-smoothstep(.76,1.,e));sw=step(.5,e);e0=e;
 float a0=iP.x/${RAD.toFixed(2)},an=a0+6.28318*e,rad=${RAD.toFixed(2)}+(iR.y*iR.y*iR.y-.12)*.34;
 vec3 cyl=vec3(rad*1.12*sin(an),iP.y*.94+(iR.z-.5)*.07+.10*sin(an+1.2),-${RAD.toFixed(2)}+rad*cos(an));
 vec4 O=mix(oA,oB,sw),Q=mix(rA,rB,sw);vec2 g=mix(iP,vec2(-iP.y,iP.x),Q.z);dm=mix(vec2(${AR},1.),vec2(1.,${AR}),Q.z);uFl=mix(fA.x,fB.x,sw);rfl=mix(fA.y,fB.y,sw);vec3 mid=mix(oA.xyz,oB.xyz,e);
 // under the pointer the tiles rise like keys; now and then a slow swell crosses the glass
 float d=length(g-uH.xy);lift=uH.z*exp(-d*d*16.)*(1.-b);float sweep=exp(-pow((iP.x+iP.y*.5-mix(-2.2,5.2,fract(uT*.085)))*3.2,2.))*(1.-b);
 float ed=smoothstep(.885,1.,abs(g.x)/(dm.x*.5)),ls=step(1.-ed*.66,iR.z)*(1.-b)*Q.w;vec3 c=vec3(g,lift*.13+ls*(.05+.26*iR.w*iR.w+.02*sin(uT*.8+iR.x*6.3)));c.x+=ls*sign(g.x)*(.015+.12*iR.y*iR.y);lift+=ls*.35;
 float wv=uWv*(iR.x*iR.x);c.z+=wv*.34+uWv*.05*sin(g.x*5.+uT*3.);c.xy+=(iR.yz-.5)*wv*.13;lift+=wv*.8;
 mat3 R0=ry(Q.x)*rx(Q.y);c=mix(O.xyz+R0*(c*O.w),mid+cyl,b);
 mat3 R=ry(b*a0+6.28318*e+Q.x*(1.-b))*rx(sin(3.14159*e)*(iR.w-.5)*.7+Q.y*(1.-b)+wv*(iR.y-.5)*1.2);
 float s=mix(1.003-lift*.10,mix(.80,.93,iR.x),b)*uG*mix(O.w,1.,b)*(1.-uWv*.12);vec3 q=R*(position*vec3(cell,cell,.026)*s)+c;n=R*normal;fc=normal.z;
 v=(g+position.xy*cell)/dm+.5;l=position.xy;fl=sweep;
 if(ref>.5){q.y=2.*uFl-q.y;n.y=-n.y;}w=q;vec4 mv=modelViewMatrix*vec4(q,1.);n=normalize(normalMatrix*n);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D mA,mB;uniform vec4 cA,cB;uniform float aA,aB,uA,ref;uniform vec3 gc;varying vec2 v,l,dm;varying vec3 n,w;varying float b,sw,fc,lift,fl,e0,uFl,rfl;
vec2 fit(vec2 q,vec4 cr,float asp){vec2 z=cr.zw-cr.xy;float ca=asp*z.x/z.y,ta=dm.x/dm.y;if(ca>ta)q.x=(q.x-.5)*ta/ca+.5;else q.y=1.-(1.-q.y)*ca/ta;return cr.xy+clamp(q,.002,.998)*z;}
vec3 tx(vec2 q){return sw<.5?texture2D(mA,fit(q,cA,aA)).rgb:texture2D(mB,fit(q,cB,aB)).rgb;}
void main(){float cr=dm.y>1.?.125:.036;vec2 s=(v-.5)*dm,e=abs(s)-dm*.5+cr;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-cr,px=fwidth(d);float al=1.-smoothstep(-px,0.,d);if(al<.01)discard;
 vec3 N=normalize(n),k;float key=max(0.,dot(N,normalize(vec3(-.45,.7,.55)))),el=max(abs(l.x),abs(l.y));
 if(fc>.5){if(ref>.5){float r=.004+.05*(uFl-w.y);k=(tx(v+vec2(r,r*.6))+tx(v+vec2(-r,r))+tx(v+vec2(r*.5,-r))+tx(v-vec2(r,r*.4)))*.25;}else k=tx(v);
  float rim=smoothstep(.40,.49,el);k*=mix(1.,.45+.65*max(0.,N.z),b);k+=(gc*.75+.22)*rim*(b*.75+lift*.5)+gc*b*.10;k+=fl*.07+lift*.05;
  k+=vec3(1.,.97,.93)*smoothstep(-px*2.4,-px*1.1,d)*mix(.10,.36,v.y)*(1.-b);}
 else if(fc<-.5){float rim=smoothstep(.38,.49,el);k=mix(tx(v)*.62+gc*.12,gc*.85+.08,smoothstep(.16,.0,abs(e0-.5)))+gc*.8*rim;}
 else k=vec3(.05)+(gc*.55+.35)*(.12+.9*key)*mix(.5,1.,b+lift);
 k*=mix(1.,smoothstep(-2.6,-.3,w.z)*.52+.48,b);
 if(ref>.5)al*=rfl*.17*pow(max(0.,1.-(uFl-w.y)/.42),1.7);
 gl_FragColor=vec4(k,al*uA);}`
  });
  const ring = new THREE.Group(),
    face = new THREE.Mesh(tg, tile(0)),
    mirror = new THREE.Mesh(tg, tile(1));
  [face, mirror].forEach(o => o.frustumCulled = false);
  face.renderOrder = 10;
  mirror.renderOrder = 4;
  ring.add(mirror, face);
  scene.add(ring);
  const rrP = (w, h, rd) => {
    const s = new THREE.Shape(),
      x = w / 2,
      y = h / 2;
    s.moveTo(-x + rd, -y);
    s.lineTo(x - rd, -y);
    s.absarc(x - rd, -y + rd, rd, -Math.PI / 2, 0);
    s.lineTo(x, y - rd);
    s.absarc(x - rd, y - rd, rd, 0, Math.PI / 2);
    s.lineTo(-x + rd, y);
    s.absarc(-x + rd, y - rd, rd, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + rd);
    s.absarc(-x + rd, -y + rd, rd, Math.PI, Math.PI * 1.5);
    return s;
  };
  const shell = (o, i, d, z) => {
    const s = rrP(1 + o, AR + o, .125 + o / 2);
    if (i !== null) s.holes.push(rrP(1 + i, AR + i, .125 + i / 2));
    const g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelSize: .008,
      bevelThickness: .008,
      bevelSegments: 4,
      curveSegments: 24
    });
    g.translate(0, 0, z);
    return g;
  };
  const FU = {
    a: {
      value: 0
    },
    gc: GU.gc
  };
  const fm = (rim, ord) => new THREE.ShaderMaterial({
    uniforms: FU,
    transparent: true,
    vertexShader: `varying vec3 n,e;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader: rim ? `uniform float a;uniform vec3 gc;varying vec3 n,e;void main(){vec3 N=normalize(n);float k=pow(max(0.,dot(N,normalize(vec3(-.55,.65,.5)))),3.),s=pow(1.-abs(dot(N,e)),2.),r=max(0.,dot(N,vec3(.95,-.1,.1)));gl_FragColor=vec4(vec3(.085,.082,.08)+k*vec3(.62,.60,.58)+s*.13+gc*r*.50,a);}` : `uniform float a;void main(){gl_FragColor=vec4(vec3(.012),a);}`
  });
  const phone = new THREE.Group();
  {
    const bz = new THREE.Mesh(shell(.052, null, .05, -.085), fm(0)),
      mt = new THREE.Mesh(shell(.086, .054, .085, -.09), fm(1));
    bz.renderOrder = 8;
    mt.renderOrder = 11;
    phone.add(bz, mt);
    phone.rotation.order = 'YXZ';
    phone.visible = false;
  }
  ring.add(phone);
  const setT = (k, val) => {
    face.material.uniforms[k].value = val;
    mirror.material.uniforms[k].value = val;
  };
  // each project starts as a still; its recording follows (see films)
  const scr = P.map((p, i) => {
    const t = new THREE.Texture();
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 8;
    const v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true;
    v.preload = 'auto';
    const o = {
      tex: t,
      asp: 1.6,
      cr: new THREE.Vector4(...CROP[i]),
      v,
      url: '',
      state: 0
    };
    load(p[3]).then(g => {
      t.image = g;
      t.needsUpdate = true;
      if (o.tex !== t) return;
      o.asp = g.width / g.height;
      ta = tb = -1;
    }, () => {});
    return o;
  });
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  async function film(i) {
    const o = scr[i];
    if (!o || o.state || saveData) return;
    o.state = 1;
    const v = o.v;
    try {
      const blob = await (await fetch(P[i][4], {
        signal
      })).blob();
      if (signal.aborted) return;
      v.src = o.url = URL.createObjectURL(blob);
      await new Promise((ok, no) => {
        v.onerror = no;
        v.onloadeddata = () => {
          v.onseeked = ok;
          v.currentTime = SEG[i] ? SEG[i][0][0] + .05 : .05;
        };
      });
      if (signal.aborted) return;
      const vt = new THREE.VideoTexture(v);
      vt.colorSpace = THREE.NoColorSpace;
      vt.anisotropy = 8;
      vt.needsUpdate = true;
      o.tex = vt;
      o.asp = v.videoWidth / v.videoHeight;
      o.state = 2;
      ta = tb = -1;
      if (nowPlaying === i) {
        nowPlaying = -1;
        play(i);
      }
    } catch (e) {
      o.state = signal.aborted ? 0 : 3;
    }
  }
  const films = () => {
    if (sr < .9 || LD) return;
    const at = CS.on ? CS.i : goal;
    film(at);
    if (scr[at].state > 1) {
      film(Math.min(5, at + 1));
      if (scr[Math.min(5, at + 1)].state > 1) film(Math.max(0, at - 1));
    }
  };
  let ta = -1,
    tb = -1;
  const showPair = (a, b) => {
    if (a !== ta) {
      ta = a;
      setT('mA', scr[a].tex);
      setT('cA', scr[a].cr);
      setT('aA', scr[a].asp);
    }
    if (b !== tb) {
      tb = b;
      setT('mB', scr[b].tex);
      setT('cB', scr[b].cr);
      setT('aB', scr[b].asp);
    }
  };
  showPair(0, 0);
  let nowPlaying = -1;
  const play = i => {
    if (i === nowPlaying) return;
    if (nowPlaying >= 0) scr[nowPlaying].v.pause();
    nowPlaying = i;
    if (i >= 0) {
      const v = scr[i].v,
        a = SEG[i] ? SEG[i][0][0] : .05;
      if (v.readyState > 1) v.currentTime = a;
    }
    if (i >= 0) scr[i].v.play().catch(() => {});
  };
  const names = $$('#name span');
  let vw,
    vh,
    dist,
    fit = 1;
  let maxD = 2,
    slow = 0,
    seen = 0;
  const size = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    root.style.setProperty('--vh', vh / 100 + 'px');
    const dpr = Math.min(window.devicePixelRatio, maxD);
    ren.setPixelRatio(dpr);
    ren.setSize(vw, vh);
    PU.uP.value = dpr * vh / 900;
    cam.aspect = vw / vh;
    fit = cam.aspect < .8 ? 1.42 : mix(1.26, 1, ss(1.05, 1.5, cam.aspect));
    dist = 12.64 * fit;
    cam.updateProjectionMatrix();
    layout();
    U.uLines.value = vh * .73 / 3.6;
    dustHero();
    last = -1;
  };
  const L = {};
  // size of each logo as seen at its resting angle, so it can be lined up with type
  const BASE = [-.08, -.10, -.30, -.28, .24, -.18],
    TILT = .08;
  const box = shapes.map((q, i) => {
    const a = q.g.attributes.position,
      v = new THREE.Vector3(),
      e = new THREE.Euler(TILT, BASE[i], 0),
      b = new THREE.Box3();
    for (let j = 0; j < a.count; j++) b.expandByPoint(v.fromBufferAttribute(a, j).applyEuler(e));
    return {
      w: b.max.x - b.min.x,
      h: b.max.y - b.min.y,
      x: (b.max.x + b.min.x) / 2,
      y: (b.max.y + b.min.y) / 2
    };
  });
  const upp = z => 2 * (dist - z) * TAN / vh;
  function layout() {
    const A = vw / vh;
    L.st = A < .8;
    L.cw = Math.min(vh * 1.04, vw * (.92 - .26 * ss(.6, 1.5, A)));
    L.cy = vh * (L.st ? .52 : .602);
    L.ly = vh * (L.st ? .17 : .205);
    L.k = L.cw / AR * upp(0);
    L.y = CY - (L.cy - vh / 2) * upp(0);
    L.floor = L.y - L.k * .5 - vh * .004 * upp(0);
    L.p = P.map((p, i) => {
      const b = box[i],
        asp = b.w / b.h;
      if (i === 1) {
        names[1].style.display = 'none';
        const h = Math.min(vh * .215, vw * .5 / asp);
        return {
          F: 0,
          nw: 0,
          mh: h,
          mw: h * asp,
          gap: 0,
          y: vh * .212
        };
      }
      const span = names[i];
      span.style.fontSize = '100px';
      const n = span.offsetWidth / 100;
      if (L.st) {
        const F = Math.min(vh * .09, vw * .88 / n),
          mh = Math.min(vh * .15, vw * .5 / asp);
        return {
          F,
          nw: n * F,
          mh,
          mw: mh * asp,
          gap: 0,
          y: L.ly
        };
      }
      const M = 1.12,
        F = Math.min(vh * .165, vw * .86 / (M * asp + .26 + n));
      return {
        F,
        nw: n * F,
        mh: M * F,
        mw: M * F * asp,
        gap: .26 * F,
        y: L.ly
      };
    });
    names.forEach((q, i) => {
      q.style.fontSize = L.p[i].F + 'px';
    });
    ring.scale.setScalar(L.k);
    ring.position.set(0, L.y, 0);
    GU.asp.value = A;
  }
  let last = -1;
  addEventListener('resize', size);
  const mouse = {
    x: 0,
    y: 0,
    sx: 0,
    sy: 0,
    lens: 0,
    cx: -1,
    cy: -1
  };
  const ray = new THREE.Raycaster();
  addEventListener('pointermove', e => {
    mouse.on = 1;
    mouse.x = e.clientX / vw * 2 - 1;
    mouse.y = 1 - e.clientY / vh * 2;
  });
  const vOf = r => r < 1 ? r : r < 9.87 ? Math.max(1, r - 1) : r < 11.37 ? 8.87 : r - 2.5;
  size();
  let sr = window.scrollY / vh,
    s = vOf(sr),
    act = 0;
  const goAt = v => {
    window.scrollTo(0, v * vh);
    sr = v;
    s = vOf(v);
    goal = Math.round(cl((v - 3.2) / 1.05, 0, 5));
    home(goal);
  };
  const heroEls = $$('.hero'),
    conEls = $$('.con');
  function rect() {
    const h = L.cw / AR;
    return [(vw - L.cw) / 2, L.cy - h / 2, (vw + L.cw) / 2, L.cy + h / 2];
  }
  function open() {
    if (CS.on || s < 1.9 || s > 8.05) return;
    enter(act);
  }
  $('#open').onclick = open;
  addEventListener('keydown', e => e.key === 'Escape' && CS.on && leave());
  const over = () => {
    if (CS.on) return false;
    if (s < 1.8 || s > 8.2) return false;
    const r = rect(),
      x = (mouse.x + 1) / 2 * vw,
      y = (1 - mouse.y) / 2 * vh;
    return x > r[0] && x < r[2] && y > r[1] && y < r[3];
  };
  $('#stage').addEventListener('click', e => {
    // no pointer to hover with: a tap lifts the dust for a moment
    if (s < .1 && !LD && !window.matchMedia('(hover:hover)').matches) {
      ray.setFromCamera(new THREE.Vector2(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2), cam);
      const q = ray.intersectObject(flat)[0];
      if (q) {
        rv.uv = q.uv.clone();
        rv.tap = performance.now() + 2600;
      }
    }
    // a finger never hovers first, so the tap itself says where it is
    mouse.x = e.clientX / vw * 2 - 1;
    mouse.y = 1 - e.clientY / vh * 2;
    if (over()) open();
    // the next project is already on screen at the end of a case: a tap opens it
    else if (CS.on && !CS.tw && CS.q > .5 && !e.target.closest('a,button')) enter(nxt(CS.i));
  });
  const mv = {
    pos: 0,
    vel: 0,
    to: 0,
    t: 1,
    T: 1
  };
  let pt = 0,
    goal = 0,
    pos0 = 0,
    hold = -1,
    hz = 0,
    lastBg = '',
    lastG = '';
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = now - pt,
      dt = Math.min(.05, raw / 1000);
    pt = now;
    scroller(dt);
    if (raw < 120) {
      seen++;
      if (raw > 21) slow++;
      if (seen >= 90) {
        if (slow > 45 && maxD > 1.25) {
          maxD -= .25;
          size();
        }
        seen = slow = 0;
      }
    }
    if (CS.on) {
      U.uT.value = now / 1000;
      mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 4));
      mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 4));
      caseFrame(now, dt);
      if (CS.on) {
        films();
        if (!CS.cover) ren.render(scene, cam);
        return;
      }
    }
    sr += (window.scrollY / vh - sr) * (1 - Math.exp(-dt * 6.2));
    s = vOf(sr);
    U.uT.value = now / 1000;
    mouse.sx += (mouse.x - mouse.sx) * .06;
    mouse.sy += (mouse.y - mouse.sy) * .06;
    sheetFrame();
    const dark = sheetY >= 1 && !isDay(sr) ? 1 : 0,
      con = ss(9.55, 10, s),
      work = ss(1.45, 2.05, s) * (1 - ss(8.25, 8.9, s));
    const bg = `rgb(${[238, 234, 226].map((c, i) => Math.round(mix(c, [14, 13, 12][i], dark)))})`;
    if (bg !== lastBg) $('#stage').style.background = lastBg = bg;
    GU.o.value = ss(1.2, 1.65, s) * dark;
    glow.visible = dark > 0;
    U.uDark.value = dark;
    U.uDis.value = ss(.18, .72, s) * (1 - ss(9.7, 10.25, s));
    body.visible = hair.visible = s < 1;
    PU.uB.value = HU.uB.value = ss(.2, .8, s);
    PU.uForm.value = ss(.9, 1.85, s) * (1 - ss(8.9, 9.3, s));
    PU.uA.value = ss(.30, .48, s) * (1 - ss(10.05, 10.4, s));
    PU.uDust.value = ss(1.2, 1.7, s);
    U.uFade.value = 0;
    U.uPhoto.value = 0;
    U.uHolo.value = 0;
    U.uCol.value = 1;
    $('nav').classList.toggle('dk', dark > .5 && true);
    heroEls.forEach((e, i) => {
      const p = cl(s / .75);
      const vis = s < .64 ? 'visible' : 'hidden';
      if (e.style.visibility !== vis) e.style.visibility = vis;
      if (s >= .64) return;
      e.style.opacity = 1 - ss(.3, .62, s);
      e.style.translate = i === 0 ? `${-p * 22}vw 0` : i === 1 ? `${p * 22}vw 0` : `0 ${-p * 18}vh`;
    });
    // scroll only picks the project; the change itself always plays start to finish on a critically damped spring
    const f = cl((window.scrollY / vh - 3.2) / 1.05, 0, 5.0);
    if (Math.abs(f - goal) > .56) goal = Math.round(f);
    pos0 = glide(mv, goal, dt);
    if (hold >= 0) pos0 = mv.pos = hold;
    const idx = cl(pos0, 0, 5),
      b = Math.min(4, Math.floor(idx)),
      tt = idx - b;
    act = Math.round(idx);
    const ent = ss(1.3, 2.15, s),
      out = ss(8.05, 8.8, s);
    ring.visible = work > .001;
    let M = tt;
    if (ent < 1) {
      showPair(0, 0);
      M = .5 + .5 * ent;
    } else if (out > 0) {
      showPair(5, 5);
      M = .5 * out;
    } else showPair(b, b + 1);
    setT('uM', M);
    setT('uG', ss(0, .7, ent) * (1 - ss(.35, 1, out)));
    setT('uA', work);
    const mxl = mouse.sx * vw / 2 / (L.cw / AR),
      myl = ((vh / 2 - L.cy) * -1 + mouse.sy * vh / 2) / (L.cw / AR);
    hz += ((mouse.on && Math.abs(mxl) < AR / 2 + .05 && Math.abs(myl) < .55 ? 1 : 0) - hz) * (1 - Math.exp(-dt * 7));
    TU.uH.value.set(mxl, myl, hz);
    ring.rotation.set(-mouse.sy * .05, mouse.sx * .085, 0);
    ring.position.y = L.y + Math.sin(now / 1900) * .02;
    play(ring.visible ? goal : -1);
    if (work > .5 && !busy(mv)) prep(act);
    setT('uWv', ripple(dt, Math.abs(pos0 - act) < .02 && ent >= 1 && out <= 0));
    // logo and name are one lockup: the name folds into the mark, the mark becomes the next logo, the next name opens out of it
    const off = Math.abs(idx - act),
      un = Math.max(ss(.03, .30, off), 1 - ss(1.72, 2.12, s), ss(8.05, 8.5, s)),
      lp = L.p[act],
      open1 = 1 - un,
      na = work * (1 - ss(.06, .24, off)) * ss(1.95, 2.15, s) * (1 - ss(8.05, 8.4, s));
    if (last !== act) {
      last = act;
      names.forEach((q, i) => {
        q.style.visibility = i === act && L.p[i].F ? 'visible' : 'hidden';
      });
      $('#line').innerHTML = `<b>0${act + 1} / 06</b> &nbsp;${P[act][1]}<br>${P[act][2]}`;
      $$('#ix button').forEach((q, i) => q.setAttribute('aria-current', i === act));
    }
    const bigH = Math.min(vh * .27, vw * .5),
      bx = box[act],
      bigS = Math.min(bigH / bx.h, vw * .5 / bx.w),
      mh = mix(bigS * bx.h, lp.mh, open1),
      mw = mh * bx.w / bx.h,
      nw = lp.nw * open1,
      gap = lp.gap * open1,
      rowW = L.st ? mw : mw + gap + nw,
      mx = vw / 2 - rowW / 2 + mw / 2,
      my = mix(vh * .215, lp.y, open1);
    {
      const q = names[act],
        hid = (1 - open1) * 100;
      q.style.opacity = ss(0, .12, open1) * work;
      q.style.clipPath = L.st ? `inset(-20% ${hid / 2}% -20% ${hid / 2}%)` : `inset(-20% ${hid}% -20% -2%)`;
      q.style.transform = L.st ? `translate3d(${(vw - lp.nw) / 2}px,${vh * .30}px,0) translateY(-50%)` : `translate3d(${mx + mw / 2 + gap}px,${my}px,0) translateY(-50%)`;
    }
    $('#row').style.opacity = na;
    $('#ix').style.opacity = work * ss(1.95, 2.15, s);
    $('#ix').style.pointerEvents = work > .5 ? 'auto' : 'none';
    $('#row').style.pointerEvents = na > .5 ? 'auto' : 'none';
    conEls.forEach(e => {
      e.style.visibility = con > 0 ? 'visible' : 'hidden';
      e.style.opacity = con;
    });
    $('.c3').style.translate = `0 ${(1 - con) * -4}vh`;
    // the sculpture at the centre
    if (b !== sb) {
      sb = b;
      setShapes(b, Math.min(5, b + 1));
    }
    PU.uMo.value = cl((idx - b - .20) / .60);
    const form = PU.uForm.value,
      sway = mix(.35, 1, un);
    PU.uSpin.value = mix(BASE[b], BASE[Math.min(5, b + 1)], ss(.2, .8, idx - b)) + (Math.sin(now / 2400) * .17 + mouse.sx * .4) * sway + (1 - ss(.9, 1.95, s)) * -1.6;
    PU.uTilt.value = TILT - mouse.sy * .18 * sway;
    const S = mh * upp(0) / bx.h;
    PU.uS.value = S;
    PU.uSet.value = PU.uAv.value = open1 * form;
    PU.uCard.value.set(0, 1 - 2 * L.cy / vh, L.cw / vw, L.cw / AR / vh);
    PU.uC.value.set((mx - vw / 2) * upp(0) - bx.x * S, CY - (my - vh / 2) * upp(0) - bx.y * S + Math.sin(now / 1700) * .03 * un, 0);
    holder.position.copy(PU.uC.value);
    holder.rotation.set(PU.uTilt.value, PU.uSpin.value, 0);
    holder.scale.setScalar(S);
    cores.forEach((c, i) => {
      const v = (1 - ss(.17, .30, Math.abs(idx - i))) * ss(.93, 1, form);
      c.u.a.value = v;
      c.visible = v > .01;
    });
    {
      const G = [[88, 112, 245], [210, 55, 44], [82, 130, 255], [128, 60, 240], [165, 50, 170], [237, 91, 45]],
        R0 = [210, 55, 44],
        t = ss(1.2, 1.9, s) * (1 - ss(8.8, 9.4, s)),
        A = G[b],
        B = G[Math.min(5, b + 1)],
        m = ss(.2, .8, idx - b),
        c = R0.map((v, i) => Math.round(mix(v, mix(A[i], B[i], m), t))),
        q = c.join();
      if (q !== lastG) {
        lastG = q;
        GU.gc.value.set(c[0] / 255, c[1] / 255, c[2] / 255);
        PU.uGl.value.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.LinearSRGBColorSpace);
      }
    }
    GU.pulse.value = Math.sin(Math.PI * tt);
    // figure and camera
    const pf = 1 - ss(.95, 1.8, s) * (1 - ss(9.4, 10, s));
    fig.rotation.set(0, 0, 0);
    fig.position.y = 0;
    cam.position.set(mouse.sx * .35 * dark * (1 - pf), .85 + (3.15 * fit - 3.15) * pf + mouse.sy * .18 * dark * (1 - pf), dist - ss(.4, 1, s) * (1 - ss(1.2, 2, s)) * 1.6);
    cam.lookAt(0, .85 + (3.15 * fit - 3.15) * pf, 0);
    ray.setFromCamera(new THREE.Vector2(mouse.x, mouse.y), cam);
    const hit = mouse.on && s < .3 && window.matchMedia('(hover:hover)').matches ? ray.intersectObject(flat)[0] : null;
    if (body.visible) reveal(hit ? hit.uv : now < rv.tap ? rv.uv : null, dt);
    root.style.cursor = over() ? 'pointer' : '';
    deckFrame(now, dt);
    cityFrame(now, dt);
    procFrame(now, dt);
    finFrame(now, dt);
    railFrame(now, dt);
    workFrame();
    introFrame(now, dt);
    films();
    draw9Ahead(now);
    ren.render(scene, cam);
  }
  // ===== one gesture, one step =====
  // Every stage has fixed stops. A flick of any size, a wheel notch, a swipe or a key moves exactly one stop; only reading areas scroll freely.
  const stopOf = i => (3.22 + i * 1.05) * vh,
    MID = 11.37,
    END = 12.9;
  // glides from wherever it is, at whatever speed it has, to a full stop
  function glide(o, to, dt) {
    if (o.to !== to) {
      const h = Math.abs(to - o.pos);
      o.to = to;
      o.p0 = o.pos;
      o.v0 = Math.abs(o.vel) < .05 ? Math.sign(to - o.pos) * .4 : o.vel;
      o.t = 0;
      o.T = h < .01 ? .3 : Math.min(2.6, 1.15 + .40 * h);
    }
    if (o.t < o.T) {
      o.t = Math.min(o.T, o.t + dt);
      const T = o.T,
        t = o.t,
        h = to - o.p0,
        v = o.v0,
        c3 = (20 * h - 12 * v * T) / (2 * T ** 3),
        c4 = (-30 * h + 16 * v * T) / (2 * T ** 4),
        c5 = (12 * h - 6 * v * T) / (2 * T ** 5);
      o.pos = o.p0 + v * t + c3 * t ** 3 + c4 * t ** 4 + c5 * t ** 5;
      o.vel = v + 3 * c3 * t * t + 4 * c4 * t ** 3 + 5 * c5 * t ** 4;
      if (t >= T) {
        o.pos = to;
        o.vel = 0;
      }
    }
    return o.pos;
  }
  const busy = o => o.t < o.T * .74;
  const SC = {
    a: null,
    tgt: null,
    last: 0,
    peak: 0,
    avg: 0,
    mute: false,
    acc: 0,
    dir: 0,
    until: 0
  };
  const zone = () => {
    if (!CS.on) return null;
    const a = (CS.n + 1.35) * vh,
      b = a + CS.ph;
    return {
      a: a + 112,
      b: b - vh,
      end: b + 115
    };
  };
  const goTo = (y, d) => {
    SC.tgt = null;
    SC.a = {
      a: window.scrollY,
      b: y,
      t: 0,
      d
    };
  };
  const jump = y => {
    SC.tgt = null;
    SC.a = null;
    window.scrollTo(0, y);
  };
  const locked = () => B7.go || B7.drag || !!SC.a || (CS.on ? !!CS.tw || busy(CS.mv) : busy(mv)) || performance.now() < SC.until;
  function step(dir) {
    if (locked()) return false;
    const ok = move(dir);
    if (ok) SC.until = Math.max(SC.until, performance.now() + (SC.a ? 120 : 1050));
    return ok;
  }
  function move(dir) {
    const y = window.scrollY;
    if (CS.on) {
      const z = zone(),
        n = CS.n;
      if (y >= z.a - 2) {
        if (dir < 0) {
          SC.until = performance.now() + 300;
          goTo(n * vh, 1.25);
        } else goTo(z.end, 1.7);
        return true;
      }
      const k = Math.round(y / vh) + dir;
      if (k < 0) return false;
      if (k > n) goTo(z.a, 1.35);else {
        jump(k * vh);
        CS.goal = k;
      }
      return true;
    }
    const st = [0, DS * vh, ...P.map((_, i) => stopOf(i)), JS * vh, MID * vh, END * vh];
    let k = 0;
    st.forEach((v, i) => {
      if (Math.abs(v - y) < Math.abs(st[k] - y)) k = i;
    });
    const j = k + dir;
    if (j < 0 || j >= st.length) return false;
    if (j >= 2 && j <= 7 && k >= 2 && k <= 7) {
      jump(st[j]);
      goal = j - 2;
    } else goTo(st[j], k === 0 || j === 0 ? dir > 0 ? 2.1 : 1.9 : j === 1 || k === 1 ? dir > 0 ? 3.1 : 2.3 : j === 10 || k === 10 ? 2.1 : j === 8 || k === 8 ? dir > 0 ? 2.2 : 1.9 : 1.7);
    return true;
  }
  const inFree = () => {
    const z = zone();
    return z && window.scrollY >= z.a - 2 && window.scrollY <= z.b + 2 && !SC.a ? z : null;
  };
  function push(d, fresh) {
    const z = inFree();
    if (!z) return fresh && step(Math.sign(d));
    const t = SC.tgt === null ? window.scrollY : SC.tgt;
    if (fresh && (d > 0 ? window.scrollY >= z.b - 3 : window.scrollY <= z.a + 3)) return step(Math.sign(d));
    SC.tgt = cl(t + d, z.a, z.b);
    return true;
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    e.preventDefault();
    if ((DK.on || J9.on || K9.on) && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
      K9.on ? K9.side(e) : J9.on ? J9.side(e) : side(e);
      return;
    }
    const u = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? vh : 1,
      d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : 0) * u;
    if (!d) return;
    const t = performance.now(),
      m = Math.abs(d),
      g = t - SC.last;
    SC.last = t;
    // a new gesture is a pause, a change of direction, a sudden push, or a hand still pushing as hard as before. Fading momentum is none of these.
    const turn = Math.sign(d) !== SC.dir && m > 4,
      again = g > 170 || turn;
    if (again) {
      SC.peak = 0;
      SC.acc = 0;
      SC.avg = 0;
      SC.dir = Math.sign(d);
      SC.mute = false;
    }
    const surge = m > SC.avg * 1.9 + 10 && SC.avg > 0,
      held = m >= 40 && m > SC.peak * .72;
    SC.peak = Math.max(SC.peak * .995, m);
    SC.avg += (m - SC.avg) * .3;
    SC.acc += m;
    if (locked()) {
      SC.mute = true;
      return;
    }
    if (SC.mute) {
      if (!(surge || held)) return;
      SC.mute = false;
      SC.acc = m;
    }
    if (inFree()) {
      if (push(d, (again || surge) && true) && SC.a) {
        SC.mute = true;
      }
    } else if (SC.acc >= 6 && step(Math.sign(d))) SC.mute = true;
  }, {
    passive: false
  });
  let tc = null;
  addEventListener('touchstart', e => {
    tc = e.touches.length === 1 ? {
      y: e.touches[0].clientY,
      s: window.scrollY,
      l: e.touches[0].clientY,
      t: performance.now(),
      v: 0,
      used: false,
      z: inFree()
    } : null;
  }, {
    passive: true
  });
  addEventListener('touchmove', e => {
    if (!tc || e.touches.length > 1) return;
    e.preventDefault();
    if (DK.drag || J9.drag) {
      tc.used = true;
      return;
    }
    const y = e.touches[0].clientY,
      t = performance.now(),
      d = tc.y - y;
    tc.v = mix(tc.v, (tc.l - y) / Math.max(8, t - tc.t), .4);
    tc.l = y;
    tc.t = t;
    if (tc.used) return;
    if (tc.z && !SC.a) {
      const w = tc.s + d;
      if (w > tc.z.b + 46 && tc.s >= tc.z.b - 3 || w < tc.z.a - 46 && tc.s <= tc.z.a + 3) {
        tc.used = true;
        step(Math.sign(d));
        return;
      }
      SC.tgt = cl(w, tc.z.a, tc.z.b);
      SC.direct = true;
    } else if (Math.abs(d) > 34 && step(Math.sign(d))) tc.used = true;
  }, {
    passive: false
  });
  addEventListener('touchend', () => {
    if (tc && tc.z && !tc.used && SC.tgt !== null) SC.tgt = cl(SC.tgt + tc.v * 300, tc.z.a, tc.z.b);
    SC.direct = false;
    tc = null;
  }, {
    passive: true
  });
  addEventListener('keydown', e => {
    const on = document.activeElement;
    if (on && on.tagName === 'INPUT' && !/Page/.test(e.key)) return;
    const bt = on && /BUTTON|A/.test(on.tagName);
    const d = {
      ArrowDown: 1,
      PageDown: 1,
      ArrowUp: -1,
      PageUp: -1,
      ' ': e.shiftKey ? -1 : 1
    }[e.key];
    if (!d || e.metaKey || e.altKey || e.key === ' ' && bt) return;
    e.preventDefault();
    push(d * (/Arrow/.test(e.key) ? vh * .22 : vh * .8), !e.repeat || !inFree());
  });
  function scroller(dt) {
    if (SC.a) {
      const a = SC.a;
      a.t = Math.min(1, a.t + dt / a.d);
      window.scrollTo(0, mix(a.a, a.b, .5 - .5 * Math.cos(Math.PI * a.t)));
      if (a.t >= 1) {
        SC.a = null;
        SC.until = performance.now() + 60;
      }
    } else if (SC.tgt !== null) {
      const y = window.scrollY,
        k = 1 - Math.exp(-dt * (SC.direct ? 28 : 9)),
        n = y + (SC.tgt - y) * k;
      if (Math.abs(SC.tgt - y) < .6) {
        window.scrollTo(0, SC.tgt);
        SC.tgt = null;
      } else window.scrollTo(0, Math.abs(n - y) < 1 ? y + Math.sign(SC.tgt - y) : n);
    }
  }
  // ===== even video pacing =====
  // Only the parts of a recording where something happens are shown. Each cut, and each loop, hides under a ripple of the tiles.
  const SEG = [null, null, [[0, 7.4], [8, 12.2], [19.7, 22.6], [23.9, 26.6]], [[.3, 4.7], [6.8, 9.4], [10.2, 13.4], [14.8, 19.3], [27.6, 29.7]], [[.2, 8.6], [13.5, 19.4]], [[4.3, 9.3], [10.4, 13.2], [20, 23], [25.6, 28.4]]];
  const rip = {
    k: 0,
    t: -1
  };
  function ripple(dt, calm) {
    const i = nowPlaying;
    if (i < 0) {
      rip.t = -1;
      return 0;
    }
    const v = scr[i].v,
      g = SEG[i] || [[.05, (isFinite(v.duration) && v.duration ? v.duration : 14.95) - .12]];
    if (rip.i !== i) {
      rip.i = i;
      rip.k = 0;
      rip.t = -1;
    }
    if (rip.t < 0) {
      if (v.currentTime > g[rip.k][1] - .42 || v.ended) rip.t = 0;else return 0;
    }
    const was = rip.t;
    rip.t += dt;
    if (was < .45 && rip.t >= .45) {
      rip.k = (rip.k + 1) % g.length;
      v.currentTime = g[rip.k][0];
    }
    if (rip.t >= 1.05) {
      rip.t = -1;
      return 0;
    }
    return calm ? .40 * Math.sin(Math.PI * rip.t / 1.05) ** 2 : 0;
  }
  // ===== case study =====
  // The same tiles carry the whole case: they lift off, swing into the opening, then rebuild as every screen in turn.
  const CS = {
    on: false,
    i: 0,
    n: 0,
    pos: 0,
    soft: 0,
    vel: 0,
    goal: 0,
    tw: null,
    q: 0,
    st: [],
    set: [],
    hold: -1,
    sc: 0,
    mv: {
      pos: 0,
      vel: 0,
      to: 0,
      t: 1,
      T: 1
    }
  };
  const nxt = i => Math.min(5, i + 1);
  const cx = $('#cx'),
    paper = $('#paper'),
    up = [],
    esc = t => t.replace(/&/g, '&amp;'),
    io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const keepScroll = window.history.scrollRestoration;
  window.history.scrollRestoration = 'manual';
  const WORKPOSE = {
    o: [0, 0, 0, 1],
    r: [0, 0, 0, 1],
    f: [-.52, 1]
  };
  // pictures are fetched while the visitor is still looking at the project, and sent to the graphics card one per frame
  function prep(i) {
    if (CS.set[i]) return;
    const c = CASES[i];
    CS.set[i] = c.ch.map(h => {
      if (!h.src) return {
        get tex() {
          return scr[i].tex;
        },
        get asp() {
          return scr[i].asp;
        },
        cr: scr[i].cr,
        ready: true
      };
      const o = {
        tex: null,
        asp: 1,
        cr: new THREE.Vector4(...(h.crop ? APP : FULL)),
        ready: false
      };
      load(h.src).then(async g => {
        try {
          await g.decode();
        } catch (e) {}
        const t = new THREE.Texture(g);
        t.colorSpace = THREE.NoColorSpace;
        t.anisotropy = 8;
        t.generateMipmaps = true;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.needsUpdate = true;
        o.tex = t;
        o.asp = g.width / g.height;
        up.push(o);
      });
      return o;
    });
  }
  const pump = () => {
    const o = up.shift();
    if (o) {
      ren.initTexture(o.tex);
      o.ready = true;
    }
  };
  const pose = (px, py, w, h1, yaw, pitch, loose, mir) => {
    const u = L.cw / AR,
      k = h1 ? w / (u * AR) : w / L.cw,
      o = [(px - vw / 2) / u, (L.cy - py) / u, 0, k];
    return {
      o,
      r: [yaw, pitch, h1, loose],
      f: [o[1] - (h1 ? AR / 2 : .5) * k - .02, mir]
    };
  };
  function poses() {
    const c = CASES[CS.i],
      A = vw / vh,
      st = L.st,
      sq = A < 1.15;
    const a = [st ? pose(vw * .56, vh * .335, vw * 1.12, 0, -.34, .05, 1, 0) : pose(vw * (sq ? .76 : .715), vh * (sq ? .515 : .43), vw * (sq ? .86 : .64), 0, -.44, .05, 1, .0)];
    c.ch.forEach((h, i) => {
      const right = i % 2 === 0,
        sg = right ? 1 : -1;
      let q;
      if (st) q = h.h ? pose(vw * .5, vh * .365, vh * .54, 1, -.24 * sg, .02, 0, .5) : pose(vw * .5, vh * .34, vw * .9, 0, -.16 * sg, .02, 1, .8);else if (h.h) {
        const close = i % 3 === 2;
        q = close ? pose(vw * (.5 + .21 * sg), vh * .80, Math.min(vh * 1.34, vw * 1.5), 1, -.20 * sg, -.05, 0, 0) : pose(vw * (.5 + .21 * sg), vh * .485, Math.min(vh * .78, vw * .86), 1, -.38 * sg, .03, 0, .7);
      } else q = pose(vw * (.5 + (sq ? .20 : .215) * sg), vh * .47, vw * (sq ? .52 : .50), 0, -.30 * sg, .03, .7, 1);
      q.right = right;
      a.push(q);
    });
    a.push(WORKPOSE);
    CS.st = a;
  }
  const texOf = j => {
    if (j <= 0) return scr[CS.i];
    if (j > CS.n) return scr[nxt(CS.i)];
    const t = CS.set[CS.i][j - 1];
    return t.ready ? t : scr[CS.i];
  };
  const V4 = (u, a) => TU[u].value.set(...a);
  function put2(a, b, A, B, M) {
    setT('mA', a.tex);
    setT('cA', a.cr);
    setT('aA', a.asp);
    setT('mB', b.tex);
    setT('cB', b.cr);
    setT('aB', b.asp);
    V4('oA', A.o);
    V4('rA', A.r);
    V4('fA', A.f);
    V4('oB', B.o);
    V4('rB', B.r);
    V4('fB', B.f);
    setT('uM', M);
    ta = tb = -1;
  }
  const mixP = (a, b, t) => ({
    o: a.o.map((v, i) => mix(v, b.o[i], t)),
    r: a.r.map((v, i) => mix(v, b.r[i], t)),
    f: a.f.map((v, i) => mix(v, b.f[i], t))
  });
  const words = t => t.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  function dom() {
    const c = CASES[CS.i],
      p = P[CS.i],
      n = c.ch.length,
      stack = c.tech && c.tech.join() !== c.plat.split(', ').join() ? c.tech : null;
    cx.innerHTML = `<div class="co ${CS.i === 1 ? 'nologo' : ''}"><div class="ci"><p class="s">${esc(c.tag)}</p><p class="b">${esc(c.lede)}</p><dl class="m"><div><dt>Role</dt><dd>${esc(c.role)}</dd></div><div><dt>Platforms</dt><dd>${c.plat}</dd></div></dl></div><h1 class="d"><span class="w"><span>${CS.i === 1 ? '<i class="sr">DoMore</i>' : p[0]}</span></span></h1><p class="m cs">Scroll to explore ↓</p></div>
 ${c.ch.map((h, i) => `<div class="cc ${CS.st[i + 1].right ? 'l' : 'r'} ${h.h ? '' : 'web'}"><p class="m"><b>0${i + 1} / 0${n}</b> &nbsp;${esc(h.k)}</p><h2 class="d">${words(h.t)}</h2><p class="b">${esc(h.x)}</p></div>`).join('')}
 <div class="cp">${c.ch.map((h, i) => `<button aria-label="${esc(h.k)}"></button>`).join('')}</div>`;
    {
      const lp = L.p[CS.i];
      if (lp.F) cx.querySelector('h1').style.setProperty('--fs', Math.min((vw - 2 * Math.min(40, Math.max(16, vw * .028))) / (lp.nw / lp.F), vh * .34) + 'px');
    }
    cx.querySelectorAll('.cp button').forEach((q, i) => q.onclick = () => {
      if (!CS.tw) {
        jump((i + 1) * vh);
        CS.goal = i + 1;
      }
    });
    // ragged tile edge where the dark stage meets paper
    let e = '';
    const nx2 = Math.ceil(vw / 22);
    for (let x = 0; x < nx2; x++) for (let y = 0; y < 5; y++) if (Math.random() < [.10, .24, .45, .70, .90][y]) e += `<rect x="${x * 22}" y="${y * 22}" width="22.5" height="22.5"/>`;
    const phones = c.ch.filter(h => h.h && h.src);
    paper.innerHTML = `<svg class="edge" width="${nx2 * 22}" height="110" aria-hidden="true">${e}</svg>
 ${phones.length ? `<div class="strip"><p class="m">Screens</p><div class="track">${phones.map(h => `<figure><img src="${h.src}" alt="${esc(h.t)}"><figcaption class="m">${esc(h.k)}</figcaption></figure>`).join('')}</div></div>` : ''}
 ${c.hard ? `<div class="hard"><h2 class="d">The <span class="s">hard</span> parts</h2><ol>${c.hard.map((h, i) => `<li><span class="s">${i + 1}</span><p>${esc(h)}</p></li>`).join('')}</ol></div>` : ''}
 ${c.out ? `<div class="outc"><p class="m">Outcome</p><p class="bigp">${esc(c.out)}</p></div>` : ''}
 <div class="facts">${stack ? `<div class="stk"><p class="m">Built with</p><p class="d">${stack.map(t => `<span>${esc(t)}</span>`).join(' <i>/</i> ')}</p></div>` : ''}<div class="lk"><p class="m">See it live</p>${c.links.map(([t, h]) => `<a class="d" href="${h}" target="_blank" rel="noopener"><span>${t}</span><span class="ar">↗</span></a>`).join('')}</div></div>
 <svg class="edge bot" width="${nx2 * 22}" height="110" aria-hidden="true">${e}</svg>`;
    $('#cof').textContent = `Case study 0${CS.i + 1} / 06`;
    const lv = $('#live');
    lv.textContent = c.links[0][0] + ' ↗';
    lv.href = c.links[0][1];
  }
  function measure() {
    CS.n = CASES[CS.i].ch.length;
    poses();
    paper.style.top = (CS.n + 1.35) * vh + 'px';
    CS.ph = paper.offsetHeight;
    root.style.height = (CS.n + 1.35) * vh + CS.ph + vh + 115 + 'px';
  }
  function enter(i) {
    prep(i);
    if (!CS.on) CS.home = window.scrollY;
    CS.on = true;
    CS.i = i;
    onCase(CASES[i].slug);
    CS.n = CASES[i].ch.length;
    root.classList.add('case');
    root.classList.remove('in');
    poses();
    dom();
    measure();
    jump(0);
    CS.mv = {
      pos: 0,
      vel: 0,
      to: 0,
      t: 1,
      T: 1
    };
    CS.pos = CS.goal = CS.sc = 0;
    CS.q = 0;
    CS.cover = false;
    CS.tw = {
      k: 'in',
      t: 0,
      d: 1.55
    };
    CS.cap = -2;
    act = i;
    $('#row').style.opacity = 0;
    $('#row').style.pointerEvents = 'none';
    $('#ix').style.opacity = 0;
    $('#ix').style.pointerEvents = 'none';
    if (caseAt() !== i) pushUrl('/project/' + CASES[i].slug + window.location.search, {
      c: i
    });
    setShapes(i, i);
    sb = -1;
    root.style.cursor = '';
  }
  function leave() {
    if (!CS.on || CS.tw && CS.tw.k === 'out') return;
    const j = Math.round(CS.pos),
      a = {
        t: texOf(j),
        p: CS.st[Math.min(j, CS.n + 1)]
      };
    root.classList.remove('in');
    root.classList.add('out');
    CS.tw = {
      k: 'out',
      t: 0,
      d: j === 0 ? 1.2 : 1.5,
      a,
      j
    };
    CS.cover = false;
    cx.innerHTML = '';
    paper.innerHTML = '';
    root.style.height = '';
    {
      const y = stopOf(CS.i);
      jump(y);
      requestAnimationFrame(() => window.scrollTo(0, y));
      sr = y / vh;
      s = vOf(sr);
    }
    goal = CS.i;
    home(CS.i);
    setShapes(CS.i, CS.i);
    if (caseAt() >= 0) pushUrl('/' + window.location.search);
  }
  addEventListener('popstate', () => {
    const k = caseAt();
    if (k < 0) leave();else if (!CS.on || CS.i !== k) enter(k);
  });
  $('#back').onclick = leave;
  $('nav .d').onclick = () => CS.on && leave();
  const ro = new ResizeObserver(() => {
    if (CS.on && !(CS.tw && CS.tw.k === 'out') && paper.offsetHeight !== CS.ph) measure();
  });
  ro.observe(paper);
  addEventListener('resize', () => {
    if (CS.on) {
      dom();
      measure();
      CS.cap = -2;
    }
  });
  // the approved logo + name lockup, reused for arriving, leaving and the next project
  function lock(i, op, al) {
    const lp = L.p[i],
      bx = box[i],
      mh = lp.mh,
      mw = mh * bx.w / bx.h,
      nw = lp.nw,
      gap = lp.gap,
      row = L.st ? mw : mw + gap + nw,
      mx = vw / 2 - row / 2 + mw / 2;
    names.forEach((q, j) => q.style.visibility = j === i && lp.F && al > .01 ? 'visible' : 'hidden');
    const q = names[i],
      hid = (1 - op) * 100;
    q.style.opacity = al;
    q.style.clipPath = L.st ? `inset(-20% ${hid / 2}% -20% ${hid / 2}%)` : `inset(-20% ${hid}% -20% -2%)`;
    q.style.transform = L.st ? `translate3d(${(vw - nw) / 2}px,${vh * .30}px,0) translateY(-50%)` : `translate3d(${mx + mw / 2 + gap}px,${lp.y}px,0) translateY(-50%)`;
    return [mx, lp.y, mh];
  }
  function mark(i, x, y, h, form, solid, now) {
    const bx = box[i],
      S = h * upp(0) / bx.h;
    PU.uS.value = S;
    PU.uMo.value = 0;
    PU.uSpin.value = BASE[i] + Math.sin(now / 2400) * .06 + mouse.sx * .14;
    PU.uTilt.value = TILT - mouse.sy * .06;
    PU.uC.value.set((x - vw / 2) * upp(0) - bx.x * S, CY - (y - vh / 2) * upp(0) - bx.y * S, 0);
    PU.uForm.value = form;
    PU.uSet.value = solid;
    holder.position.copy(PU.uC.value);
    holder.rotation.set(PU.uTilt.value, PU.uSpin.value, 0);
    holder.scale.setScalar(S);
    cores.forEach((c, j) => {
      const v = j === i ? ss(.6, 1, solid) : 0;
      c.u.a.value = v;
      c.visible = v > .01;
    });
  }
  const GC = [[88, 112, 245], [210, 55, 44], [82, 130, 255], [128, 60, 240], [165, 50, 170], [237, 91, 45]];
  let gcv = null;
  const home = i => {
    mv.pos = mv.to = i;
    mv.vel = 0;
    mv.t = mv.T = 1;
    pos0 = i;
  };
  function back(i) {
    CS.on = false;
    onCase(null);
    CS.tw = null;
    root.classList.remove('case', 'out', 'in');
    act = i;
    last = -1;
    V4('oA', WORKPOSE.o);
    V4('oB', WORKPOSE.o);
    V4('rA', WORKPOSE.r);
    V4('rB', WORKPOSE.r);
    V4('fA', WORKPOSE.f);
    V4('fB', WORKPOSE.f);
    sb = -1;
    ta = tb = -1;
    gcv = null;
    lastG = '';
    PU.uB.value = 0;
  }
  // the end of a case is the work section itself, already resting on the next project
  function finish(i) {
    cx.innerHTML = '';
    paper.innerHTML = '';
    root.style.height = '';
    const y = stopOf(i);
    back(i);
    jump(y);
    requestAnimationFrame(() => {
      if (!CS.on) window.scrollTo(0, y);
    });
    sr = y / vh;
    s = vOf(sr);
    goal = i;
    home(i);
    $('nav').classList.remove('pp');
    if (caseAt() >= 0) pushUrl('/' + window.location.search);
  }
  function caseFrame(now, dt) {
    pump();
    const i = CS.i,
      ni = nxt(i),
      n = CS.n,
      e3 = k => 1 - Math.exp(-dt * k);
    dg.visible = false;
    PU.uOw.value = 0;
    PU.uFc.value = 0;
    PU.uEd.value = 9;
    PU.uEi.value = 0;
    jg.visible = wg.visible = qg.visible = fg5.visible = false;
    J9.on = K9.on = F5.on = false;
    PU.uMx.value = 0;
    DK.on = false;
    pts.visible = true;
    body.visible = hair.visible = false;
    GU.o.value = 1;
    glow.visible = true;
    U.uDark.value = 1;
    U.uDis.value = 1;
    PU.uB.value = 1;
    PU.uDust.value = 1;
    PU.uCard.value.set(9, 9, 0, 0);
    PU.uAv.value = 0;
    ring.visible = true;
    ring.rotation.set(-mouse.sy * .05, mouse.sx * .085, 0);
    ring.position.y = L.y + Math.sin(now / 1900) * .02;
    setT('uG', 1);
    setT('uA', 1);
    setT('uWv', 0);
    phone.visible = false;
    cam.position.set(mouse.sx * .35, CY + mouse.sy * .18, dist);
    cam.lookAt(0, CY, 0);
    let want = GC[i];
    if (CS.tw) {
      const w = CS.tw;
      w.t = Math.min(1, w.t + dt / w.d);
      const e = io(w.t);
      if (w.k === 'in') {
        const P1 = mixP(WORKPOSE, CS.st[0], e),
          h = Math.sin(Math.PI * e);
        P1.o[3] *= 1 + h * .10;
        P1.o[2] -= h * .18;
        P1.f[1] *= 1 - ss(0, .4, e);
        setT('uWv', h * .62);
        put2(texOf(0), texOf(0), P1, P1, 0);
        const lk = lock(i, 1 - ss(0, .34, w.t), 1 - ss(.2, .36, w.t)),
          hm = homeMark(i),
          t2 = io(cl((w.t - .12) / .8));
        mark(i, mix(lk[0], hm[0], t2), mix(lk[1], hm[1], t2) - Math.sin(Math.PI * t2) * vh * .03, mix(lk[2], hm[2], t2), 1, 1, now);
        PU.uA.value = 1;
        if (w.t > .52) root.classList.add('in');
        if (w.t >= 1) {
          CS.tw = null;
          names.forEach(q => q.style.visibility = 'hidden');
        }
      } else {
        const T = texOf(0),
          glide = w.j === 0;
        if (glide) {
          const P1 = mixP(w.a.p, WORKPOSE, e),
            h = Math.sin(Math.PI * e);
          P1.o[3] *= 1 + h * .08;
          P1.o[2] -= h * .18;
          P1.f[1] = ss(.6, 1, e);
          setT('uWv', h * .6);
          put2(T, T, P1, P1, 0);
        } else put2(w.a.t, T, w.a.p, WORKPOSE, w.t < 1 ? e : 1);
        const al = ss(.5, .95, w.t),
          lk = lock(i, ss(.55, 1, w.t), al),
          hm = homeMark(i);
        if (glide) {
          const t2 = io(cl(w.t / .85));
          mark(i, mix(hm[0], lk[0], t2), mix(hm[1], lk[1], t2), mix(hm[2], lk[2], t2), 1, 1, now);
          PU.uA.value = 1;
        } else {
          const fo = ss(.15, .85, w.t);
          mark(i, lk[0], lk[1], lk[2], fo, ss(.8, 1, w.t), now);
          PU.uA.value = ss(.05, .3, w.t);
        }
        if (w.t >= 1) {
          back(i);
          return;
        }
      }
      play(i);
    } else {
      const pTop = (n + 1.35) * vh,
        pBot = pTop + CS.ph,
        y = window.scrollY;
      CS.sc += (y / vh - CS.sc) * e3(7);
      CS.q = cl((y - (pBot - vh)) / (vh + 115));
      // Rounding, above all in a zoomed browser, can leave the page a pixel or two short of its own end: near enough is the end.
      const last = pBot + 115 - 4;
      if (y >= last && !SC.a && CS.hold < 0) {
        finish(ni);
        return;
      }
      // never rest halfway between two projects
      CS.idle = y > pBot - vh + 6 && !SC.a && SC.tgt === null ? (CS.idle || 0) + dt : 0;
      if (CS.idle > .5) {
        CS.idle = 0;
        goTo(zone().end, .9);
      }
      CS.cover = y >= pTop + 110 && y <= pBot - vh - 110;
      const past = y > (pTop + pBot - vh) / 2;
      if (past) {
        CS.goal = n + 1;
        CS.pos = n + 1;
      } else {
        if (CS.pos > n + .5) {
          CS.pos = n;
          CS.goal = n;
          CS.mv = {
            pos: n,
            vel: 0,
            to: n,
            t: 1,
            T: 1
          };
        }
        const f = cl(y / vh, 0, n);
        if (CS.goal > n || Math.abs(f - CS.goal) > .56) CS.goal = Math.round(f);
        CS.pos = glide(CS.mv, CS.goal, dt);
      }
      if (CS.hold >= 0) CS.pos = CS.mv.pos = CS.hold;
      const ps = cl(CS.pos, 0, n + 1),
        b = Math.min(past ? n + 1 : n, Math.floor(ps)),
        t = ps - b,
        b2 = Math.min(n + 1, b + 1),
        near = Math.round(ps);
      // each device keeps turning gently with the scroll
      const live = j => {
        const o = CS.st[j];
        if (j > n) return o;
        const d = cl(CS.sc - j, -1, 1);
        return {
          o: o.o,
          r: [o.r[0] - d * .16 + Math.sin(now / 2600 + j) * .018, o.r[1] + Math.sin(now / 3100 + j) * .012, o.r[2], o.r[3]],
          f: o.f
        };
      };
      const Pa = live(b),
        Pb = past ? Pa : live(Math.min(n, b2));
      put2(texOf(b), past ? texOf(b) : texOf(Math.min(n, b2)), Pa, Pb, past || b >= n && t <= 0 ? 0 : t);
      const N0 = near === b ? Pa : Pb,
        off = Math.abs(ps - near);
      if (N0.r[2] > .5) {
        const a = 1 - ss(.03, .13, off);
        phone.visible = a > .01;
        FU.a.value = a;
        phone.position.set(N0.o[0], N0.o[1], N0.o[2]);
        phone.rotation.set(N0.r[1], N0.r[0], 0);
        phone.scale.setScalar(N0.o[3] * (1 + (1 - a) * .10));
      }
      {
        const u = L.cw / AR,
          k = N0.o[3] * u,
          ph = N0.r[2] > .5,
          cy = Math.cos(N0.r[0]);
        PU.uAv.value = 1 - ss(.03, .16, off);
        PU.uCard.value.set(N0.o[0] * u / (vw / 2), 1 - 2 * (L.cy - N0.o[1] * u) / vh, (ph ? 1.09 : AR) * k * cy * 1.04 / vw, (ph ? AR + .09 : 1) * k * 1.05 / vh);
      }
      const u = L.cw / AR,
        mxl = mouse.sx * vw / 2 / u,
        myl = ((vh / 2 - L.cy) * -1 + mouse.sy * vh / 2) / u,
        gx = (mxl - N0.o[0]) / N0.o[3],
        gy = (myl - N0.o[1]) / N0.o[3],
        W2 = N0.r[2] > .5 ? .5 : AR / 2,
        H2 = N0.r[2] > .5 ? AR / 2 : .5;
      hz += ((mouse.on && Math.abs(gx) < W2 && Math.abs(gy) < H2 ? .55 : 0) - hz) * e3(7);
      TU.uH.value.set(gx, gy, hz);
      if (past) {
        const f = ss(.35, .95, CS.q),
          lk = lock(ni, ss(.55, 1, CS.q), ss(.5, .8, CS.q));
        setShapes2(ni);
        mark(ni, lk[0], lk[1], lk[2], f, ss(.85, 1, CS.q), now);
        PU.uA.value = ss(.2, .5, CS.q);
        want = GC[ni];
        $('#line').innerHTML !== CS.nl && ($('#line').innerHTML = CS.nl = `<b>0${ni + 1} / 06</b> &nbsp;${P[ni][1]}<br>${P[ni][2]}`);
        $('#row').style.opacity = ss(.8, 1, CS.q);
        $('#row').style.pointerEvents = 'none';
      } else {
        names.forEach(q => q.style.visibility = 'hidden');
        $('#row').style.opacity = 0;
        $('#row').style.pointerEvents = 'none';
        setShapes2(i);
        const hm = homeMark(i);
        mark(i, hm[0], hm[1], hm[2], 1 - ss(.10, .60, ps), 1 - ss(.02, .16, ps), now);
        PU.uA.value = 1 - ss(.25, .7, ps);
      }
      const cap = past ? -1 : CS.goal;
      if (cap !== CS.cap) {
        CS.cap = cap;
        cx.querySelector('.co').classList.toggle('on', cap === 0);
        cx.querySelectorAll('.cc').forEach((q, j) => {
          q.classList.toggle('on', j + 1 === cap);
          q.classList.toggle('pre', j + 1 > cap);
        });
        {
          const q = cx.querySelector('.cp');
          q.classList.toggle('on', cap > 0);
          if (cap > 0) {
            q.classList.toggle('r', !CS.st[cap].right);
            q.classList.toggle('web', !CASES[i].ch[cap - 1].h);
          }
        }
        cx.querySelectorAll('.cp button').forEach((q, j) => q.setAttribute('aria-current', j + 1 === cap));
      }
      const tr = paper.querySelector('.track');
      if (tr && y > pTop - vh && y < pBot) {
        const b0 = tr.parentNode.getBoundingClientRect(),
          k = cl((vh - b0.top) / (vh + b0.height));
        tr.style.transform = `translate3d(${-k * Math.max(0, tr.scrollWidth - vw + 80)}px,0,0)`;
      }
      play(CS.cover ? -1 : past ? ni : ps < .9 || !CASES[i].ch[Math.max(0, near - 1)].src ? i : -1);
      if (CS.q > .5) prep(ni);
      setT('uWv', ripple(dt, off < .02));
    }
    gcv = gcv ? gcv.map((v, k) => v + (want[k] - v) * e3(5)) : want.slice();
    GU.gc.value.set(gcv[0] / 255, gcv[1] / 255, gcv[2] / 255);
    PU.uGl.value.setRGB(gcv[0] / 255, gcv[1] / 255, gcv[2] / 255, THREE.LinearSRGBColorSpace);
    GU.pulse.value = 0;
    {
      const u = paperUnderNav();
      $('nav').classList.toggle('dk', !u);
      $('nav').classList.toggle('pp', u);
    }
    root.style.cursor = over() ? 'pointer' : '';
  }
  const paperUnderNav = () => {
    const y = window.scrollY,
      t = (CS.n + 1.35) * vh;
    return !CS.tw && y > t + 70 && y < t + CS.ph - 60;
  };
  let s2 = -1;
  const setShapes2 = i => {
    if (s2 !== i || sb !== -1) {
      s2 = i;
      sb = -1;
      setShapes(i, i);
    }
  };
  const homeMark = i => {
    const g = Math.min(40, Math.max(16, vw * .028)),
      bx = box[i],
      asp = bx.w / bx.h;
    if (i === 1 && !L.st) {
      const h = Math.min(vh * (L.st ? .20 : .40), vw * .42 / asp);
      return [g + h * asp / 2, vh * (L.st ? .70 : .93) - h / 2 - (L.st ? 0 : 0), h];
    }
    const h = Math.min(vh * (L.st ? i === 1 ? .105 : .075 : .135), vw * .3 / asp);
    return [g + h * asp / 2, vh * (L.st ? .125 : .115) + h / 2, h];
  };

  // ===== how I think: one line, one idea =====
  // The dust of the hero photo draws a single wire and six things that stand on it. A rough stone, polished by the first of them, runs the line as a red bead and sets each one working.
  // Everything here is a pure function of one clock, DK.T, so the story can play, be dragged back and forth, or jump.
  const STOPS = [{
      t: 'How I *think*',
      x: 'What I build comes next. This is how I build it: six ideas, one line. Watch it run, drag it yourself, or pick a stop.',
      T: 0
    }, {
      t: 'Ship, *then* polish',
      x: 'A rough version in real hands teaches more than a perfect plan in a doc. I get something live early, then earn the details.',
      T: 5.6
    }, {
      t: 'Own the *whole* thing',
      x: "From the schema to the last easing curve. Fewer handoffs means fewer gaps, and I'd rather fix a problem than forward it.",
      T: 10.9
    }, {
      t: 'Motion with *meaning*',
      x: 'Animation is there to explain: where you came from, what changed, what to do next. If it only decorates, it goes.',
      T: 16.6
    }, {
      t: 'Fast is a *feature*',
      x: 'Load time, response time, time to ship. People feel speed before they read a single word.',
      T: 21.7
    }, {
      t: 'Boring *where* it counts',
      x: "Proven tools for auth, payments and data. The experiments go where they can't hurt anyone.",
      T: 27.9
    }, {
      t: 'Leave it *better*',
      x: 'Clear names, small commits, a README someone can actually follow. The next person to open the code is often me.',
      T: 33.9
    }, {
      t: 'Your idea, *next*',
      x: "If that sounds like how you'd want your product built, tell me what you're making.",
      T: 40.2,
      cta: 1
    }],
    NS = 7,
    TA = 3.6,
    TL = 48.6,
    LP = TL - TA;
  const TS = 4.0,
    PACE = 1.25,
    phase = t => t < TA ? t : TA + (t - TA) % LP,
    stopT = n => n <= 0 ? TS : STOPS[(n - 1) % NS + 1].T + Math.floor((n - 1) / NS) * LP,
    stopIx = t => {
      const p = phase(t);
      let i = 0;
      for (let j = 1; j < 8; j++) if (p >= STOPS[j].T - .75) i = j;
      return i || (t > TL ? 7 : 0);
    },
    stopN = t => {
      const i = stopIx(t),
        l = Math.floor((t - TA) / LP);
      return t < TA || l < 0 ? i : phase(t) < STOPS[1].T - .75 ? NS * l : i + NS * l;
    };
  const HS = 2.95;
  // -- the tangle that becomes a ring: the same closed line at 24 stages, with a steady frame along it
  const KU = 512,
    KK = 24,
    kn = new Float32Array(KU * KK * 2 * 4);
  {
    const f = (t, k) => {
      const q = 1 - k,
        a = t + q * .55 * Math.sin(3 * t + .6),
        r = 1.08 + q * (.50 * Math.sin(2 * t + 1.1) + .34 * Math.cos(5 * t) - .18);
      return new THREE.Vector3(Math.cos(a) * r + q * .34 * Math.sin(4 * t + 2.), Math.sin(a) * r * (1 - q * .12) + q * .36 * Math.cos(3 * t + .4), q * (.62 * Math.sin(3 * t) + .40 * Math.cos(4 * t + 1.3)));
    };
    let N0 = null;
    for (let j = 0; j < KK; j++) {
      const k = j / (KK - 1),
        P0 = [],
        T0 = [],
        Nn = [];
      for (let i = 0; i < KU; i++) P0.push(f(i / KU * Math.PI * 2, k));
      for (let i = 0; i < KU; i++) T0.push(P0[(i + 1) % KU].clone().sub(P0[(i + KU - 1) % KU]).normalize());
      let n = (N0 || new THREE.Vector3(0, 0, 1)).clone();
      n.addScaledVector(T0[0], -n.dot(T0[0])).normalize();
      N0 = n.clone();
      for (let i = 0; i < KU; i++) {
        n = n.clone().addScaledVector(T0[i], -n.dot(T0[i])).normalize();
        Nn.push(n);
      }
      let e = n.clone().addScaledVector(T0[0], -n.dot(T0[0])).normalize(),
        ang = Math.atan2(new THREE.Vector3().crossVectors(e, Nn[0]).dot(T0[0]), e.dot(Nn[0]));
      for (let i = 0; i < KU; i++) {
        const m = Nn[i].clone().applyAxisAngle(T0[i], ang * i / KU);
        P0[i].toArray(kn, (j * 2 * KU + i) * 4);
        m.toArray(kn, ((j * 2 + 1) * KU + i) * 4);
      }
    }
  }
  const knT = new THREE.DataTexture(kn, KU, KK * 2, THREE.RGBAFormat, THREE.FloatType);
  knT.minFilter = knT.magFilter = THREE.NearestFilter;
  knT.needsUpdate = true;
  // -- the planes of the rough stone; the finished sphere is already inside it
  const PL = [];
  {
    let sd = 7;
    const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 19; i++) {
      const y = 1 - 2 * (i + .5) / 19,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996 + rd() * .9;
      const v = new THREE.Vector3(Math.cos(a) * r, y + (rd() - .5) * .3, Math.sin(a) * r).normalize();
      PL.push(new THREE.Vector4(v.x, v.y, v.z, 1.0 + rd() * .10));
    }
  }
  const SHP = `uniform float uT;uniform sampler2D kn;uniform vec4 pl[19];
struct G{vec3 p;vec3 n;float red;float vis;float free;};
float ez(float t){t=clamp(t,0.,1.);return t*t*t*(t*(t*6.-15.)+10.);}
vec3 dirv(float u,float v){float y=1.-2.*v,r=sqrt(max(0.,1.-y*y));return vec3(cos(6.28318*u)*r,y,sin(6.28318*u)*r);}
float rock(vec3 d,out vec3 n){float r=1.42;n=d;for(int i=0;i<19;i++){float c=dot(d,pl[i].xyz);if(c>.05){float h=pl[i].w/c;if(h<r){r=h;n=pl[i].xyz;}}}return r;}
float wipe(vec3 d,float k){return smoothstep(0.,1.,clamp((k*1.35-(.5-.5*d.y)*1.0)/.30,0.,1.));}
void boxf(float f,vec2 q,vec3 h,out vec3 p,out vec3 n){vec2 s=q*2.-1.;if(f<.5){p=vec3(s.x,1.,s.y);n=vec3(0,1,0);}else if(f<1.5){p=vec3(s.x,s.y,1.);n=vec3(0,0,1);}else if(f<2.5){p=vec3(1.,s.y,-s.x);n=vec3(1,0,0);}else if(f<3.5){p=vec3(-1.,s.y,s.x);n=vec3(-1,0,0);}else if(f<4.5){p=vec3(-s.x,s.y,-1.);n=vec3(0,0,-1);}else{p=vec3(s.x,-1.,-s.y);n=vec3(0,-1,0);}p*=h;}
// four layers, plus the small raised pieces of the interface on top
void layer(float j,float k,out vec3 h,out vec3 c){float g=ez(k*1.5-.16*(3.-min(j,3.)));float gap=mix(.40,.012,g);h=vec3(1.02,.155,.72);float i=min(j,3.);c=vec3((mod(i,2.)*2.-1.)*.26*(1.-g),(1.5-i)*(.31+gap),(1.-g)*(mod(i,2.)*2.-1.)*-.10);
 if(j>3.5){vec3 b=c=vec3(-.26*(1.-g),1.5*(.31+gap)+.155,.10*(1.-g));if(j<4.5){h=vec3(.90,.022,.075);c=b+vec3(0.,.022,-.53);}else if(j<5.5){h=vec3(.25,.03,.40);c=b+vec3(-.65,.03,.13);}else if(j<6.5){h=vec3(.27,.055,.18);c=b+vec3(-.02,.055,-.09);}else if(j<7.5){h=vec3(.27,.03,.18);c=b+vec3(.63,.03,-.09);}else{h=vec3(.595,.022,.15);c=b+vec3(.305,.022,.38);}}}
vec3 hop(float t){float e=t<.5?2.*t*t:1.-2.*(1.-t)*(1.-t);e=mix(t,e,.75);return vec3(mix(-1.62,1.62,e),-.72+1.42*sin(3.14159*pow(e,.92)),0.);}
vec3 tubeP(float u,float k,out vec3 N,out vec3 T){float j=clamp(k,0.,1.)*${KK - 1}.,j0=min(floor(j),${KK - 2}.),f=j-j0,x=fract(u)*${KU}.,x0=floor(x),g=x-x0;
#define KT(a,b) texture2D(kn,vec2((mod(a,${KU}.)+.5)/${KU}.,((b)+.5)/${KK * 2}.)).xyz
 vec3 a=mix(mix(KT(x0,j0*2.),KT(x0+1.,j0*2.),g),mix(KT(x0,j0*2.+2.),KT(x0+1.,j0*2.+2.),g),f),b=mix(mix(KT(x0+1.,j0*2.),KT(x0+2.,j0*2.),g),mix(KT(x0+1.,j0*2.+2.),KT(x0+2.,j0*2.+2.),g),f);
 T=normalize(b-a);N=mix(mix(KT(x0,j0*2.+1.),KT(x0+1.,j0*2.+1.),g),mix(KT(x0,j0*2.+3.),KT(x0+1.,j0*2.+3.),g),f);N=normalize(N-T*dot(N,T));return a;}
// an arrow of three bars
void arrow(float j,float f,vec2 q,out vec3 p,out vec3 n){if(j<.5){boxf(f,q,vec3(.86,.16,.16),p,n);p.x-=.10;}else{float s=j<1.5?1.:-1.;boxf(f,q,vec3(.52,.16,.165),p,n);p.x-=.36;float c=.70711;mat2 m=mat2(c,-s*c,s*c,c);p.xy=m*p.xy;n.xy=m*n.xy;p.x+=.80;}}
vec3 drop(vec3 d,float k,out vec3 n){vec3 p=d*.60;float t=max(0.,-d.x),st=mix(1.,3.1,k);float th=1.-.62*k*t*t;p.yz*=th;if(d.x<0.)p.x*=st;p.x+=.62*k;n=normalize(vec3(d.x<0.?d.x/st+.42*k*t:d.x,d.yz));return p;}
`;
  const qz = t => {
      t = cl(t);
      return t * t * t * (t * (t * 6 - 15) + 10);
    },
    V = (x, y, z = 0) => new THREE.Vector3(x, y, z),
    RB = .26,
    WR = .05;
  const keyed = k => {
    const n = k.length,
      d = [],
      m = [];
    for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
    m[0] = 0;
    m[n - 1] = 0;
    for (let i = 1; i < n - 1; i++) m[i] = k[i][2] !== undefined ? k[i][2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    return t => {
      if (t <= k[0][0]) return k[0][1];
      if (t >= k[n - 1][0]) return k[n - 1][1];
      let i = 0;
      while (t > k[i + 1][0]) i++;
      const h = k[i + 1][0] - k[i][0],
        s = (t - k[i][0]) / h,
        s2 = s * s,
        s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * k[i][1] + (s3 - 2 * s2 + s) * h * m[i] + (3 * s2 - 2 * s3) * k[i + 1][1] + (s3 - s2) * h * m[i + 1];
    };
  };
  const E3 = new THREE.Euler(),
    M4 = new THREE.Matrix4(),
    rm = (x, y, z) => new THREE.Matrix3().setFromMatrix4(M4.makeRotationFromEuler(E3.set(x, y, z, 'XYZ')));
  const n1 = (v = 0) => ({
      value: v
    }),
    v3 = () => ({
      value: new THREE.Vector3()
    }),
    col = h => {
      const n = parseInt(h.slice(1), 16);
      return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255);
    };
  const GUn = {
    uT: U.uT,
    kn: {
      value: knT
    },
    pl: {
      value: PL
    },
    uLd: n1(),
    uLn: n1(50),
    uFo: {
      value: new THREE.Vector4(0, 0, 99, 99)
    },
    uAr: {
      value: new THREE.Vector3(-99, 99, 1)
    }
  };
  const ENG = `uniform float uLd;float e1(float c,float w){float fw=fwidth(c),d=abs(fract(c+.5)-.5)*2.,aa=fw*1.6;return mix(1.-smoothstep(w-aa,w+aa,d),w,smoothstep(.42,.9,fw));}
// zooming out drops every other line, the way an engraver would
float eng(float c,float w){float l=max(uLd,0.),o=floor(l),s=exp2(-o);return mix(e1(c*s,w),e1(c*s*.5,w),smoothstep(.25,.75,l-o));}`;
  const quads = l => {
    const p = [],
      ix = [];
    l.forEach(([nu, nv, a, b]) => {
      const s = p.length / 4;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(i / nu, j / nv, a, b);
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const o = s + j * (nu + 1) + i;
        ix.push(o, o + 1, o + nu + 1, o + 1, o + nu + 2, o + nu + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p.length / 4 * 3), 3));
    g.setAttribute('q', new THREE.Float32BufferAttribute(p, 4));
    g.setIndex(ix);
    return g;
  };
  const INKc = col('#0e0d0c'),
    PAPc = col('#f3efe7'),
    REDc = col('#d2372c');
  const mkBody = (id, g) => {
    const u = {
      ...GUn,
      uSb: {
        value: new THREE.Vector4(9, 9, 1, 0)
      },
      uBd: v3(),
      uK: n1(),
      uS: n1(1),
      uC: v3(),
      uR: {
        value: new THREE.Matrix3()
      },
      a: n1(1),
      cL: {
        value: INKc
      },
      cP: {
        value: PAPc
      },
      cA: {
        value: REDc
      }
    };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      defines: {
        ID: id
      },
      vertexShader: `attribute vec4 q;uniform float uK,uS;uniform vec3 uC;uniform mat3 uR;varying vec3 n,e,ob,fd,fn;varying vec2 v,sc;varying float pt;${SHP}
void main(){vec3 p=vec3(0.),N=vec3(0.,0.,1.);v=q.xy;pt=q.z;fd=vec3(0.);
#if ID==1
 vec3 d=dirv(q.x,q.y),m;float w=wipe(d,uK);p=d*mix(rock(d,m),1.,w);N=d;fd=d;
#elif ID==2
 vec3 h,c;lay(q.z,h,c);boxf(q.w,q.xy,h,p,N);fd=p;p+=c;
#elif ID==3
 float t=q.z/8.;vec3 d=dirv(q.x,q.y);p=d*.285*step(t+.03,uK)+hop(min(t,uK))-vec3(0.,0.,.05*(8.-q.z));N=d;fd=d;
#elif ID==4
 p=drop(dirv(q.x,q.y),uK,N);fd=dirv(q.x,q.y);
#elif ID==5
 boxf(q.w,q.xy,vec3(.72),p,N);fd=p;
#else
 vec3 T,M;vec3 c=tubeP(q.x,uK,M,T);vec3 B=cross(T,M);float a=6.28318*q.y;N=M*cos(a)+B*sin(a);p=c+N*.05;
#endif
 ob=p;fn=N;n=normalMatrix*(uR*N);vec4 mv=modelViewMatrix*vec4(uR*(p*uS)+uC,1.);e=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;sc=mv.xy/-mv.z;}`,
      fragmentShader: `precision highp float;varying vec2 sc;uniform vec4 uSb;uniform float a,uK,uS,uLn;uniform vec3 cL,cP,cA,uBd;uniform mat3 uR;varying vec3 n,e,ob,fd,fn;varying vec2 v;varying float pt;${SHP}${noise}${ENG}
void main(){vec3 N=normalize(n);float c=0.,c2=0.,dk,rd=0.,rs=0.,add=0.,F=uLn*uS;vec2 ec=min(v,1.-v);
#if ID==1
 vec3 d=normalize(fd),m;rock(d,m);float w=wipe(d,uK);N=normalize(mat3(viewMatrix)*mat3(gRot)*(uR*mix(m,d,w)));rs=w;rd=smoothstep(.06,.5,w*(1.-w)*4.);c=dot(ob,vec3(.10,.985,.14))*F;c2=dot(ob,vec3(.80,.45,-.35))*F;add=(1.-w)*.10;
#elif ID==2
 vec3 an=abs(fn);c=an.y>.5?ob.z*F*.8:ob.y*F;c2=an.y>.5?ob.x*F:(ob.x+ob.y+ob.z)*F*.7;add=an.y>.5?0.:min(pt,3.)*.07;
#elif ID==3
 float t=pt/8.;c=dot(fd,vec3(.18,.97,.1))*F*.285;c2=dot(fd,vec3(.8,.4,-.3))*F*.285;add=-.55*(1.-t);
#elif ID==4
 c=dot(ob,vec3(.93,.30,.0))*F*.9;c2=dot(ob,vec3(-.35,.9,.2))*F*.9;rs=1.;
#elif ID==5
 vec3 an=abs(fn);c=an.y>.5?ob.z*F*.8:ob.y*F;c2=an.y>.5?ob.x*F:(ob.x+ob.y+ob.z)*F*.7;
#else
 c=v.x*F*6.+v.y*2.;c2=c*.5;add=.25;float u=fract(v.x-.75);add=u<uBd.x?.55:-.12;
#endif
 if(dot(N,normalize(e))<0.)N=-N;
 float lit=max(0.,dot(N,normalize(vec3(-.55,.72,.50)))),fr=1.-abs(dot(N,normalize(e)));dk=clamp(1.04-lit*1.18+add,0.,1.);dk=max(dk-.25*smoothstep(.45,1.,max(0.,dot(N,normalize(vec3(.8,-.45,.2))))),0.);
 c+=dk*.9;float w1=dk<.05?0.:clamp(dk*.92,.05,.90);w1*=mix(1.,.72,rs);float ik=eng(c,w1);ik=max(ik,eng(c2,clamp((dk-.66)*1.7,0.,.6))*(1.-rs));
#if ID==2||ID==5
 vec2 fw=fwidth(v)*1.3;ik=max(ik,1.-min(smoothstep(0.,fw.x,ec.x),smoothstep(0.,fw.y,ec.y)));
#else
 ik=max(ik,smoothstep(.86,.93,fr)*${'(ID==3?mix(.35,1.,pt/8.):1.)'}*(1.-rs*.35));
#endif
 vec3 base=mix(cP*(1.-.045*dk),cA,step(.5,rs)),ln=cL;
#if ID==1||ID==4
 float hl=pow(max(0.,dot(N,normalize(vec3(-.42,.62,.72)))),22.);base=mix(base,vec3(.98,.86,.80),step(.5,rs)*smoothstep(.35,.75,hl)*.85);ln=mix(cL,cL*.6+cA*.22,step(.5,rs));
#endif
#if ID==5
 // the bead shows through as it crosses, unbothered
 vec2 q2=sc-uSb.xy;float r=length(q2)/uSb.z,px=fwidth(r),in1=(1.-smoothstep(1.-px*1.5,1.,r))*uSb.w;
 float hl2=smoothstep(.42,.16,length(q2/uSb.z-vec2(-.36,.40)));base=mix(base,mix(cA,vec3(.98,.86,.80),hl2*.8),in1);ik=mix(ik,ik*mix(.55,1.,smoothstep(.2,1.,r-dot(q2/uSb.z,vec2(-.4,.5)))),in1);
#endif
 float ds=.6*vn(v*9.+pt)+.4*hash(floor(c)+pt*7.);if(ds<(1.-a)*1.05-.02)discard;
 gl_FragColor=vec4(mix(base,mix(ln,cA,rd*step(.02,1.-rs+rd)*(1.-rs)),ik),1.);
}`.replace('mat3(viewMatrix)*mat3(gRot)*', 'vN*').replace('uniform mat3 uR;varying vec3 n,e', 'uniform mat3 uR,vN;varying vec3 n,e')
    }));
    u.vN = {
      value: new THREE.Matrix3()
    };
    m.frustumCulled = false;
    m.renderOrder = 21;
    m.u = u;
    return m;
  };
  const B1 = mkBody(1, quads([[150, 100, 0, 0]])),
    B4 = mkBody(4, quads([[110, 80, 0, 0]]));
  // -- the six things: real objects from building a product, all drawn with the same engraved line
  const EDG = .028;
  const outl = (w, h, r, n = 8) => {
    r = Math.min(r, w / 2, h / 2);
    const o = [];
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], c) => {
      for (let i = 0; i <= n; i++) {
        const a = (c + i / n) * Math.PI / 2;
        o.push([sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
      }
    });
    return o;
  };
  // a rounded plate; with r = half its width it is a cylinder, with a hole it is a ring or a frame
  function slab(w, h, d, r = 0, hole = null, n = 8) {
    const P = [],
      Nn = [],
      E = [],
      I = [],
      z = d / 2,
      vx = (x, y, zz, nx, ny, nz, e) => {
        P.push(x, y, zz);
        Nn.push(nx, ny, nz);
        E.push(e);
        return P.length / 3 - 1;
      },
      O = outl(w, h, r, n),
      m = O.length,
      sh = k => outl(w - 2 * k, h - 2 * k, Math.max(r - k, 0), n),
      ho = hole && outl(hole[0], hole[1], hole[2] || 0, n),
      hs = hole && outl(hole[0] + 2 * EDG, hole[1] + 2 * EDG, (hole[2] || 0) + (hole[2] ? EDG : 0), n);
    for (const s of [1, -1]) {
      const L = [[O, 0], [sh(EDG), 1], ...(hole ? [[hs, 1], [ho, 0]] : [])].map(([o, e]) => o.map(p => vx(p[0], p[1], s * z, 0, 0, s, e)));
      for (let l = 0; l < L.length - 1; l++) for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        I.push(L[l][i], L[l][j], L[l + 1][i], L[l][j], L[l + 1][j], L[l + 1][i]);
      }
      if (!hole) {
        const c = vx(0, 0, s * z, 0, 0, s, 1);
        for (let i = 0; i < m; i++) I.push(L[1][i], L[1][(i + 1) % m], c);
      }
    }
    const zs = d > EDG * 2.2 ? [-z, -z + EDG, z - EDG, z] : [-z, 0, z],
      ez = i => i === 0 || i === zs.length - 1 ? 0 : 1;
    for (const [o, s] of [[O, 1], ...(hole ? [[ho, -1]] : [])]) for (let i = 0; i < m; i++) {
      const a = o[i],
        b = o[(i + 1) % m],
        len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (len < 1e-5) continue;
      const sharp = (s > 0 ? r : hole[2] || 0) < .02 && len > EDG * 2.2,
        ts = sharp ? [0, EDG / len, 1 - EDG / len, 1] : [0, 1],
        G = ts.map((t, q) => zs.map((zz, k) => vx(mix(a[0], b[0], t), mix(a[1], b[1], t), zz, s * mix(a[2], b[2], t), s * mix(a[3], b[3], t), 0, sharp && (q === 0 || q === 3) ? 0 : ez(k))));
      for (let q = 0; q < ts.length - 1; q++) for (let k = 0; k < zs.length - 1; k++) I.push(G[q][k], G[q + 1][k], G[q][k + 1], G[q + 1][k], G[q + 1][k + 1], G[q][k + 1]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
    g.setAttribute('ed', new THREE.Float32BufferAttribute(E, 1));
    g.setIndex(I);
    g.userData = {
      o: O,
      ho,
      z
    };
    return g;
  }
  const disc = (R, d, Ri = 0) => slab(2 * R, 2 * R, d, R, Ri ? [2 * Ri, 2 * Ri, Ri] : null, R > .3 ? 16 : 8);
  const PV = `attribute float ed;varying vec3 n,e,ob,fn;varying float E;void main(){ob=position;fn=normal;E=ed;n=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);e=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
  const PF = `precision highp float;uniform float a,uLn,uCr,uTn;uniform vec3 cL,cP,cA;varying vec3 n,e,ob,fn;varying float E;${noise}${ENG}
void main(){vec3 N=normalize(n);if(dot(N,normalize(e))<0.)N=-N;float F=uLn,lit=max(0.,dot(N,normalize(vec3(-.55,.72,.50)))),fr=1.-abs(dot(N,normalize(e))),dk=clamp(1.04-lit*1.18+uTn,0.,1.);dk=max(dk-.25*smoothstep(.45,1.,max(0.,dot(N,normalize(vec3(.8,-.45,.2))))),0.);
 float c=(abs(fn.z)>.5?ob.y:ob.z)*F+dk*.9,c2=(ob.x+ob.y+ob.z)*F*.7;float ds=.6*vn(ob.xy*5.+ob.z*3.)+.4*hash(floor(c));if(ds<(1.-a)*1.05-.02)discard;
 float ln=1.-smoothstep(0.,fwidth(E)*1.35,E);vec3 col;
 if(uCr>1.5){float lw=clamp(1.02-dk,0.,1.);float ik=eng(c,clamp(pow(lw,.9)*.62,.04,.7));ik=max(ik,ln*.8);col=mix(cL*1.2,cP,ik);}
 else{float ik=eng(c,dk<.05?0.:clamp(dk*.92,.05,.90));ik=max(ik,eng(c2,clamp((dk-.66)*1.7,0.,.6)));if(uCr>.5){ik*=.72;}ik=max(ik,ln);col=mix(mix(cP*(1.-.045*dk),cA,step(.5,uCr)*step(uCr,1.5)),cL,ik);}
 gl_FragColor=vec4(col,1.);}`;
  const LV = `varying vec2 v;varying vec3 n;void main(){v=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const LF = `precision highp float;uniform sampler2D mA,mB;uniform float a,k,op,uSec;uniform vec3 cA,cP;varying vec2 v;varying vec3 n;${noise}
void main(){float w=v.x+(hash(floor(v.y*70.))-.5)*.05,m=step(w,k);vec4 t=mix(texture2D(mA,v),texture2D(mB,v),m);if(t.a<.5)discard;float ds=.6*vn(v*8.)+.4*hash(floor(v.y*90.));if(ds<(1.-a)*1.05-.02)discard;
 vec3 c=t.rgb;c=mix(c,cA,(1.-smoothstep(.0,.012,abs(v.x-k)))*step(.001,k)*step(k,.999));
 if(uSec>0.){vec2 p=v-.5;float an=atan(p.x,p.y);an=an<0.?an+6.28318:an;float r=length(p);if(an<uSec&&r>.17&&r<.345)c=mix(c,cA,.82);}
 float l=max(0.,dot(normalize(n),normalize(vec3(-.35,.5,.8))));c*=mix(.93,1.,l);gl_FragColor=vec4(mix(cP,c,op),1.);}`;
  const things = [0, 1, 2, 3, 4, 5, 6].map(() => {
    const g = new THREE.Group();
    g.a = n1(0);
    return g;
  });
  const part = (st, g, x = 0, y = 0, z = 0, o = {}) => {
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: {
        uLd: GUn.uLd,
        uLn: GUn.uLn,
        a: o.a || things[st].a,
        uCr: n1(o.cr || 0),
        uTn: n1(o.tn || 0),
        cL: {
          value: INKc
        },
        cP: {
          value: PAPc
        },
        cA: {
          value: REDc
        }
      },
      side: THREE.DoubleSide,
      vertexShader: PV,
      fragmentShader: PF
    }));
    m.position.set(x, y, z);
    if (o.r) m.rotation.set(...o.r);
    m.frustumCulled = false;
    m.renderOrder = 21;
    m.dust = o.dust !== 0;
    (o.in || things[st]).add(m);
    return m;
  };
  const decal = (st, w, h, A, B, x = 0, y = 0, z = 0, o = {}) => {
    const u = {
        mA: {
          value: A
        },
        mB: {
          value: B || A
        },
        a: o.a || things[st].a,
        k: n1(0),
        op: n1(1),
        uSec: n1(0),
        cA: {
          value: REDc
        },
        cP: {
          value: PAPc
        }
      },
      m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: LV,
        fragmentShader: LF,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2
      }));
    m.position.set(x, y, z);
    if (o.r) m.rotation.set(...o.r);
    m.u = u;
    m.frustumCulled = false;
    m.renderOrder = 22;
    (o.in || things[st]).add(m);
    return m;
  };
  // faces are drawn once on canvas: ink, paper, one red, and ruled lines instead of greys
  await Promise.race([Promise.all(['expanded 900 40px Archivo', '500 20px "JetBrains Mono"', 'italic 40px "Instrument Serif"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2000))]);
  const IK = '#0e0d0c',
    PP = '#f3efe7',
    RR = '#d2372c';
  const tex = (w, h, f) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    f(x, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.premultiplyAlpha = false;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  };
  const box9 = (x, a, b, w, h, r, f, s, lw = 3) => {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    if (f) {
      x.fillStyle = f;
      x.fill();
    }
    if (s) {
      x.strokeStyle = s;
      x.lineWidth = lw;
      x.stroke();
    }
  };
  const rule = (x, a, b, w, h, r, g = 8, t = 3, c = IK) => {
    x.save();
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    x.clip();
    x.fillStyle = c;
    for (let y = b; y < b + h; y += g) x.fillRect(a, y, w, typeof t === 'function' ? t((y - b) / h) : t);
    x.restore();
  };
  const orb = (x, cx, cy, R, c = IK) => {
    for (let y = -R; y < R; y += 7) {
      const w = Math.sqrt(R * R - y * y);
      for (let s = -w; s < w; s += 4) {
        const nx = s / R,
          ny = y / R,
          l = Math.max(0, -nx * .55 - ny * .7 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * .45);
        x.fillStyle = c;
        x.fillRect(cx + s, cy + y, 4.4, Math.max(.6, 6.2 * (1 - l)));
      }
    }
  };
  const txt = (x, s, a, b, f, c = IK, al = 'left', ls = '0px') => {
    x.font = f;
    x.fillStyle = c;
    x.textAlign = al;
    x.letterSpacing = ls;
    x.fillText(s, a, b);
    x.letterSpacing = '0px';
  };
  const DSP = s => `expanded 900 ${s}px Archivo`,
    MON = s => `500 ${s}px "JetBrains Mono",monospace`,
    SER = s => `italic 400 ${s}px "Instrument Serif"`;
  // 1 · the phone: a rough first version on the left of the bead's path, the finished one behind it
  const PW = 1.34,
    PH = 2.62;
  const phA = tex(640, 1280, (x, w, h) => {
    box9(x, 0, 0, w, h, 84, '#efe9dd');
    let sd = 5;
    const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647 - .5,
      wob = p => {
        x.strokeStyle = IK;
        x.lineCap = 'round';
        for (let k = 0; k < 2; k++) {
          x.lineWidth = k ? 2.5 : 5;
          x.beginPath();
          p.forEach(([a, b], i) => {
            const X = a + rd() * 11,
              Y = b + rd() * 11;
            i ? x.lineTo(X, Y) : x.moveTo(X, Y);
          });
          x.stroke();
        }
      },
      rc = (a, b, c, d, X) => {
        wob([[a, b], [a + c, b], [a + c, b + d], [a, b + d], [a, b]]);
        if (X) {
          wob([[a, b], [a + c, b + d]]);
          wob([[a + c, b], [a, b + d]]);
        }
      },
      sq = (a, b, c) => {
        const p = [];
        for (let i = 0; i <= c / 18; i++) p.push([a + i * 18, b + (i % 2 ? 9 : -9)]);
        wob(p);
      };
    txt(x, 'v0.1', 64, 150, SER(104), RR);
    sq(330, 124, 240);
    rc(62, 216, 516, 360, 1);
    sq(70, 640, 380);
    sq(70, 690, 260);
    rc(62, 752, 240, 210, 1);
    rc(338, 752, 240, 210, 1);
    rc(62, 1016, 516, 110);
    sq(210, 1072, 220);
    wob([[70, 1186], [570, 1186]]);
  });
  const phB = tex(640, 1280, (x, w, h) => {
    box9(x, 0, 0, w, h, 84, PP);
    box9(x, 225, 34, 190, 46, 23, IK);
    txt(x, '9:41', 64, 72, MON(28));
    box9(x, 520, 48, 54, 24, 7, null, IK, 3);
    x.fillStyle = IK;
    x.fillRect(525, 53, 36, 14);
    txt(x, 'YOUR', 58, 178, DSP(74), IK, 'left', '-2px');
    txt(x, 'idea', 322, 180, SER(100), RR);
    box9(x, 58, 216, 524, 360, 34, IK);
    orb(x, 320, 396, 138, PP);
    txt(x, '01', 90, 276, MON(28), PP);
    txt(x, 'LIVE', 550, 276, MON(28), PP, 'right');
    x.fillStyle = RR;
    x.beginPath();
    x.arc(452, 266, 10, 0, 7);
    x.fill();
    txt(x, 'In real hands', 58, 652, SER(58));
    rule(x, 58, 682, 420, 34, 3, 17, 7, 'rgba(14,13,12,.45)');
    box9(x, 58, 752, 250, 220, 26, PP, IK, 4);
    box9(x, 332, 752, 250, 220, 26, PP, IK, 4);
    [.35, .5, .42, .7, .6, .9].forEach((v, i) => rule(x, 82 + i * 35, 948 - v * 160, 24, v * 160, 3, 7, i === 5 ? 7 : 4, i === 5 ? RR : IK));
    x.strokeStyle = IK;
    x.lineWidth = 22;
    x.beginPath();
    x.arc(457, 862, 62, -1.57, 4.71);
    x.globalAlpha = .16;
    x.stroke();
    x.globalAlpha = 1;
    x.beginPath();
    x.arc(457, 862, 62, -1.57, 2.9);
    x.stroke();
    box9(x, 58, 1016, 524, 112, 56, RR);
    txt(x, 'CONTINUE', 320, 1086, DSP(36), PP, 'center', '1px');
    box9(x, 215, 1212, 210, 12, 6, IK);
  });
  {
    const s = 1;
    part(s, slab(PW, PH, .17, .2), 0, 0, 0, {
      cr: 2
    });
  }
  const phS = decal(1, PW - .09, PH - .09, phA, phB, 0, 0, .0875);
  part(1, slab(.03, .32, .07, .012), PW / 2 + .012, .45, 0, {
    cr: 2,
    dust: 0
  });
  // pieces of the interface that sit crooked until the bead has been past
  const tl = (w, h, f) => tex(Math.round(w * 560), Math.round(h * 560), f),
    TILES = [[.62, .34, -.52, .98, .34, tl(.62, .34, (x, w, h) => {
      box9(x, 0, 0, w, h, 34, PP);
      rule(x, 26, 30, 66, 66, 33, 7, 4);
      txt(x, 'New', 110, 64, DSP(27));
      rule(x, 110, 82, 180, 22, 3, 11, 5, 'rgba(14,13,12,.45)');
      box9(x, 26, 124, w - 52, 40, 20, IK);
      txt(x, 'OPEN', w / 2, 153, MON(24), PP, 'center');
    }), [-.13, .10, .30, .34]], [.50, .50, .70, .52, .40, tl(.50, .50, (x, w, h) => {
      box9(x, 0, 0, w, h, 40, IK);
      x.strokeStyle = PP;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(30, 210);
      x.bezierCurveTo(110, 200, 120, 70, 250, 56);
      x.stroke();
      x.fillStyle = RR;
      x.beginPath();
      x.arc(250, 56, 15, 0, 7);
      x.fill();
      rule(x, 30, 226, 220, 26, 2, 13, 3, PP);
    }), [.15, -.16, .26, -.42]], [.74, .22, .30, -1.02, .36, tl(.74, .22, (x, w, h) => {
      box9(x, 0, 0, w, h, h / 2, RR);
      txt(x, 'Shipped', w / 2, 83, SER(66), PP, 'center');
    }), [-.20, -.12, .34, .26]]].map(([w, h, x, y, z, t, off]) => {
      const g = new THREE.Group();
      things[1].add(g);
      part(1, slab(w, h, .05, h < .3 ? h / 2 : .07), 0, 0, 0, {
        in: g
      });
      decal(1, w, h, t, null, 0, 0, .027, {
        in: g
      });
      return {
        g,
        x,
        y,
        z,
        off
      };
    });
  // 2 · the whole stack: interface, API, server, database
  const lays = [0, 1, 2, 3].map(() => {
      const g = new THREE.Group();
      things[2].add(g);
      return g;
    }),
    FL = [-Math.PI / 2, 0, 0];
  {
    const L = (i, g, x, y, z, o = {}) => part(2, g, x, y, z, {
      in: lays[i],
      ...o
    });
    L(0, slab(2.06, 1.46, .13, .10), 0, 0, 0, {
      r: FL
    });
    decal(2, 2.0, 1.40, tex(1120, 784, (x, w, h) => {
      box9(x, 0, 0, w, h, 44, PP);
      x.fillStyle = IK;
      x.fillRect(0, 0, w, 92);
      [46, 86, 126].forEach((c, i) => {
        x.fillStyle = i ? PP : RR;
        x.beginPath();
        x.arc(c, 46, 13, 0, 7);
        x.fill();
      });
      box9(x, 180, 24, 620, 44, 22, PP);
      txt(x, 'your product', 206, 57, MON(27));
    }), null, 0, .067, 0, {
      in: lays[0],
      r: FL
    });
    L(0, slab(.62, .98, .07, .05), -.62, .10, .17, {
      r: FL
    });
    L(0, slab(1.06, .46, .12, .05), .38, .125, -.09, {
      r: FL,
      cr: 1
    });
    L(0, slab(.49, .38, .07, .05), .095, .10, .45, {
      r: FL
    });
    L(0, slab(.49, .38, .07, .05), .665, .10, .45, {
      r: FL
    });
    L(1, slab(2.06, 1.46, .13, .10), 0, 0, 0, {
      r: FL
    });
    decal(2, 2.0, 1.40, tex(1120, 784, (x, w, h) => {
      box9(x, 0, 0, w, h, 44, PP);
      x.strokeStyle = IK;
      x.lineWidth = 5;
      const n = [[180, 180], [180, 600], [560, 392], [930, 180], [930, 392], [930, 600]];
      [[0, 2], [1, 2], [2, 3], [2, 4], [2, 5]].forEach(([a, b]) => {
        x.beginPath();
        x.moveTo(...n[a]);
        x.bezierCurveTo((n[a][0] + n[b][0]) / 2, n[a][1], (n[a][0] + n[b][0]) / 2, n[b][1], ...n[b]);
        x.stroke();
      });
      txt(x, '{ API }', 560, 250, DSP(54), IK, 'center');
    }), null, 0, .067, 0, {
      in: lays[1],
      r: FL
    });
    [[-.68, -.38], [-.68, .37], [0, 0], [.66, -.38], [.66, 0], [.66, .37]].forEach(([x, z], i) => L(1, disc(i === 2 ? .17 : .095, .12), x, .12, z, {
      r: FL,
      cr: i === 2 ? 1 : 0
    }));
    L(2, slab(2.06, .34, 1.46, .04), 0, 0, 0);
    decal(2, 2.02, .30, tex(1132, 168, (x, w, h) => {
      box9(x, 0, 0, w, h, 16, IK);
      for (let r = 0; r < 2; r++) {
        box9(x, 20, 14 + r * 74, w - 40, 64, 8, '#1f1d1b', PP, 2);
        for (let i = 0; i < 30; i++) {
          x.fillStyle = PP;
          x.globalAlpha = .75;
          x.fillRect(60 + i * 23, 26 + r * 74, 9, 40);
        }
        x.globalAlpha = 1;
        [0, 1, 2].forEach(i => {
          x.fillStyle = i === 0 ? RR : PP;
          x.beginPath();
          x.arc(890 + i * 52, 46 + r * 74, 11, 0, 7);
          x.fill();
        });
        box9(x, 1050, 30 + r * 74, 40, 32, 6, null, PP, 3);
      }
    }), null, 0, 0, .734, {
      in: lays[2]
    });
    [0, 1, 2].forEach(i => L(3, disc(.80, .15), 0, (i - 1) * .18, 0, {
      r: FL
    }));
  }
  // 3 · one card that grows into a page: from, change, next
  const CW = 1.96,
    CH = 1.42,
    crdT = tex(1100, 797, (x, w, h) => {
      box9(x, 0, 0, w, h, 64, PP);
      box9(x, 34, 34, 500, h - 68, 44, IK);
      orb(x, 284, h / 2, 168, PP);
      txt(x, '02', 68, 96, MON(30), PP);
      txt(x, 'YOU ARE', 580, 150, DSP(60), IK, 'left', '-2px');
      txt(x, 'here', 582, 238, SER(100), RR);
      rule(x, 582, 286, 430, 84, 3, 21, 7, 'rgba(14,13,12,.45)');
      box9(x, 582, 418, 200, 120, 24, PP, IK, 4);
      box9(x, 806, 418, 206, 120, 24, PP, IK, 4);
      rule(x, 600, 440, 164, 76, 8, 8, 3);
      rule(x, 826, 440, 166, 76, 8, 8, 5);
      box9(x, 582, 618, 430, 126, 63, RR);
      txt(x, 'NEXT  →', 797, 698, DSP(42), PP, 'center');
      box9(x, 4, 4, w - 8, h - 8, 60, null, IK, 8);
    });
  const HA = V(-1.92, -.80, 0),
    CC = V(.66, .22, 0),
    BT = V(CC.x + .44, CC.y - .505, .17),
    cardAt = e => {
      const q = 1 - e;
      return V(q * q * (HA.x + .02) + 2 * q * e * -1.35 + e * e * CC.x, q * q * (HA.y + .56) + 2 * q * e * 1.35 + e * e * CC.y, -1.1 * q * e * 2);
    },
    cardS = e => mix(.30, 1, e * e * (3 - 2 * e)),
    hopE = t => mix(t, qz(t), .7),
    hopP = t => {
      const e = hopE(t),
        c = cardAt(e),
        s = cardS(e),
        q = ss(0, .22, t);
      return HA.clone().lerp(V(c.x + (BT.x - CC.x) * s, c.y + (BT.y - CC.y) * s, c.z + BT.z), q);
    };
  const mkCard = o => {
      const g = new THREE.Group();
      g.a = o ? n1(0) : things[3].a;
      things[3].add(g);
      part(3, slab(CW, CH, .07, .11), 0, 0, 0, {
        in: g,
        a: g.a,
        dust: o ? 0 : 1
      });
      g.d = decal(3, CW, CH, crdT, null, 0, 0, .038, {
        in: g,
        a: g.a
      });
      return g;
    },
    card = mkCard(0),
    GH = [.0, .16, .33, .5, .67, .84].map(t => {
      const g = mkCard(1),
        e = hopE(t),
        c = cardAt(e);
      g.t = t;
      g.position.copy(c);
      g.position.z -= .06;
      g.scale.setScalar(cardS(e) * .98);
      g.d.u.op.value = .16 + .34 * t;
      return g;
    });
  // 4 · the stopwatch: the bead itself presses stop
  const WRR = .86,
    dial = b => tex(1024, 1024, (x, w) => {
      const c = w / 2;
      x.fillStyle = PP;
      x.beginPath();
      x.arc(c, c, c - 2, 0, 7);
      x.fill();
      x.strokeStyle = IK;
      for (let i = 0; i < 100; i++) {
        const a = i / 100 * 6.28318 - 1.5708,
          L = i % 10 === 0 ? 64 : i % 5 === 0 ? 42 : 24;
        x.lineWidth = i % 10 === 0 ? 9 : 4;
        x.beginPath();
        x.moveTo(c + Math.cos(a) * (c - 26), c + Math.sin(a) * (c - 26));
        x.lineTo(c + Math.cos(a) * (c - 26 - L), c + Math.sin(a) * (c - 26 - L));
        x.stroke();
      }
      x.textBaseline = 'middle';
      for (let i = 0; i < 10; i += 2) {
        const a = i / 10 * 6.28318 - 1.5708;
        txt(x, i ? '.' + i : '0', c + Math.cos(a) * (c - 138), c + Math.sin(a) * (c - 138) + 4, DSP(64), IK, 'center');
      }
      x.textBaseline = 'alphabetic';
      txt(x, 'seconds', c, c + 205, SER(64), RR, 'center');
    });
  part(4, disc(WRR, .24), 0, 0, -.02, {
    cr: 2
  });
  part(4, disc(WRR + .03, .10, WRR - .09), 0, 0, .13);
  const dl = decal(4, (WRR - .09) * 2, (WRR - .09) * 2, dial(), null, 0, 0, .105);
  const crown = part(4, slab(.20, .20, .20, .03), WRR + .13, 0, 0);
  part(4, slab(.10, .12, .12, .02), WRR + .02, 0, 0, {
    cr: 2,
    dust: 0
  });
  [.72, -.72].forEach(a => part(4, slab(.16, .13, .13, .02), Math.cos(a) * (WRR + .07), Math.sin(a) * (WRR + .07), 0, {
    r: [0, 0, a],
    cr: 2,
    dust: 0
  }));
  const hand = new THREE.Group();
  hand.position.z = .16;
  things[4].add(hand);
  part(4, slab(.032, .80, .02, .01), 0, .24, 0, {
    in: hand,
    cr: 1,
    dust: 0
  });
  part(4, disc(.07, .035), 0, 0, .01, {
    in: hand,
    cr: 1,
    dust: 0
  });
  // 5 · the safe
  const SW = 1.86;
  part(5, slab(SW, SW, 1.34, .10, [SW - .36, SW - .36, .05]), 0, 0, 0);
  part(5, slab(SW - .30, SW - .30, .06, .04), 0, 0, -.62, {
    tn: .35,
    dust: 0
  });
  part(5, slab(SW - .36, .05, .95, .01), 0, -.36, -.1, {
    dust: 0
  });
  [[-1, -1], [1, -1]].forEach(([a]) => part(5, slab(.26, .12, .9, .03), a * .62, -SW / 2 - .06, 0, {
    cr: 2,
    dust: 0
  }));
  const door = new THREE.Group();
  door.position.set((SW - .38) / 2, 0, .67);
  things[5].add(door);
  const DW = SW - .38;
  part(5, slab(DW, DW, .16, .05), -DW / 2, 0, 0, {
    in: door
  });
  decal(5, DW, DW, tex(840, 840, (x, w, h) => {
    box9(x, 0, 0, w, h, 28, PP);
    rule(x, 26, 26, w - 52, h - 52, 16, 9, 2, 'rgba(14,13,12,.5)');
    box9(x, 26, 26, w - 52, h - 52, 16, null, IK, 6);
    box9(x, 64, 64, w - 128, h - 128, 10, null, IK, 3);
    for (const a of [46, w - 46]) for (let i = 0; i < 5; i++) {
      x.fillStyle = PP;
      x.strokeStyle = IK;
      x.lineWidth = 4;
      x.beginPath();
      x.arc(a, 110 + i * 155, 10, 0, 7);
      x.fill();
      x.stroke();
    }
    box9(x, 300, 650, 240, 84, 10, PP, IK, 4);
    txt(x, 'AUTH · PAY', 420, 684, MON(27), IK, 'center');
    txt(x, 'DATA', 420, 717, MON(27), IK, 'center');
  }), null, -DW / 2, 0, .0815, {
    in: door
  });
  [-.45, .45].forEach(y => part(5, disc(.05, .30), .02, y, .05, {
    in: door,
    r: FL,
    cr: 2,
    dust: 0
  }));
  [-.4, 0, .4].forEach(y => part(5, disc(.045, .16), -DW - .02, y, 0, {
    in: door,
    r: [0, Math.PI / 2, 0],
    cr: 2,
    dust: 0
  }));
  const wheel = new THREE.Group();
  wheel.position.set(-DW / 2, .08, .20);
  door.add(wheel);
  part(5, disc(.34, .07, .27), 0, 0, .05, {
    in: wheel,
    cr: 2
  });
  [0, 1, 2].forEach(i => part(5, slab(.70, .055, .05, .02), 0, 0, .03, {
    in: wheel,
    r: [0, 0, i * Math.PI / 3],
    cr: 2,
    dust: 0
  }));
  part(5, disc(.10, .13), 0, 0, .05, {
    in: wheel,
    cr: 1,
    dust: 0
  });
  // 6 · the README: loose words that find their lines
  const DW6 = 1.62,
    DH6 = 2.20;
  part(6, slab(DW6, DH6, .16, .08), 0, 0, -.035);
  decal(6, DW6, DH6, tex(907, 1232, (x, w, h) => {
    box9(x, 0, 0, w, h, 44, PP);
    x.save();
    x.beginPath();
    x.roundRect(0, 0, w, h, 44);
    x.clip();
    x.fillStyle = IK;
    x.fillRect(0, 0, w, 116);
    x.restore();
    [44, 82, 120].forEach((c, i) => {
      x.fillStyle = i ? PP : RR;
      x.beginPath();
      x.arc(c, 58, 12, 0, 7);
      x.fill();
    });
    txt(x, 'README.md', w - 44, 70, MON(36), PP, 'right');
    for (let i = 0; i < 10; i++) txt(x, String(i + 1), 150, 236 + i * 103, MON(30), 'rgba(14,13,12,.45)', 'right');
    x.fillStyle = 'rgba(14,13,12,.3)';
    x.fillRect(176, 116, 3, h);
    for (let i = 0; i < 10; i++) {
      x.fillStyle = 'rgba(14,13,12,.10)';
      x.fillRect(196, 250 + i * 103, w - 250, 2);
    }
    box9(x, 4, 4, w - 8, h - 8, 42, null, IK, 9);
  }), null, 0, 0, .048);
  const words6 = [];
  {
    let sd = 11;
    const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647 - .5;
    [[0, [.52]], [0, [.30, .42]], [0, [.62]], [.12, [.24, .36]], [.12, [.44]], [.24, [.20, .18, .22]], [.24, [.50]], [.12, [.34]], [0, [.46, .26]], [0, [.30]]].forEach(([ind, ws], i) => {
      let X = -.44 + ind;
      ws.forEach((w, j) => {
        const m = part(6, slab(w, .085, .06, .02), 0, 0, 0, {
          cr: i === 0 || i === 5 && j === 1 || i === 9 ? 1 : 2
        });
        words6.push({
          m,
          x: X + w / 2,
          y: .695 - i * .184,
          i,
          ox: rd() * 1.5,
          oy: rd() * .9,
          oz: .25 + (rd() + .5) * .7,
          rz: rd() * 2.6,
          rx: rd() * 1.6,
          ry: rd() * 1.8
        });
        X += w + .06;
      });
    });
  }
  const S1 = .96,
    S2 = .94,
    S3 = .90,
    S4 = .88,
    S5 = .90,
    S6 = .98,
    A1 = [-.02, -.30, 0],
    A2 = [.40, -.50, 0],
    A3 = [.04, -.24, 0],
    A4 = [.10, .24, 0],
    A5 = [.20, .44, 0],
    A6r = [.06, .28, 0],
    R1 = rm(...A1),
    R2 = rm(...A2),
    R3 = rm(...A3),
    R4 = rm(...A4),
    R5 = rm(...A5),
    R6 = rm(...A6r);
  [[S1, A1], [S2, A2], [S3, A3], [S4, A4], [S5, A5], [S6, A6r]].forEach(([k, r], i) => {
    const g = things[i + 1];
    g.rotation.set(...r);
    g.scale.setScalar(k);
  });
  // -- where things stand (two arrangements: wide screens, tall screens)
  let LAY = null;
  const LAYS = {
    wide: {
      C: [V(0, 0), V(-5.3, 2.05), V(-.9, 1.95), V(4.75, 2.0), V(.55, -.42), V(-4.2, -2.75), V(3.35, -2.55)],
      w: 16.9,
      h: 7.9,
      oy: -.06,
      a: [V(-7.75, 1.55), V(-6.75, 1.6, .2)],
      a2: [V(-3.7, 2.0, .2), V(-2.75, 3.0, .35)],
      b: [V(.55, .42, .5), V(1.7, .5, .2), V(2.5, .85, .05)],
      c: [V(6.75, 1.45, .1), V(7.75, .8), V(7.6, -.12), V(6.6, -.42), V(5.4, -.42), V(3.2, -.42), V(2.1, -.42)],
      run: V(5.9, -.42),
      c2: [V(-1.0, -.42), V(-3, -.42), V(-6.2, -.46), V(-7.75, -.95), V(-7.85, -1.95), V(-7.0, -2.65), V(-6.0, -2.75)],
      d: [V(-2.4, -2.75), V(-.6, -2.9), V(1.3, -3.75, .1)],
      e: [V(4.7, -1.35, .1), V(5.6, -2.3), V(6.6, -2.75), V(7.6, -2.7)]
    },
    tall: {
      C: [V(0, 0), V(-1.8, 3.95), V(1.75, 3.75), V(.35, .75), V(-.35, -1.45), V(-1.75, -3.85), V(1.85, -3.75)],
      w: 7.7,
      h: 11.0,
      oy: .1,
      a: [V(-3.35, 3.45), V(-2.95, 3.5, .3)],
      a2: [V(-.75, 3.85, .3), V(-.05, 4.75, .35)],
      b: [V(1.7, 2.0, .6), V(.5, 1.95, .4), V(-1.7, 2.0, .1), V(-3.05, 1.5), V(-3.1, .55), V(-2.3, .0)],
      c: [V(2.6, .15, .1), V(3.3, -.45), V(3.1, -1.2), V(2.4, -1.45), V(1.6, -1.45)],
      run: V(2.5, -1.4),
      c2: [V(-1.7, -1.45), V(-2.9, -1.7), V(-3.55, -2.6), V(-3.4, -3.6), V(-3.05, -3.85)],
      d: [V(-.25, -3.9), V(.25, -4.5), V(.6, -5.0, .1)],
      e: [V(2.7, -2.4, .1), V(3.45, -2.9), V(3.5, -4.0)]
    }
  };
  function plan(kind) {
    if (LAY && LAY.kind === kind) return;
    const L = LAYS[kind],
      C = L.C,
      RS = [0, R1, R2, R3, R4, R5, R6],
      SS = [1, S1, S2, S3, S4, S5, S6],
      at = (i, x, y, z = 0) => V(x, y, z).applyMatrix3(RS[i]).multiplyScalar(SS[i]).add(C[i]);
    things.forEach((g, i) => g.position.copy(C[i]));
    const h0 = at(3, HA.x, HA.y, HA.z),
      h1 = at(3, BT.x, BT.y, BT.z),
      cu = p => {
        const c = new THREE.CatmullRomCurve3(p, false, 'centripetal');
        c.arcLengthDivisions = 1600;
        c.len = c.getLength();
        c.near = v => {
          let b = 1e9,
            u = 0;
          for (let i = 0; i <= 1600; i++) {
            const d = c.getPointAt(i / 1600).distanceToSquared(v);
            if (d < b) {
              b = d;
              u = i / 1600;
            }
          }
          return u * c.len;
        };
        c.pt = s => c.getPointAt(cl(s / c.len));
        return c;
      };
    const pL = at(1, -PW / 2 - .10, -.36, .46),
      pR = at(1, PW / 2 + .10, -.18, .46),
      top = at(2, -.5, 1.22, 1.04),
      bot = at(2, -.5, -1.42, 1.04),
      gb = at(6, -.74, -1.30, .30),
      gt = at(6, -.74, 1.02, .30),
      sf = C[5],
      W1 = cu([...L.a, pL, pR, ...L.a2, at(2, -.62, 1.70, .95), top, at(2, -.5, .6, 1.04), at(2, -.5, -.6, 1.04), bot, ...L.b, h0]);
    const cx0 = C[4].x + S4 * (WRR + .24) + RB,
      W2 = cu([h1, at(3, CW / 2 + CC.x + .12, BT.y + .02, .18), ...L.c, V(C[4].x + .95, C[4].y, -.12), V(C[4].x + .4, C[4].y, -.48), V(C[4].x - .5, C[4].y, -.48), ...L.c2, sf.clone().add(V(-.95, -.0)), sf.clone(), sf.clone().add(V(.95, 0)), ...L.d, gb, at(6, -.74, -.4, .30), at(6, -.74, .45, .30), gt, at(6, -.45, 1.36, .22), at(6, .3, 1.40, .12), ...L.e]);
    const n1_ = W1.near.bind(W1),
      n2 = W2.near.bind(W2),
      s0 = n2(L.run),
      hit = n2(V(cx0, C[4].y)),
      c0 = n2(sf.clone().add(V(-1.25, 0))),
      cm = n2(sf),
      c1 = n2(sf.clone().add(V(1.25, 0))),
      b0 = n2(gb),
      b1 = n2(gt),
      vr = (hit - s0) / .95;
    LAY = {
      kind,
      ...L,
      at,
      W1,
      W2,
      h0,
      h1,
      s0,
      s1: hit,
      p1: keyed([[4.4, 0], [6.2, n1_(pL)], [9.2, n1_(pR)], [11.0, n1_(top) - .25], [11.6, n1_(top)], [14.1, n1_(bot)], [16.6, W1.len]]),
      p2: keyed([[21.3, 0], [22.3, s0, vr], [23.25, hit], [26.0, hit], [26.7, hit + 2.4, 3.6], [28.6, c0], [29.5, cm], [32.0, cm], [33.0, c1], [34.6, b0], [38.0, b1], [39.9, W2.len]])
    };
    LAY.L = [0, W1.len, W1.len + W2.len];
    const q = W1.len;
    LAY.ar = [[-9, 99], [-9, n1_(L.a2[0]) + 1.2], [n1_(pR) - .2, q + .2], [n1_(bot) + 1.4, q + 3.2], 0, [q + c0 - 2.6, q + c1 + 2.2], [q + b0 - 3.6, 99]];
    buildWire();
    LAY.dusty = false;
  }
  // -- the bead, at any moment
  const T3 = [17.4, 19.2];
  function bead(p) {
    const L = LAY;
    if (p < T3[0]) return L.W1.pt(L.p1(p));
    if (p < T3[1]) {
      const h = hopP((p - T3[0]) / (T3[1] - T3[0]));
      return L.at(3, h.x, h.y, h.z);
    }
    return L.W2.pt(L.p2(p));
  }
  const undo = p => qz((p - 45.0) / 2.2),
    inked = p => {
      const L = LAY,
        b = undo(p),
        s = p < T3[0] ? L.p1(p) : L.L[1] + L.p2(p);
      return b > 0 ? s * (1 - b) - .01 : s;
    };
  // -- the camera: overview, then close on each stop, then along with the bead at speed
  const CK = [[0, 0, 1, 0], [4.0, 0, 1, 0], [5.4, 1, 1, 0], [9.2, 1, 1, 0], [11.1, 2, .84, 0], [14.6, 2, .84, 0], [16.7, 3, 1, 0], [20.9, 3, 1, 0], [22.1, 4, 1.2, 1], [22.8, 4, 1.2, 1], [23.7, 4, 1.42, 0], [26.0, 4, 1.42, 0], [28.5, 5, 1.05, 0], [32.4, 5, 1.05, 0], [34.4, 6, .86, 0], [38.6, 6, .86, 0], [40.4, 0, 1, 0], [99, 0, 1, 0]];
  function camAt(p, b, Zo, Zf) {
    let i = 0;
    while (p >= CK[i + 1][0]) i++;
    const A = CK[i],
      B = CK[i + 1],
      e = qz((p - A[0]) / (B[0] - A[0])),
      g = K => {
        const c = LAY.C[K[1]],
          o = K[1] === 0;
        return {
          x: mix(o ? 0 : c.x, b.x, K[3]),
          y: mix(o ? LAY.oy : c.y + (K[1] === 2 ? .0 : K[1] === 3 ? .08 : K[1] === 6 ? .16 : 0), b.y, K[3]),
          z: Math.log(o ? Zo : Zf * K[2]),
          o: o ? 1 : 0
        };
      },
      a = g(A),
      q = g(B);
    // pull back a little on the way between two close-ups
    const far = !a.o && !q.o && A[1] !== B[1] ? Math.sin(e * Math.PI) * .34 : 0;
    const z = Math.exp(mix(a.z, q.z, e) - far),
      w = Math.abs(a.z - q.z) < .02 ? e : (z - Math.exp(a.z)) / (Math.exp(q.z) - Math.exp(a.z)) * Math.exp(q.z) / z,
      m = a.o !== q.o ? cl(w) : e;
    const ia = A[1] || B[1],
      ib = B[1] || A[1],
      bs = inked(p),
      ar = K => K[1] === 4 ? [bs - 4.6, bs + 4.6] : LAY.ar[K[1]],
      ra = ar(A),
      rb = ar(B);
    return {
      x: mix(a.x, q.x, m),
      y: mix(a.y, q.y, m),
      z,
      o: mix(a.o, q.o, e),
      i: mix(ia, ib, e),
      l: mix(ra[0], rb[0], e),
      h: mix(ra[1], rb[1], e)
    };
  }
  // -- the wire
  const WU = {
      ...GUn,
      uIn: n1(0),
      a: n1(1),
      cL: {
        value: INKc
      },
      cP: {
        value: PAPc
      },
      cA: {
        value: REDc
      }
    },
    wireM = new THREE.ShaderMaterial({
      uniforms: WU,
      vertexShader: `attribute float s;varying vec3 n,e,w;varying vec2 v;varying float S;void main(){v=uv;S=s;w=position;n=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);e=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `precision highp float;uniform float uIn,uLn,a;uniform vec3 cL,cP,cA;uniform vec4 uFo;uniform vec3 uAr;varying vec3 n,e,w;varying vec2 v;varying float S;${noise}${ENG}
void main(){vec3 N=normalize(n);if(dot(N,normalize(e))<0.)N=-N;float past=step(S,uIn);float lit=max(0.,dot(N,normalize(vec3(-.55,.72,.50)))),fr=1.-abs(dot(N,normalize(e)));
 float dk=clamp(1.04-lit*1.18+mix(-.12,.55,past),0.,1.);float ik=eng(S*uLn*.5+v.y*2.+dk*.6,clamp(dk*.95,.0,.96));ik=max(ik,smoothstep(.80,.9,fr));
 float r=length((w.xy-uFo.xy)*vec2(1.,1.15)),k=a*(1.-smoothstep(uFo.z,uFo.w,r))*smoothstep(uAr.x-uAr.z,uAr.x,S)*(1.-smoothstep(uAr.y,uAr.y+uAr.z,S));if(.55*vn(vec2(S*5.,v.y*3.))+.45*hash(floor(S*34.))<(1.-k)*1.05-.02)discard;
 gl_FragColor=vec4(mix(cP,cL,ik),1.);}`
    });
  const wire = new THREE.Group();
  // a ruled scale under the fast stretch
  const tickU = {
      uFo: GUn.uFo,
      uAr: GUn.uAr,
      a: n1(1),
      uIn: WU.uIn
    },
    tickM = new THREE.ShaderMaterial({
      uniforms: tickU,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float s;varying vec2 w;varying float S;void main(){w=position.xy;S=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform vec4 uFo;uniform vec3 uAr;uniform float a,uIn;varying vec2 w;varying float S;void main(){float k=a*(1.-smoothstep(uFo.z,uFo.w,length(w-uFo.xy)))*smoothstep(uAr.x-uAr.z,uAr.x,S)*(1.-smoothstep(uAr.y,uAr.y+uAr.z,S));vec3 c=S<uIn&&S>uIn-2.6?vec3(.824,.216,.173):vec3(.055);gl_FragColor=vec4(c,k*(S<uIn?.85:.38));}`
    });
  let ticks = null;
  function buildWire() {
    while (wire.children.length) {
      const c = wire.children.pop();
      c.geometry.dispose();
    }
    LAY && [LAY.W1, LAY.W2].forEach((c, i) => {
      const n = Math.round(c.len * 26),
        g = new THREE.TubeGeometry(c, n, WR, 10, false),
        s = new Float32Array(g.attributes.position.count);
      for (let k = 0; k < s.length; k++) s[k] = LAY.L[i] + g.attributes.uv.getX(k) * c.len;
      g.setAttribute('s', new THREE.BufferAttribute(s, 1));
      const m = new THREE.Mesh(g, wireM);
      m.frustumCulled = false;
      m.renderOrder = 20;
      wire.add(m);
    });
    // small studs where the line is cut
    [[LAY.W1.pt(0), 0], [LAY.h0, LAY.L[1]], [LAY.h1, LAY.L[1]], [LAY.W2.pt(1e9), LAY.L[2]]].forEach(([p, s]) => {
      const g = new THREE.SphereGeometry(WR * 1.9, 20, 14);
      g.translate(p.x, p.y, p.z);
      g.setAttribute('s', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(s), 1));
      const m = new THREE.Mesh(g, wireM);
      m.frustumCulled = false;
      wire.add(m);
    });
    const pos = [],
      ss0 = [],
      ix = [];
    let j = 0;
    for (let s = LAY.s0; s <= LAY.s1; s += .14, j++) {
      const p = LAY.W2.pt(s),
        h = j % 5 ? .10 : .22,
        w = .0075,
        y = p.y - .17,
        o = pos.length / 3;
      pos.push(p.x - w, y, 0, p.x + w, y, 0, p.x + w, y - h, 0, p.x - w, y - h, 0);
      for (let k = 0; k < 4; k++) ss0.push(LAY.L[1] + s);
      ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(ss0, 1));
    g.setIndex(ix);
    tickM.side = THREE.DoubleSide;
    if (ticks) {
      ticks.geometry.dispose();
      ticks.geometry = g;
    } else {
      ticks = new THREE.Mesh(g, tickM);
      ticks.frustumCulled = false;
      ticks.renderOrder = 19;
    }
  }
  // -- grains: chips, a dotted jump, slipstream, the storm, loose dust on the page, and the bead's own trail
  const SH = [[1, 4200, .13], [3, 1300, 1], [4, 11000, .46], [5, 13000, .50], [6, 3200, 1], [0, 6500, 1]],
    IN = SH.reduce((t, s) => t + s[1], 0),
    NTR = 24,
    ig0 = new THREE.BufferGeometry();
  {
    const q = new Float32Array(IN * 4),
      r = new Float32Array(IN * 4),
      h = new Float32Array(IN * 4);
    let i = 0;
    for (const [id, n, m] of SH) for (let j = 0; j < n; j++, i++) {
      for (let k = 0; k < 4; k++) {
        q[i * 4 + k] = Math.random();
        r[i * 4 + k] = Math.random();
      }
      r[i * 4] *= m;
      h[i * 4] = id;
      h[i * 4 + 1] = Math.random();
    }
    ig0.setAttribute('position', new THREE.BufferAttribute(new Float32Array(IN * 3), 3));
    ig0.setAttribute('q', new THREE.BufferAttribute(q, 4));
    ig0.setAttribute('r', new THREE.BufferAttribute(r, 4));
    ig0.setAttribute('h', new THREE.BufferAttribute(h, 4));
  }
  const IU = {
    ...GUn,
    uKn: {
      value: new Float32Array(7)
    },
    uSn: {
      value: new Float32Array(7).fill(1)
    },
    uAn: {
      value: new Float32Array(7)
    },
    uCn: {
      value: Array.from({
        length: 7
      }, () => V(0, 0))
    },
    uRn: {
      value: Array.from({
        length: 7
      }, () => new THREE.Matrix3())
    },
    uHp: {
      value: Array.from({
        length: 12
      }, () => V(0, 0))
    },
    uTr: {
      value: Array.from({
        length: NTR
      }, () => V(0, 0))
    },
    uP: PU.uP,
    uVis: n1()
  };
  const ipts = new THREE.Points(ig0, new THREE.ShaderMaterial({
    uniforms: IU,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 q,r,h;uniform float uKn[7],uSn[7],uAn[7];uniform vec3 uCn[7],uHp[12],uTr[${NTR}];uniform mat3 uRn[7];uniform float uP,uVis;varying float o;varying vec3 k;${SHP}
G shp(float id,float kk){G g;g.red=0.;g.vis=1.;g.free=0.;g.n=vec3(0.);g.p=vec3(0.);
 if(id<.5){g.p=vec3(h.xy*${HS},0.);g.free=2.;g.vis=h.z*.75;
  if(h.w>.5){float t=fract(r.y+uT*(.035+.03*r.z)),e=t*t;g.p+=vec3(.18*sin(t*5.+r.w*6.)*t+e*.55*(r.w-.25),e*1.35+.1*t,.35*(r.z-.5)*t);g.p.x+=.10*sin(g.p.y*4.+uT*.5)*t;g.vis=(1.-t)*.95;g.free=1.;g.red=step(.62,r.w);}}
 else if(id<1.5){vec3 d=dirv(q.x,q.y),n;float w=wipe(d,kk),rr=rock(d,n);g.p=d*mix(rr,1.,w);g.n=normalize(mix(n,d,w));g.red=smoothstep(.05,.5,w*(1.-w)*4.);
  if(r.x<.13){float t=clamp((kk-.66*(.5-.5*d.y)-.06)/.27,0.,1.);g.p=d*rr*(1.+t*(.25+1.5*r.y*r.y))+vec3((r.z-.5)*.5*t,-t*t*.95,0.);g.vis=t>0.?1.-smoothstep(.5,1.,t):.6;g.red=step(.001,t)*step(.35,r.w);g.free=1.;}}
 else if(id<2.5){float j=q.z<.86?floor(q.z/.86*4.):4.+floor((q.z-.86)/.14*5.);float f=q.w<.42?0.:q.w<.70?1.:q.w<.89?2.:3.;vec3 h2,c;layer(j,kk,h2,c);boxf(f,q.xy,h2,g.p,g.n);g.p+=c;
  if(r.x<.07){float y=q.x*2.-1.;float g2=ez(kk*1.5-.24);g.p=vec3(-.62,y*(1.5*(.31+mix(.40,.012,g2))+.16),.735)+vec3((r.y-.5)*.022,0.,(r.z)*.02);g.free=1.;g.red=1.;g.vis=.95;}}
 else if(id<3.5){float j=floor(q.z*9.),t=j/8.;vec3 d=dirv(q.x,q.y);g.p=d*.30+hop(min(t,kk))+vec3(0.,0.,t*.55);g.n=d;g.vis=mix(.25,1.,t*t);g.red=0.;
  if(r.x<.12){float u=q.x*kk;g.p=hop(u)+vec3((r.y-.5)*.018,(r.z-.5)*.018,-.05);g.free=1.;g.red=1.;float w=fract(uT*.22);g.vis=.55+.45*step(.5,fract(u*34.));g.vis*=step(.5,fract(u*17.));}}
 else if(id<4.5){vec3 n;g.p=drop(dirv(q.x,q.y),kk,n);g.n=n;
  if(r.x<.46){float ln=floor(q.z*70.),a=fract(ln*.61803)*6.28318,R0=.10+.92*fract(ln*.7548+.1);float x=q.x,sp=1.1+1.5*fract(ln*.317);float X=mix(1.9,-3.3,x);float body=.60*sqrt(max(0.,1.-pow(clamp((X-.62)/ (X>.62?.60:1.86),-1.,1.),2.)))*(1.-.35*step(X,.62)*clamp((.62-X)/1.86,0.,1.));float R1=sqrt(R0*R0*.42+body*body*1.12);
   g.p=vec3(X*mix(.35,1.,kk),cos(a)*R1,sin(a)*R1)+(r.yzw-.5)*.008;float ds=fract(x*(1.6+2.*fract(ln*.23))-(-uT)*sp*-.9+fract(ln*.43));g.vis=smoothstep(.0,.55,ds)*step(ds,.62)*smoothstep(0.,.10,x)*(1.-smoothstep(.55,1.,x));g.free=1.;g.red=step(.66,fract(ln*.379));}}
 else if(id<5.5){float f=q.w<.34?0.:q.w<.67?1.:2.;boxf(f,q.xy,vec3(.72),g.p,g.n);
  if(r.x<.50){float a=6.28318*r.y+uT*(.22+.30*r.z)*(r.w<.5?1.:-1.),R0=1.42+.85*r.z*r.z+.16*sin(a*3.+uT*.7+r.w*9.);float inc=(floor(r.w*7.)/7.-.45)*2.3+.18*sin(uT*.3+r.w*20.);vec3 c=vec3(cos(a)*R0,sin(a*2.+uT*.5+floor(r.w*7.))*.20+(q.y-.5)*.16*(1.+q.x),sin(a)*R0);c.xy=mat2(cos(inc),sin(inc),-sin(inc),cos(inc))*c.xy;g.p=c*mix(.92,1.,kk);g.free=1.;g.n=vec3(0.);g.red=step(.36,fract(floor(r.w*7.)*.618+.2));g.vis=.85;}}
 else if(id>99.){float a=6.28318*r.y+uT*(.35+.3*r.z),R0=.95+1.05*r.w*r.w;g.p=vec3(cos(a)*R0,(q.y-.5)*1.5*(1.2-.5*r.w)+.12*sin(a*3.+uT),sin(a)*R0);g.p.x+=.35*sin(uT*.4+r.x*6.);g.free=step(r.x,.55);g.vis=.8*g.free;g.red=step(.45,r.z);}
 else{vec3 N,T;vec3 c=tubeP(q.x,kk,N,T);vec3 B=cross(T,N);float a=6.28318*q.y;g.n=N*cos(a)+B*sin(a);g.p=c+g.n*.05;float u=fract(q.x-uT*.055);g.red=smoothstep(.05,.035,abs(u-.5));
  if(r.x<.10){float w=1.-kk;g.p=c+g.n*(.06+w*(.2+1.1*r.y*r.y)+.03*sin(uT+r.z*9.));g.free=1.;g.vis=.25+.7*w;g.red=step(.7,r.w);}}
 return g;}

void main(){int i=int(h.x+.5);vec3 p;float vis,red;
 if(i==0){float t=q.x*q.x*${NTR - 1}.;int j=int(min(t,${NTR - 2}.));vec3 a=uTr[j],b=uTr[j+1];p=mix(a,b,t-float(j));float ag=t/${NTR - 1}.,mv=smoothstep(.02,.16,length(a-b)*4.+length(uTr[0]-p)*.12);p+=(r.xyz-.5)*(.10+.95*ag*ag)+vec3(0.,-.25*ag*ag*r.w,0.);p+=.05*vec3(sin(uT*2.+r.x*40.),cos(uT*1.7+r.y*40.),0.)*ag;vis=(1.-ag)*mv*.95;red=step(.30,r.w);}
 else if(i==3){float t=q.x*uKn[3]*11.;int j=int(min(t,10.));p=mix(uHp[j],uHp[j+1],t-float(j))+(r.xyz-.5)*.02;vis=step(.5,fract(q.x*26.))*.9;red=1.;}
 else if(i==6){p=(q.xyz-.5)*vec3(2.5,2.9,1.5)+vec3(0.,0.,.45);p+=.10*vec3(sin(uT*.9+r.x*40.),cos(uT*.7+r.y*40.),sin(uT*.5+r.z*40.));float up=clamp(uKn[6]*1.5-r.w*.5,0.,1.);p*=1.+up*.9;p=uRn[6]*(p*uSn[6])+uCn[6];vis=(1.-up)*.75;red=step(.62,r.w);}
 else{G A=shp(h.x,uKn[i]);p=uRn[i]*(A.p*uSn[i])+uCn[i];vis=A.vis*step(.5,A.free)*step(A.free,1.5);red=A.red;if(i==5){vec3 l=uRn[5]*A.p;if(l.z>-.4)vis*=smoothstep(1.10,1.34,length(l.xy));vis*=.9;}}
 vis*=uAn[i];k=mix(vec3(.055),vec3(.824,.216,.173),step(.5,red));vec4 mv=modelViewMatrix*vec4(p,1.);mv.xyz+=normalize(-mv.xyz)*.02;gl_Position=projectionMatrix*mv;gl_PointSize=uP*(.62+r.y*.85)*(i==4?1.5:i==0?1.25:1.)*13./-mv.z;o=vis*uVis;}`,
    fragmentShader: `varying float o;varying vec3 k;void main(){float d=length(gl_PointCoord-.5);if(d>.5||o<.01)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.3,d));}`
  }));
  ipts.frustumCulled = false;
  ipts.renderOrder = 60;
  // -- where the hero's dust lands: on the outlines of everything, before the first move
  const mt = new Float32Array(N * 4);
  pg.setAttribute('mt', new THREE.BufferAttribute(mt, 4));
  function dustPlan() {
    const R = Math.random,
      L = LAY,
      keep = dg.matrix.clone();
    dg.matrix.identity();
    pose9(0, bead(0), 0);
    dg.updateMatrixWorld(true);
    const seg = [],
      cum = [];
    let tot = 0;
    const v0 = V(0, 0),
      v1 = V(0, 0);
    things.forEach(g => g.traverse(m => {
      if (!m.dust || !m.geometry.userData.o) return;
      const {
        o,
        ho,
        z
      } = m.geometry.userData;
      [o, ho].forEach(l => l && [z, -z].forEach(zz => l.forEach((p, i) => {
        const q = l[(i + 1) % l.length];
        v0.set(p[0], p[1], zz).applyMatrix4(m.matrixWorld);
        v1.set(q[0], q[1], zz).applyMatrix4(m.matrixWorld);
        const d = v0.distanceTo(v1);
        if (d < 1e-4) return;
        tot += d;
        seg.push(v0.clone(), v1.clone());
        cum.push(tot);
      })));
    }));
    const cs = [L.W1, L.W2].map(c => c.getSpacedPoints(900)),
      q = V(0, 0);
    for (let i = 0; i < N; i++) {
      const z = R();
      let w = 1;
      if (z < .27) {
        const s = R() * L.L[2],
          j = s < L.L[1] ? 0 : 1,
          a = R() * 6.283;
        q.copy(cs[j][Math.round((s - L.L[j]) / (L.L[j + 1] - L.L[j]) * 900)]);
        q.x += (R() - .5) * .03;
        q.y += Math.sin(a) * WR;
        q.z += Math.cos(a) * WR;
      } else if (z < .35) {
        const y = 1 - 2 * R(),
          r = Math.sqrt(1 - y * y),
          a = R() * 6.283;
        q.set(Math.cos(a) * r, y, Math.sin(a) * r);
        let k = 1.42;
        for (const w of PL) {
          const c = q.x * w.x + q.y * w.y + q.z * w.z;
          if (c > .05) k = Math.min(k, w.w / c);
        }
        q.multiplyScalar(SR * k).add(L.W1.pt(0));
      } else if (z < .965) {
        const t = R() * tot;
        let a = 0,
          b = cum.length - 1;
        while (a < b) {
          const m = a + b >> 1;
          cum[m] < t ? a = m + 1 : b = m;
        }
        q.lerpVectors(seg[a * 2], seg[a * 2 + 1], R());
        q.x += (R() - .5) * .018;
        q.y += (R() - .5) * .018;
      } else {
        q.set((R() - .5) * L.w * 1.25, (R() - .5) * L.h * 1.3, (R() - .5) * 3);
        w = .3;
      }
      mt[i * 4] = q.x;
      mt[i * 4 + 1] = q.y;
      mt[i * 4 + 2] = q.z;
      mt[i * 4 + 3] = w;
    }
    pg.attributes.mt.needsUpdate = true;
    dg.matrix.copy(keep);
    L.dusty = true;
  }
  // -- every thing, at this moment of the story
  const SR = .50,
    wh = V(0, 0);
  function pose9(p, b, bk) {
    const L = LAY,
      loc = (i, y) => {
        wh.copy(b).sub(L.C[i]).applyMatrix3(new THREE.Matrix3().copy([0, R1, R2, R3, R4, R5, R6][i]).transpose()).divideScalar([1, S1, S2, S3, S4, S5, S6][i]);
        return y ? wh.y : wh.x;
      };
    {
      const x = p < 5.4 ? -9 : p > 10 ? 9 : loc(1),
        k = cl((x + PW / 2) / PW * 1.04 - .02) * (1 - bk);
      phS.u.k.value = k <= 0 ? -.1 : k >= 1 ? 1.1 : k;
      TILES.forEach((t, i) => {
        const e = qz((k - .35 - i * .12) / .34);
        t.g.position.set(t.x + t.off[0] * (1 - e), t.y + t.off[1] * (1 - e), t.z + t.off[2] * (1 - e) * .4);
        t.g.rotation.set(t.off[3] * .7 * (1 - e), t.off[3] * (1 - e), t.off[2] * (1 - e));
      });
    }
    {
      const y = p < 10.8 ? 3 : p > 15 ? -3 : loc(2, 1),
        z = v => qz((v - y) / .66) * (1 - bk),
        g = [z(.98), z(.36), z(-.24)],
        G = .43,
        o = [1, -1, 1, -1],
        y3 = -1.0,
        y2 = y3 + .435 + G * (1 - g[2]),
        y1 = y2 + .245 + G * (1 - g[1]),
        y0 = y1 + .32 + G * .9 * (1 - g[0]);
      [y0, y1, y2, y3].forEach((v, i) => {
        const e = 1 - g[Math.min(i, 2)];
        lays[i].position.set(o[i] * .20 * e, v, o[i] * .08 * e);
      });
      L.ly = [y0, y1, y2, y3];
      L.lg = g;
    }
    {
      const k = cl((p - T3[0]) / (T3[1] - T3[0])) * (1 - bk),
        e = hopE(k),
        c = cardAt(e);
      card.position.copy(c);
      card.scale.setScalar(cardS(e));
      card.rotation.set(0, Math.sin(k * Math.PI) * -.5, Math.sin(k * Math.PI) * .10);
      GH.forEach(g => {
        g.a.value = things[3].a.value * (k > g.t + .05 ? 1 : 0);
        g.visible = k > g.t + .05 && g.a.value > .02;
      });
      L.k3 = k;
    }
    {
      const k = cl((p - 22.15) / 1.1),
        f = .4 * 6.28318 * k * (1 - bk);
      hand.rotation.z = -f;
      dl.u.uSec.value = f;
      const push = ss(23.1, 23.25, p) * (1 - ss(26.0, 26.2, p));
      crown.position.x = WRR + .13 - .055 * push;
    }
    {
      const c = qz((p - 29.7) / 1.0) * (1 - bk);
      door.rotation.y = 1.95 * (1 - c);
      wheel.rotation.z = -5.2 * qz((p - 30.5) / 1.2) * (1 - bk);
      L.k5 = c;
    }
    {
      const y = p < 34 ? -9 : p > 39 ? 9 : loc(6, 1);
      let sum = 0;
      for (const w of words6) {
        const e = qz((y - w.y + .30) / .42) * (1 - bk),
          q = 1 - e;
        sum += e;
        w.m.position.set(w.x + w.ox * q, w.y + w.oy * q, .085 + w.oz * q + Math.sin(e * Math.PI) * .18);
        w.m.rotation.set(w.rx * q, w.ry * q, w.rz * q);
      }
      L.k6 = sum / words6.length;
    }
  }
  const dg = new THREE.Group();
  dg.matrixAutoUpdate = false;
  plan(vw < vh * .8 ? 'tall' : 'wide');
  dg.add(ticks, wire, B1, B4, ...things, ipts);
  dg.visible = false;
  scene.add(dg);
  // -- the clock and the frame
  const DK = {
    on: false,
    T: TS,
    tw: null,
    drag: null,
    play: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    front: 0,
    rx: 0,
    ry: 0,
    ex: 0
  };
  function jumpTo(n) {
    n = Math.max(0, n);
    const to = stopT(n) + (n ? .35 : 0),
      d = Math.abs(to - DK.T);
    DK.tw = {
      from: DK.T,
      to,
      t: 0,
      d: cl(.9 + d * .06, .9, 1.7)
    };
  }
  const turn = d => {
    const n = stopN(DK.tw ? DK.tw.to : DK.T);
    jumpTo(n + d);
  };
  const dkEl = $('#deck'),
    dT = $('#deck .dt'),
    dB = $('#deck .db'),
    dN = $('#deck .dn'),
    dLb = $('#deck .dl');
  let shown = -1;
  dLb.innerHTML = STOPS.slice(1, 7).map((c, i) => `<button class="m" data-i="${i + 1}"><b>0${i + 1}</b> ${esc(c.t.replace(/\*/g, ''))}</button>`).join('');
  const labs = [...dLb.children];
  labs.forEach(b => b.onclick = () => {
    pick(+b.dataset.i);
  });
  const pick = i => {
    const n = stopN(DK.T),
      b = Math.floor((n - 1) / NS) * NS;
    jumpTo((n ? Math.max(0, b) : 0) + i + (stopIx(DK.T) === 7 ? NS : 0));
  };
  const markup = t => t.split(' ').map((w, i) => {
    const em = w[0] === '*',
      s = esc(w.replace(/\*/g, ''));
    return `<span class="w ${em ? 's' : ''}"><span style="--i:${i}">${s}</span></span>`;
  }).join(' ');
  function say(i) {
    if (i === shown) return;
    shown = i;
    [...dT.children].forEach(q => {
      q.classList.remove('on');
      q.classList.add('off');
      setTimeout(() => q.remove(), 420);
    });
    const q = document.createElement('h2');
    q.className = 'd';
    q.innerHTML = markup(STOPS[i].t);
    dT.append(q);
    fitT(q);
    q.offsetWidth;
    q.classList.add('on');
    dB.classList.remove('on');
    dB.offsetWidth;
    dB.innerHTML = `<p>${esc(STOPS[i].x)}</p>${STOPS[i].cta ? '<button class="m" id="dcta">Start a conversation →</button>' : ''}`;
    dB.classList.add('on');
    if (STOPS[i].cta) $('#dcta').onclick = () => fly(RN - 1);
    dN.innerHTML = i > 0 && i < 7 ? `How I think&ensp;<b>0${i}</b> / 06` : '';
  }
  function fitT(q) {
    const g = Math.min(40, Math.max(16, vw * .028));
    q.style.fontSize = '100px';
    const n = q.offsetWidth / 100;
    q.style.fontSize = (vw < 701 ? Math.min(vw * .115, vh * .062, (vw - 2 * g) / n) : Math.min(vw * .066, vh * .125, vw * .64 / n)) + 'px';
  }
  addEventListener('resize', () => {
    const q = dT.lastChild;
    if (q) fitT(q);
    plan(vw < vh * .8 ? 'tall' : 'wide');
  });
  const DS = 1.4,
    cardsIn = r => ss(.95, 1.32, r) * (1 - ss(DS + .14, DS + .50, r));
  let sheetY = 0,
    lastSh = -1;
  const sheet = $('#sheet'),
    ragged = () => {
      let e = '';
      const n = Math.ceil(vw / 22);
      for (let x = 0; x < n; x++) for (let y = 0; y < 5; y++) if (Math.random() < [.10, .24, .45, .70, .90][y]) e += `<rect x="${x * 22}" y="${y * 22}" width="22.5" height="22.5"/>`;
      sheet.innerHTML = `<svg width="${n * 22}" height="110" aria-hidden="true">${e}</svg>`;
    };
  ragged();
  addEventListener('resize', ragged);
  function sheetFrame() {
    sheetY = cl((sr - (DS + .34)) / .46);
    sheetY = sheetY * sheetY * (3 - 2 * sheetY);
    if (sheetY !== lastSh) {
      lastSh = sheetY;
      sheet.style.visibility = sheetY > 0 && sheetY < 1 ? 'visible' : 'hidden';
      sheet.style.transform = `translate3d(0,${(1 - sheetY) * (vh + 110)}px,0)`;
    }
    PU.uEd.value = sheetY >= 1 ? 9 : sheetY <= 0 ? -9 : -1.06 + sheetY * 2.2;
  }
  const mA = new THREE.Matrix4(),
    mB = new THREE.Matrix4(),
    pv = V(0, 0),
    q4 = new THREE.Quaternion();
  function deckFrame(now, dt) {
    const r = sr,
      vis = r > .5 && r < DS + .95;
    DK.on = !CS.on && r > DS - .12 && r < DS + .12;
    root.classList.toggle('deck', DK.on);
    PU.uFc.value = ss(.42, 1.12, r) * (1 - ss(DS + .22, DS + .88, r));
    PU.uOw.value = vis ? 1 : 0;
    if (!vis) {
      dg.visible = false;
      if (dkEl.classList.contains('on')) dkEl.classList.remove('on');
      if (r < .3 && DK.T !== TS) {
        DK.T = TS;
        DK.tw = null;
        shown = -1;
      }
      return;
    }
    // time
    if (DK.drag) {
      DK.T += (DK.drag.to - DK.T) * (1 - Math.exp(-dt * 11));
    } else if (DK.tw) {
      const w = DK.tw;
      w.t += dt;
      DK.T = mix(w.from, w.to, qz(w.t / w.d));
      if (w.t >= w.d) DK.tw = null;
    } else if (!CS.on && r > DS - .2 && r < DS + .2 && DK.play && !document.hidden) DK.T += dt * PACE;
    const p = phase(DK.T),
      L = LAY,
      ci = cardsIn(r);
    const b = bead(p),
      bk = undo(p),
      st = vw < 701;
    DK.front = stopIx(DK.tw ? DK.tw.to : DK.T);
    // camera
    const zc = cam.position.z,
      u = 2 * zc * TAN / vh,
      X = q => (q - vw / 2) * u + cam.position.x,
      Y = q => cam.position.y - (q - vh / 2) * u,
      g = Math.min(40, Math.max(16, vw * .028)),
      top = st ? .385 : .315,
      Zo = Math.min((vw - 2 * g) / L.w, vh * ((st ? .915 : .925) - top) / L.h),
      Zf = Math.min(vh * (st ? .20 : .222), vw * (st ? .262 : .17));
    let c = camAt(p, b, Zo, Zf);
    const pull = ss(DS + .04, DS + .42, r);
    if (pull > 0) {
      const z = Math.exp(mix(Math.log(c.z), Math.log(Zo), pull)),
        m = Math.abs(c.z - Zo) < .5 ? pull : cl((z - c.z) / (Zo - c.z) * Zo / z);
      c = {
        ...c,
        x: mix(c.x, 0, m),
        y: mix(c.y, L.oy, m),
        z,
        o: mix(c.o, 1, pull)
      };
    }
    const near = 1 - c.o;
    DK.cam = c;
    const ay = mix(top + (st ? .55 : .61) / 2, st ? .655 : .59, near) * vh;
    DK.rx += (-mouse.sy * .10 - DK.rx) * .1;
    DK.ry += (mouse.sx * .14 - DK.ry) * .1;
    mA.makeRotationFromEuler(E3.set(DK.rx * (1 + near) + .0, DK.ry * (1 + near) * .8 + Math.sin(now / 5200) * .03 * near, 0, 'XYZ'));
    q4.setFromRotationMatrix(mA);
    dg.matrix.makeTranslation(X(vw / 2), Y(ay), 0).multiply(mA).multiply(mB.makeScale(c.z * u, c.z * u, c.z * u)).multiply(mB.makeTranslation(-c.x, -c.y, 0));
    dg.matrixWorldNeedsUpdate = true;
    PU.uMG.value.copy(dg.matrix);
    PU.uCg.value = 1 - ss(.35, .95, ci);
    GUn.uLn.value = Zf / 3.7;
    GUn.uLd.value = Math.log2(Zf / c.z);
    const wide = Math.max(vw / 2, vh * .6) / c.z;
    GUn.uFo.value.set(c.x, c.y, mix(st ? wide * 1.0 : wide * .72, 60, ss(.55, 1, c.o)), mix(st ? wide * 1.7 : wide * 1.12, 90, ss(.55, 1, c.o)));
    {
      const w = ss(.93, 1, c.o);
      GUn.uAr.value.set(mix(c.l, -30, w), mix(c.h, 90, w), 1.1);
    }
    // each stop at this moment
    const prox = i => {
        const d = Math.hypot(L.C[i].x - c.x, L.C[i].y - c.y),
          e = 1 - ss(wide * (st ? .62 : .50), wide * (st ? 1.3 : .98), d);
        return Math.max(e * (1 - ss(.5, .92, Math.abs(i - c.i))), ss(.93, 1, c.o));
      },
      vis1 = (i, x = 1) => cl(ci * 1.25 - .04 * i) * prox(i) * x;
    for (let i = 1; i < 7; i++) {
      things[i].a.value = vis1(i);
      things[i].visible = things[i].a.value > .02;
    }
    pose9(p, b, bk);
    if (!L.dusty) dustPlan(), pose9(p, b, bk);
    const k1 = p < 20 ? cl((p - 6.2) / 3.0) : 1,
      rb = p < 20 ? mix(SR, RB, qz((p - 6.4) / 3.0)) : RB,
      k4 = Math.max(ss(22.0, 22.35, p) * (1 - ss(23.0, 23.22, p)), .75 * ss(26.4, 26.8, p) * (1 - ss(27.5, 28.1, p))),
      fresh = p > 41.8;
    const use4 = k4 > .001;
    let ba = ci;
    if (p > 40) ba *= 1 - ss(41.0, 41.8, p);
    {
      const m = B1.u;
      if (fresh) {
        m.uC.value.copy(L.W1.pt(0));
        m.uS.value = SR;
        m.uK.value = 0;
        m.a.value = ss(41.8, 43.2, p) * ci;
      } else {
        m.uC.value.copy(b);
        m.uS.value = rb;
        m.uK.value = k1;
        m.a.value = ba;
      }
      const sp = fresh ? p - TL + TA : p;
      m.uR.value.copy(rm(.10 + ss(4.4, 9.8, sp) * 3.6, sp * .16 * (sp < 12 ? 1 : 0) + (sp < 12 ? 0 : 1.92), .06));
      B1.visible = m.a.value > .01 && !use4;
    }
    {
      const m = B4.u;
      B4.visible = use4 && ba > .01;
      if (B4.visible) {
        const d = L.W2.getTangentAt(cl(L.p2(p) / L.W2.len)),
          s = RB * mix(1, 1.4, k4) / .6;
        m.uR.value.setFromMatrix4(M4.makeRotationFromEuler(E3.set(0, 0, Math.atan2(d.y, d.x), 'XYZ')));
        m.uS.value = s;
        m.uK.value = k4;
        m.uC.value.copy(b).addScaledVector(d, -.30 * k4 * s);
        m.a.value = ba;
      }
    }
    const nm = B1.u.vN.value.setFromMatrix4(mB.makeRotationFromQuaternion(q4.setFromRotationMatrix(mA)));
    B4.u.vN.value = nm;
    WU.uIn.value = tickU.uIn.value = inked(p);
    WU.a.value = ci;
    tickU.a.value = ss(.5, 1, ci);
    // grains
    const K = IU.uKn.value,
      Sn = IU.uSn.value,
      A = IU.uAn.value,
      Cn = IU.uCn.value,
      Rn = IU.uRn.value;
    K[1] = k1;
    Sn[1] = .46;
    Cn[1].copy(b);
    Rn[1].identity();
    A[1] = p > 6.2 && p < 9.8 ? vis1(1) : 0;
    K[3] = L.k3;
    A[3] = vis1(3);
    for (let j = 0; j < 12; j++) {
      const h = hopP(j / 11);
      IU.uHp.value[j].copy(L.at(3, h.x, h.y, h.z - .05));
    }
    K[4] = k4;
    Sn[4] = B4.u.uS.value;
    Cn[4].copy(B4.u.uC.value);
    Rn[4].copy(B4.u.uR.value);
    A[4] = use4 ? k4 * ci : 0;
    K[5] = 1;
    Sn[5] = S5 * mix(1.28, 1.02, c.o);
    Cn[5].copy(L.C[5]);
    Rn[5].copy(rm(.2, .3, 0));
    A[5] = vis1(5) * mix(mix(.45, 1, L.k5), .5, c.o);
    K[6] = L.k6;
    Sn[6] = S6;
    Cn[6].copy(L.C[6]);
    Rn[6].copy(R6);
    A[6] = vis1(6);
    A[0] = p > 7.6 && p < 40.4 ? ci : 0;
    for (let j = 0; j < NTR; j++) IU.uTr.value[j].copy(bead(Math.max(0, p - j * .045)));
    IU.uVis.value = ss(.6, 1, ci);
    ipts.visible = ci > .6;
    // words
    dg.visible = true;
    const talk = r > DS - .28 && r < DS + .16;
    dkEl.classList.toggle('on', talk);
    if (talk) say(DK.front);
    const lo = c.o > .9 && DK.on;
    dkEl.classList.toggle('ov', lo);
    labs.forEach((q, i) => {
      const j = i + 1,
        o = LB[L.kind],
        w = L.C[j];
      const x = vw / 2 + (w.x + o[i][0] - c.x) * c.z,
        y = ay - (w.y + o[i][1] - c.y) * c.z;
      if (lo || q._x !== undefined && c.o > .6) q.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
      q._x = x;
    });
    // notes that belong to a drawing
    const pr = v => {
      pv.copy(v).applyMatrix4(dg.matrix).project(cam);
      return [(pv.x + 1) / 2 * vw, (1 - pv.y) / 2 * vh];
    };
    const g0 = st ? 12 : 20;
    TG.forEach(([i, f, g], j) => {
      const q = tags[j],
        o = DK.on && c.o < .12 && Math.abs(c.i - i) < .25 && g(p);
      q.classList.toggle('on', !!o);
      if (Math.abs(c.i - i) < .6 && c.o < .6) {
        const v = f(L),
          m = pr(L.at(i, ...v));
        q.style.transform = `translate(${cl(m[0], g0, vw - g0 - q.offsetWidth).toFixed(1)}px,${m[1].toFixed(1)}px)`;
      }
    });
    // where the story is
    segs.forEach((q, i) => {
      const a = stopT(i + 1) - .75,
        z = (i < 5 ? STOPS[i + 2].T : STOPS[7].T) - .75;
      q.lastChild.style.transform = `scaleX(${cl((p - (i ? a : TS)) / (z - (i ? a : TS))).toFixed(3)})`;
      q.classList.toggle('now', DK.front === i + 1);
    });
    const w = DK.drag ? 'You are moving it' : DK.play ? 'Playing by itself. Drag to take over' : 'Paused. Press play or drag';
    if (w !== hintW) dHint.textContent = hintW = w;
  }
  const TG = [[2, L => [1.16, L.ly[0], -.30], 'Interface', p => p > 11], [2, L => [1.16, L.ly[1], -.30], 'API', p => p > 11.3], [2, L => [1.16, L.ly[2], -.30], 'Server', p => p > 11.6], [2, L => [.95, L.ly[3], 0], 'Database', p => p > 11.9], [3, L => [HA.x - 1.55, HA.y + .55, 0], 'Where you came from', p => p > 17.6, 'up'], [3, L => [-1.55, 1.30, 0], 'What changed', p => p > 18.3, 'up'], [3, L => [CC.x - 1.0, CC.y - CH / 2 - .20, 0], 'What to do next', p => p > 19.1, 'dn']].map(([i, f, t, g, k]) => [i, f, g, t, k]);
  const tgEl = $('#deck .tgs');
  tgEl.innerHTML = TG.map(t => `<span class="m ${t[4] || ''}"><i></i>${t[3]}</span>`).join('');
  const tags = [...tgEl.children];
  const pgEl = $('#deck .pg');
  pgEl.innerHTML = '<div>' + STOPS.slice(1, 7).map((c, i) => `<button data-i="${i + 1}" aria-label="${esc(c.t.replace(/\*/g, ''))}"><i></i><b></b></button>`).join('') + '</div><p class="m"></p>';
  const segs = [...pgEl.querySelectorAll('button')],
    dHint = pgEl.querySelector('p');
  let hintW = '';
  segs.forEach(b => b.onclick = () => pick(+b.dataset.i));
  const LB = {
    wide: [[0, -1.62], [2.2, .12], [.3, -1.02], [0, -1.12], [0, 1.22], [2.35, -1.32]],
    tall: [[.1, -1.55], [0, 1.72], [.3, -1.02], [2.1, .36], [-.15, -1.14], [.15, -1.42]]
  };
  // -- hands: drag anywhere to pull the bead along its line
  let press = null;
  const playUI = () => {
    const b = $('#dplay');
    b.textContent = DK.play ? 'Pause' : 'Play';
    b.setAttribute('aria-pressed', !DK.play);
  };
  addEventListener('pointerdown', e => {
    if (!DK.on || e.button || e.target.closest('button,a')) return;
    press = {
      x: e.clientX,
      y: e.clientY
    };
  });
  addEventListener('pointermove', e => {
    if (!press) return;
    if (!DK.drag) {
      const dx = e.clientX - press.x,
        dy = e.clientY - press.y;
      if (press.no || Math.hypot(dx, dy) <= 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.2 && e.pointerType !== 'mouse') {
        press.no = true;
        return;
      }
      DK.tw = null;
      DK.drag = {
        x: e.clientX,
        T: DK.T,
        to: DK.T
      };
      root.classList.add('grab');
    }
    DK.drag.to = Math.max(0, DK.drag.T + (e.clientX - DK.drag.x) * (vw < 701 ? .022 : .0095));
  });
  playUI();
  const lift = e => {
    if (!press) return;
    if (DK.drag) {
      DK.drag = null;
      root.classList.remove('grab');
    } else if (e.type === 'pointerup' && !press.no && DK.cam && DK.cam.o > .9) {
      let b = 0,
        z = 1.9;
      const wx = (e.clientX - vw / 2) / DK.cam.z + DK.cam.x,
        wy = DK.cam.y - (e.clientY - (vw < 701 ? .66 : .62) * vh) / DK.cam.z;
      for (let i = 1; i < 7; i++) {
        const d = Math.hypot(wx - LAY.C[i].x, wy - LAY.C[i].y);
        if (d < z) {
          z = d;
          b = i;
        }
      }
      if (b) pick(b);
    }
    press = null;
  };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);
  addEventListener('blur', () => lift({}));
  $('#dprev').onclick = () => {
    turn(-1);
  };
  $('#dnext').onclick = () => {
    turn(1);
  };
  $('#dplay').onclick = () => {
    DK.play = !DK.play;
    playUI();
  };
  addEventListener('keydown', e => {
    if (!DK.on) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  const sd = {
    last: 0,
    acc: 0,
    used: false
  };
  function side(e) {
    const t = performance.now(),
      d = e.deltaX;
    if (t - sd.last > 170 || Math.sign(d) !== Math.sign(sd.acc) && Math.abs(d) > 4) {
      sd.acc = 0;
      sd.used = false;
    }
    sd.last = t;
    sd.acc += d;
    if (!sd.used && Math.abs(sd.acc) > 24) {
      sd.used = true;
      turn(Math.sign(d));
    }
  }

  // ===== journey: one piece, promoted =====
  // The whole story is there to read at once. The sculpture beside it answers: point at a role and it turns, slice by slice, into that role's piece.
  const JS = 9.87,
    ROLES = [{
      r: 'Full-stack & mobile',
      o: 'Freelance',
      q: 'Web and mobile apps for startups, with auth, payments and dashboards, shipped as fast MVPs.',
      y: '2024 — Now',
      s: '2024',
      at: 'Remote',
      n: 'Production web and mobile apps for startups and independent clients, with auth, payments and dashboards, usually shipped as fast MVPs.',
      k: '8+',
      l: 'client projects shipped',
      live: 1
    }, {
      r: 'Full-stack developer',
      o: 'Navadurga',
      y: 'Jan — Mar 2025',
      s: 'Jan 2025',
      at: 'Contract',
      n: 'An internal business portal with CRUD admin, live reporting and sales dashboards, taken to production in two months.',
      k: '2 mo',
      l: 'from start to production'
    }, {
      r: 'Founder & full-stack',
      o: 'E-GameBazzi',
      q: 'A fantasy esports prototype: contests, wallets with Razorpay, KYC and admin tooling.',
      y: 'Aug — Sep 2025',
      s: 'Aug 2025',
      at: 'Remote',
      n: 'A fantasy esports platform prototype for BGMI, COD and Valorant: contests, wallets with Razorpay, KYC and admin tooling.',
      k: '3',
      l: 'games: BGMI, COD, Valorant'
    }, {
      r: 'AI & automation',
      o: 'Open source',
      y: 'Oct 2025 — Now',
      s: 'Oct 2025',
      at: 'Remote',
      n: 'Meeting summarisers, data-analysis assistants and n8n pipelines wiring APIs to real data with OpenAI and Gemini.',
      k: '3',
      l: 'kinds of AI tools built',
      live: 1
    }, {
      r: 'Founding engineer',
      o: 'PointsFly',
      q: 'The web app, the iOS and Android apps, the AI agent AIRA and the award points prediction model.',
      y: 'Dec 2025 — Now',
      s: 'Dec 2025',
      at: 'Onsite, Noida',
      n: 'Building PointsFly from the first commit: the web app, the iOS and Android apps, AIRA, the AI agent that picks the best card for every purchase, and the airline award points prediction model.',
      k: (() => {
        const a = new Date(2025, 11, 1),
          b = new Date();
        return Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()) + ' mo';
      })(),
      l: 'building it, and counting',
      live: 1
    }],
    NR = 5;
  const jg = new THREE.Group(),
    jA = n1(0);
  jg.matrixAutoUpdate = false;
  jg.visible = false;
  scene.add(jg);
  // -- one sculpture, cut into slices. Every role turns it into the next piece: a pawn that crosses the board becomes a queen
  const NS9 = 92,
    NA = 96,
    FLOOR = -1.75,
    TS9 = .08,
    TW = .46,
    TD = .66,
    TEND = TS9 + TW + TD;
  const pro = L => y => {
      for (let i = 1; i < L.length; i++) {
        const a = L[i - 1],
          b = L[i];
        if (y <= b[0]) {
          const u = cl((y - a[0]) / (b[0] - a[0] || 1));
          return a[1] + (b[1] - a[1]) * (a[2] ? a[2](u) : u);
        }
      }
      return L[L.length - 1][1];
    },
    cc = u => 1 - Math.pow(1 - u, 2.3),
    sm = u => u * u * (3 - 2 * u),
    bs9 = R => [[0, R * .95], [.05, R], [.18, R], [.21, R * .90], [.27, R * .79], [.30, R * .84], [.38, R * .84], [.42, R * .74], [.50, R * .62]],
    ball = (y, c, R) => Math.sqrt(Math.max(1e-4, R * R - (y - c) * (y - c))),
    rd9 = f => (y, t) => {
      const r = f(y, t);
      return [r * Math.cos(t), r * Math.sin(t)];
    };
  const pP = pro([...bs9(.74), [.52, .45, cc], [1.40, .18], [1.43, .36], [1.52, .41], [1.57, .35], [1.60, .21], [1.66, .22]]),
    pR9 = pro([...bs9(.79), [.52, .52, cc], [1.50, .36], [1.53, .50], [1.62, .53], [1.66, .41], [1.72, .43, sm], [1.92, .585], [2.60, .60]]),
    pB = pro([...bs9(.80), [.52, .47, cc], [1.72, .19], [1.75, .41], [1.84, .45], [1.89, .31], [1.93, .33], [1.97, .23], [2.02, .24, sm], [2.36, .405, sm], [2.96, .10], [2.98, .09]]),
    pQ = pro([...bs9(.86), [.52, .50, cc], [2.02, .21], [2.05, .44], [2.14, .49], [2.19, .33], [2.24, .35], [2.29, .24], [2.33, .25, u => u * u * .65 + u * .35], [3.02, .585], [3.07, .585]]);
  const kB = pro(bs9(.82)),
    kd = pro([[.50, .43, sm], [1.20, .29], [1.70, .25], [2.10, .27], [2.45, .21], [2.70, .13], [2.98, .04]]),
    KP = [[.46, .50], [.47, .75], [.42, 1.0], [.30, 1.22], [.18, 1.42], [.10, 1.6], [.09, 1.76], [.20, 1.80], [.36, 1.70], [.50, 1.56], [.60, 1.47], [.71, 1.46], [.80, 1.54], [.79, 1.62], [.64, 1.645], [.86, 1.67], [.91, 1.77], [.87, 1.92], [.73, 2.10], [.61, 2.28], [.54, 2.42], [.44, 2.55], [.35, 2.64], [.37, 2.74], [.31, 2.98], [.12, 2.75], [.05, 2.71], [-.12, 2.66], [-.34, 2.50], [-.50, 2.26], [-.60, 1.96], [-.64, 1.64], [-.62, 1.3], [-.54, .95], [-.47, .7], [-.46, .5]];
  // a horse needs a gap under its chin, so one slice may hold two islands: the points between them carry a flag and are not drawn
  const kn9 = (y, i) => {
    if (y < .505) {
      const t = i / NA * 6.28318,
        R = kB(y);
      return [R * Math.cos(t), R * Math.sin(t), 0, Math.cos(t), Math.sin(t)];
    }
    const X = [];
    KP.forEach((a, q) => {
      const b = KP[(q + 1) % KP.length];
      if (a[1] <= y !== b[1] <= y) X.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]));
    });
    X.sort((a, b) => a - b);
    let L = [];
    for (let q = 0; q + 1 < X.length; q += 2) L.push([X[q], X[q + 1]]);
    if (L.length > 2) L = [L[0], [L[1][0], L[L.length - 1][1]]];
    const saw = y * 5.6 - Math.floor(y * 5.6);
    if (y > .95 && y < 2.62) L[0][0] += .10 * saw * ss(.95, 1.3, y) * (1 - ss(2.45, 2.62, y));
    const h = i > NA / 2 ? -1 : 1,
      q = h < 0 ? NA - i : i,
      el = (I, f, d, tp) => {
        const c = (I[0] + I[1]) / 2,
          a = (I[1] - I[0]) / 2,
          C = Math.cos(f),
          S = Math.sin(f),
          e = .86,
          k = v => Math.sign(v) * Math.pow(Math.abs(v), e),
          m = Math.hypot(C / a, S / d);
        return [c + a * k(C), h * d * k(S) * (tp ? mix(1, .62, ss(.15, .85, c + a * C)) : 1), 0, C / a / m, h * S / d / m];
      };
    if (L.length < 2) return el(L[0] || [.29, .32], q / (NA / 2) * Math.PI, kd(y), y > 1.6);
    if (q <= 18) return el(L[1], q / 18 * Math.PI, .155 * Math.sqrt(cl((y - 1.40) / .16)));
    if (q === 19) return [L[1][0], 0, -3, -1, 0];
    if (q === 20) return [L[0][1], 0, -3, 1, 0];
    return el(L[0], (q - 21) / 27 * Math.PI, kd(y));
  };
  const PIECES = [{
    n: 'Pawn',
    w: 'The opening move',
    H: 2.40,
    red: [1.43, 1.57],
    c: rd9(y => y > 1.66 ? ball(y, 2.0, .40) : pP(y))
  }, {
    n: 'Rook',
    w: 'Holds the house up',
    H: 2.60,
    red: [1.53, 1.62],
    c: rd9((y, t) => pR9(y) * (y > 2.27 ? mix(.60, 1, ss(-.32, -.12, Math.cos(t * 6))) : 1))
  }, {
    n: 'Knight',
    w: 'The move nobody expects',
    H: 2.98,
    red: [.30, .39],
    k: kn9
  }, {
    n: 'Bishop',
    w: 'Plays the long diagonal',
    H: 3.22,
    red: [1.75, 1.86],
    c: (y, t) => {
      let r = y > 2.98 ? ball(y, 3.09, .125) : pB(y);
      const C = Math.cos(t),
        S = Math.sin(t);
      if (y > 2.3 && y < 2.86) {
        const lim = (y - 2.44) * .95,
          wd = .075; /* the cut */
        const x = r * C;
        if (x > lim - wd && x < lim + wd && x > -.12) r *= .40;
      }
      return [r * C, r * S];
    }
  }, {
    n: 'Queen',
    w: 'Moves in every direction',
    H: 3.50,
    red: [2.05, 2.16],
    r2: [3.27, 3.6],
    c: rd9((y, t) => {
      if (y > 3.24) return ball(y, 3.375, .135);
      if (y > 3.07) return .35 * Math.sqrt(Math.max(.02, 1 - Math.pow((y - 3.07) / .23, 2)));
      const s = ss(2.70, 2.98, y);
      return pQ(y) * (1 - s * .36 * Math.pow(.5 - .5 * Math.cos(t * 8), 1.4));
    })
  }];
  // two textures hold every outline: where a point is, and which way it faces
  const TP = new Float32Array((NA + 1) * NS9 * NR * 4),
    TN = new Float32Array(TP.length);
  PIECES.forEach((S, p) => {
    for (let j = 0; j < NS9; j++) {
      const y = (j + .5) / NS9 * S.H,
        o9 = (p * NS9 + j) * (NA + 1);
      const red = y > S.red[0] && y < S.red[1] || S.r2 && y > S.r2[0] ? 1 : 0;
      for (let i = 0; i < NA; i++) {
        const t = i / NA * 6.28318,
          yu = Math.min(S.H - .005, y + .03),
          yd = Math.max(.005, y - .03);
        let q,
          u,
          d,
          nx,
          nz,
          fl = red;
        if (S.k) {
          q = S.k(y, i);
          u = S.k(yu, i);
          d = S.k(yd, i);
          nx = q[3];
          nz = q[4];
          if (q[2]) fl = q[2];else if (y > 2.27 && y < 2.31 && Math.abs(q[0] - .34) < .055) fl = -1;
        } else {
          q = S.c(y, t);
          const a = S.c(y, t + .05),
            b = S.c(y, t - .05),
            tx = a[0] - b[0],
            tz = a[1] - b[1],
            l = Math.hypot(tx, tz) || 1;
          u = S.c(yu, t);
          d = S.c(yd, t);
          nx = tz / l;
          nz = -tx / l;
        }
        const k = cl(-((u[0] - d[0]) * nx + (u[1] - d[1]) * nz) / .06, -2.5, 2.5),
          m = Math.hypot(1, k);
        TP.set([q[0], q[1], y, fl], (o9 + i) * 4);
        TN.set([nx / m, k / m, nz / m, S.H / NS9], (o9 + i) * 4);
      }
      let x0 = 9,
        x1 = -9;
      const two = S.k && TP[(o9 + 19) * 4 + 3] < -2;
      for (let i = two ? 21 : 0; i < (two ? 76 : NA); i++) {
        const x = TP[(o9 + i) * 4];
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
      TP.set([S.k ? (x0 + x1) / 2 : 0, 0, y, Math.max(.05, (x1 - x0) / 2)], (o9 + NA) * 4);
      TN.set([0, 1, 0, S.H / NS9], (o9 + NA) * 4);
    }
  });
  const dt9 = a => {
      const t = new THREE.DataTexture(a, NA + 1, NS9 * NR, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      return t;
    },
    txP = dt9(TP),
    txN = dt9(TN);
  const STU = {
    tP: {
      value: txP
    },
    tN: {
      value: txN
    },
    uA: n1(0),
    uB: n1(0),
    uTm: n1(9),
    uDir: n1(1),
    uSp: n1(0),
    uBn: n1(0),
    uT: U.uT,
    uPy: n1(0),
    uPk: n1(0),
    uTw: n1(0),
    cL: {
      value: INKc
    },
    cP: {
      value: PAPc
    },
    cA: {
      value: REDc
    }
  };
  const WAVE = `uniform float uTm,uDir,uSp,uBn,uT,uPy,uPk,uTw;float wv(float f,float l){float x=clamp((uTm-${TS9.toFixed(3)}-f*${TW.toFixed(3)}-l)/${TD.toFixed(3)},0.,1.);return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`;
  const sg = new THREE.InstancedBufferGeometry();
  {
    const P = [],
      I = [],
      ring = (rr, h, t) => {
        const b = P.length / 4;
        for (let i = 0; i <= NA; i++) P.push(i % NA, rr, h, t);
        return b;
      },
      band = (a, b) => {
        for (let i = 0; i < NA; i++) I.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1);
      };
    band(ring(1, -1, 0), ring(1, 1, 0));
    [1, -1].forEach(h => {
      const b = ring(1, h, h > 0 ? 1 : 2);
      for (let i = 0; i < NA / 2; i++) {
        const u = b + (NA - i) % NA,
          v = b + NA - i - 1;
        I.push(b + i, b + i + 1, u, b + i + 1, v, u);
      }
    });
    band(ring(.93, 1, 3), ring(.93, 3, 3));
    sg.setAttribute('g', new THREE.Float32BufferAttribute(P, 4));
    sg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length / 4 * 3), 3));
    sg.setIndex(I);
    sg.setAttribute('si', new THREE.InstancedBufferAttribute(Float32Array.from({
      length: NS9
    }, (_, i) => i), 1));
    sg.instanceCount = NS9;
  }
  const statue = new THREE.Mesh(sg, new THREE.ShaderMaterial({
    uniforms: STU,
    side: THREE.DoubleSide,
    vertexShader: `precision highp float;precision highp sampler2D;attribute vec4 g;attribute float si;uniform sampler2D tP,tN;uniform float uA,uB;varying vec3 n,ev,ob;varying float ty,rr,red,hh,lee,bo;${WAVE}
void main(){float f=(si+.5)/${NS9}.;int a=int(g.x),ja=int(uA*${NS9}.+si+.5),jb=int(uB*${NS9}.+si+.5);float e=wv(f,0.),s=sin(e*3.14159);
 vec4 P=mix(texelFetch(tP,ivec2(a,ja),0),texelFetch(tP,ivec2(a,jb),0),e),C=mix(texelFetch(tP,ivec2(${NA},ja),0),texelFetch(tP,ivec2(${NA},jb),0),e),Q=mix(texelFetch(tN,ivec2(a,ja),0),texelFetch(tN,ivec2(a,jb),0),e);
 float b=clamp(uBn*1.6-f*.6,0.,1.);b=b*b*(3.-2.*b);bo=b;float y=P.z,rp=exp(-pow((f-fract(uT*.085)*1.5+.25)*11.,2.))*(1.-s),k=exp(-pow((y-uPy)*3.2,2.))*uPk;
 vec2 xz=C.xy+(P.xy-C.xy)*(1.+.13*s+.035*rp+.07*k);float an=uSp+uDir*6.28318*e+(1.-b)*2.4+uTw*f*1.4+k*.9;xz=rt(an)*xz;
 float sw=f*9.+uTm*5.*uDir;xz+=vec2(cos(sw),sin(sw))*(.15*s+(1.-b)*.5)+vec2(cos(f*8.+uTw*3.),sin(f*8.+uTw*3.))*abs(uTw)*.24*sin(f*2.9)+vec2(cos(si*.42+uT*1.3),sin(si*.42+uT*1.3))*.15*k;
 float hp=Q.w*.5,sl=hp*.60*(1.-.45*s)*(1.-.35*rp)*(1.-.25*k)*b,h=g.z>2.?2.*hp-sl:g.z*sl;if(g.w>2.5&&(s>.02||b<.98||si>${NS9}.-1.5))h=min(h,sl);
 xz=mix(C.xy*0.+rt(an)*C.xy,xz,g.y);lee=(xz.x-(rt(an)*C.xy).x)/C.w-.20*mix(step(1.5,uA)*step(uA,2.5),step(1.5,uB)*step(uB,2.5),e);vec3 p=vec3(xz.x,${FLOOR}+y+h+(1.-b)*(.35+.5*f)+s*.05+uPk*.17*(y-uPy)*3.*exp(-pow((y-uPy)*2.4,2.)),xz.y);
 vec3 N=g.w<.5||g.w>2.5?normalize(Q.xyz):vec3(0.,g.w<1.5?1.:-1.,0.);N.xz=rt(an)*N.xz;n=normalMatrix*N;red=mix(texelFetch(tP,ivec2(a,ja),0).w,texelFetch(tP,ivec2(a,jb),0).w,step(.5,e));ty=g.w;rr=g.y;hh=g.z;ob=p;
 vec4 m=modelViewMatrix*vec4(p,1.);ev=-m.xyz;gl_Position=b<.01?vec4(2.,2.,2.,1.):projectionMatrix*m;}`,
    fragmentShader: `precision highp float;uniform vec3 cL,cP,cA;varying vec3 n,ev,ob;varying float ty,rr,red,hh,lee,bo;uniform float uT;float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
void main(){if(red<-1.5)discard;float er=smoothstep(.40,1.02,lee+.22*sin(ob.y*3.1+uT*.35)+.12*sin(ob.y*11.-uT*.5));er=max(er,1.-bo*1.04);if(er*1.05>h3(floor(ob*78.)))discard;vec3 E=normalize(ev),N=normalize(n);if(dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);float az=atan(R.x,R.z),fr=pow(1.-max(0.,dot(N,E)),3.);
 float key=smoothstep(.34,.16,abs(az+1.18))*smoothstep(-.75,-.35,R.y)*smoothstep(.97,.70,R.y),fil=smoothstep(.20,.06,abs(az-1.75))*smoothstep(-.6,-.1,R.y)*smoothstep(.95,.6,R.y),top=smoothstep(.35,1.,R.y);
 vec3 base=red<-.6?cP:mix(cL,cA,max(red,0.)),hi=mix(cP,vec3(1.,.93,.90),max(red,0.));float li=.95*key+.42*fil+.26*top+.30*fr;vec3 c=mix(base*(1.+max(red,0.)*(.10*N.y-.12)),hi,clamp(li,0.,1.)*mix(1.,.62,max(red,0.)));
 if(ty>.5&&ty<2.5){c=mix(cL*1.1,cP,ty<1.5?.30+.12*top:.08);if(red>.5)c=cA*(ty<1.5?.92:.6);}
 if(ty>2.5)c=mix(cL,cP,.10+.35*key);
 gl_FragColor=vec4(c,1.);}`
  }));
  statue.frustumCulled = false;
  statue.renderOrder = 21;
  jg.add(statue);
  // -- its dust: sorted by height, so each grain leaves with its slice and lands with it
  const SN = 90000,
    sr0 = new Float32Array(SN * 4),
    sq = new Float32Array(SN);
  for (let i = 0; i < SN; i++) {
    for (let k = 0; k < 4; k++) sr0[i * 4 + k] = Math.random();
    sq[i] = i / SN;
  }
  const sands = PIECES.map((S, p) => {
    const per = [],
      cum = [];
    let tot = 0;
    for (let j = 0; j < NS9; j++) {
      const o9 = (p * NS9 + j) * (NA + 1);
      let l = 0;
      for (let i = 0; i < NA; i++) {
        const a = (o9 + i) * 4,
          b = (o9 + (i + 1) % NA) * 4;
        if (TP[a + 3] > -2 || TP[b + 3] > -2) l += Math.hypot(TP[a] - TP[b], TP[a + 1] - TP[b + 1]);
      }
      tot += l;
      cum.push(tot);
      per.push(l);
    }
    // already in order from the floor up, so there is nothing to sort
    const A = new Float32Array(SN * 4);
    for (let k = 0, j = 0; k < SN; k++) {
      const t = (k + Math.random()) / SN * tot;
      while (j < NS9 - 1 && cum[j] < t) j++;
      const v = cl((t - cum[j] + per[j]) / per[j]);
      const o9 = (p * NS9 + j) * (NA + 1);
      let i, w, a, b;
      do {
        const u = Math.random() * NA;
        i = u | 0;
        w = u - i;
        a = (o9 + i) * 4;
        b = (o9 + (i + 1) % NA) * 4;
      } while (TP[a + 3] < -2 && TP[b + 3] < -2);
      A.set([mix(TP[a], TP[b], w), TP[a + 2] + (v - .5) * S.H / NS9 + FLOOR, mix(TP[a + 1], TP[b + 1], w), TP[a + 3]], k * 4);
    }
    return {
      p: new THREE.BufferAttribute(A, 4)
    };
  });
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SN * 3), 3));
  sgeo.setAttribute('r', new THREE.BufferAttribute(sr0, 4));
  sgeo.setAttribute('q', new THREE.BufferAttribute(sq, 1));
  const showPiece = (a, b) => {
    sgeo.setAttribute('A', sands[a].p);
    sgeo.setAttribute('B', sands[b].p);
    STU.uA.value = a;
    STU.uB.value = b;
  };
  showPiece(0, 0);
  const SU = {
    ...STU,
    uP: PU.uP,
    uV: n1(0),
    uZ: n1(1)
  };
  const sand = new THREE.Points(sgeo, new THREE.ShaderMaterial({
    uniforms: SU,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 A,B,r;attribute float q;uniform float uP,uV,uZ;varying float o;varying vec3 k;${WAVE}
void main(){float lag=r.z*r.z*.34,x=clamp((uTm-${TS9.toFixed(3)}-q*${TW.toFixed(3)}-lag)/${TD.toFixed(3)},0.,1.),e=x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.,s=sin(x*3.14159);
 vec4 P=mix(A,B,e);vec3 p=P.xyz;vec2 d=normalize(p.xz+1e-4);p.xz*=1.015;p.xz+=d*s*(.08+1.25*r.x*r.x*r.x);p.y+=s*((r.w-.42)*.75*r.x+.10);p.xz=rt(uSp+uDir*6.28318*e*step(r.x,.999)+uTw*q*1.4)*p.xz;p+=s*.05*vec3(sin(p.y*9.+r.y*20.+uT*2.),cos(p.x*8.+r.z*20.),sin(p.x*7.+r.w*20.));
 float hk=exp(-pow((P.y-(${FLOOR})-uPy)*3.2,2.))*uPk;p.xz+=normalize(p.xz+1e-4)*hk*(.05+.75*r.x*r.x)*(.7+.3*sin(uT*3.+r.w*20.));p.y+=hk*(r.w-.5)*.3;float red=mix(step(.5,P.w),1.,step(.74,r.y)*s),fly=smoothstep(.0,.10,x)*(1.-smoothstep(.88,1.,x)),al=max(fly*step(r.w,.9),hk*step(r.y,.42)*.95);
 // at rest the lee side keeps wearing away into the air of the page
 float w=step(.50,r.y)*(1.-fly)*smoothstep(-.05,.55,normalize(p.xz).x);float ph=fract(r.x*7.7+uT*(.07+.10*r.z)),g=ph*ph;vec3 a=p;a.x+=g*(.7+1.6*r.w*r.w);a.y+=ph*(.10+.55*r.z)+.12*sin(ph*7.+r.w*20.)*ph;a.z+=.3*sin(ph*5.+r.z*30.)*ph;p=mix(p,a,w);al=max(al,w*smoothstep(0.,.06,ph)*pow(1.-ph,1.2));
 red=max(red,w*step(.90,r.w));k=mix(vec3(.055),vec3(.824,.216,.173),step(.5,red));vec4 mv=modelViewMatrix*vec4(p,1.);mv.xyz+=normalize(-mv.xyz)*.02;gl_Position=projectionMatrix*mv;gl_PointSize=uP*uZ*(.72+r.z*.95)*13./-mv.z;o=al*uV;}`,
    fragmentShader: `varying float o;varying vec3 k;void main(){float d=length(gl_PointCoord-.5);if(d>.5||o<.02)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.3,d));}`
  }));
  sand.frustumCulled = false;
  sand.renderOrder = 60;
  jg.add(sand);
  // -- the board it stands on, and dust in the air of the whole page
  const AN = 34000,
    BD = 11000,
    CELL = .74,
    ag = new THREE.BufferGeometry(),
    bdp = [];
  {
    const r = new Float32Array(AN * 4),
      h = new Float32Array(AN);
    for (let i = 0; i < AN * 4; i++) r[i] = Math.random();
    for (let i = 0; i < AN; i++) h[i] = 1;
    for (let i = 0; i < BD; i++) {
      let x,
        z,
        d,
        u,
        v,
        ok = 0;
      for (let g = 0; g < 60 && !ok; g++) {
        d = Math.sqrt(Math.random()) * 1.62;
        const a = Math.random() * 6.28318;
        x = Math.cos(a) * d;
        z = Math.sin(a) * d;
        const c = Math.cos(.62),
          s = Math.sin(.62);
        u = (x * c - z * s) / CELL + .5;
        v = (x * s + z * c) / CELL + .5;
        const fu = u - Math.floor(u),
          fv = v - Math.floor(v),
          in9 = (Math.floor(u) + Math.floor(v) & 1) === 0 && fu > .02 && fu < .98 && fv > .02 && fv < .98;
        ok = (in9 || Math.random() < .03) && Math.random() < 1 - ss(.95, 1.62, d);
      }
      r.set([x, z, d, Math.random()], i * 4);
      h[i] = 0;
      if (i % 9 === 0) bdp.push([x, FLOOR, z]);
    }
    ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(AN * 3), 3));
    ag.setAttribute('r', new THREE.BufferAttribute(r, 4));
    ag.setAttribute('h', new THREE.BufferAttribute(h, 1));
  }
  const AU = {
    uT: U.uT,
    uP: PU.uP,
    uV: n1(0),
    uW: {
      value: new THREE.Vector2(16, 9)
    },
    uWi: n1(0),
    uFl: n1(0),
    uSp: n1(0)
  };
  const air = new THREE.Points(ag, new THREE.ShaderMaterial({
    uniforms: AU,
    transparent: true,
    depthWrite: false,
    vertexShader: `attribute vec4 r;attribute float h;uniform float uT,uP,uV,uWi,uFl;uniform vec2 uW;varying float o;varying vec3 k;
void main(){vec3 p;float red;if(h<.5){float w=exp(-pow(r.z-uWi*3.,2.)*9.)*step(.001,uWi)*(1.-uWi);p=vec3(r.x,${FLOOR}+w*.16*r.w,r.y);o=uFl*(1.-smoothstep(1.1,1.62,r.z))*.9;red=0.;}
 else{float z=fract(r.z*7.1),sp=.012+.05*z*z,s=fract(r.y-uT*sp);p=vec3((r.x-.5)*uW.x,(s-.5)*uW.y,(r.w-.6)*2.6);p.x+=.16*sin(uT*.35+z*30.+s*7.);o=mix(.20,.72,z*z)*smoothstep(0.,.08,s)*(1.-smoothstep(.92,1.,s));red=step(.74,fract(r.w*17.));}
 k=mix(vec3(.055),vec3(.824,.216,.173),red);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float z2=fract(r.z*7.1);gl_PointSize=uP*(h<.5?.85+.5*r.w:.55+1.5*z2*z2*z2)*13./-mv.z;o*=uV;}`,
    fragmentShader: sand.material.fragmentShader
  }));
  air.frustumCulled = false;
  air.renderOrder = 20;
  jg.add(air);
  // -- the words are real text; dust carries them in, and later carries a little of them over to the sculpture
  const wg = new THREE.Group();
  wg.visible = false;
  scene.add(wg);
  const WN = 52000,
    wr = new Float32Array(WN * 4);
  for (let i = 0; i < WN * 4; i++) wr[i] = Math.random();
  let WL = null;
  const wgeo = new THREE.BufferGeometry();
  wgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WN * 3), 3));
  wgeo.setAttribute('r', new THREE.BufferAttribute(wr, 4));
  const wP = new THREE.BufferAttribute(new Float32Array(WN * 4), 4);
  wgeo.setAttribute('B', wP);
  const WG = {
      uT: U.uT,
      uP: PU.uP,
      m: n1(0),
      uV: n1(0),
      uPx: n1(1),
      uC: {
        value: new THREE.Vector2()
      },
      uRow: n1(-1),
      uS: n1(0)
    },
    wpts = new THREE.Points(wgeo, new THREE.ShaderMaterial({
      uniforms: WG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: `attribute vec4 B,r;uniform float uT,uP,m,uV,uPx,uRow,uS;uniform vec2 uC;varying float o;varying vec3 k;
void main(){float red=B.z;vec2 p;
 if(uRow<-.5){ // coming in: out of the cloud, onto the page
  float t=smoothstep(0.,1.,clamp(m*1.6-r.x*.35-r.y*.25,0.,1.)),fl=1.-t;vec2 a=vec2(B.x+(r.x-.35)*uPx*.9,B.y+(r.y-.5)*uPx*1.1);a=mix(a,uC+(r.zw-.5)*uPx*.5,step(.6,r.z)*.7);p=mix(a,B.xy,t)+vec2(sin(B.y/uPx*20.+r.x*9.),cos(B.x/uPx*16.+r.z*9.))*uPx*.05*sin(t*3.14159);red=mix(step(.66,r.w),red,step(.8,t));o=uV*smoothstep(.02,.2,m);}
 else{ // shedding: some of a role's letters lift off and pour over to the sculpture
  float on=step(abs(B.w-uRow),.4),t=clamp(uS*1.55-r.x*.45-(1.-clamp(B.x/uPx,0.,1.4)/1.4)*.12,0.,1.),e=t*t*(3.-2.*t);vec2 c=vec2(mix(B.x,uC.x,.55),mix(B.y,uC.y,.4)-uPx*(.04+.22*(r.z-.3)));vec2 d=uC+vec2((r.z-.5)*uPx*.16,(r.w-.5)*uPx*.62);p=mix(mix(B.xy,c,e),mix(c,d,e),e)+vec2(sin(e*9.+r.x*30.),cos(e*8.+r.y*30.))*uPx*.014*sin(e*3.14159);red=max(red,step(.35,r.w));o=uV*on*smoothstep(0.,.06,t)*(1.-smoothstep(.90,1.,t));}
 k=mix(vec3(.055),vec3(.824,.216,.173),red);vec4 mv=modelViewMatrix*vec4(p,0.,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uP*(.72+r.y*.75)*13./-mv.z;}`,
      fragmentShader: sand.material.fragmentShader
    }));
  wpts.frustumCulled = false;
  wpts.renderOrder = 63;
  wg.add(wpts);
  const tall9 = () => vw < 701 || vw < vh * .8;
  // reads where the browser put each big word, and samples its ink
  function words9(jE = jEl, wB = wP) {
    const c = document.createElement('canvas'),
      W = Math.ceil(vw),
      H = Math.ceil(vh);
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', {
        willReadFrequently: true
      }),
      cand = [];
    jE.querySelectorAll('[data-w]').forEach(e => {
      const cs = getComputedStyle(e),
        q = e.getBoundingClientRect(),
        red = cs.fontStyle === 'italic' ? 1 : 0,
        row = +e.dataset.w;
      x.clearRect(0, 0, W, H);
      x.font = red ? `italic 400 ${cs.fontSize} "Instrument Serif"` : `expanded 900 ${cs.fontSize} Archivo`;
      x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      x.textBaseline = 'alphabetic';
      x.fillStyle = '#000';
      const tx = cs.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent,
        m = x.measureText(tx);
      x.fillText(tx, q.left, q.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent);
      const X = Math.max(0, Math.floor(q.left) - 4),
        Y = Math.max(0, Math.floor(q.top) - 4),
        w = Math.min(W - X, Math.ceil(q.width) + 8),
        h = Math.min(H - Y, Math.ceil(q.height) + 8);
      if (w < 1 || h < 1) return;
      const d = x.getImageData(X, Y, w, h).data;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 130) cand.push(X + i, Y + j, red, row);
    });
    const n = cand.length / 4,
      P = wB.array;
    if (!n) return;
    for (let i = 0; i < WN; i++) {
      const j = (Math.random() * n | 0) * 4;
      P[i * 4] = cand[j] + Math.random();
      P[i * 4 + 1] = cand[j + 1] + Math.random();
      P[i * 4 + 2] = cand[j + 2];
      P[i * 4 + 3] = cand[j + 3];
    }
    wB.needsUpdate = true;
    WL = 1;
  }
  // -- the dust of the page lands here first: the piece, its board, the title
  const mtJ = new THREE.BufferAttribute(new Float32Array(N * 4), 4),
    SPB = Math.PI - .34;
  let jSt = null;
  function dustJ(which) {
    if (jSt === which) return;
    jSt = which;
    const R = Math.random,
      A = mtJ.array,
      S = sands[which < 0 ? NR - 1 : which].p.array,
      c = Math.cos(SPB),
      s = Math.sin(SPB);
    for (let i = 0; i < N; i++) {
      const z = R();
      let x,
        y,
        q,
        w = 1;
      if (z < .74) {
        const k = (R() * SN | 0) * 4;
        x = c * S[k] - s * S[k + 2];
        y = S[k + 1];
        q = s * S[k] + c * S[k + 2];
      } else if (z < .86) {
        const p = bdp[R() * bdp.length | 0];
        x = p[0];
        y = p[1];
        q = p[2];
      } else {
        x = (R() - .62) * 9;
        y = (R() - .5) * 5.4;
        q = (R() - .6) * 2.4;
        w = .3;
      }
      A.set([x, y, q, w], i * 4);
    }
    mtJ.needsUpdate = true;
  }
  // -- the page around it
  const J9 = {
      on: false,
      a: -1,
      b: NR - 1,
      t: 0,
      want: -1,
      dir: 1,
      drag: null,
      off: 0,
      vo: 0,
      tour: true,
      shed: 9,
      row: -1
    },
    jEl = $('#city'),
    HOLD = 4.4;
  jEl.innerHTML = `<h2 class="jt"><span class="s" data-w="9">the</span> <span class="d" data-w="9">Journey</span></h2><p class="ji">I like the part where an idea stops being a slide and starts having users.</p>
<ol class="jl">${ROLES.map((R, i) => `<li data-i="${i}"><button><span class="m jy">${R.live ? '<em></em>' : ''}${R.y}</span><span class="jw"><span class="d" data-w="${i}">${esc(R.r)}</span> <span class="s" data-w="${i}">${esc(R.o)}</span></span><span class="jn"><span class="lg">${esc(R.n)}</span><span class="sm">${esc(R.q || R.n)}</span></span></button></li>`).reverse().join('')}</ol>
<div class="jf"><a class="jr" href="${person.resume}" target="_blank" rel="noopener"><span>Download résumé</span><i aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v13"/><path d="m6 12 6 6 6-6"/><path d="M5 21h14"/></svg></i></a>
<div class="jk"><b class="d">8+</b><span class="m">client projects<br>shipped</span></div><div class="jk"><b class="d">${ROLES[4].k}</b><span class="m">founding engineer<br>at PointsFly</span></div><div class="jk"><b class="d">06</b><span class="m">products live<br>on the web</span></div></div><p class="jx" aria-live="polite"></p>`;
  const jx = jEl.querySelector('.jx');
  const jli = [...jEl.querySelectorAll('li')].reverse();
  let hv9 = 0;
  const pick9 = i => {
    if (i < 0 || i >= NR) return;
    J9.tour = false;
    if (i === J9.b) {
      J9.want = -1;
      return;
    }
    J9.want = i;
  };
  jli.forEach((q, i) => {
    q.firstChild.onclick = () => pick9(i);
    q.firstChild.onfocus = () => {
      if (q.firstChild.matches(':focus-visible')) pick9(i);
    };
    q.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(hv9);
      hv9 = setTimeout(() => J9.on && pick9(i), 110);
    });
    q.addEventListener('pointerleave', () => clearTimeout(hv9));
  });
  function tell(i) {
    if (J9.said === i) return;
    J9.said = i;
    jx.innerHTML = `<span class="s">${PIECES[i].n}</span><span class="m">${PIECES[i].w}</span>`;
    jx.style.animation = 'none';
    jx.offsetWidth;
    jx.style.animation = '';
    jli.forEach((q, j) => {
      q.classList.toggle('now', j === i);
      q.firstChild.setAttribute('aria-current', j === i);
    });
  }
  let j1 = -1,
    j2 = -1;
  const sheet2 = $('#sheet2'),
    rag2 = () => {
      sheet2.innerHTML = sheet.innerHTML;
    };
  rag2();
  addEventListener('resize', rag2);
  const jIn = r => {
      const t = cl((r - 9.30) / .44);
      return t * t * (3 - 2 * t);
    },
    jOut = r => {
      const t = cl((r - (MID + .30)) / .46);
      return t * t * (3 - 2 * t);
    };
  const isDay = r => jIn(r) >= 1 && jOut(r) < 1;
  function edges(r) {
    const a = jIn(r),
      b = jOut(r);
    if (r < 8.5) return;
    if (a !== j1) {
      j1 = a;
      sheet2.style.visibility = a > 0 && a < 1 ? 'visible' : 'hidden';
      sheet2.style.transform = `translate3d(0,${(1 - a) * (vh + 110)}px,0)`;
    }
    if (b !== j2 || b > 0 && b < 1) {
      j2 = b;
      sheet.style.visibility = b > 0 && b < 1 ? 'visible' : 'hidden';
      sheet.style.transform = `translate3d(0,${(1 - b) * (vh + 110)}px,0)`;
    }
    const inv = b <= 0;
    PU.uEi.value = inv ? 1 : 0;
    const v = inv ? a : b;
    PU.uEd.value = v >= 1 ? 9 : v <= 0 ? -9 : -1.06 + v * 2.2;
  }
  const cityIn = r => ss(9.58, 9.84, r) * (1 - ss(JS + .10, JS + .42, r)),
    jm = new THREE.Matrix4(),
    jn = new THREE.Matrix4(),
    pt9 = {
      x: -9,
      y: -9,
      k: 0,
      py: 0
    };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
      pt9.x = e.clientX;
      pt9.y = e.clientY;
    }
  });
  let rz9 = null;
  addEventListener('resize', () => {
    clearTimeout(rz9);
    rz9 = setTimeout(() => words9(), 180);
  });
  function cityFrame(now, dt) {
    const r = sr;
    if (CS.on) {
      wg.visible = false;
      return;
    }
    edges(r);
    if (r < 8.6) PU.uEi.value = 0;
    if (r > 9.2 && r < MID + 1.1) GU.o.value *= r < JS ? 1 - ss(9.28, 9.52, r) : ss(MID + .72, MID + 1.0, r);
    const vis = r > 9.0 && r < JS + 1.05;
    J9.on = r > JS - .12 && r < JS + .12;
    root.classList.toggle('city', J9.on);
    if (r > 8.9) {
      const h = 1 - ss(9.05, 9.3, r);
      if (h < 1) cores.forEach(c => {
        c.u.a.value *= h;
        c.visible = c.u.a.value > .01;
      });
    }
    if (!vis) {
      jg.visible = wg.visible = false;
      if (jEl.classList.contains('on')) jEl.classList.remove('on');
      if (r < 8.8 && (J9.t || J9.b !== NR - 1)) {
        Object.assign(J9, {
          a: -1,
          b: NR - 1,
          t: 0,
          want: -1,
          tour: true,
          off: 0,
          vo: 0,
          said: -1,
          shed: 9
        });
      }
      if (r < 8.8 && jSt !== -1 && r > 7) dustJ(-1);
      return;
    }
    if (!WL) words9();
    if (pg.attributes.mt !== mtJ) pg.setAttribute('mt', mtJ);
    dustJ(r > JS + .03 ? J9.t > TEND * .6 || J9.a < 0 ? J9.b : J9.a : r < JS - .05 && J9.t === 0 ? -1 : jSt === null ? -1 : jSt);
    PU.uOw.value = 1;
    PU.uFc.value = ss(9.12, 9.74, r);
    const ci = cityIn(r),
      st = tall9();
    PU.uCg.value = 1 - ss(.45, 1, ci);
    jA.value = ci;
    // the clock: turn into a piece, hold it, take the next
    const live = r > JS - .2 && r < JS + .2 && !document.hidden;
    if (live) {
      J9.t += dt * (J9.want >= 0 && J9.t < TEND ? 1.8 : 1);
      if (!J9.drag) {
        if (J9.want >= 0 && J9.t > TEND * .92) {
          J9.a = J9.b;
          J9.b = J9.want;
          J9.want = -1;
          J9.t = 0;
          J9.dir = J9.b < J9.a ? 1 : -1;
          J9.shed = 0;
          J9.row = J9.b;
        } else if (J9.want < 0 && J9.tour && J9.t > HOLD) {
          J9.a = J9.b;
          J9.b = (J9.b + NR - 1) % NR;
          J9.t = 0;
          J9.dir = 1;
          J9.shed = 0;
          J9.row = J9.b;
        }
      }
    }
    const first = J9.a < 0,
      t = first ? 9 : J9.t,
      la = first ? J9.b : J9.a;
    if (J9.ua !== la || J9.ub !== J9.b) {
      J9.ua = la;
      J9.ub = J9.b;
      showPiece(la, J9.b);
    }
    if (!J9.drag) {
      J9.vo += (-J9.off * 70 - J9.vo * 9) * dt;
      J9.off += J9.vo * dt;
    }
    const zc = cam.position.z,
      u = 2 * zc * TAN / vh,
      X = q => (q - vw / 2) * u + cam.position.x,
      Y = q => cam.position.y - (q - vh / 2) * u,
      z = st ? Math.min(vh * .262 / 3.5, vw * .46 / 1.72) : Math.min(vh * .755 / 3.5, vw * .285 / 1.72),
      ax = (st ? vw < 481 ? .80 : .785 : .815) * vw,
      ay = (st ? .238 : .455) * vh;
    // a hand near it opens the slices it passes
    const hp = J9.on && !st && Math.abs(pt9.x - ax) < z * 1.0 && !J9.drag ? 1 : 0;
    pt9.k += (hp - pt9.k) * (1 - Math.exp(-dt * 7));
    pt9.py += ((ay - pt9.y) / z - FLOOR - pt9.py) * (1 - Math.exp(-dt * (pt9.k < .05 ? 60 : 11)));
    STU.uTm.value = t;
    STU.uDir.value = J9.dir;
    STU.uSp.value = SPB + .12 + Math.sin(now / 2600) * .26 * (1 - ss(JS + .03, JS + .2, r)) * ss(JS - .1, JS, r) + J9.off * .9;
    STU.uTw.value = J9.off;
    STU.uBn.value = ci;
    STU.uPy.value = pt9.py;
    STU.uPk.value = pt9.k;
    statue.visible = ci > .01;
    SU.uV.value = ss(.8, 1, ci);
    SU.uZ.value = st ? .8 : 1;
    AU.uV.value = ss(.3, 1, ci) * (st ? .7 : .9);
    AU.uFl.value = ss(.5, 1, ci);
    AU.uWi.value = first ? 0 : cl((t - .05) / 1.5);
    jm.makeRotationFromEuler(E3.set(.20 - mouse.sy * .06, mouse.sx * .16, 0, 'XYZ'));
    jg.matrix.makeTranslation(X(ax), Y(ay), 0).multiply(jm).multiply(jn.makeScale(z * u, z * u, z * u));
    jg.matrixWorldNeedsUpdate = true;
    PU.uMG.value.copy(jg.matrix);
    AU.uW.value.set(vw * 2.6 / z, vh * 1.35 / z);
    jg.visible = ci > .01 || r < JS;
    // words: in with the scroll, so nothing is left to wait for on arrival
    const wv = ss(9.50, 9.62, r) * (1 - ss(JS + .05, JS + .22, r)),
      wm = ss(9.46, 9.86, r),
      shed = J9.shed < 1.25;
    J9.shed += dt;
    WG.uRow.value = wm < 1 || r > JS + .02 ? -1 : J9.row;
    WG.m.value = r > JS ? 1 - ss(JS + .04, JS + .24, r) * .55 : wm;
    WG.uS.value = J9.shed / 1.25;
    WG.uV.value = wv;
    WG.uPx.value = vh * .9;
    WG.uC.value.set(ax, ay);
    wpts.visible = wv > .01 && (wm < 1 || shed || r > JS + .02);
    wg.position.set(X(0), Y(0), 0);
    wg.scale.set(u, -u, 1);
    wg.visible = wpts.visible;
    const talk = r > JS - .075 && r < JS + .06;
    jEl.classList.toggle('on', talk);
    tell(J9.want >= 0 ? J9.want : J9.b);
  }
  // -- hands
  let jpr = null;
  const nearG = (x, y) => tall9() ? y < vh * .42 : x > vw * .62;
  addEventListener('pointerdown', e => {
    if (!J9.on || e.button || e.target.closest('button,a') || !nearG(e.clientX, e.clientY)) return;
    jpr = {
      x: e.clientX,
      y: e.clientY
    };
  });
  addEventListener('pointermove', e => {
    if (!jpr) return;
    const dx = e.clientX - jpr.x,
      dy = e.clientY - jpr.y;
    if (!J9.drag) {
      if (jpr.no || Math.hypot(dx, dy) <= 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.2 && e.pointerType !== 'mouse') {
        jpr.no = true;
        return;
      }
      if (J9.t < TEND * .8 && J9.a >= 0) return;
      J9.drag = {
        x: e.clientX
      };
      root.classList.add('grab');
    }
    const w = Math.min(vw * .6, 560);
    J9.off = -cl((e.clientX - J9.drag.x) / w, -1, 1) * 2.2;
    J9.vo = 0;
    if (Math.abs(J9.off) > 1.15) {
      const d = J9.off > 0 ? -1 : 1,
        n = (J9.b + d + NR) % NR;
      {
        J9.a = J9.b;
        J9.b = n;
        J9.t = 0;
        J9.dir = -Math.sign(J9.off);
        J9.tour = false;
        J9.shed = 0;
        J9.row = n;
        J9.want = -1;
        J9.off = 0;
        J9.drag = null;
        jpr = null;
        root.classList.remove('grab');
      }
    }
  });
  const jUp = () => {
    jpr = null;
    if (J9.drag) {
      J9.drag = null;
      root.classList.remove('grab');
    }
  };
  addEventListener('pointerup', jUp);
  addEventListener('pointercancel', jUp);
  addEventListener('blur', jUp);
  J9.side = e => {
    const t = performance.now(),
      d = e.deltaX;
    if (t - sd.last > 170 || Math.sign(d) !== Math.sign(sd.acc) && Math.abs(d) > 4) {
      sd.acc = 0;
      sd.used = false;
    }
    sd.last = t;
    sd.acc += d;
    if (!sd.used && Math.abs(sd.acc) > 24) {
      sd.used = true;
      pick9((J9.b - Math.sign(d) + NR) % NR);
    }
  };
  addEventListener('keydown', e => {
    if (J9.on && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) pick9((J9.b + (e.key === 'ArrowRight' ? -1 : 1) + NR) % NR);
  });

  // ===== process: the page makes itself =====
  // One picture, full size, no cards. The same dust draws every stage in place: the title, the pencil, the ink, the portrait, the code, and then the real page.
  const STEP9 = [{
      n: 'Brief',
      x: 'It starts with a reminder: time to upgrade the portfolio.',
      d: 1.3
    }, {
      n: 'Sketch',
      x: "Pencil first: what's loud, what's quiet, where the one red goes.",
      d: 1.4
    }, {
      n: 'Ink',
      x: 'Then the type goes down: extended caps and a serif voice.',
      d: 1.2
    }, {
      n: 'Motion',
      x: 'It learns to move: the portrait draws itself out of dust.',
      d: 1.9
    }, {
      n: 'Build',
      x: 'React, GSAP timelines and WebGL shaders hold it together.',
      d: 1.5
    }, {
      n: 'Ship',
      x: "And it ships. You're looking at it.",
      d: 10.80
    }],
    PN = 6;
  const L9w = {
      W: 1440,
      H: 760,
      K: 1.6,
      v: [201.6, 34, 207],
      r: [201.6, 1401, 680],
      f: [121, 921, 358, -.122],
      p: [410, 516, 141],
      t: [['The making', 40, 1400, 352]],
      tf: ['of this page', 1398, 640, 300]
    },
    L9t = {
      W: 1000,
      H: 1290,
      K: 1.1,
      v: [168, 16, 262],
      r: [186, 984, 1130],
      f: [214, 222, 795, -.122],
      p: [640, 180, 176],
      t: [['The', 16, 0, 300], ['making', 16, 984, 560]],
      tf: ['of this page', 966, 825, 226]
    };
  let G9 = null;
  const free9 = c => {
    c.width = c.height = 0;
  };
  function* draw9(tall) {
    const G = tall ? L9t : L9w,
      {
        W,
        H,
        K
      } = G,
      I = '#0e0d0c',
      R = '#d2372c',
      PEN = '#4b4642',
      c0 = getComputedStyle($('.h1')),
      LD = (parseFloat(c0.letterSpacing) || 0) / parseFloat(c0.fontSize);
    const sheets = [];
    const mk9 = () => {
      const c = document.createElement('canvas');
      sheets.push(c);
      c.width = W * K;
      c.height = H * K;
      const x = c.getContext('2d', {
        willReadFrequently: true
      });
      x.scale(K, K);
      return x;
    };
    const face = (x, s) => {
        x.font = `expanded 900 ${s}px Archivo`;
        x.letterSpacing = LD * s + 'px';
      },
      big = (x, t, s, px, y, al = 'left', c = I, out) => {
        face(x, s);
        x.textAlign = al;
        if (out) {
          x.strokeStyle = c;
          x.lineWidth = out;
          x.strokeText(t, px, y);
        } else {
          x.fillStyle = c;
          x.fillText(t, px, y);
        }
        x.letterSpacing = '0px';
      },
      ser = (x, t, s, px, y, c = R, r = 0, al = 'left', out) => {
        x.save();
        x.translate(px, y);
        x.rotate(r);
        x.font = `italic 400 ${s}px "Instrument Serif"`;
        x.textAlign = al;
        if (out) {
          x.strokeStyle = c;
          x.lineWidth = out;
          x.strokeText(t, 0, 0);
        } else {
          x.fillStyle = c;
          x.fillText(t, 0, 0);
        }
        x.restore();
      },
      mono = (x, t, s, px, y, c = I, al = 'left') => {
        x.font = `500 ${s}px "JetBrains Mono"`;
        x.textAlign = al;
        x.fillStyle = c;
        x.fillText(t, px, y);
      },
      ln = (x, a, b, c, d, col, w) => {
        x.strokeStyle = col;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(c, d);
        x.stroke();
      };
    // the cut-out, placed where the hero has it
    const cw = 708,
      ch = 1100,
      cd = cut.c.getContext('2d', {
        willReadFrequently: true
      }).getImageData(0, 0, cw, ch).data;
    let x0 = cw,
      x1 = 0,
      y0 = ch;
    for (let j = 0; j < ch; j += 2) for (let i = 0; i < cw; i += 2) if (cd[(j * cw + i) * 4 + 3] > 128) {
      x0 = Math.min(x0, i);
      x1 = Math.max(x1, i);
      y0 = Math.min(y0, j);
    }
    const sc = G.p[0] / (x1 - x0),
      ox = G.p[1] - x0 * sc,
      oy = G.p[2] - y0 * sc,
      lum = q => ss(.02, .78, Math.pow((cd[q] * .299 + cd[q + 1] * .587 + cd[q + 2] * .114) / 255, .72));
    const tone = (X, Y) => {
      const i = Math.round((X - ox) / sc),
        j = Math.round((Y - oy) / sc);
      if (i < 0 || j < 0 || i >= cw || j >= ch) return -1;
      const q = (j * cw + i) * 4;
      return cd[q + 3] < 128 ? -1 : lum(q);
    };
    // the finished page shows the portrait exactly as the first page has it: the same grains, in the same places
    const grains = function* (x) {
      const w = x.canvas.width,
        h = x.canvas.height,
        a = Math.max(0, Math.floor((ox + x0 * sc) * K) - 2),
        b = Math.min(w, Math.ceil((ox + x1 * sc) * K) + 2),
        n = b - a,
        D = x.getImageData(a, 0, n, h),
        p = D.data;
      yield;
      let until = performance.now() + 7;
      for (let j = 0; j < h; j++) {
        if (j % 8 === 7 && performance.now() > until) {
          yield;
          until = performance.now() + 7;
        }
        for (let i = 0; i < n; i++) {
        if (tone((i + a) / K, j / K) < 0) continue;
        const q = (j * n + i) * 4;
        p[q] = 238;
        p[q + 1] = 234;
        p[q + 2] = 226;
        p[q + 3] = 255;
        }
      }
      yield;
      const P = hair.geometry.attributes.position.array,
        Q = hair.geometry.attributes.r.array,
        size = ch * sc * K / hairRows * .45;
      for (let g = 0, m = P.length / 3; g < m; g++) {
        if (g % 1000 === 999 && performance.now() > until) {
          yield;
          until = performance.now() + 7;
        }
        const cx = (ox + (P[g * 3] / W0 + .5) * cw * sc) * K - a,
          cy = (oy + (.5 - P[g * 3 + 1] / H0) * ch * sc) * K,
          r = Q[g * 4 + 3] * size,
          e = r + .5;
        for (let j = Math.max(0, Math.floor(cy - e)); j < Math.min(h, cy + e); j++) for (let i = Math.max(0, Math.floor(cx - e)); i < Math.min(n, cx + e); i++) {
          const o = Math.min(1, r * 2) * cl(e - Math.hypot(i + .5 - cx, j + .5 - cy));
          if (o <= 0) continue;
          const q = (j * n + i) * 4;
          p[q] += (14 - p[q]) * o;
          p[q + 1] += (13 - p[q + 1]) * o;
          p[q + 2] += (12 - p[q + 2]) * o;
          p[q + 3] = Math.max(p[q + 3], o * 255);
        }
      }
      x.putImageData(D, a, 0);
    };
    const V9 = (x, c, o) => big(x, 'VISHESH', G.v[0], G.v[1], G.v[2], 'left', c, o),
      R9 = (x, c, o) => big(x, 'RAJPUT', G.r[0], G.r[1], G.r[2], 'right', c, o),
      F9_ = (x, c, o) => ser(x, 'full-stack', G.f[0], G.f[1], G.f[2], c || R, G.f[3], 'left', o),
      L = [];
    // 1 brief: the title of the section, as large as the page allows
    {
      const x = mk9();
      G.t.forEach(([t, a, b, y]) => {
        face(x, 100);
        const s = b ? 100 * (b - a) / x.measureText(t.toUpperCase()).width : 232;
        big(x, t.toUpperCase(), s, a, y);
      });
      ser(x, G.tf[0], G.tf[3], G.tf[1], G.tf[2], R, 0, 'right');
      L.push(x);
      yield;
    }
    // 2 sketch: a construction drawing. Outlines, the grid they hang from, and the contours of the face
    {
      const x = mk9(),
        h = 'rgba(75,70,66,.55)',
        cols = tall ? 4 : 6;
      for (let i = 0; i <= cols; i++) {
        const X = mix(G.v[1] + 4, W - 39 + (tall ? 22 : 0), i / cols);
        ln(x, X, 8, X, H - 8, h, 1);
      }
      const sz = [[G.v[0], G.v[2]], [G.r[0], G.r[2]]];
      sz.forEach(([s, y]) => [0, .69].forEach(k => ln(x, 0, y - s * k, W, y - s * k, h, 1)));
      const gw = 177,
        gh = 275,
        g = new Float32Array(gw * gh),
        mk = new Float32Array(gw * gh),
        g2 = new Float32Array(gw * gh);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        let t = 0,
          n = 0;
        for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
          const q = ((j * 4 + b) * cw + i * 4 + a) * 4;
          if (cd[q + 3] >= 128) {
            t += lum(q);
            n++;
          }
        }
        g[j * gw + i] = n ? t / n : -1;
        mk[j * gw + i] = n / 16;
      }
      for (let k = 0; k < 26; k++) {
        g2.set(g);
        for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) if (g[j * gw + i] < 0) {
          let t = 0,
            n = 0;
          for (const q of [j * gw + i - 1, j * gw + i + 1, (j - 1) * gw + i, (j + 1) * gw + i]) if (g[q] >= 0) {
            t += g[q];
            n++;
          }
          if (n) g2[j * gw + i] = t / n;
        }
        g.set(g2);
        if (k % 9 === 8) yield;
      }
      const blur = (f, n) => {
        for (let k = 0; k < n; k++) {
          g2.set(f);
          for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
            let t = 0;
            for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) t += f[(j + b) * gw + i + a];
            g2[j * gw + i] = t / 9;
          }
          f.set(g2);
        }
      };
      blur(g, 2);
      blur(mk, 2);
      yield;
      const at = (f, X, Y) => {
          const u = cl((X - ox) / sc / 4 - .5, 1, gw - 3),
            v = cl((Y - oy) / sc / 4 - .5, 1, gh - 3),
            i = u | 0,
            j = v | 0,
            a = u - i,
            b = v - j;
          return mix(mix(f[j * gw + i], f[j * gw + i + 1], a), mix(f[(j + 1) * gw + i], f[(j + 1) * gw + i + 1], a), b);
        },
        iso = (f, X, Y, th, w) => {
          const v = at(f, X, Y),
            gr = Math.hypot(at(f, X + .7, Y) - v, at(f, X, Y + .7) - v) / .7;
          return gr < .0022 ? 0 : 1 - ss(w * .5, w * .5 + .8, Math.abs(v - th) / gr);
        };
      const w = x.canvas.width,
        hh = x.canvas.height,
        a0 = Math.max(0, Math.floor((ox + x0 * sc) * K) - 3),
        b0 = Math.min(w, Math.ceil((ox + x1 * sc) * K) + 3),
        n = b0 - a0;
      V9(x, PEN, 2.2);
      R9(x, PEN, 2.2);
      F9_(x, R, 2.6);
      const D = x.getImageData(a0, 0, n, hh),
        p = D.data;
      for (let j = Math.floor(oy * K); j < hh; j++) for (let i = 0; i < n; i++) {
        if (!i && j % 220 === 0) yield;
        const X = (i + a0) / K,
          Y = j / K,
          mv = at(mk, X, Y);
        if (mv < .02) continue;
        let k = iso(mk, X, Y, .5, 2.6);
        const ins0 = mv > .5;
        if (mv > .72) [[.80, .9], [.56, .8], [.34, 1.0], [.15, .9]].forEach(([t, w]) => {
          k = Math.max(k, .85 * iso(g, X, Y, t, w));
        });
        const q = (j * n + i) * 4,
          ins = ins0;
        if (ins && k < .02 && p[q + 3]) {
          p[q + 3] *= .30;
        }
        if (k > .02) {
          p[q] = 60;
          p[q + 1] = 55;
          p[q + 2] = 51;
          p[q + 3] = Math.max(p[q + 3], k * 235);
        }
      }
      x.putImageData(D, a0, 0);
      x.strokeStyle = R;
      x.lineWidth = 2.2;
      const e = tall ? [500, 745, 440, 190] : [1124, 300, 262, 104];
      x.save();
      x.translate(e[0], e[1]);
      x.rotate(-.122);
      [0, 1].forEach(k => {
        x.beginPath();
        x.ellipse(k * 3, k * 4, e[2] + k * 7, e[3] - k * 5, k * .03, .3 + k * .2, 6.5 + k * .25);
        x.stroke();
      });
      x.restore();
      if (!tall) {
        ser(x, 'loud', 46, 1218, 120, PEN, -.05);
        ser(x, 'quiet', 46, 44, 350, PEN, -.05);
        ser(x, 'the one red', 46, 1210, 470, R, -.05);
      }
      L.push(x);
      yield;
    }
    // 3 ink
    {
      const x = mk9();
      V9(x);
      R9(x);
      F9_(x);
      L.push(x);
      yield;
    }
    // 4 motion: the portrait arrives as dust
    {
      const x = mk9();
      V9(x);
      x.globalCompositeOperation = 'destination-out';
      x.fillStyle = '#000';
      const st = tall ? 5.4 : 4.3,
        dots = f => {
          for (let j = 0; j < H; j += st) for (let i = 0; i < W; i += st) {
            const X = i + Math.round(j / st) % 2 * st / 2,
              t = tone(X, j);
            if (t >= 0) f(X, j, t);
          }
        };
      dots((X, Y) => {
        x.fillRect(X - st * .55, Y - st * .55, st * 1.1, st * 1.1);
      });
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = I;
      dots((X, Y, t) => {
        const r = st * (.07 + .50 * Math.pow(1 - t, .75));
        x.beginPath();
        x.arc(X, Y, r, 0, 7);
        x.fill();
      });
      x.globalCompositeOperation = 'source-over';
      {
        const f = mk9();
        dots((X, Y) => {
          f.fillRect(X - st * .55, Y - st * .55, st * 1.1, st * 1.1);
        });
        const lt = mk9();
        R9(lt, '#e6e1d8');
        lt.globalCompositeOperation = 'destination-in';
        lt.drawImage(f.canvas, 0, 0, W, H);
        const dk = mk9();
        R9(dk);
        dk.globalCompositeOperation = 'destination-out';
        dk.drawImage(f.canvas, 0, 0, W, H);
        lt.globalAlpha = 1;
        x.globalAlpha = .94;
        x.drawImage(lt.canvas, 0, 0, W, H);
        x.globalAlpha = 1;
        x.drawImage(dk.canvas, 0, 0, W, H);
      }
      F9_(x);
      L.push(x);
      yield;
    }
    // 6 ship is drawn first, because the build is that same page written out in code
    const S = mk9();
    V9(S);
    yield;
    yield* grains(S);
    yield;
    {
      const t = mk9();
      t.fillStyle = '#eeeae2';
      t.fillRect(0, 0, W, H);
      t.drawImage(S.canvas, 0, 0, W, H);
      t.globalCompositeOperation = 'difference';
      R9(t, '#eeeae2');
      const a = mk9();
      a.drawImage(S.canvas, 0, 0, W, H);
      R9(a);
      a.globalCompositeOperation = 'source-in';
      a.drawImage(t.canvas, 0, 0, W, H);
      S.clearRect(0, 0, W, H);
      S.drawImage(a.canvas, 0, 0, W, H);
    }
    F9_(S);
    yield;
    {
      const x = mk9(),
        fs = tall ? 13 : 10.6,
        cwid = fs * .6,
        rh = fs * 1.12,
        src = "const dust=70000;gsap.timeline({defaults:{ease:'power3.out'}});<Portrait grains={150000}/>uniform float uBreak;vec3 p=mix(position,target,smoothstep(0.,1.,t));<h1>Vishesh Rajput</h1>useEffect(()=>{const ren=new THREE.WebGLRenderer()});float ink=step(dk,tone);gl_FragColor=vec4(ink);requestAnimationFrame(frame);scroll.to(next);export default function Hero(){return<canvas ref={gl}/>}".replace(/ /g, '·');
      const rm = mk9();
      R9(rm, '#fff');
      const RM = rm.getImageData(0, 0, rm.canvas.width, rm.canvas.height).data;
      const m9 = mk9(),
        w = S.canvas.width,
        h9 = S.canvas.height,
        D = S.getImageData(0, 0, w, h9),
        o = m9.createImageData(w, h9),
        t9 = m9.createImageData(w, h9);
      for (let q = 0; q < D.data.length; q += 4) {
        if (q % 1600000 === 0) yield;
        const a = D.data[q + 3] / 255,
          re = D.data[q] - D.data[q + 1] > 70,
          X = q / 4 % w / K,
          Y = (q / 4 / w | 0) / K,
          t = a > .5 ? tone(X, Y) : -1;
        let k = re ? a : a * (1 - (D.data[q] * .3 + D.data[q + 1] * .6 + D.data[q + 2] * .1) / 240);
        if (t >= 0 && !re) {
          k = cl(1.04 - .86 * Math.pow(ss(.02, 1.0, t), 1.25), .13, 1);
          if (RM[q + 3] > 128) k = t < .62 ? .12 : k;
        }
        o.data[q] = re ? 210 : 14;
        o.data[q + 1] = re ? 55 : 13;
        o.data[q + 2] = re ? 44 : 12;
        o.data[q + 3] = cl(k) * 255;
        t9.data.set([o.data[q], o.data[q + 1], o.data[q + 2], cl(k) * 70], q);
      }
      yield;
      const code = mk9();
      code.font = `800 ${fs}px "JetBrains Mono"`;
      code.textAlign = 'left';
      code.fillStyle = '#000';
      let n = 0;
      const per = Math.floor(W / cwid) + 1;
      for (let y = rh * .8; y < H + rh; y += rh) {
        let l = '';
        for (let i = 0; i < per; i++) l += src[n++ % src.length];
        code.fillText(l, 0, y);
      }
      yield;
      m9.putImageData(o, 0, 0);
      m9.globalCompositeOperation = 'destination-in';
      m9.drawImage(code.canvas, 0, 0, W, H);
      const tn = mk9();
      tn.putImageData(t9, 0, 0);
      x.drawImage(tn.canvas, 0, 0, W, H);
      x.drawImage(m9.canvas, 0, 0, W, H);
      x.drawImage(m9.canvas, 0, 0, W, H);
      x.globalAlpha = 1;
      L.push(x);
      yield;
    }
    big(S, 'VR®', tall ? 34 : 22, tall ? 18 : 40, tall ? 48 : 38);
    mono(S, "LET'S TALK →", tall ? 19 : 12.5, tall ? 982 : 1400, tall ? 44 : 36, I, 'right');
    if (!tall) {
      ['( WHAT I BUILD )', 'WEB APPLICATIONS', 'MOBILE APPLICATIONS', 'SCALABLE BACKENDS & APIS', 'AI — RAG & LLM APPS'].forEach((t, i) => mono(S, t, 12.5, 40, 325 + i * 17.6, i ? I : '#8f8a83'));
      mono(S, '( CURRENTLY )', 12.5, 1150, 406, '#8f8a83');
      mono(S, 'FOUNDING ENGINEER AT POINTSFLY', 12.5, 1150, 424);
    }
    L.push(S);
    // working sheets are large: hand their memory back now
    sheets.forEach(c => {
      if (!L.some(x => x.canvas === c)) free9(c);
    });
    G9 = {
      tall,
      W,
      H,
      as: W / H,
      cs: L.map(x => x.canvas)
    };
    return G9;
  }
  const PN9 = 96000,
    sT = [0, 1, 2].map(() => new Float32Array(PN9 * 4));
  // indices 0..n sorted by a small whole-number key (a counting sort)
  function order9(n, key, max) {
    const k = new Uint32Array(n),
      at = new Uint32Array(max + 1),
      out = new Uint32Array(n);
    for (let i = 0; i < n; i++) at[(k[i] = key(i)) + 1]++;
    for (let i = 0; i < max; i++) at[i + 1] += at[i];
    for (let i = 0; i < n; i++) out[at[k[i]]++] = i;
    return out;
  }
  function* samp9() {
    const as = G9.as;
    for (let k = 0; k < G9.cs.length; k++) {
      const c = G9.cs[k];
      const w = c.width,
        h = c.height,
        p = c.getContext('2d', {
          willReadFrequently: true
        }).getImageData(0, 0, w, h).data,
        cand = [];
      for (let j = 0; j < h; j += 2) for (let i = (j >> 1) % 2; i < w; i += 2) {
        const q = (j * w + i) * 4;
        if (p[q + 3] < 90) continue;
        const red = p[q] - p[q + 1] > 70 ? 1 : 0;
        if (p[q] + p[q + 1] + p[q + 2] < 430 || red) cand.push(i, j, red);
      }
      const n = cand.length / 3,
        ix = new Uint32Array(PN9);
      yield;
      for (let i = 0; i < PN9; i++) ix[i] = (Math.random() * n | 0) * 3;
      // grains are paired by column, then by height, so between two stages each one only travels a short way
      const od = order9(PN9, i => cand[ix[i]] + Math.random() * 40 | 0, w + 41),
        per = PN9 / 60;
      for (let c9 = 0; c9 < 60; c9++) {
        const g = od.slice(c9 * per, (c9 + 1) * per);
        od.set(order9(per, i => cand[ix[g[i]] + 1], h + 1).map(i => g[i]), c9 * per);
      }
      for (let i = 0; i < PN9; i++) {
        const a = ix[od[i]],
          A = sT[k >> 1],
          o = i * 4 + k % 2 * 2;
        A[o] = ((cand[a] + Math.random() * 2) / w - .5) * as + cand[a + 2] * 10;
        A[o + 1] = .5 - (cand[a + 1] + Math.random() * 2) / h;
      }
      yield;
    }
  }
  // until then the stages are blank sheets of the right shape
  {
    const G = tall9() ? L9t : L9w,
      c = document.createElement('canvas');
    c.width = c.height = 2;
    G9 = { tall: tall9(), W: G.W, H: G.H, as: G.W / G.H, cs: Array(6).fill(c) };
  }
  const qg = new THREE.Group();
  qg.visible = false;
  qg.matrixAutoUpdate = false;
  scene.add(qg);
  const PM = new THREE.Matrix4();
  const mkT = () => G9.cs.map(c => {
    const t = new THREE.CanvasTexture(c);
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  });
  let txS = mkT();
  const SU9 = {
      uT: U.uT,
      tA: {
        value: txS[0]
      },
      tB: {
        value: txS[0]
      },
      uE: n1(1),
      uPr: n1(0),
      uAs: n1(G9.as),
      uFr: n1(0),
      uMp: {
        value: new THREE.Vector2(9, 9)
      },
      uMk: n1(0),
      uB3: n1(0)
    },
    NZ9 = `float brk(vec2 c){return .5*vn(c*11.)+.22*vn(c*37.)+.28*h2(floor(c*420.));}`;
  // behind the finished page: its shadow, so it lifts off the paper
  const shade9 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: SU9,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `uniform float uAs;varying vec2 c;void main(){c=position.xy*vec2(uAs+.7,1.7);gl_Position=projectionMatrix*modelViewMatrix*vec4(c.x,c.y-.035,-.01,1.);}`,
    fragmentShader: `uniform float uAs,uFr;varying vec2 c;void main(){vec2 d=abs(c)-vec2(uAs,1.)*.5+.03;float s=length(max(d,0.))+min(max(d.x,d.y),0.);float a=.17*exp(-max(s,0.)*15.)+.045*exp(-max(s,0.)*5.);gl_FragColor=vec4(vec3(.055),a*uFr*smoothstep(.34,.12,s));}`
  }));
  shade9.renderOrder = 20;
  shade9.frustumCulled = false;
  qg.add(shade9);
  const page9 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: SU9,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `uniform float uAs;varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*uAs,position.y,0.,1.);}`,
    fragmentShader: `precision highp float;uniform sampler2D tA,tB;uniform float uE,uPr,uAs,uFr,uMk,uT,uB3;uniform vec2 uMp;varying vec2 v;${noise}${NZ9}
void main(){vec2 c=vec2(v.x*uAs,v.y),q=c-vec2(uAs*.5,.5);float n=brk(c),lo=clamp(uE*2.1-v.x*1.1,0.,1.);
 // the old stage lets go first; the new one sets where the dust has landed
 float ga=1.-smoothstep(.0,.30,lo),gb=smoothstep(.70,1.,lo);float ka=step(n,ga*1.04-.02),kb=step(n,gb*1.04-.02);
 float ho=uMk*smoothstep(.17,.05,length(q-uMp));float hole=step(ho*.30,n+.02);
 vec4 a=texture2D(tA,v),b=texture2D(tB,v);vec4 t=lo<.5?a*vec4(1.,1.,1.,ka):b*vec4(1.,1.,1.,kb);t.a*=hole*step(n,uPr*1.05-.02);
 vec2 d=min(c,vec2(uAs,1.)-c);float e=min(d.x,d.y),fw=fwidth(e);float ed=(1.-smoothstep(fw*1.0,fw*2.2,e))*uFr;
 vec3 pap=vec3(.945,.932,.902);float pa=uFr*step(n,uPr*1.05-.02);vec3 col=mix(pap,t.rgb,t.a);float al=t.a+pa*(1.-t.a);if(al>.001)col=(t.rgb*t.a+pap*pa*(1.-t.a))/al;col=mix(col,vec3(.055),ed);gl_FragColor=vec4(col,max(al,ed));}`
  }));
  page9.renderOrder = 24;
  page9.frustumCulled = false;
  qg.add(page9);
  // the closing: every earlier stage flies in from the sides and they stack into the finished page
  const CTE = 1.55;
  // the dust: every grain has a place in all six drawings
  const qgeo = new THREE.BufferGeometry();
  {
    const r = new Float32Array(PN9 * 4);
    for (let i = 0; i < PN9 * 4; i++) r[i] = Math.random();
    qgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN9 * 3), 3));
    qgeo.setAttribute('r', new THREE.BufferAttribute(r, 4));
    ['Ta', 'Tb', 'Tc'].forEach((n, i) => qgeo.setAttribute(n, new THREE.BufferAttribute(sT[i], 4)));
  }
  const QU = {
    ...SU9,
    uE: n1(1),
    uP: PU.uP,
    uV: n1(0),
    uFrom: n1(0),
    uTo: n1(0),
    uZ: n1(1),
    uBu: n1(0),
    uPO: {
      value: new THREE.Vector2(0, 0)
    }
  };
  const qpts = new THREE.Points(qgeo, new THREE.ShaderMaterial({
    uniforms: QU,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `attribute vec4 r,Ta,Tb,Tc;uniform float uT,uP,uV,uFrom,uTo,uE,uZ,uBu,uFr,uAs,uMk,uB3;uniform vec2 uMp,uPO;varying float o;varying vec3 k;
vec2 tg(int i){return i==0?Ta.xy:i==1?Ta.zw:i==2?Tb.xy:i==3?Tb.zw:i==4?Tc.xy:Tc.zw;}
void main(){vec2 A=tg(int(uFrom+.5)),B=tg(int(uTo+.5));float ra=step(5.,A.x),rb=step(5.,B.x);A.x-=10.*ra;B.x-=10.*rb;
 float main9=step(r.y,.84),la=clamp(uE*2.1-(A.x/uAs+.5)*1.1,0.,1.),lb=clamp(uE*2.1-(B.x/uAs+.5)*1.1,0.,1.),m=clamp((lb-.02-r.x*.22)/.72,0.,1.),e=m*m*m*(m*(m*6.-15.)+10.),s=sin(m*3.14159);
 vec2 d=B-A,nn=vec2(-d.y,d.x);vec2 p=mix(A,B,e);
 // the whole cloud leans and turns as one body, then lands
 p+=s*(nn*(.25+.25*r.z)+.045*vec2(sin(p.y*5.+r.w*3.+uT*.6),cos(p.x*4.+r.x*3.+uT*.5))+normalize(r.zw-.5)*(.02+.30*r.x*r.x*r.x*r.x)+vec2(.035,0.));float z=s*(r.w-.35)*.55;
 float fly=smoothstep(0.,.08,m)*(1.-smoothstep(.90,1.,m));o=max(.96*fly,.96*smoothstep(.06,.28,la)*(1.-step(.08,m)));o=max(o,.96*step(.92,m)*(1.-smoothstep(.93,1.,lb))*step(.001,uE));
 // a tenth of it never lies still
 float al=step(.90,r.w)*(1.-fly);p+=al*.012*vec2(sin(uT*1.1+r.x*40.),cos(uT*.9+r.z*40.));o=max(o,al*.55);
 // in the motion stage the portrait keeps coming apart on its far side
 float w=uB3*(1.-fly)*step(.30,r.z)*(1.-rb)*smoothstep(-.02,.13,B.x-uPO.x)*step(abs(B.x-uPO.x),uPO.y)*step(B.y,.22),ph=fract(r.x*9.+uT*(.13+.16*r.w));p+=w*vec2(ph*ph*(.16+.55*r.z*r.w),ph*(.03+.20*r.w)+.03*sin(ph*8.+r.z*20.));o=max(o,w*smoothstep(0.,.08,ph)*pow(1.-ph,1.2));
 // a hand opens it
 vec2 h=p-uMp;float hl=length(h),hk=uMk*smoothstep(.19,.0,hl);p+=normalize(h+1e-4)*hk*(.01+.20*r.x*r.x)+hk*.007*vec2(sin(uT*3.+r.w*30.),cos(uT*2.6+r.z*30.));o=max(o,smoothstep(0.,.25,hk)*.95);
 float red=mix(ra,rb,step(.5,m));red=max(red,s*step(.80,r.w));
 if(main9<.5){ // the rest is air, until the page closes: then it bursts from the edges and keeps shedding a little
  vec2 f=vec2((fract(r.x*7.3+uT*.006*(1.+r.z))-.5)*(uAs+.9),(fract(r.w*5.1+uT*.010*(.5+r.z))-.5)*1.6);f+=.02*vec2(sin(uT*.5+r.z*40.),cos(uT*.4+r.x*40.));float per=2.*(uAs+1.),t=r.x*per;vec2 c=t<uAs?vec2(t-uAs*.5,.5):t<2.*uAs?vec2(t-uAs*1.5,-.5):t<2.*uAs+1.?vec2(-uAs*.5,t-2.*uAs-.5):vec2(uAs*.5,t-2.*uAs-1.5),q9=t<uAs?vec2(0.,1.):t<2.*uAs?vec2(0.,-1.):t<2.*uAs+1.?vec2(-1.,0.):vec2(1.,0.);
  float p2=fract(r.z*9.+uT*(.10+.12*r.w));q9=normalize(q9+vec2(sin(r.x*61.),cos(r.x*47.))*.75);c+=q9*(uBu*(.04+.96*pow(r.w,2.2))*.46+p2*p2*(.04+.18*r.z));c+=vec2(sin(c.y*9.+uT),cos(c.x*8.+uT))*.015;float al2=max((1.-smoothstep(.55,1.,uBu))*step(.001,uBu),step(r.z,.4)*smoothstep(0.,.1,p2)*(1.-p2)*.8);
  float cl9=step(.30,uFr);p=mix(f,c,cl9);z=mix((r.z-.4)*.4,.3*(r.z-.5)*uBu,cl9);o=mix(.50*step(r.z,.34)*(1.-smoothstep(0.,.28,uFr)),al2*smoothstep(.30,.75,uFr),cl9);red=step(.76,r.w);}
 k=mix(vec3(.055),vec3(.824,.216,.173),step(.5,red));vec4 mv=modelViewMatrix*vec4(p,z,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uP*uZ*(.62+.80*r.z)*(1.+.40*s*main9)*13./-mv.z;o*=uV;}`,
    fragmentShader: sand.material.fragmentShader
  }));
  qpts.frustumCulled = false;
  qpts.renderOrder = 60;
  qg.add(qpts);
  // -- the page around it: one line of steps, one sentence
  const pEl = $('#proc'),
    K9 = {
      on: false,
      a: 0,
      b: 0,
      t: 9,
      fr: 0,
      want: -1,
      tour: true,
      bu: 0,
      mk: 0,
      said: -1
    };
  pEl.innerHTML = `<h2 class="qh">The making of this page</h2><div class="qf"><p class="qx" aria-live="polite"></p><ol class="ql">${STEP9.map((S, i) => `<li data-i="${i}"><button class="d">${S.n}<i></i></button></li>`).join('')}</ol></div>`;
  const qli = [...pEl.querySelectorAll('li')],
    qx = pEl.querySelector('.qx'),
    pick0 = i => {
      if (i < 0 || i >= PN) return;
      K9.tour = false;
      K9.want = i === K9.b ? -1 : i;
    };
  let hv0 = 0;
  qli.forEach((q, i) => {
    q.firstChild.onclick = () => pick0(i);
    q.firstChild.onfocus = () => {
      if (q.firstChild.matches(':focus-visible')) pick0(i);
    };
    q.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(hv0);
      hv0 = setTimeout(() => K9.on && pick0(i), 110);
    });
    q.addEventListener('pointerleave', () => clearTimeout(hv0));
  });
  function tell0(i) {
    if (K9.said === i) return;
    K9.said = i;
    qli.forEach((q, j) => {
      q.classList.toggle('now', j === i);
      q.classList.toggle('past', j < i);
      q.firstChild.setAttribute('aria-current', j === i);
    });
    qx.textContent = STEP9[i].x;
    qx.style.animation = 'none';
    qx.offsetWidth;
    qx.style.animation = '';
  }
  const mtP = new THREE.BufferAttribute(new Float32Array(N * 4), 4),
    GO9 = 1.40;
  let qSt = null;
  function lay9(M, zc, cy, f, mx, my) {
    const st = tall9(),
      u = 2 * zc * TAN / vh,
      as = G9.as,
      h = st ? Math.min(vh * .60, vw * .93 / as) : Math.min(vh * .745, vw * .925 / as),
      z = h * (1 - (st ? .05 : .085) * f) * u;
    M.makeRotationFromEuler(E3.set(-my * mix(.03, .10, f), mx * mix(.05, .16, f), 0, 'XYZ'));
    M.scale(ps0.set(z, z, z));
    M.setPosition(0, cy - ((st ? .465 : .462) - .5) * vh * u, 0);
  }
  const ps0 = V(1, 1);
  // the dust of the page waits in whichever stage is showing
  function dustQ(k, M) {
    if (qSt === k) return;
    qSt = k;
    const A = mtP.array,
      q = V(0, 0),
      R = Math.random,
      T9 = sT[k >> 1],
      o9 = k % 2 * 2,
      as = G9.as;
    for (let i = 0; i < N; i++) {
      if (R() < .10) {
        q.set((R() - .5) * as * 1.5, (R() - .5) * 1.7, (R() - .5) * .5);
        q.applyMatrix4(M);
        A.set([q.x, q.y, q.z, .3], i * 4);
        continue;
      }
      const a = (R() * PN9 | 0) * 4 + o9;
      let x = T9[a];
      if (x > 5) x -= 10;
      q.set(x, T9[a + 1], 0).applyMatrix4(M);
      A.set([q.x, q.y, q.z, T9[a] > 5 ? 2 : 1], i * 4);
    }
    mtP.needsUpdate = true;
  }
  function* make9() {
    yield* draw9(tall9());
    yield* samp9();
    txS.forEach(t => t.dispose());
    txS = mkT();
    for (const t of txS) {
      ren.initTexture(t);
      free9(t.image);
      yield;
    }
    SU9.uAs.value = G9.as;
    ['Ta', 'Tb', 'Tc'].forEach(n => qgeo.attributes[n].needsUpdate = true);
    SU9.tA.value = txS[K9.a];
    SU9.tB.value = txS[K9.b];
    qSt = null;
    lay9(PM, dist, CY, 0, 0, 0);
    dustQ(sr > MID - .05 ? K9.b : 0, PM);
  }
  let job9 = make9(),
    last9 = 0;
  // one small piece at a time while nothing on the page moves; all at once only if someone gets there first
  function draw9Ahead(now) {
    if (!job9 || LD) return;
    if (sr > JS - 1.3) {
      while (!job9.next().done);
      job9 = null;
    } else if (now - last9 > 90 && !SC.a && !B7.go && !CS.on && !busy(mv) && (sr < .02 || sr > 3.2) && Math.abs(window.scrollY / vh - sr) < .004) {
      last9 = now;
      if (job9.next().done) job9 = null;
    }
  }
  let rz0 = null;
  addEventListener('resize', () => {
    clearTimeout(rz0);
    rz0 = setTimeout(() => {
      if (G9.tall !== tall9()) job9 = make9();
      qSt = null;
      lay9(PM, dist, CY, 0, 0, 0);
      dustQ(sr > MID - .05 ? K9.b : 0, PM);
    }, 260);
  });
  function procFrame(now, dt) {
    const r = sr,
      vis = !CS.on && r > JS + .12 && r < MID + 1.25;
    K9.on = !CS.on && r > MID - .12 && r < MID + .12;
    root.classList.toggle('proc', K9.on);
    if (!vis) {
      qg.visible = false;
      if (pEl.classList.contains('on')) pEl.classList.remove('on');
      PU.uMx.value = 0;
      if (r < JS + .1 || r > MID + 1.2) {
        Object.assign(K9, {
          a: 0,
          b: 0,
          t: 9,
          fr: 0,
          bu: 0,
          want: -1,
          tour: true,
          dw: 0
        });
        if (qSt !== 0 && r > 8) {
          lay9(PM, dist, CY, 0, 0, 0);
          dustQ(0, PM);
        }
      }
      return;
    }
    if (pg.attributes.mu !== mtP) pg.setAttribute('mu', mtP);
    const zc = cam.position.z;
    // the clock
    const live = r > MID - .10 && r < MID + .03 && !document.hidden;
    if (live) {
      K9.t += dt;
      K9.dw = (K9.dw || 0) + dt;
      const to = K9.want >= 0 && K9.t > (K9.b === PN - 1 ? CTE : GO9 * .72) ? K9.want : K9.want < 0 && (K9.tour || K9.b === PN - 1) && K9.dw > STEP9[K9.b].d + (K9.b || K9.a ? GO9 * .55 : 0) ? (K9.b + 1) % PN : -1;
      if (to === 0 && K9.b === PN - 1 && K9.want < 0) {
        /* shipped: after a good look, the page moves on to Contact by itself */if (!SC.a && !B7.go && !B7.drag && !rEl.classList.contains('open') && performance.now() > SC.until) goTo(END * vh, 2.1);
      } else if (to >= 0) {
        K9.a = K9.b;
        K9.b = to;
        K9.want = -1;
        K9.t = 0;
        K9.dw = 0;
      }
    } else if (r >= MID + .03) K9.t += dt * 2;
    const e = cl(K9.t / GO9),
      ship = K9.b === PN - 1;
    {
      K9.fr = ship && r < MID + .08 ? Math.max(K9.fr, ss(.35, 1.75, K9.t)) : Math.max(0, K9.fr - dt / .30);
      K9.bu = ship && K9.t > 1.05 ? Math.min(1, K9.bu + dt / 2.6) : 0;
    }
    const fr = K9.fr;
    lay9(PM, zc, cam.position.y, fr, mouse.sx, mouse.sy);
    qg.matrix.copy(PM);
    qg.matrixWorldNeedsUpdate = true;
    if (r > MID + .02 && K9.t >= GO9 * .9) dustQ(K9.b, PM);
    const pr = ss(MID - .40, MID - .10, r) * (1 - ss(MID + .08, MID + .40, r));
    PU.uOw.value = 1;
    PU.uMx.value = ss(JS + .22, MID - .34, r);
    PU.uFc.value = 1 - ss(MID + .58, MID + 1.12, r);
    if (r > JS + .45) PU.uCg.value = 1 - ss(.45, .95, pr);
    // the hand
    const u = 2 * zc * TAN / vh,
      hx9 = mouse.x * vw / 2 * u / PM.elements[0],
      hy9 = (mouse.y * vh / 2 * u + cam.position.y - PM.elements[13]) / PM.elements[5],
      inn = mouse.on && K9.on && !tall9() && Math.abs(hx9) < G9.as * .52 && Math.abs(hy9) < .53 ? 1 : 0;
    K9.mk += (inn - K9.mk) * (1 - Math.exp(-dt * (inn ? 5 : 9)));
    const mp = SU9.uMp.value;
    if (K9.mk < .05) mp.set(hx9, hy9);else mp.lerp(pt0.set(hx9, hy9), 1 - Math.exp(-dt * 12));
    SU9.uMk.value = K9.mk;
    SU9.tA.value = txS[K9.a];
    SU9.tB.value = txS[K9.b];
    SU9.uE.value = e;
    QU.uE.value = e;
    SU9.uPr.value = pr;
    SU9.uFr.value = fr * ss(.5, 1, pr);
    SU9.uB3.value = K9.b === 3 ? ss(.9, 1, e) : 0;
    QU.uPO.value.set(G9.tall ? 0 : 0, G9.tall ? .30 : .29);
    QU.uFrom.value = K9.a;
    QU.uTo.value = K9.b;
    QU.uV.value = ss(.55, 1, pr);
    QU.uZ.value = tall9() ? .72 : 1;
    QU.uBu.value = 1 - Math.pow(1 - K9.bu, 3);
    qg.visible = pr > .001;
    pEl.classList.toggle('on', r > MID - .075 && r < MID + .06);
    tell0(K9.want >= 0 ? K9.want : K9.b);
    pEl.style.setProperty('--p', K9.tour || ship ? cl((K9.dw || 0) / (STEP9[K9.b].d + (K9.b || K9.a ? GO9 * .55 : 0))).toFixed(3) : 1);
  }
  const pt0 = new THREE.Vector2();
  // -- swipes and keys
  let qpr = null;
  addEventListener('pointerdown', e => {
    if (K9.on && !e.button && !e.target.closest('button,a')) qpr = {
      x: e.clientX,
      y: e.clientY
    };
  });
  addEventListener('pointerup', e => {
    if (!qpr) return;
    const dx = e.clientX - qpr.x,
      dy = e.clientY - qpr.y;
    qpr = null;
    if (!K9.on) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) pick0((K9.b + (dx < 0 ? 1 : -1) + PN) % PN);else if (e.pointerType === 'mouse' && Math.hypot(dx, dy) < 6 && e.clientY < vh * .84) pick0((K9.b + 1) % PN);
  });
  addEventListener('pointercancel', () => qpr = null);
  K9.side = e => {
    const t = performance.now(),
      d = e.deltaX;
    if (t - sd.last > 170 || Math.sign(d) !== Math.sign(sd.acc) && Math.abs(d) > 4) {
      sd.acc = 0;
      sd.used = false;
    }
    sd.last = t;
    sd.acc += d;
    if (!sd.used && Math.abs(sd.acc) > 24) {
      sd.used = true;
      pick0((K9.b + Math.sign(d) + PN) % PN);
    }
  };
  addEventListener('keydown', e => {
    if (K9.on && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) pick0((K9.b + (e.key === 'ArrowRight' ? 1 : -1) + PN) % PN);
  });

  // ===== contact: someday into done =====
  // The word on top is only dust. It keeps running down through "into" and lands as the one solid thing on the page: DONE.
  const WD5 = ['Someday', 'That app idea', 'An AI agent', 'The slow website', 'A messy backend'],
    HOLD5 = 3.5,
    MAIL5 = person.email;
  const NW5 = 62000,
    NG5 = 26000,
    NT5 = NW5 + NG5; // the word itself, and the grains always on their way
  const fEl = $('#fin'),
    F5 = {
      on: false,
      i: 0,
      t: 9,
      dw: 0,
      tour: true,
      bk: 0,
      pu: 0,
      word: '',
      txt: '',
      mk: 0,
      q: null,
      sent: 0,
      back: null,
      w0: 0,
      hit: 0
    };
  fEl.innerHTML = `<h2 class="qh">Someday into Done. Contact Vishesh Rajput</h2><div class="ff"><form class="fa" autocomplete="off" novalidate><label class="qh" for="fi">What's your someday?</label><input id="fi" type="text" maxlength="28" placeholder="What's your someday?" enterkeyhint="send" spellcheck="false" autocapitalize="sentences"><button type="submit"><span>Make it done</span><i aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></i></button></form>
<div class="fb"><p class="fm"><a href="mailto:${MAIL5}">${MAIL5}</a><button type="button" class="fc" aria-live="polite">Copy</button></p><p class="fs"><a href="/about">About me</a><a href="https://github.com/VisheshRajput-dev" target="_blank" rel="noopener">GitHub</a><a href="https://www.linkedin.com/in/vishesh-rajput-dev" target="_blank" rel="noopener">LinkedIn</a><a href="https://x.com/vishesh_ra3046" target="_blank" rel="noopener">X</a><a href="https://www.instagram.com/vishesh_rajput.dev/" target="_blank" rel="noopener">Instagram</a><button type="button" class="fu">Top ↑</button></p></div></div>`;
  const fi5 = $('#fi'),
    aA5 = new Float32Array(NT5 * 2),
    aB5 = new Float32Array(NT5 * 2),
    aD5 = new Float32Array(NT5 * 2),
    aR5 = LD && LD.r || new Float32Array(NT5 * 4),
    aQ5 = LD && LD.q || new Float32Array(NT5);
  if (!(LD && LD.r)) for (let i = 0; i < NT5; i++) {
    for (let k = 0; k < 4; k++) aR5[i * 4 + k] = Math.random();
    aQ5[i] = i < NW5 ? i / NW5 : Math.random();
  }
  const g5 = new THREE.BufferGeometry(),
    at5 = (n, a, s, d) => {
      const b = new THREE.BufferAttribute(a, s);
      if (d) b.setUsage(THREE.DynamicDrawUsage);
      g5.setAttribute(n, b);
      return b;
    };
  g5.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NT5 * 3), 3));
  const bA5 = at5('A', aA5, 2, 1),
    bB5 = at5('B', aB5, 2, 1),
    bD5 = at5('D', aD5, 2);
  at5('r', aR5, 4);
  at5('q', aQ5, 1);
  const FU5 = {
    uT: U.uT,
    uE: n1(9),
    uIn: n1(0),
    uBk: n1(0),
    uZ: n1(1),
    uMk: n1(0),
    uMp: {
      value: new THREE.Vector2()
    },
    uN: {
      value: new THREE.Vector4()
    },
    uV: {
      value: new THREE.Vector2()
    },
    uCut: n1(-1),
    uGo: n1(0),
    uFw: n1(1),
    uCk: n1(0),
    uAl: n1(1)
  };
  const mat5 = ps => new THREE.ShaderMaterial({
    uniforms: {
      ...FU5,
      uPs: {
        value: ps
      }
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `attribute vec4 r;attribute vec2 A,B,D;attribute float q;uniform float uT,uE,uIn,uBk,uZ,uMk,uPs,uGo,uFw,uCk,uAl;uniform vec2 uMp,uV;uniform vec4 uN;varying float o;varying vec3 k;
void main(){float m=clamp((uE-.42*q-r.x*.20)/.80,0.,1.),e=m*m*m*(m*(m*6.-15.)+10.),s=sin(m*3.14159),h=uV.y,run=step(${NW5}.5,float(gl_VertexID))*(1.-step(.5,uCk));
 vec2 w=mix(A,B,e),d=B-A;w+=s*(vec2(-d.y,d.x)*.22*(r.z-.3)+h*.035*vec2(sin(w.y*.02+r.w*4.+uT),cos(w.x*.012+r.x*5.))+normalize(r.zw-.5)*h*.10*r.x*r.x*r.x);
 // never quite settled: the edges fray and sink a little
 float fr=pow(r.w,9.);w+=vec2(sin(uT*.7+r.x*40.),cos(uT*.6+r.z*40.))*h*(.0009+.012*fr);float sk=step(.93,r.z)*fract(r.x*13.+uT*(.10+.12*r.w));w.y+=sk*sk*h*.10;w.x+=sk*h*.012*sin(sk*7.+r.w*20.);
 float al=mix(.95,.0,sk*sk),half9=0.,red=step(.90,r.y),ph=0.;
 // on the way: out of the letters, through one narrow place, into DONE
 float go=run>.5?1.:uBk*step(r.y,uGo);if(go>.5){float lp=fract(r.x*7.+uT*(.115+.06*r.w));float bt=clamp((uE-r.x*.55)/(1.05+.35*r.w),0.,1.);ph=run>.5?lp:bt;
  vec2 S=run>.5?w:A,N=uN.xy+(r.zy-.5)*uN.zw*(run>.5?1.:2.);
  if(ph>0.&&ph<1.){half9=step(.46,ph);vec2 f;if(ph<.46){float x=ph/.46;x=x*x*(1.6-.6*x);vec2 c=vec2(mix(S.x,N.x,.10),mix(S.y,N.y,.62));f=mix(mix(S,c,x),mix(c,N,x),x);}else{float x=(ph-.46)/.54;x=1.-pow(1.-x,1.8);vec2 c=vec2(mix(N.x,D.x,.30),D.y+(r.z-.62)*h*.22);f=mix(mix(N,c,x),mix(c,D,x),x);}
   float sw=sin(ph*3.14159);f+=sw*h*.018*vec2(sin(f.y*.018+uT*.8+r.w*2.),cos(f.x*.014+uT*.7+r.x*2.))+normalize(r.xw-.5)*sw*h*.045*r.z*r.z*r.z;float kf=28./h;f.x-=.85*sw*sin(f.x*kf+f.y*kf*.22+sin(f.y*kf*.3-uT*.5)*1.1)/kf;w=f;
   al=run>.5?smoothstep(0.,.05,ph)*(1.-smoothstep(.80+.08*r.z,.93,ph))*.95:(1.-smoothstep(.86,.97,ph));red=step(.42,r.y+ph*.5)*step(ph,.999);al*=mix(1.,max(step(r.x*.999,uFw),.0),half9);}
  else if(run>.5)al=0.;else if(ph>=1.){w=B;al*=smoothstep(1.35,2.1,uE-r.w*.35);}}
 // a hand passes through it
 vec2 z=w-uMp;float l=length(z),hk=uMk*smoothstep(h*.15,0.,l);w+=normalize(z+1e-3)*hk*h*(.012+.10*r.x*r.x)+hk*h*.006*vec2(sin(uT*3.+r.w*30.),cos(uT*2.6+r.z*30.));
 // arriving: a wide red cloud that closes in
 float a=smoothstep(0.,1.,clamp(uIn*1.55-r.z*.35-q*.20,0.,1.));vec2 C=vec2((r.x-.5)*uV.x*1.5+uV.x*.5,h*(.30+(r.w-.5)*1.1));C+=(C-uV*.5).yx*vec2(-.35,.35)*(1.-a);w=mix(C,w,a);red=max(red,1.-step(.55+.4*r.x,a));
 o=al*smoothstep(0.,.35,uIn)*mix(.35,1.,a);if(abs(half9-uPs)>.5)o=0.;
 k=mix(vec3(.955,.93,.90),vec3(.93,.235,.17),red);if(red>.5)k=mix(k,vec3(1.,.55,.40),step(.8,r.z)*.6);
 if(uCk>.5){k=mix(vec3(.055),vec3(.824,.216,.173),max(mix(D.y,D.x,e),s*step(.78,r.y)));o=al*uAl;}
 vec4 v=modelViewMatrix*vec4(w,0.,1.);gl_Position=projectionMatrix*v;if(o<.01)gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=uZ*(1.40+1.20*r.z)*(ph>0.&&ph<1.?1.12:1.);}`,
    fragmentShader: `uniform float uCut;varying float o;varying vec3 k;void main(){if(gl_FragCoord.y<uCut)discard;float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.28,d));}`
  });
  const fg5 = new THREE.Group();
  fg5.matrixAutoUpdate = false;
  fg5.visible = false;
  scene.add(fg5);
  [0, 1].forEach(p => {
    const m = new THREE.Points(g5, mat5(p));
    m.frustumCulled = false;
    m.renderOrder = p ? 40 : 5;
    fg5.add(m);
  });
  // DONE. is printed: it arrives as grain, then stays solid
  const DU5 = {
      tx: {
        value: null
      },
      uDo: n1(0),
      uPu: n1(0),
      uT: U.uT,
      uCut: FU5.uCut,
      uSz: {
        value: new THREE.Vector2(1, 1)
      }
    },
    done5 = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: DU5,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `precision highp float;uniform sampler2D tx;uniform float uDo,uPu,uT,uCut;uniform vec2 uSz;varying vec2 v;${noise}
void main(){if(gl_FragCoord.y<uCut)discard;float a=texture2D(tx,v).a;if(a<.01)discard;vec2 p=v*uSz;float n=.45*vn(p*.02)+.55*h2(floor(p*.75)),g=uDo*1.5-v.x*.45;if(n>g)discard;
 float hot=smoothstep(.10,.0,g-n)*step(uDo,.995),sp=0.,wv=uPu*exp(-pow((v.x-(1.-uPu)*1.3)*4.,2.));
 gl_FragColor=vec4(mix(vec3(.933,.918,.886),vec3(.93,.235,.17),clamp(hot+wv+sp,0.,1.)),a);}`
    }));
  done5.frustumCulled = false;
  done5.renderOrder = 35;
  fg5.add(done5);
  // -- type to dust
  const cv5 = document.createElement('canvas'),
    cx5 = cv5.getContext('2d', {
      willReadFrequently: true
    }),
    font5 = (x, p) => {
      x.font = `expanded 900 ${p}px Archivo`;
      x.letterSpacing = -.025 * p + 'px';
      x.textBaseline = 'alphabetic';
    };
  function lines5(t, w, h) {
    font5(cx5, 100);
    const W9 = t.toUpperCase().split(' ').filter(Boolean),
      tall = tall9();
    let best = null;
    const go = (k, cur) => {
      if (k === W9.length) {
        const wd = Math.max(...cur.map(l => cx5.measureText(l).width)),
          f = Math.min(w / wd * 100, h / (.70 + .83 * (cur.length - 1)));
        if (!best || f > best.f * 1.02 || f > best.f * .98 && cur.length === best.l.length && wd < best.wd) best = {
          f,
          wd,
          l: cur.slice()
        };
        return;
      }
      go(k + 1, [...cur.slice(0, -1), cur[cur.length - 1] ? cur[cur.length - 1] + ' ' + W9[k] : W9[k]]);
      if (cur[cur.length - 1] && cur.length < (tall ? 3 : 2)) go(k + 1, [...cur, W9[k]]);
    };
    go(0, ['']);
    return best;
  }
  const cand5 = (x, w, h, ox, oy) => {
    const d = x.getImageData(0, 0, w, h).data,
      c = [];
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 120) c.push(i + ox, j + oy);
    return c;
  };
  function geo5() {
    const T = tall9(),
      g = Math.min(40, Math.max(16, vw * .028)),
      b = {
        x: g - vw * .004,
        w: vw - 2 * g,
        cy: T ? .245 * vh : .21 * vh,
        h: T ? .175 * vh : .215 * vh,
        g,
        T
      };
    b.ds = Math.min(vw - 2 * g, vh * 1.50);
    return b;
  }
  function word5(t, target) {
    const b = geo5(),
      L5 = lines5(t, b.w, b.h),
      p = Math.ceil(L5.f * .12),
      w = Math.ceil(b.w) + 2 * p,
      n = L5.l.length,
      H9 = L5.f * (.70 + .83 * (n - 1)),
      h = Math.ceil(H9) + 2 * p,
      top = b.T ? b.cy - H9 / 2 : Math.max(vh * .105, b.cy - H9 / 2);
    cv5.width = w;
    cv5.height = h;
    font5(cx5, L5.f);
    cx5.fillStyle = '#000';
    L5.l.forEach((q, i) => cx5.fillText(q, (w - cx5.measureText(q).width) / 2, p + L5.f * (.70 + .83 * i)));
    const c = cand5(cx5, w, h, b.x - p, top - p),
      m = c.length / 2;
    if (!m) return;
    const R = Math.random;
    for (let i = 0; i < NT5; i++) {
      const q = i < NW5 ? (i + R()) / NW5 : aQ5[i],
        j = Math.min(m - 1, q * m | 0) * 2;
      target[i * 2] = c[j] + R();
      target[i * 2 + 1] = c[j + 1] + R();
    }
    F5.word = t;
  }
  // where every grain is right now, so a new word can start from there
  function now5() {
    const E9 = FU5.uE.value;
    for (let i = 0; i < NT5; i++) {
      const m = cl((E9 - .42 * aQ5[i] - aR5[i * 4] * .20) / .80),
        e = m * m * m * (m * (m * 6 - 15) + 10);
      aA5[i * 2] += (aB5[i * 2] - aA5[i * 2]) * e;
      aA5[i * 2 + 1] += (aB5[i * 2 + 1] - aA5[i * 2 + 1]) * e;
    }
    bA5.needsUpdate = true;
  }
  function set5(t, burst, go = .42) {
    now5();
    word5(t, aB5);
    bB5.needsUpdate = true;
    F5.t = 0;
    F5.dw = 0;
    F5.bk = burst ? 1 : 0;
    FU5.uGo.value = go;
    F5.hit = burst ? 1.15 : 0;
  }
  function build5() {
    const b = geo5(),
      t = 'DONE.',
      dpr = Math.min(window.devicePixelRatio, 2);
    font5(cx5, 100);
    const f = b.ds / cx5.measureText(t).width * 100,
      p = Math.ceil(f * .06),
      w = Math.ceil(b.ds) + 2 * p,
      h = Math.ceil(f * .72) + 2 * p,
      c = document.createElement('canvas');
    c.width = w * dpr;
    c.height = h * dpr;
    const x = c.getContext('2d', {
      willReadFrequently: true
    });
    x.scale(dpr, dpr);
    font5(x, f);
    x.fillStyle = '#000';
    x.fillText(t, p, p + f * .71);
    if (DU5.tx.value) DU5.tx.value.dispose();
    const q = new THREE.CanvasTexture(c);
    q.minFilter = q.magFilter = THREE.LinearFilter;
    q.generateMipmaps = false;
    DU5.tx.value = q;
    const X = (vw - w) / 2,
      Y = Math.min(vh * .795, fEl.querySelector('.ff').getBoundingClientRect().top - (b.T ? 16 : 26)) - h + p;
    F5.d = {
      x: X + w / 2,
      y: Y + h / 2,
      w,
      h
    };
    DU5.uSz.value.set(w, h);
    cv5.width = w;
    cv5.height = h;
    font5(cx5, f);
    cx5.fillText(t, p, p + f * .71);
    const cd = cand5(cx5, w, h, X, Y),
      m = cd.length / 2;
    for (let i = 0; i < NT5; i++) {
      const j = (Math.random() * m | 0) * 2;
      aD5[i * 2] = cd[j];
      aD5[i * 2 + 1] = cd[j + 1];
    }
    bD5.needsUpdate = true;
    FU5.uV.value.set(vw, vh);
    word5(F5.word || WD5[0], aB5);
    aA5.set(aB5);
    bA5.needsUpdate = bB5.needsUpdate = true;
    F5.t = 9;
    F5.bk = 0;
    F5.built = vw + 'x' + vh;
    const wb = b.T ? b.cy + b.h * .42 : b.cy + b.h * .5;
    F5.iy = b.T ? mix(wb, Y + p, .52) : mix(wb, Y + p, .50);
    root.style.setProperty('--iy', F5.iy + 'px');
  }
  build5();
  let rz5 = 0;
  addEventListener('resize', () => {
    clearTimeout(rz5);
    rz5 = setTimeout(() => {
      if (F5.built !== vw + 'x' + vh) build5();
    }, 200);
  });
  const say5 = t => {
    t = t.replace(/\s+/g, ' ').trim();
    if ((t || WD5[0]) === F5.word) return;
    F5.txt = t;
    set5(t || WD5[0], false);
  };
  function finFrame(now, dt) {
    const r = sr,
      vis = !CS.on && r > MID + .42,
      bk = F5.back;
    F5.on = !CS.on && r > END - .25;
    root.classList.toggle('fin', F5.on);
    if (!vis) {
      fg5.visible = false;
      if (fEl.classList.contains('on')) fEl.classList.remove('on');
      if (F5.word !== WD5[0] && r > 3 && !fi5.value) {
        F5.i = 0;
        F5.tour = true;
        word5(WD5[0], aB5);
        aA5.set(aB5);
        bA5.needsUpdate = bB5.needsUpdate = true;
        F5.t = 9;
      }
      F5.dw = 0;
      F5.pr = 0;
      return;
    }
    const inn = ss(MID + .62, MID + 1.26, r),
      u = 2 * cam.position.z * TAN / vh;
    fg5.visible = true;
    fg5.matrix.makeScale(u, -u, u);
    fg5.matrix.setPosition(cam.position.x - vw / 2 * u, cam.position.y + vh / 2 * u, 0);
    fg5.matrixWorldNeedsUpdate = true;
    // the clock
    F5.t += dt;
    if (F5.on && !document.hidden && !bk) {
      F5.dw += dt;
      if (F5.tour && !fi5.value && document.activeElement !== fi5 && F5.dw > (F5.i ? HOLD5 : 2.0)) {
        F5.i = (F5.i + 1) % WD5.length;
        set5(WD5[F5.i], true);
      }
    }
    if (F5.hit > 0) {
      F5.hit -= dt;
      if (F5.hit <= 0) F5.pu = 1;
    }
    F5.pu = Math.max(0, F5.pu - dt / .9);
    FU5.uE.value = F5.t;
    FU5.uBk.value = F5.bk;
    FU5.uIn.value = inn;
    FU5.uZ.value = ren.getPixelRatio() * cl(Math.sqrt(vw * vh / 1180800), .80, 1.6) * (ren.getPixelRatio() < 1.5 ? 1.14 : 1);
    if (tall9()) FU5.uZ.value *= .86;
    const T = tall9();
    FU5.uN.value.set(vw / 2, F5.iy, vh * (T ? .09 : .15), vh * .05);
    FU5.uFw.value = cl(F5.d.w / 880, .36, 1);
    const b = F5.d,
      kk = 1 + .012 * F5.pu * Math.sin(F5.pu * 9);
    done5.position.set(b.x + mouse.sx * 5, b.y - mouse.sy * 4, 0);
    done5.scale.set(b.w * kk, -b.h * kk, 1);
    DU5.uDo.value = ss(MID + .86, END - .06, r);
    DU5.uPu.value = F5.pu;
    // the hand
    const hx = (mouse.x + 1) / 2 * vw,
      hy = (1 - mouse.y) / 2 * vh,
      ho = mouse.on && F5.on && !T && hy < vh * .8 ? 1 : 0;
    F5.mk += (ho - F5.mk) * (1 - Math.exp(-dt * (ho ? 5 : 9)));
    const mp = FU5.uMp.value;
    if (F5.mk < .05) mp.set(hx, hy);else mp.lerp(pt0.set(hx, hy), 1 - Math.exp(-dt * 12));
    FU5.uMk.value = F5.mk;
    fEl.classList.toggle('on', r > MID + 1.02 && !bk);
    body.visible = hair.visible = !!bk;
    if (bk) HU.uB.value = 0;
    if (bk) {
      bk.t += dt / 1.25;
      const x = cl(bk.t),
        y = x * x * (3 - 2 * x);
      sheet3.style.visibility = 'visible';
      sheet3.style.transform = `translate3d(0,${(1 - y) * (vh + 110)}px,0)`;
      const cut = (y * (vh + 110) - 55) * ren.getPixelRatio();
      FU5.uCut.value = U.uCut.value = cut;
      GU.o.value *= 1 - ss(.05, .5, x);
      conEls[0].style.opacity = 1 - ss(.05, .35, x);
      PU.uDust.value *= 1 - x;
      if (bk.t >= 1) {
        F5.back = null;
        SC.until = performance.now() + 500;
        SC.a = SC.tgt = null;
        jump(0);
        sr = 0;
        s = 0;
        goal = 0;
        home(0);
        sheet3.style.visibility = 'hidden';
        FU5.uCut.value = U.uCut.value = -1;
        $('#stage').classList.add('again');
        setTimeout(() => $('#stage').classList.remove('again'), 1500);
        requestAnimationFrame(() => window.scrollTo(0, 0));
      }
    }
  }
  // -- the form
  const wake5 = () => {
    F5.tour = false;
    if (!F5.txt && F5.word !== WD5[0]) set5(WD5[0], false);
  };
  fi5.addEventListener('focus', () => {
    if (!fi5.value) wake5();
  });
  fi5.addEventListener('input', () => {
    F5.tour = false;
    say5(fi5.value);
  });
  fi5.addEventListener('blur', () => {
    if (!fi5.value.trim()) {
      fi5.value = '';
      F5.txt = '';
      F5.i = 0;
      F5.tour = true;
      F5.dw = 0;
      say5('');
    }
  });
  fEl.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (performance.now() - F5.sent < 1800) return;
    F5.sent = performance.now();
    const t = fi5.value.replace(/\s+/g, ' ').trim(),
      lab = fEl.querySelector('.fa span');
    set5(t || F5.word, true, 1);
    F5.tour = false;
    lab.textContent = 'Opening email';
    const u = `mailto:${MAIL5}?subject=${encodeURIComponent(t ? 'Someday into Done: ' + t : 'Someday into Done')}&body=${encodeURIComponent(t ? `Hi Vishesh,\n\nMy someday: ${t}\n\n` : 'Hi Vishesh,\n\n')}`;
    setTimeout(() => {
      window.location.href = u;
    }, 1150);
    setTimeout(() => {
      lab.textContent = 'Make it done';
      if (!fi5.value) {
        F5.i = 0;
        F5.tour = true;
        F5.dw = 0;
      }
    }, 2600);
  });
  fEl.querySelector('.fc').onclick = async e => {
    const q = e.currentTarget;
    try {
      await navigator.clipboard.writeText(MAIL5);
      q.textContent = 'Copied';
    } catch (_) {
      const s9 = window.getSelection(),
        r9 = document.createRange();
      r9.selectNodeContents(fEl.querySelector('.fm a'));
      s9.removeAllRanges();
      s9.addRange(r9);
      q.textContent = 'Selected';
    }
    F5.pu = 1;
    setTimeout(() => q.textContent = 'Copy', 1800);
  };
  // the end is the beginning: paper rises and brings the first page back with it
  const sheet3 = $('#sheet3'),
    rag3 = () => {
      sheet3.innerHTML = sheet.innerHTML;
    };
  rag3();
  addEventListener('resize', () => setTimeout(rag3, 0));
  const top5 = () => {
    if (!F5.on || F5.back || SC.a) return;
    fi5.blur();
    F5.back = {
      t: 0
    };
    SC.until = performance.now() + 1500;
  };
  fEl.querySelector('.fu').onclick = top5;
  $('#talk').onclick = () => F5.on ? top5() : fly(RN - 1);
  // a phone keyboard must not cover the field
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => {
    const k = window.innerHeight - window.visualViewport.height;
    fEl.querySelector('.ff').style.transform = document.activeElement === fi5 && k > 120 ? `translateY(${-k + window.visualViewport.offsetTop * -1 + 20}px)` : '';
  }, {
    signal
  });

  // ===== the rail: the whole site as one ruler, with the red point riding on it =====
  const R7 = [['Home', 0, 0], ['How I think', DS, .16], ['Work', 3.22, .30], ...P.map((p, i) => [p[0], 3.22 + i * 1.05, .352 + i * .052, i]), ['Journey', JS, .74], ['Process', MID, .87], ['Contact', END, 1]],
    RN = R7.length,
    TK = 50;
  const rEl = $('#rail'),
    veil = $('#veil'),
    rc = document.createElement('canvas'),
    rx = rc.getContext('2d'),
    B7 = {
      y: 0,
      v: 0,
      hot: -1,
      py: -1,
      mg: 0,
      op: 0,
      drag: false,
      dy: 0,
      go: false,
      w: 0,
      h: 0,
      dk: null,
      k: 0
    };
  const pn7 = document.createElement('div');
  pn7.className = 'rq';
  rEl.append(pn7, rc);
  const rL = R7.map(([n, v, y, pi], i) => {
    const q = document.createElement('button');
    q.type = 'button';
    q.className = pi === undefined ? 'rj' : 'rj rp';
    q.style.top = y * 100 + '%';
    q.setAttribute('aria-label', 'Go to ' + n);
    q.innerHTML = `<span>${esc(n)}</span>`;
    q.onclick = e => {
      if (!e.detail) fly(i);
    };
    q.onfocus = () => {
      if (q.matches(':focus-visible')) {
        B7.hot = i;
        open7(true, 1);
      }
    };
    q.onblur = () => {
      if (!B7.drag && B7.py < 0) {
        B7.hot = -1;
        open7(false);
      }
    };
    rEl.append(q);
    return q;
  });
  const gr7 = Array.from({
    length: 46
  }, () => ({
    x: 0,
    y: -99,
    vx: 0,
    vy: 0,
    l: 0,
    s: .6 + Math.random() * 1.1,
    r: Math.random()
  }));
  const RW = R7.filter((q, i) => i !== 2),
    y7 = r => {
      let k = 0;
      while (k < RW.length - 2 && r > RW[k + 1][1]) k++;
      const a = RW[k],
        b = RW[k + 1];
      return mix(a[2], b[2], cl((r - a[1]) / (b[1] - a[1])));
    },
    near7 = y => {
      let k = 0;
      R7.forEach((q, i) => {
        if (Math.abs(q[2] - y) < Math.abs(R7[k][2] - y)) k = i;
      });
      return k;
    },
    here7 = () => {
      let k = 0;
      R7.forEach((q, i) => {
        if (Math.abs(q[1] - window.scrollY / vh) < Math.abs(R7[k][1] - window.scrollY / vh)) k = i;
      });
      return k;
    };
  let ot7 = 0;
  const open7 = (o, now) => {
    clearTimeout(ot7);
    const f = () => rEl.classList.toggle('open', o);
    if (!o || now) f();else if (!rEl.classList.contains('open')) ot7 = setTimeout(f, 70);
  };
  const rag7 = () => {
    let e = '';
    for (let y = 0; y < Math.ceil(vh / 22); y++) for (let x = 0; x < 4; x++) if (Math.random() < [.12, .34, .62, .88][x]) e += `<rect x="${x * 22}" y="${y * 22}" width="22.5" height="22.5"/>`;
    pn7.innerHTML = `<svg width="88" height="${vh + 22}" aria-hidden="true">${e}</svg>`;
  };
  rag7();
  addEventListener('resize', rag7);
  function sz7() {
    const b = rEl.getBoundingClientRect(),
      d = Math.min(window.devicePixelRatio, 2);
    B7.h = b.height;
    B7.w = 64;
    rc.width = 64 * d;
    rc.height = (b.height + 60) * d;
    rx.setTransform(d, 0, 0, d, 0, 30 * d);
    B7.sm = vw < 701;
  }
  sz7();
  addEventListener('resize', sz7);
  function railFrame(now, dt) {
    const h = B7.h,
      dk = $('nav').classList.contains('dk');
    if (dk !== B7.dk) {
      B7.dk = dk;
      rEl.classList.toggle('dk', dk);
    }
    const to = B7.drag ? B7.dy : B7.go ? B7.goY : y7(window.scrollY / vh),
      was = B7.y;
    B7.y += (to - B7.y) * (1 - Math.exp(-dt * (B7.drag ? 26 : 12)));
    B7.v = (B7.y - was) * h / Math.max(dt, .004);
    B7.mg += ((B7.py >= 0 || B7.drag ? 1 : 0) - B7.mg) * (1 - Math.exp(-dt * 9));
    B7.ps = B7.ps === undefined || B7.mg < .05 ? Math.max(0, B7.py) : B7.ps + ((B7.drag ? B7.dy : B7.py < 0 ? B7.ps : B7.py) - B7.ps) * (1 - Math.exp(-dt * 18));
    B7.op += ((rEl.classList.contains('open') ? 1 : 0) - B7.op) * (1 - Math.exp(-dt * 16));
    const c = dk !== B7.op > .45 ? '238,234,226' : '14,13,12',
      by = B7.y * h,
      X = B7.sm ? 61 : 52,
      s1 = B7.sm ? .55 : 1;
    rx.clearRect(0, -30, 64, h + 60);
    // a wave runs along the ticks under the pointer, a smaller one under the red point
    for (let i = 0; i <= TK; i++) {
      const f = i / TK,
        g1 = Math.exp(-Math.pow((f - B7.y) * h / 15, 2)),
        g2 = B7.mg * Math.exp(-Math.pow((f - B7.ps) * h / 26, 2)),
        L = (5 + 9 * g1 + 19 * g2) * s1;
      rx.fillStyle = `rgba(${c},${.26 + .35 * g1 + .4 * g2})`;
      rx.fillRect(X - L, f * h - .5, L, 1);
    }
    R7.forEach((q, i) => {
      const y = q[2] * h,
        g1 = Math.exp(-Math.pow((y - by) / 15, 2)),
        g2 = B7.mg * Math.exp(-Math.pow((q[2] - B7.ps) * h / 26, 2)),
        pr = q[3] !== undefined,
        L = ((pr ? 9 : 15) + 7 * g1 + 15 * g2) * s1;
      rx.fillStyle = i === B7.hot ? '#d2372c' : `rgba(${c},${pr ? .75 : 1})`;
      rx.fillRect(X - L, y - (pr ? .5 : 1), L, pr ? 1 : 2);
    });
    // the point sheds the same dust as everything else
    const sp = Math.min(1, Math.abs(B7.v) / 260);
    for (const p of gr7) {
      p.l -= dt * (.9 + p.r);
      if (p.l <= 0 && Math.random() < .05 + sp * .55) {
        p.l = 1;
        p.x = X - 6 * s1;
        p.y = by + (Math.random() - .5) * 5;
        p.vx = (Math.random() - .75) * (12 + sp * 46);
        p.vy = -B7.v * .10 * Math.random() + (Math.random() - .5) * (10 + sp * 30);
      }
      if (p.l > 0) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= .97;
        p.vy *= .97;
        rx.fillStyle = p.r > .45 ? `rgba(210,55,44,${p.l * .9})` : `rgba(${c},${p.l * .7})`;
        rx.beginPath();
        rx.arc(p.x, p.y, p.s * .75 * (B7.sm ? .8 : 1), 0, 7);
        rx.fill();
      }
    }
    const st = Math.min(9, Math.abs(B7.v) * .012),
      rr = (4.6 + 1.6 * B7.mg) * (B7.sm ? .72 : 1);
    rx.fillStyle = '#d2372c';
    rx.beginPath();
    rx.ellipse(X - 6 * s1, by, rr * (1 - st * .03), rr + st, 0, 0, 7);
    rx.fill();
    const h1 = B7.hot,
      n0 = here7();
    if (B7.lh !== h1 || B7.ln !== n0) {
      B7.lh = h1;
      B7.ln = n0;
      rL.forEach((q, i) => {
        q.classList.toggle('hot', i === h1);
        const o = i === n0 || n0 === 2 && i === 3 || i === 2 && n0 > 2 && n0 < 9;
        q.classList.toggle('now', o);
        q.setAttribute('aria-current', o);
      });
    }
  }
  // a jump never drags you through everything in between: a red page sweeps past with the name on it, and the section is there behind it
  function fly(i) {
    if (B7.go || CS.on || F5.back) return;
    const k = here7();
    if (R7[i][1] === R7[k][1] && Math.abs(window.scrollY / vh - R7[i][1]) < .02 && !SC.a) return;
    const [n, v, y, pi] = R7[i],
      d = v >= window.scrollY / vh ? 1 : -1;
    B7.go = true;
    B7.goY = y;
    SC.a = SC.tgt = null;
    SC.until = performance.now() + 3000;
    if (document.activeElement === fi5) fi5.blur();
    const land = () => {
      SC.a = SC.tgt = null;
      SC.dir = 0;
      const Y = v * vh;
      window.scrollTo(0, Y);
      sr = Y / vh;
      s = vOf(sr);
      goal = pi === undefined ? v > 9 ? 5 : 0 : pi;
      home(goal);
      hold = -1;
      last = -1;
    };
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      land();
      B7.go = false;
      SC.until = performance.now() + 200;
      return;
    }
    veil.innerHTML = `${sheet.innerHTML}<b class="d">${pi === undefined ? esc(n) : 'Work'}${pi === undefined ? '' : `<em class="s">${esc(n)}</em>`}</b>${sheet.innerHTML}`;
    const b = veil.querySelector('b');
    b.style.fontSize = '100px';
    veil.style.visibility = 'visible';
    b.style.fontSize = Math.min(vh * .42, vw * .90 / (b.offsetWidth / 100)) + 'px';
    const o = vh + 118,
      A = veil.animate([{
        transform: `translate3d(0,${d * o}px,0)`
      }, {
        transform: 'translate3d(0,0,0)'
      }], {
        duration: 400,
        easing: 'cubic-bezier(.6,0,.25,1)',
        fill: 'both'
      });
    b.animate([{
      transform: `translate3d(0,${d * -vh * .45}px,0)`
    }, {
      transform: 'none'
    }], {
      duration: 400,
      easing: 'cubic-bezier(.6,0,.25,1)'
    });
    let over = false,
      down = false;
    const end7 = () => {
      if (over) return;
      over = true;
      if (!down) land();
      veil.style.visibility = 'hidden';
      veil.getAnimations().forEach(q => q.cancel());
      veil.innerHTML = '';
      B7.go = false;
      SC.until = performance.now() + 60;
    };
    setTimeout(end7, 1700);
    A.onfinish = () => {
      if (over) return;
      down = true;
      land();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (over) return;
        window.scrollTo(0, v * vh);
        const C = veil.animate([{
          transform: 'translate3d(0,0,0)'
        }, {
          transform: `translate3d(0,${-d * o}px,0)`
        }], {
          duration: 460,
          delay: 70,
          easing: 'cubic-bezier(.7,0,.25,1)',
          fill: 'both'
        });
        b.animate([{
          transform: 'none'
        }, {
          transform: `translate3d(0,${d * vh * .45}px,0)`
        }], {
          duration: 460,
          delay: 70,
          easing: 'cubic-bezier(.7,0,.25,1)',
          fill: 'forwards'
        });
        C.onfinish = end7;
      }));
    };
  }
  const ry7 = e => {
    const b = rEl.getBoundingClientRect();
    return cl((e.clientY - b.top) / b.height);
  };
  rEl.addEventListener('pointermove', e => {
    e.stopPropagation();
    mouse.on = 0;
    const y = ry7(e);
    if (B7.dn && !B7.drag && Math.abs(e.clientY - B7.dn) > 4) B7.drag = true;
    if (B7.drag) {
      const k = near7(y);
      B7.dy = mix(y, R7[k][2], .55);
      B7.hot = k;
      return;
    }
    if (e.pointerType === 'mouse') {
      B7.py = y;
      B7.hot = near7(y);
      open7(true);
    }
  });
  rEl.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.stopPropagation();
    rEl.setPointerCapture(e.pointerId);
    B7.dn = e.clientY;
    const y = ry7(e);
    B7.hot = near7(y);
    B7.dy = y;
    open7(true, 1);
    if (e.pointerType !== 'mouse') B7.drag = true;
  });
  const up7 = e => {
    if (!B7.dn) return;
    e.stopPropagation();
    const k = B7.hot,
      on = e.type === 'pointerup';
    B7.dn = 0;
    B7.drag = false;
    if (e.pointerType !== 'mouse' || !on || e.clientX < rEl.getBoundingClientRect().left - 190) {
      B7.py = -1;
      B7.hot = -1;
      open7(false);
    }
    if (on && k >= 0) fly(k);
  };
  rEl.addEventListener('pointerup', up7);
  rEl.addEventListener('pointercancel', up7);
  rEl.addEventListener('pointerleave', () => {
    if (B7.drag || B7.dn) return;
    B7.py = -1;
    B7.hot = -1;
    open7(false);
  });
  ['touchstart', 'touchmove', 'touchend'].forEach(t => rEl.addEventListener(t, e => {
    e.stopPropagation();
    if (t === 'touchmove') e.preventDefault();
  }, {
    passive: false
  }));

  // ===== from the loader into the first page =====
  // The grains that wrote VR are the grains that write the name; the rest of them become the portrait.
  function name5() {
    const c = document.createElement('canvas'),
      w = c.width = Math.ceil(vw),
      h = c.height = Math.ceil(vh),
      x = c.getContext('2d', {
        willReadFrequently: true
      }),
      all = [];
    ['.h1', '.h2', '.h3'].forEach((q, n) => {
      const e = $(q),
        S = getComputedStyle(e),
        b = e.getBoundingClientRect(),
        cx = b.x + b.width / 2,
        cy = b.y + b.height / 2,
        it = n === 2;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, w, h);
      x.font = it ? `italic 400 ${S.fontSize} "Instrument Serif"` : `expanded 900 ${S.fontSize} Archivo`;
      x.letterSpacing = S.letterSpacing === 'normal' ? '0px' : S.letterSpacing;
      const t = S.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent,
        m = x.measureText(t);
      x.translate(cx, cy);
      if (it) x.rotate(-7 * Math.PI / 180);
      x.fillText(t, -e.offsetWidth / 2, (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      const D = x.getImageData(0, 0, w, h).data;
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (D[(j * w + i) * 4 + 3] > 120) all.push(i * 4e4 + j * 4 + (it ? 1 : 0));
    });
    all.sort((a, b) => a - b);
    const m = all.length,
      R = Math.random;
    for (let i = 0; i < NT5; i++) {
      const v = all[Math.min(m - 1, (i < NW5 ? (i + R()) / NW5 : aQ5[i]) * m | 0)];
      aB5[i * 2] = Math.floor(v / 4e4) + R();
      aB5[i * 2 + 1] = Math.floor(v % 4e4 / 4) + R();
      aA5[i * 2] = LD.T[i * 3];
      aA5[i * 2 + 1] = LD.T[i * 3 + 1];
      aD5[i * 2] = v % 4;
      aD5[i * 2 + 1] = LD.T[i * 3 + 2];
    }
    bA5.needsUpdate = bB5.needsUpdate = bD5.needsUpdate = true;
  }
  function intro0() {
    if (!LD) return;
    if (LD.W !== vw || LD.H !== vh) {
      LD.end();
      root.classList.remove('ld');
      LD = null;
      return;
    }
    name5();
    const u = upp(0),
      F = hair.geometry.attributes.fr,
      cy = .85 + (3.15 * fit - 3.15);
    for (let i = 0; i < F.count; i++) {
      const j = (Math.random() * NT5 | 0) * 3;
      F.array[i * 3] = (LD.T[j] - vw / 2) * u;
      F.array[i * 3 + 1] = cy - (LD.T[j + 1] - vh / 2) * u;
    }
    F.needsUpdate = true;
    LD.go = false;
    SC.until = performance.now() + 6e4;
    LD.sent.then(() => LD.ready());
    LD.full.then(() => LD.go = true);
  }
  function introFrame(now, dt) {
    if (!LD) return;
    if (LD.t < 0) {
      if (LD.go && LD.seen > 1) {
        LD.t = 0;
        $('#ld').classList.add('off');
      }
      LD.seen = (LD.seen || 0) + 1;
    } else LD.t += Math.min(dt, .034) * 1.18;
    const t = Math.max(0, LD.t),
      u = 2 * cam.position.z * TAN / vh;
    HU.uB.value = 0;
    HU.uGa.value = ss(.02, 1.22, t);
    HU.uAl.value = ss(0, .22, t);
    body.visible = t > .62;
    U.uDis.value = 1 - ss(.66, 1.34, t);
    fg5.visible = true;
    done5.visible = false;
    fg5.matrix.makeScale(u, -u, u);
    fg5.matrix.setPosition(cam.position.x - vw / 2 * u, cam.position.y + vh / 2 * u, 0);
    fg5.matrixWorldNeedsUpdate = true;
    FU5.uCk.value = 1;
    FU5.uE.value = t * 1.08;
    FU5.uIn.value = 1;
    FU5.uBk.value = 0;
    FU5.uMk.value = 0;
    FU5.uAl.value = 1 - ss(1.38, 1.72, t);
    FU5.uZ.value = ren.getPixelRatio() * cl(Math.sqrt(vw * vh / 1180800), .80, 1.6) * (ren.getPixelRatio() < 1.5 ? 1.14 : 1) * (tall9() ? .86 : 1);
    const h = ss(1.22, 1.56, t);
    heroEls.forEach((e, i) => e.style.opacity = i < 3 ? h : ss(1.05, 1.5, t));
    if (t > 1.25) root.classList.remove('ld');
    if (t > .4 && !LD.cut) {
      LD.cut = true;
      LD.end();
    }
    if (t > 1.3) SC.until = Math.min(SC.until, now);
    if (t >= 1.75) {
      FU5.uCk.value = 0;
      FU5.uAl.value = 1;
      fg5.visible = false;
      done5.visible = true;
      LD = null;
      F5.built = '';
      build5();
    }
  }
  // ===== the word the dust writes on the way into the work =====
  const mtW = new THREE.BufferAttribute(new Float32Array(N * 4), 4);
  let wkS = '';
  function work0() {
    if (wkS === vw + 'x' + vh) return;
    wkS = vw + 'x' + vh;
    font5(cx5, 100);
    const T = tall9(),
      t = 'WORK',
      f = Math.min(vw * (T ? .90 : .80), vh * 1.75) / cx5.measureText(t).width * 100,
      w = Math.ceil(f * cx5.measureText(t).width / 100) + 8,
      h = Math.ceil(f * .76);
    cv5.width = w;
    cv5.height = h;
    font5(cx5, f);
    cx5.fillStyle = '#000';
    cx5.fillText(t, 4, f * .72);
    const c = cand5(cx5, w, h, -w / 2, -h / 2),
      m = c.length / 2,
      u = 2 * (dist - 1.1) * TAN / vh,
      cy = .85 + (3.15 * fit - 3.15) * .62,
      A = mtW.array;
    for (let i = 0; i < N; i++) {
      const j = (Math.random() * m | 0) * 2;
      A.set([(c[j] + Math.random()) * u, cy - (c[j + 1] + Math.random()) * u, 0, 1], i * 4);
    }
    mtW.needsUpdate = true;
  }
  work0();
  addEventListener('resize', () => setTimeout(work0, 240));
  function workFrame() {
    const r = sr;
    if (CS.on || r < DS + .10 || r > 3.12) {
      PU.uWk.value = 0;
      return;
    }
    if (pg.attributes.mu !== mtW) pg.setAttribute('mu', mtW);
    PU.uOw.value = 1;
    PU.uMx.value = ss(DS + .14, DS + .54, r);
    PU.uFc.value = 1 - ss(2.52, 3.04, r);
    PU.uWk.value = ss(1.80, 2.1, r) * (1 - ss(2.62, 2.95, r));
    if (r > DS + .4) PU.uCg.value = 1;
  }
  $$('#ix button').forEach((q, i) => q.onclick = () => {
    jump(stopOf(i));
    goal = i;
  });
  // Every shader compiles together, off this thread. Then each part is drawn once, with a breath between,
  // so nothing is left to do in the middle of a scroll.
  const breathe = () => new Promise(ok => window.setTimeout(ok));
  await ren.compileAsync(scene, cam);
  if (signal.aborted) return;
  {
    const vis = [body.visible, ring.visible];
    ring.visible = glow.visible = true;
    TU.uG.value = 1;
    setT('uG', 1);
    setT('uA', 1);
    cores.forEach(c => {
      c.visible = true;
      c.u.a.value = 1;
    });
    for (let i = 0; i < 6; i++) {
      showPair(i, i);
      setShapes(i, i);
      ren.render(scene, cam);
      await breathe();
    }
    if (signal.aborted) return;
    setShapes(0, 1);
    showPair(0, 0);
    cores.forEach(c => c.visible = false);
    [body.visible, ring.visible] = vis;
  }
  flat.material.visible = true;
  flat.material.colorWrite = false;
  flat.material.depthWrite = false;
  {
    dg.visible = true;
    things.forEach(g => g.traverse(m => {
      m.visible = true;
      const u = m.material && m.material.uniforms;
      if (u && u.mA) {
        ren.initTexture(u.mA.value);
        ren.initTexture(u.mB.value);
      }
    }));
    dustPlan();
    jg.visible = true;
    jg.traverse(q => {
      const u = q.material && q.material.uniforms;
      if (u && u.mA) ren.initTexture(u.mA.value);
    });
    words9();
    dustJ(-1);
    jg.visible = wg.visible = true;
    for (let i = 0; i < sands.length; i++) {
      showPiece(i, i);
      ren.render(scene, cam);
      await breathe();
    }
    if (signal.aborted) return;
    J9.ua = -9;
    lay9(PM, dist, CY, 0, 0, 0);
    dustQ(0, PM);
    pg.setAttribute('mu', mtP);
    qg.visible = true;
    fg5.visible = true;
    ren.initTexture(DU5.tx.value);
    B1.visible = B4.visible = true;
    ren.render(scene, cam);
    dg.visible = jg.visible = wg.visible = qg.visible = fg5.visible = false;
  }
  $$('.ver a, .fs a[href="/about"]').forEach(q => q.onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !onSwitch) return;
    e.preventDefault();
    onSwitch(q.getAttribute('href'));
  });
  const at0 = window.location.hash.slice(1),
    case0 = caseAt(),
    sec0 = {
      about: DS,
      think: DS,
      work: 3.22,
      journey: JS,
      process: MID,
      contact: END
    }[at0];
  if (!LD) {
    if (case0 >= 0) {
      goAt(3.22 + case0 * 1.05);
      enter(case0);
    } else if (sec0) goAt(sec0);
  }
  signal.addEventListener('abort', () => {
    ro.disconnect();
    if (LD) LD.end();
    scr.forEach(o => {
      o.v.pause();
      o.v.removeAttribute('src');
      if (o.url) URL.revokeObjectURL(o.url);
    });
    window.history.scrollRestoration = keepScroll;
    ren.dispose();
    ren.forceContextLoss();
  });
  // handles for testing, in development only
  if (process.env.NODE_ENV !== 'production') {
    Object.assign(window, { __go: goAt, __fly: fly, __K: K9, __F: F5, __R: B7, __J: J9, __DK: DK, __CS: CS });
    Object.defineProperty(window, '__ready', { get: () => !LD, configurable: true });
  }
  intro0();
  requestAnimationFrame(frame);
}
