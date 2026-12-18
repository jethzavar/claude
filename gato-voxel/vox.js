// Motor de cubitos: modelos de voxeles → geometría con color por vértice y sombreado en las esquinas (oclusión ambiental)
'use strict';
const VOX = (() => {
  const T = THREE;
  T.ColorManagement.legacyMode = false;
  const GLOW = 0x1000000; // marca para voxeles que brillan (focos, pantallas)
  const K = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
  const hash = (x, y, z) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ z * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967295; };

  class Model {
    constructor() { this.m = new Map(); }
    set(x, y, z, c) { const k = K(x | 0, y | 0, z | 0); if (c == null) this.m.delete(k); else this.m.set(k, c); return this; }
    get(x, y, z) { return this.m.get(K(x, y, z)); }
    has(x, y, z) { return this.m.has(K(x, y, z)); }
    // caja inclusiva; c puede ser número o función (x, y, z) => color
    box(x0, y0, z0, x1, y1, z1, c) {
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
      return this;
    }
    // cilindro vertical (disco relleno) centrado en cx, cz
    cyl(cx, cz, r, y0, y1, c, hollow) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        const d = Math.hypot(x - cx, z - cz); if (d > r + .01) continue; if (hollow && d < r - hollow) continue;
        for (let y = y0; y <= y1; y++) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
      }
      return this;
    }
    ball(cx, cy, cz, rx, ry, rz, c) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2; if (q <= 1.02) this.set(x, y, z, typeof c === 'function' ? c(x, y, z) : c);
      }
      return this;
    }
    paint(fn) { for (const [k, c] of this.m) { const z = k % 1024 - 512, y = Math.floor(k / 1024) % 1024 - 512, x = Math.floor(k / 1048576) - 512; const n = fn(x, y, z, c); if (n !== undefined) this.m.set(k, n); } return this; }
    colors() { const s = new Set(); for (const c of this.m.values()) s.add(c & 0xffffff); return [...s]; }
    bounds() {
      let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
      for (const k of this.m.keys()) { const p = [Math.floor(k / 1048576) - 512, Math.floor(k / 1024) % 1024 - 512, k % 1024 - 512]; for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i] + 1); } }
      return [a, b];
    }
  }

  const colCache = new Map();
  function lin(hex) { let c = colCache.get(hex); if (!c) { c = new T.Color(hex); colCache.set(hex, c); } return c; }
  const AO = [.5, .68, .84, 1];
  // caras: eje, signo
  const DIRS = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];

  // convierte el modelo en geometría. size = metros por voxel; origin = punto del modelo (en voxeles) que queda en 0,0,0
  function mesh(model, size, origin, opt) {
    opt = opt || {};
    const jit = opt.jitter == null ? .06 : opt.jitter;
    const P = [], N = [], C = [], I = [], gI = [];
    const o = origin || [0, 0, 0];
    let vc = 0;
    for (const [k, raw] of model.m) {
      const z = k % 1024 - 512, y = Math.floor(k / 1024) % 1024 - 512, x = Math.floor(k / 1048576) - 512;
      const glow = raw >= GLOW, base = lin(raw & 0xffffff);
      const j = 1 + (hash(x, y, z) - .5) * 2 * jit;
      const p = [x, y, z];
      for (const [a, s] of DIRS) {
        const q = p.slice(); q[a] += s;
        if (model.has(q[0], q[1], q[2])) continue;
        if (opt.skipBottom && a === 1 && s < 0) continue;
        const u = (a + 1) % 3, v = (a + 2) % 3;
        const corners = s > 0 ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [0, 1], [1, 1], [1, 0]];
        const aos = [];
        for (const [cu, cv] of corners) {
          const pos = p.slice(); if (s > 0) pos[a] += 1; pos[u] += cu; pos[v] += cv;
          P.push((pos[0] - o[0]) * size, (pos[1] - o[1]) * size, (pos[2] - o[2]) * size);
          const n = [0, 0, 0]; n[a] = s; N.push(n[0], n[1], n[2]);
          let ao = 3;
          if (!glow && opt.ao !== false) {
            const s1 = q.slice(), s2 = q.slice(), cc = q.slice();
            s1[u] += cu ? 1 : -1; s2[v] += cv ? 1 : -1; cc[u] += cu ? 1 : -1; cc[v] += cv ? 1 : -1;
            const A = model.has(...s1) ? 1 : 0, B = model.has(...s2) ? 1 : 0, Cc = model.has(...cc) ? 1 : 0;
            ao = A && B ? 0 : 3 - (A + B + Cc);
          }
          aos.push(ao);
          const f = AO[ao] * j * (opt.shade ? opt.shade(a, s) : 1);
          C.push(base.r * f, base.g * f, base.b * f);
        }
        const L = glow ? gI : I;
        if (aos[0] + aos[2] > aos[1] + aos[3]) L.push(vc, vc + 1, vc + 2, vc, vc + 2, vc + 3);
        else L.push(vc + 1, vc + 2, vc + 3, vc + 1, vc + 3, vc);
        vc += 4;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I.concat(gI));
    g.clearGroups(); g.addGroup(0, I.length, 0); if (gI.length) g.addGroup(I.length, gI.length, 1);
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }

  const MAT = new T.MeshStandardMaterial({vertexColors:true, roughness:.88, metalness:0});
  const GLOWMAT = new T.MeshBasicMaterial({vertexColors:true, toneMapped:false});
  const SHINY = new T.MeshStandardMaterial({vertexColors:true, roughness:.35, metalness:.55});
  function obj(model, size, origin, opt) {
    const g = mesh(model, size, origin, opt);
    const m = new T.Mesh(g, [opt && opt.mat || MAT, GLOWMAT]);
    m.castShadow = !(opt && opt.noCast); m.receiveShadow = true;
    return m;
  }
  // mezcla dos colores hex
  function mix(a, b, t) { const r = (a >> 16) + ((b >> 16) - (a >> 16)) * t, g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t, bl = (a & 255) + ((b & 255) - (a & 255)) * t; return ((r | 0) << 16) | ((g | 0) << 8) | (bl | 0); }
  return {Model, mesh, obj, MAT, GLOWMAT, SHINY, GLOW, hash, mix, lin};
})();
