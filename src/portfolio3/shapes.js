/* eslint-disable no-sequences, no-unused-expressions, no-mixed-operators, no-loop-func, default-case, array-callback-return */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
// The real project logos, traced from their source files and given depth.
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  rgb = (r, g, b) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.LinearSRGBColorSpace);
const ex = (s, d, b = .6, z = 0) => {
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: b > 0,
    bevelSize: b,
    bevelOffset: -b,
    bevelThickness: b,
    bevelSegments: 3,
    curveSegments: 40
  });
  g.translate(0, 0, -d / 2 + z);
  const l = [];
  [].concat(s).forEach(q => {
    const e = q.extractPoints(40);
    [e.shape, ...e.holes].forEach(o => o.forEach((p, i) => {
      const n = o[(i + 1) % o.length];
      for (const zz of [d / 2 + b + z, -d / 2 - b + z]) l.push([V(p.x, p.y, zz), V(n.x, n.y, zz)]);
    }));
  });
  g.userData.lines = l;
  return g;
};
const poly = (p, r = 0) => {
  const s = new THREE.Shape(),
    q = p.map(a => new THREE.Vector2(a[0], -a[1])),
    n = q.length;
  if (!r) {
    s.setFromPoints(q);
    return s;
  }
  q.forEach((c, i) => {
    const a = q[(i + n - 1) % n],
      b = q[(i + 1) % n],
      u = a.clone().sub(c).setLength(r).add(c),
      v = b.clone().sub(c).setLength(r).add(c);
    i ? s.lineTo(u.x, u.y) : s.moveTo(u.x, u.y);
    s.quadraticCurveTo(c.x, c.y, v.x, v.y);
  });
  s.closePath();
  return s;
};
const tri = l => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(v => v.toArray()), 3));
  g.computeVertexNormals();
  return g;
};
// marching squares on an antialiased mask, so small files still give smooth outlines
function trace(img, f, eps = .45) {
  const w = img.width + 2,
    h = img.height + 2,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', {
    willReadFrequently: true
  });
  x.fillRect(0, 0, w, h);
  x.drawImage(img, 1, 1);
  const p = x.getImageData(0, 0, w, h).data;
  let F = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) F[i] = Math.min(1, Math.max(0, f(p[i * 4], p[i * 4 + 1], p[i * 4 + 2])));
  const G = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let X = 1; X < w - 1; X++) {
    const i = y * w + X;
    G[i] = (4 * F[i] + 2 * (F[i - 1] + F[i + 1] + F[i - w] + F[i + w]) + F[i - w - 1] + F[i - w + 1] + F[i + w - 1] + F[i + w + 1]) / 16;
  }
  const adj = new Map(),
    P = new Map(),
    t = (a, b) => (.5 - a) / (b - a),
    link = (a, b) => {
      (adj.get(a) || adj.set(a, []).get(a)).push(b);
      (adj.get(b) || adj.set(b, []).get(b)).push(a);
    };
  for (let y = 0; y < h - 1; y++) for (let X = 0; X < w - 1; X++) {
    const i = y * w + X,
      a = G[i],
      b = G[i + 1],
      d = G[i + w],
      e = G[i + w + 1],
      k = a > .5 | (b > .5) << 1 | (e > .5) << 2 | (d > .5) << 3;
    if (!k || k === 15) continue;
    const T = 'h' + i,
      B = 'h' + (i + w),
      L = 'v' + i,
      R = 'v' + (i + 1);
    if (a > .5 !== b > .5) P.set(T, [X + t(a, b), y]);
    if (d > .5 !== e > .5) P.set(B, [X + t(d, e), y + 1]);
    if (a > .5 !== d > .5) P.set(L, [X, y + t(a, d)]);
    if (b > .5 !== e > .5) P.set(R, [X + 1, y + t(b, e)]);
    if (k === 5) {
      link(T, R);
      link(L, B);
    } else if (k === 10) {
      link(T, L);
      link(R, B);
    } else {
      const s = [T, R, B, L].filter((q, j) => [a > .5 !== b > .5, b > .5 !== e > .5, d > .5 !== e > .5, a > .5 !== d > .5][j]);
      link(s[0], s[1]);
    }
  }
  const seen = new Set(),
    loops = [];
  for (const s of adj.keys()) {
    if (seen.has(s)) continue;
    const l = [];
    let c0 = s,
      prev = null;
    while (c0 && !seen.has(c0)) {
      seen.add(c0);
      l.push(P.get(c0));
      const n = adj.get(c0).find(q => q !== prev && !seen.has(q));
      prev = c0;
      c0 = n;
    }
    if (l.length > 14) loops.push(l);
  }
  const rdp = l => {
    if (l.length < 3) return l;
    const [a, b] = [l[0], l[l.length - 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    let m = 0,
      j = 0;
    for (let i = 1; i < l.length - 1; i++) {
      const d = L < 1e-3 ? Math.hypot(l[i][0] - a[0], l[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - l[i][1]) - (a[0] - l[i][0]) * (b[1] - a[1])) / L;
      if (d > m) {
        m = d;
        j = i;
      }
    }
    return m > eps ? [...rdp(l.slice(0, j + 1)).slice(0, -1), ...rdp(l.slice(j))] : [a, b];
  };
  const simp = loops.map(l => {
    const m = l.length >> 1;
    return [...rdp(l.slice(0, m + 1)).slice(0, -1), ...rdp([...l.slice(m), l[0]]).slice(0, -1)];
  }).filter(l => l.length > 2);
  const inside = (q, l) => {
    let r = false;
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > q[1] !== l[j][1] > q[1] && q[0] < (l[j][0] - l[i][0]) * (q[1] - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) r = !r;
    return r;
  };
  const area = l => Math.abs(l.reduce((s, q, i) => {
    const n = l[(i + 1) % l.length];
    return s + q[0] * n[1] - n[0] * q[1];
  }, 0) / 2);
  const par = simp.map((l, i) => simp.map((m, j) => j).filter(j => j !== i && inside(l[0], simp[j])));
  return simp.map((l, i) => {
    if (par[i].length % 2) return null;
    const s = poly(l);
    simp.forEach((m, j) => {
      if (par[j].length % 2 && par[j].includes(i) && par[j].length === par[i].length + 1) s.holes.push(new THREE.Path(m.map(a => new THREE.Vector2(a[0], -a[1]))));
    });
    return area(l) > 12 ? s : null;
  }).filter(Boolean);
}
function pointsfly() {
  const p = (x, y, z) => V(x, -y, z),
    N = p(549, 197, 30),
    A = p(74, 309, 70),
    B = p(182, 376, -10),
    K = p(207, 489, -60),
    C = p(208, 394, 24),
    D = p(331, 471, -95),
    E = p(280, 440, -46);
  const f = (l, c) => ({
    g: tri(l),
    c: rgb(c * 1.5, c * 1.5, c * 1.5)
  });
  return [f([N, A, B], 330), f([N, B, C], 205), f([B, K, C], 120), f([C, K, E], 150), f([N, C, D], 275)];
}
const domore = i => [{
  g: ex(trace(i, (r, g) => g / 255), 16, 1.5),
  c: rgb(290, 286, 278)
}, {
  g: ex(trace(i, (r, g) => (r - g) / 190), 16, 1.5),
  c: rgb(224, 46, 42)
}];
function realdesk() {
  return [{
    g: ex(poly([[576, 414], [612, 414], [634, 451], [601, 509], [564, 509], [597, 451]], 5), 30, 2.5),
    c: rgb(92, 176, 250)
  }, {
    g: ex(poly([[692, 375], [730, 375], [667, 490], [708, 567], [671, 567], [628, 490]], 6), 30, 2.5),
    c: rgb(82, 113, 255)
  }];
}
function devsync() {
  const d = 26,
    b = 1.6;
  return [{
    g: ex(poly([[153, 50], [202, 50], [98, 153], [75, 129]]), d, b),
    c: rgb(203, 108, 230)
  }, {
    g: ex(poly([[153, 123], [202, 123], [158, 167], [134, 143]]), d, b),
    c: rgb(203, 108, 230)
  }, {
    g: ex(poly([[133, 144], [157, 168], [135, 191], [110, 167]]), d, b, 5),
    c: rgb(82, 113, 255)
  }, {
    g: ex(poly([[158, 169], [202, 208], [153, 208], [136, 192]]), d, b),
    c: rgb(108, 40, 245)
  }, {
    g: ex(poly([[67, 144], [130, 209], [49, 209]]), d, b),
    c: rgb(108, 40, 245)
  }];
}
function shop() {
  const B = [[1064, 366], [1221, 366], [1233, 566], [1057, 568]],
    arc = new THREE.TorusGeometry(47, 5.6, 18, 70, Math.PI);
  arc.rotateZ(Math.PI);
  arc.translate(1144, -414, 31);
  const cap = x => {
    const s = new THREE.SphereGeometry(5.6, 18, 14);
    s.translate(x, -414, 31);
    return s;
  };
  return [{
    g: ex(poly(B, 7), 52, 3, 2),
    c: rgb(122, 30, 130)
  }, {
    g: ex(poly(B.map(p => [p[0] - 7, p[1] + 4]), 7), 46, 3, -10),
    c: rgb(232, 104, 52)
  }, {
    soft: 1,
    g: arc,
    c: rgb(240, 112, 56)
  }, {
    soft: 1,
    g: cap(1097),
    c: rgb(240, 112, 56)
  }, {
    soft: 1,
    g: cap(1191),
    c: rgb(240, 112, 56)
  }];
}
const conv = i => [{
  g: ex(trace(i, (r, g, b) => (r - b) / 192), 26, 1.2),
  c: rgb(237, 91, 45)
}, {
  g: ex(trace(i, (r, g, b) => (b - 50) / 180), 32, 1),
  c: rgb(246, 245, 232)
}];
export function build(N, im) {
  return [pointsfly(), domore(im[0]), realdesk(), devsync(), shop(), conv(im[1])].map((parts, i) => {
    const edges = [];
    const g = mergeGeometries(parts.map(({
      g,
      c
    }) => {
      const q = g.index ? g.toNonIndexed() : g;
      q.deleteAttribute('uv');
      q.clearGroups();
      const n = q.attributes.position.count,
        a = new Float32Array(n * 3);
      for (let j = 0; j < n; j++) c.toArray(a, j * 3);
      q.setAttribute('color', new THREE.BufferAttribute(a, 3));
      return q;
    }));
    g.computeBoundingBox();
    const b = g.boundingBox.getSize(V(0, 0, 0)),
      m0 = g.boundingBox.getCenter(V(0, 0, 0)),
      k = Math.min(2.5 / b.x, [1.6, 1.3, 1.7, 1.7, 1.65, 1.6][i] / b.y);
    g.translate(-m0.x, -m0.y, -m0.z);
    g.scale(k, k, k);
    const up = [0, .34, .08, .10, .05, 0][i];
    g.translate(0, up, 0);
    const s = new MeshSurfaceSampler(new THREE.Mesh(g, new THREE.MeshBasicMaterial())).build(),
      p = new Float32Array(N * 3),
      nn = new Float32Array(N * 3),
      cc = new Float32Array(N * 3),
      v = V(0, 0, 0),
      m = V(0, 0, 0),
      c = new THREE.Color();
    let L = 0;
    parts.forEach(q => {
      let l = q.g.userData.lines;
      if (!l) {
        if (q.soft) return;
        l = [];
        const e = new THREE.EdgesGeometry(q.g, 20).attributes.position;
        for (let j = 0; j < e.count; j += 2) l.push([V(0, 0, 0).fromBufferAttribute(e, j), V(0, 0, 0).fromBufferAttribute(e, j + 1)]);
      }
      for (const [A, B] of l) {
        L += A.distanceTo(B) * k;
        edges.push([A.clone().sub(m0).multiplyScalar(k), B.clone().sub(m0).multiplyScalar(k), q.c, L]);
      }
    });
    edges.forEach(e => {
      e[0].y += up;
      e[1].y += up;
    });
    const E = Math.min(N * [.16, .05, .14, .14, .12, .14][i], L * 240) / N;
    for (let j = 0; j < N; j++) {
      if (Math.random() < E) {
        const q = Math.random() * L;
        let lo = 0,
          hi = edges.length - 1;
        while (lo < hi) {
          const x = lo + hi >> 1;
          edges[x][3] < q ? lo = x + 1 : hi = x;
        }
        v.copy(edges[lo][0]).lerp(edges[lo][1], Math.random());
        m.set(0, 0, 0);
        c.copy(edges[lo][2]);
      } else s.sample(v, m, c);
      v.toArray(p, j * 3);
      m.toArray(nn, j * 3);
      c.toArray(cc, j * 3);
    }
    const at = a => new THREE.BufferAttribute(a, 3);
    return {
      g,
      p: at(p),
      n: at(nn),
      c: at(cc)
    };
  });
}
