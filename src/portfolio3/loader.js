/* eslint-disable no-sequences, no-unused-expressions, no-mixed-operators, no-loop-func, default-case, array-callback-return */
// The first thing on the page. It draws on its own thread, so it stays smooth while the site prepares.
export function startLoader(root) {
  const quiet = process.env.NODE_ENV !== 'production' && /noload/.test(window.location.search);
  if (quiet || window.location.hash || window.location.pathname !== '/' || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.OffscreenCanvas || !HTMLCanvasElement.prototype.transferControlToOffscreen || !window.Worker) return null;
  const el = root.querySelector('#ld'),
    c1 = el.querySelector('.lc'),
    c2 = el.querySelector('.ln'),
    W = window.innerWidth,
    H = window.innerHeight,
    d = Math.min(window.devicePixelRatio || 1, 2),
    NW = 62000,
    N = 88000,
    R = Math.random;
  root.classList.add('ld');
  window.scrollTo(0, 0);
  const r = new Float32Array(N * 4),
    Q = new Float32Array(N),
    T = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 4; k++) r[i * 4 + k] = R();
    Q[i] = i < NW ? i / NW : R();
  }
  const src = `let gl,p,u={},x2,nb,nw,nh,n=0,t0=performance.now(),has=0,rd=0,pr=0,fin=0,last=t0,W,H,d,N,over=0,wt=0;
onmessage=e=>{const m=e.data;if(m.k==='a'){({W,H,d,N}=m);const c=m.c;c.width=W*d;c.height=H*d;gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});x2=m.c2.getContext('2d');if(!gl){postMessage('full');return}
const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};p=gl.createProgram();
gl.attachShader(p,S(gl.VERTEX_SHADER,'attribute vec4 r;attribute vec3 T;attribute float q;uniform vec2 V;uniform float t,g,h,z,In;varying float o;varying vec3 k;void main(){vec2 C=vec2(fract(r.x+t*.010*(r.z-.5)),fract(r.w+t*.014*(.3+r.y)))*V*1.1-V*.05;C+=V.y*.012*vec2(sin(t*.8+r.y*40.),cos(t*.7+r.x*40.));float a=clamp((g*1.46-(q*.62+r.z*.38))/.46,0.,1.)*h,e=a*a*a*(a*(a*6.-15.)+10.),s=sin(a*3.14159);vec2 w=mix(C,T.xy,e),D=T.xy-C;w+=s*(vec2(-D.y,D.x)*(.16+.20*r.y)+V.y*.02*vec2(sin(w.y*.02+t),cos(w.x*.014+r.x*5.)));float fr=pow(r.w,9.);w+=e*vec2(sin(t*.7+r.x*40.),cos(t*.6+r.z*40.))*V.y*(.0009+.012*fr);float sk=step(.93,r.z)*fract(r.x*13.+t*(.10+.12*r.w));w.y+=e*sk*sk*V.y*.10;float re=max(T.z*e,max(s*step(.78,r.y),(1.-e)*step(.80,r.y)));o=mix(.55*step(r.z,.16),.95*(1.-sk*sk),smoothstep(0.,.16,a))*In;k=mix(vec3(.055),vec3(.824,.216,.173),re);gl_Position=vec4(w.x/V.x*2.-1.,1.-w.y/V.y*2.,0.,1.);if(o<.01)gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=z*(1.40+1.20*r.z);}'));
gl.attachShader(p,S(gl.FRAGMENT_SHADER,'precision mediump float;varying float o;varying vec3 k;void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=vec4(k,o*smoothstep(.5,.28,l));}'));gl.linkProgram(p);gl.useProgram(p);
const B=(n,a,s)=>{const b=gl.createBuffer(),l=gl.getAttribLocation(p,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0);return b};B('r',m.r,4);B('q',m.q,1);self.tb=B('T',new Float32Array(N*3),3);['V','t','g','h','z','In'].forEach(n=>u[n]=gl.getUniformLocation(p,n));gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.viewport(0,0,W*d,H*d);gl.uniform2f(u.V,W,H);gl.uniform1f(u.z,m.z);requestAnimationFrame(F)}
else if(m.k==='t'){gl.bindBuffer(gl.ARRAY_BUFFER,self.tb);gl.bufferData(gl.ARRAY_BUFFER,m.T,gl.STATIC_DRAW);nb=m.n;nw=m.nw;nh=m.nh;x2.canvas.width=nw*3;x2.canvas.height=nh;has=performance.now()}
else if(m.k==='r')rd=performance.now();else if(m.k==='x')over=1};
function F(now){now=performance.now();const dt=Math.min(.05,(now-last)/1000);last=now;if(over)return;
// it runs to 90 on its own, and only the finished page takes it to 100
if(has){wt=Math.min(1,wt+dt/(rd?.75:2.3));const e=1-Math.pow(1-wt,1.6);pr=Math.max(pr,Math.min(e,rd?1:.94))}
const In=Math.min(1,(now-t0)/350);gl.uniform1f(u.t,(now-t0)/1000);gl.uniform1f(u.g,pr);gl.uniform1f(u.h,has?1:0);gl.uniform1f(u.In,In);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);
const v=Math.round(pr*100);if(has&&(v!==n||!self.dn)){n=v;self.dn=1;x2.clearRect(0,0,nw*3,nh);[v/100|0,(v/10|0)%10,v%10].forEach((g,i)=>x2.drawImage(nb,g*nw,0,nw,nh,i*nw,0,nw,nh))}
if(pr>=1&&!fin){fin=1;postMessage('full')}requestAnimationFrame(F)}`;
  const url = URL.createObjectURL(new Blob([src], {
      type: 'text/javascript'
    })),
    wk = new Worker(url),
    o1 = c1.transferControlToOffscreen(),
    o2 = c2.transferControlToOffscreen(),
    tall = W < 701 || W < H * .8,
    z = d * Math.min(1.6, Math.max(.8, Math.sqrt(W * H / 1180800))) * (d < 1.5 ? 1.14 : 1) * (tall ? .86 : 1);
  wk.postMessage({
    k: 'a',
    c: o1,
    c2: o2,
    W,
    H,
    d,
    N,
    z,
    r,
    q: Q
  }, [o1, o2]);
  let full, sent;
  const LD = {
    r,
    q: Q,
    T,
    W,
    H,
    wk,
    full: new Promise(k => full = k),
    t: -1
  };
  wk.onmessage = () => full();
  LD.ready = () => wk.postMessage({
    k: 'r'
  });
  LD.end = () => {
    wk.postMessage({
      k: 'x'
    });
    setTimeout(() => {
      wk.terminate();
      URL.revokeObjectURL(url);
    }, 50);
    el.remove();
  };
  LD.sent = new Promise(k => sent = k);
  Promise.race([Promise.all(['900 40px Archivo', 'italic 40px "Instrument Serif"'].map(f => document.fonts.load(f))), new Promise(k => setTimeout(k, 1500))]).then(() => {
    const F = (x, p) => {
        x.font = 'expanded 900 ' + p + 'px Archivo';
        x.letterSpacing = -.025 * p + 'px';
        x.textBaseline = 'alphabetic';
      },
      c = document.createElement('canvas'),
      x = c.getContext('2d', {
        willReadFrequently: true
      });
    F(x, 100);
    const a = x.measureText('VR').width,
      b = x.measureText('®').width,
      f = Math.min(W * (tall ? .84 : .56), H * 1.05) / (a + b * .62) * 100,
      w = Math.ceil(f * (a + b * .62) / 100) + 40,
      h = Math.ceil(f * .76) + 40;
    c.width = w;
    c.height = h;
    const cand = [],
      ox = (W - w) / 2,
      oy = H * (tall ? .44 : .47) - h / 2,
      take = red => {
        const D = x.getImageData(0, 0, w, h).data;
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (D[(j * w + i) * 4 + 3] > 120) cand.push([i + ox, j + oy, red]);
      };
    F(x, f);
    x.fillText('VR', 20, 20 + f * .71);
    take(0);
    x.clearRect(0, 0, w, h);
    F(x, f * .6);
    x.fillText('®', 20 + f * a / 100, 20 + f * .44);
    take(1);
    const m = cand.length;
    for (let i = 0; i < N; i++) {
      const v = cand[Math.min(m - 1, (i < NW ? (i + R()) / NW : Q[i]) * m | 0)];
      T[i * 3] = v[0] + R();
      T[i * 3 + 1] = v[1] + R();
      T[i * 3 + 2] = v[2];
    }
    const s = Math.min(W * .14, H * .17) * d,
      nw = Math.ceil(s * .84),
      nh = Math.ceil(s * .86),
      n = document.createElement('canvas');
    n.width = nw * 10;
    n.height = nh;
    const y = n.getContext('2d');
    F(y, s);
    y.textAlign = 'center';
    for (let i = 0; i < 10; i++) y.fillText(i, (i + .5) * nw, s * .76);
    c2.style.setProperty('height', nh / d + 'px', 'important');
    c2.style.setProperty('width', nw * 3 / d + 'px', 'important');
    createImageBitmap(n).then(nb => {
      const C = T.slice();
      wk.postMessage({
        k: 't',
        T: C,
        n: nb,
        nw,
        nh
      }, [C.buffer, nb]);
      el.classList.add('go');
      sent();
    });
  });
  return LD;
}
