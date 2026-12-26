// The dust on the missing page. Every grain has a home in the current word and springs back to it,
// so the pointer can blow the word apart and the same grains can write another one.
const INK = 0.055;

const VERT = `attribute vec3 p;attribute vec2 r;uniform vec2 V;uniform float z,I;varying vec4 c;
void main(){gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);gl_PointSize=z*(1.6+1.35*r.x);
c=vec4(mix(vec3(${INK}),vec3(.824,.216,.173),p.z),r.y*I);}`;
const FRAG = `precision mediump float;varying vec4 c;
void main(){float l=length(gl_PointCoord-.5);if(l>.5)discard;gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.26,l));}`;

const setFont = (x, px) => {
  x.font = `expanded 900 ${px}px Archivo, Arial, sans-serif`;
  x.letterSpacing = `${-0.025 * px}px`;
  x.textBaseline = "alphabetic";
};

/** Starts the dust in `canvas`. Returns null when the device has no WebGL. */
export function startDust(canvas, { words, still }) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const at = (name) => gl.getUniformLocation(program, name);
  const uniforms = { V: at("V"), z: at("z"), I: at("I") };

  const small = window.innerWidth < 701;
  const N = small ? 34000 : 88000;
  const FREE = Math.round(N * 0.035); // grains that belong to no word and drift across the page
  const pos = new Float32Array(N * 3); // x, y, redness
  const vel = new Float32Array(N * 2);
  const look = new Float32Array(N * 2); // size, opacity
  const rnd = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 3; k++) rnd[i * 3 + k] = Math.random();
    look[i * 2] = Math.random();
    look[i * 2 + 1] = i < FREE ? 0.25 + 0.35 * Math.random() : 0.92;
  }

  const buffer = (name, size, data, usage) => {
    const b = gl.createBuffer();
    const l = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
    return b;
  };
  buffer("r", 2, look, gl.STATIC_DRAW);
  const moving = buffer("p", 3, pos, gl.DYNAMIC_DRAW);

  let W = 0;
  let H = 0;
  let homes = {};
  let word = words[0];
  let since = 0; // seconds since the word last changed
  let frame = 0;
  let last = 0;
  let clock = 0;
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, on: 0 };

  // Where each grain sits in a word, read left to right, so one word flows into the next without crossing itself.
  function place(text) {
    const c = document.createElement("canvas");
    const x = c.getContext("2d", { willReadFrequently: true });
    setFont(x, 100);
    const wide = x.measureText(text).width;
    const dot = x.measureText(".").width;
    const px = Math.min((W * (small ? 0.9 : 0.86)) / (wide + dot), (H * (small ? 0.4 : 0.56)) / 71) * 100;
    const w = Math.ceil(((wide + dot) * px) / 100) + 8;
    const h = Math.ceil(px * 0.8) + 8;
    c.width = w;
    c.height = h;
    const left = (W - w) / 2;
    const top = H * (small ? 0.42 : 0.46) - h / 2;
    const spots = [];
    const read = (red) => {
      const d = x.getImageData(0, 0, w, h).data;
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 120) spots.push(i + left, j + top, red);
    };
    setFont(x, px);
    x.fillText(text, 4, 4 + px * 0.74);
    read(0);
    x.clearRect(0, 0, w, h);
    x.fillText(".", 4 + (wide * px) / 100, 4 + px * 0.74);
    read(1);
    const n = spots.length / 3;
    const out = new Float32Array(N * 3);
    for (let i = FREE; i < N; i++) {
      const s = Math.min(n - 1, Math.floor(((i - FREE + Math.random()) / (N - FREE)) * n)) * 3;
      out[i * 3] = spots[s] + Math.random();
      out[i * 3 + 1] = spots[s + 1] + Math.random();
      out[i * 3 + 2] = spots[s + 2] || (rnd[i * 3 + 2] > 0.965 ? 1 : 0);
    }
    return out;
  }

  function layout() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = W * d;
    canvas.height = H * d;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.V, W, H);
    gl.uniform1f(uniforms.z, d * Math.min(1.5, Math.max(0.8, Math.sqrt((W * H) / 1180800))) * (d < 1.5 ? 1.14 : 1));
    homes = Object.fromEntries(words.map((t) => [t, place(t)]));
  }

  function settle() {
    const home = homes[word];
    for (let i = FREE; i < N; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = home[i * 3 + k];
  }

  function draw(opacity) {
    gl.uniform1f(uniforms.I, opacity);
    gl.bindBuffer(gl.ARRAY_BUFFER, moving);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function step(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    since += dt;
    const home = homes[word];
    const reach = Math.min(W, H) * (small ? 0.17 : 0.15);
    const speed = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 900);
    const push = pointer.on * (0.35 + 0.65 * speed) * H * 13;
    pointer.vx *= Math.exp(-dt * 7);
    pointer.vy *= Math.exp(-dt * 7);
    for (let i = 0; i < N; i++) {
      const a = i * 3;
      const b = i * 2;
      const r = rnd[a];
      const q = rnd[a + 1];
      let ax = 0;
      let ay = 0;
      let drag;
      if (i < FREE) {
        ax = Math.sin(clock * 0.5 + r * 40) * 14;
        ay = Math.cos(clock * 0.4 + q * 40) * 12 + 4;
        drag = 1.2;
        if (pos[a] < -20) pos[a] = W + 10;
        else if (pos[a] > W + 20) pos[a] = -10;
        if (pos[a + 1] > H + 20) pos[a + 1] = -10;
        else if (pos[a + 1] < -20) pos[a + 1] = H + 10;
      } else {
        // the pull home starts at a different moment for every grain, left to right
        const wake = Math.min(1, Math.max(0, (since - 0.28 * (i / N) - 0.3 * q) * 2.4));
        let tx = home[a];
        let ty = home[a + 1];
        if (r > 0.95) {
          // a few grains keep trickling out of the letters
          const f = (q * 13 + clock * (0.1 + 0.12 * q)) % 1;
          ty += f * f * H * 0.13;
          if (f < 0.02 && wake === 1) {
            pos[a] = tx;
            pos[a + 1] = ty;
          }
        }
        tx += Math.sin(clock * 0.8 + r * 40) * 0.9;
        ty += Math.cos(clock * 0.7 + q * 40) * 0.9;
        const k = (26 + 34 * r) * wake;
        ax = (tx - pos[a]) * k;
        ay = (ty - pos[a + 1]) * k;
        drag = 2.2 + 7.5 * wake;
        pos[a + 2] += (home[a + 2] - pos[a + 2]) * Math.min(1, dt * 4 * wake);
      }
      const dx = pos[a] - pointer.x;
      const dy = pos[a + 1] - pointer.y;
      const l = Math.hypot(dx, dy);
      const near = reach * (0.7 + 0.5 * q);
      if (l < near && l > 0.01) {
        const f = (1 - l / near) ** 2 * push;
        ax += (dx / l) * f - (dy / l) * f * 0.35 + pointer.vx * 2.2 * (1 - l / near);
        ay += (dy / l) * f + (dx / l) * f * 0.35 + pointer.vy * 2.2 * (1 - l / near);
      }
      const e = Math.exp(-drag * dt);
      vel[b] = (vel[b] + ax * dt) * e;
      vel[b + 1] = (vel[b + 1] + ay * dt) * e;
      pos[a] += vel[b] * dt;
      pos[a + 1] += vel[b + 1] * dt;
    }
    draw(Math.min(1, clock / 0.5));
    frame = requestAnimationFrame(step);
  }

  function write(next) {
    if (next === word) return;
    word = next;
    since = 0;
    if (still) {
      settle();
      draw(1);
      return;
    }
    // a gust lifts the old word before the new one pulls the grains in
    for (let i = FREE; i < N; i++) {
      const turn = rnd[i * 3] * 6.283;
      const f = H * (0.1 + 0.42 * rnd[i * 3 + 1] ** 2);
      vel[i * 2] += Math.cos(turn) * f;
      vel[i * 2 + 1] += Math.sin(turn) * f - H * 0.12;
    }
  }

  const box = () => canvas.getBoundingClientRect();
  let seen = 0;
  const move = (e) => {
    const b = box();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    const gap = Math.max(8, e.timeStamp - seen) / 1000;
    if (pointer.on && gap < 0.12) {
      pointer.vx += ((x - pointer.x) / gap - pointer.vx) * 0.35;
      pointer.vy += ((y - pointer.y) / gap - pointer.vy) * 0.35;
    }
    seen = e.timeStamp;
    pointer.x = x;
    pointer.y = y;
    pointer.on = 1;
  };
  const leave = () => {
    pointer.on = 0;
    pointer.x = pointer.y = -1e4;
  };
  const lift = (e) => e.pointerType !== "mouse" && leave();
  const resize = () => {
    layout();
    if (still) {
      settle();
      draw(1);
    }
  };

  layout();
  for (let i = 0; i < N; i++) {
    pos[i * 3] = Math.random() * W;
    pos[i * 3 + 1] = Math.random() * H;
    pos[i * 3 + 2] = rnd[i * 3 + 2] > 0.93 ? 1 : 0;
  }
  if (still) {
    settle();
    draw(1);
  } else {
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    document.documentElement.addEventListener("pointerleave", leave);
    frame = requestAnimationFrame(step);
  }
  window.addEventListener("resize", resize);

  return {
    write,
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
