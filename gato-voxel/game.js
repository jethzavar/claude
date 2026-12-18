// Gato destruye casa — capítulo 1 en cubitos
'use strict';
{
const T = THREE, $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const lerpAng = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * clamp(t, 0, 1); };
const fmt = n => { n = Math.floor(n); if (n < 1e4) return n.toLocaleString('en-US'); const u = ['', 'K', 'M', 'B', 'T']; let i = 0; while (n >= 1e3 && i < u.length - 1) { n /= 1e3; i++; } return (n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i]; };

/* =================== guardado =================== */
const KEY = 'gdc-vox-1';
const fresh = () => ({day:1, maxDay:1, bank:0, total:0, up:{}, stars:{}, best:{}, cat:0, lang:null, music:true, sfx:true, q:null, broken:0, rounds:0, chainBest:0, bossDone:false, last:Date.now()});
let S = fresh();
function load() { try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {} }
let savedFlash = 0;
function save(show) { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); if (show) savedFlash = 1.6; } catch (e) {} }
load();
addEventListener('pagehide', () => save());
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
setInterval(() => save(), 5000);
const LANGS = window.LANG;
let lang = S.lang || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en');
const L = () => LANGS[lang];
function tr(k, v) { let s = L()[k]; if (s == null) s = LANGS.es[k]; if (s == null) return k; if (Array.isArray(s)) s = pick(s); if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
function applyLang() { document.documentElement.lang = lang; document.querySelectorAll('[data-t]').forEach(e => e.textContent = tr(e.dataset.t)); document.title = tr('title'); }

/* =================== mejoras =================== */
const UPS = [
  {id:'garras', max:25, c:l => 120 * Math.pow(1.5, l)},
  {id:'patas', max:5, c:l => 160 * Math.pow(1.9, l)},
  {id:'salto', max:4, c:l => 220 * Math.pow(2.1, l)},
  {id:'tiempo', max:6, c:l => 260 * Math.pow(1.9, l)},
  {id:'cadena', max:5, c:l => 320 * Math.pow(1.85, l)},
  {id:'zoomies', max:4, c:l => 600 * Math.pow(1.9, l)},
  {id:'bola', max:4, c:l => 900 * Math.pow(1.9, l)},
  {id:'ojitos', max:1, c:() => 1800}
];
const CAT_COST = [1500, 7000, 28000, 100000];
const up = id => S.up[id] || 0;
const PERKS = ['mantequilla', 'domino', 'cafe', 'hora', 'explosivo', 'iman', 'resortes', 'sigilo', 'zoom2', 'dorado'];
const DAYS = [
  null,
  {T:60, st:[300, 800, 1500], reto:{k:'break', n:12}},
  {T:70, st:[700, 1600, 3000], reto:{k:'chain', n:4}},
  {T:75, st:[1100, 2500, 4500], roomba:1, reto:{k:'item', id:'abuela'}},
  {T:80, st:[1600, 3500, 6000], roomba:1, visit:1, reto:{k:'nocatch'}},
  {T:90, st:[2200, 4800, 8000], night:1, storm:1, roomba:1, visit:1, reto:{k:'item', id:'tele'}},
  {T:90, st:[3000, 6500, 11000], roomba:1, visit:1, golden:1, reto:{k:'chain', n:10}},
  {T:240, boss:1, st:[1, 2, 3]}
];
function dayDef(n) {
  if (n <= 7) return DAYS[n];
  const k = Math.pow(1.32, n - 6), b = DAYS[6].st;
  const r = [{k:'break', n:20 + n}, {k:'chain', n:Math.min(14, 5 + (n >> 1))}, {k:'nocatch'}, {k:'item', id:'tele'}];
  return {T:90, st:b.map(x => Math.round(x * k / 50) * 50), roomba:1, visit:n % 2 === 0 ? 1 : 0, night:n % 3 === 0 ? 1 : 0, storm:n % 6 === 0 ? 1 : 0, golden:1, reto:r[n % 4], extra:1};
}

/* =================== render =================== */
const isTouch = matchMedia('(pointer: coarse)').matches;
const renderer = new T.WebGLRenderer({canvas:$('c'), antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(36, 1, .1, 140);
let quality = (S.q || (isTouch ? 'low' : 'high'));
let composer = null, finalPass = null, bloomPass = null;
const FINAL = {
  uniforms:{tDiffuse:{value:null}, res:{value:new T.Vector2(1, 1)}, vig:{value:.28}, tilt:{value:1}, flash:{value:0}, warm:{value:.03}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 res;uniform float vig,tilt,flash,warm;varying vec2 vUv;
  vec3 aces(vec3 x){x*=.9;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  vec3 toSRGB(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
  void main(){
    float b=tilt*smoothstep(.22,.5,abs(vUv.y-.52))*1.6;vec2 px=b/res;
    vec3 c=texture2D(tDiffuse,vUv).rgb*.36;
    c+=texture2D(tDiffuse,vUv+vec2(px.x,px.y)).rgb*.16;c+=texture2D(tDiffuse,vUv+vec2(-px.x,px.y)).rgb*.16;
    c+=texture2D(tDiffuse,vUv+vec2(px.x,-px.y)).rgb*.16;c+=texture2D(tDiffuse,vUv+vec2(-px.x,-px.y)).rgb*.16;
    c=aces(c);c=toSRGB(c);
    float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.05);c+=vec3(warm,warm*.4,-warm*.6);
    vec2 d=vUv-.5;c*=1.-vig*dot(d,d)*2.2;c=mix(c,vec3(1.),flash);
    gl_FragColor=vec4(c,1.);}`
};
function setupQuality() {
  if (quality === 'high') {
    renderer.toneMapping = T.NoToneMapping; renderer.outputEncoding = T.LinearEncoding;
    const rt = new T.WebGLRenderTarget(2, 2, {type:T.HalfFloatType});
    composer = new T.EffectComposer(renderer, rt);
    composer.addPass(new T.RenderPass(scene, cam));
    bloomPass = new T.UnrealBloomPass(new T.Vector2(256, 256), .5, .55, .82); composer.addPass(bloomPass);
    finalPass = new T.ShaderPass(FINAL); composer.addPass(finalPass);
  } else {
    composer = null; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.outputEncoding = T.sRGBEncoding;
  }
  sun.shadow.mapSize.set(quality === 'high' ? 4096 : 2048, quality === 'high' ? 4096 : 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  resize();
}
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 52 : 36; cam.updateProjectionMatrix();
  if (composer) { composer.setSize(w, h); const pr = renderer.getPixelRatio(); finalPass.uniforms.res.value.set(w * pr, h * pr); }
}
addEventListener('resize', resize);

/* =================== luz =================== */
const hemi = new T.HemisphereLight(0xcfe8ff, 0xf3d9b0, .55); scene.add(hemi);
const amb = new T.AmbientLight(0xfff0dd, .18); scene.add(amb);
const sun = new T.DirectionalLight(0xffdcab, 2.1); sun.castShadow = true;
sun.shadow.camera.left = -17; sun.shadow.camera.right = 17; sun.shadow.camera.top = 17; sun.shadow.camera.bottom = -17; sun.shadow.camera.near = 1; sun.shadow.camera.far = 70;
sun.shadow.bias = -.0005; sun.shadow.normalBias = .025;
scene.add(sun); scene.add(sun.target); sun.target.position.set(10, 0, 6.5);
const SUNDIR = new T.Vector3(-.42, .46, -.78).normalize();
sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 30);
const lampLights = [];
const TIMES = {
  day:{sky:0x9fd3f2, fog:0xbfe2f2, hemi:[0xd6ecff, 0xf3d9b0, .42], amb:.12, sun:[0xfff0d6, 3.1], shafts:.8, lamps:0, warm:.015},
  gold:{sky:0xf7c79a, fog:0xf2c9a4, hemi:[0xffd8b0, 0xc9a07a, .36], amb:.1, sun:[0xffb36b, 3.4], shafts:1, lamps:.5, warm:.04},
  night:{sky:0x141d38, fog:0x141d38, hemi:[0x3d5394, 0x1d1828, .2], amb:.05, sun:[0x7f9cff, 1.1], shafts:.35, lamps:1, warm:.0, glass:0x2a3a6a}
};
let timeNow = 'day';
function setTime(k) {
  timeNow = k; const t = TIMES[k];
  scene.background = new T.Color(t.sky); scene.fog = new T.Fog(t.fog, 34, 70);
  hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; amb.intensity = t.amb;
  sun.color.set(t.sun[0]); sun.intensity = t.sun[1];
  shaftMat.opacity = .11 * t.shafts; dust.material.opacity = .7 * t.shafts;
  lampLights.forEach(l => l.intensity = l.userData.base * t.lamps);
  glassMat.color.set(t.glass || 0xcff2ff); glassMat.opacity = t.glass ? .55 : .18;
  if (finalPass) finalPass.uniforms.warm.value = t.warm;
}

/* =================== mundo =================== */
const COL = []; // cajas sólidas {x0,x1,y0,y1,z0,z1, wall, soft, f}
function addCol(x0, x1, y0, y1, z0, z1, o) { const c = Object.assign({x0, x1, y0, y1, z0, z1}, o || {}); COL.push(c); return c; }
const WS = .125;
// colores por cuarto (lado de la pared)
function wallColor(style, u, y, side) {
  const h = VOX.hash(u, y, side);
  switch (style) {
    case 'kitchen': return y < 10 ? ((u + y) % 2 ? 0xf7f1e6 : 0xe2efe9) : 0xa9d6cc;
    case 'bedroom': return (u % 4 === 0 && y % 4 === 2) ? 0xd9ecf5 : 0xbcd7e6;
    case 'stripes': return (u >> 1) % 2 ? 0xf7e3a1 : 0xf3d78c;
    case 'wainscot': return y < 7 ? (y === 6 ? 0xb97b48 : (u % 3 === 0 ? 0xc98d55 : 0xd9a066)) : 0xf6c4b2;
    case 'mint': return h > .9 ? 0x9ccbc0 : 0xb5ddd3;
    case 'bath': return y < 12 ? ((u + y) % 2 ? 0xffffff : 0x9fd8e0) : 0xe9f5f2;
    default: return (y % 2 ? 0xf3e2c4 : 0xe8d3b0);
  }
}
const walls = []; // piezas con malla visible para cortarlas
const glassMat = new T.MeshStandardMaterial({color:0xcff2ff, transparent:true, opacity:.18, roughness:.05, metalness:.1, depthWrite:false});
function buildWalls() {
  const H = Math.round(HOUSE.wallH / WS), sill = Math.round(HOUSE.sill / WS), lin = Math.round(HOUSE.lintel / WS), doorH = Math.round(HOUSE.doorH / WS);
  for (const w of WALLS) {
    // trozos de máximo ~4 m, cortando en los huecos de puertas
    const cuts = [w.from];
    for (const h of w.holes) if (h[2] !== 'w') { cuts.push(h[0], h[1]); }
    cuts.push(w.to); cuts.sort((a, b) => a - b);
    const spans = [];
    for (let i = 0; i < cuts.length - 1; i += 2) {
      const a = cuts[i], b = cuts[i + 1]; if (b - a < .01) continue;
      const n = Math.max(1, Math.round((b - a) / 3.6)); for (let k = 0; k < n; k++) spans.push([a + (b - a) * k / n, a + (b - a) * (k + 1) / n]);
    }
    // dinteles sobre las puertas
    for (const h of w.holes) if (h[2] !== 'w') spans.push([h[0], h[1], 'top', h[2]]);
    for (const [a, b, top, kind] of spans) {
      const m = new VOX.Model(), u0 = Math.round(a / WS), u1 = Math.round(b / WS);
      const y0 = top ? (kind === 'a' ? lin + 1 : doorH) : 0;
      for (let u = u0; u < u1; u++) {
        const pu = (u + .5) * WS;
        const win = w.holes.find(h => h[2] === 'w' && pu > h[0] && pu < h[1]);
        for (let y = y0; y < H; y++) {
          if (win && y >= sill && y < lin) {
            // marco blanco en los bordes del hueco
            const edge = pu - win[0] < WS || win[1] - pu < WS || Math.abs(pu - (win[0] + win[1]) / 2) < WS / 2 || y === sill || y === lin - 1 || y === Math.round((sill + lin) / 2);
            if (!edge) continue;
            for (let s = 0; s < 2; s++) setW(m, w, u, y, s, 0xfdfbf5);
            continue;
          }
          for (let s = 0; s < 2; s++) {
            const p = sidePoint(w, pu, s), r = roomAt(p[0], p[1]);
            let c = y === H - 1 ? PAL.teal : (y === 0 ? (r ? 0xfdfbf5 : 0x9c8f80) : wallColor(r ? r.wall : 'out', u, y, s));
            if (win && y === sill - 1) c = 0xfdfbf5;
            setW(m, w, u, y, s, c);
          }
        }
      }
      const g = VOX.mesh(m, WS, [0, 0, 0], {jitter:.03});
      const vis = new T.Mesh(g, [VOX.MAT, VOX.GLOWMAT]); vis.receiveShadow = true; vis.castShadow = false;
      scene.add(vis);
      // colisión
      const t0 = w.at - WS, t1 = w.at + WS;
      const box = (p0, p1, y0m, y1m) => w.ax === 'x' ? addCol(p0, p1, y0m, y1m, t0, t1, {wall:1}) : addCol(t0, t1, y0m, y1m, p0, p1, {wall:1});
      if (top) box(a, b, y0 * WS, HOUSE.wallH);
      else {
        let p = a; const wins = w.holes.filter(h => h[2] === 'w' && h[1] > a && h[0] < b);
        for (const h of wins) { if (h[0] > p) box(p, h[0], 0, HOUSE.wallH); box(Math.max(h[0], a), Math.min(h[1], b), 0, HOUSE.sill); box(Math.max(h[0], a), Math.min(h[1], b), HOUSE.lintel, HOUSE.wallH); p = Math.min(h[1], b);
          // vidrio
          const len = Math.min(h[1], b) - Math.max(h[0], a), gl = new T.Mesh(new T.PlaneGeometry(len, HOUSE.lintel - HOUSE.sill), glassMat), mid = (Math.max(h[0], a) + Math.min(h[1], b)) / 2;
          if (w.ax === 'x') gl.position.set(mid, (HOUSE.sill + HOUSE.lintel) / 2, w.at); else { gl.position.set(w.at, (HOUSE.sill + HOUSE.lintel) / 2, mid); gl.rotation.y = Math.PI / 2; }
          scene.add(gl); windows.push({w, a:Math.max(h[0], a), b:Math.min(h[1], b)});
        }
        if (p < b) box(p, b, 0, HOUSE.wallH);
      }
      const A = w.ax === 'x' ? [a, w.at] : [w.at, a], B = w.ax === 'x' ? [b, w.at] : [w.at, b];
      walls.push({vis, A, B, cut:0, top:!!top});
    }
  }
}
// sombras de las paredes con cajas simples (mucho más barato que la malla de cubitos)
function wallCasters() {
  const ws = COL.filter(c => c.wall);
  const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({colorWrite:false, depthWrite:false}), ws.length);
  ws.forEach((c, i) => { _m.compose(new T.Vector3((c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, (c.z0 + c.z1) / 2), _q.identity(), new T.Vector3(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0)); im.setMatrixAt(i, _m); });
  im.castShadow = true; im.frustumCulled = false; scene.add(im);
}
const windows = [];
function sidePoint(w, pu, s) { const off = s ? .3 : -.3; return w.ax === 'x' ? [pu, w.at + off] : [w.at + off, pu]; }
function setW(m, w, u, y, s, c) { if (w.ax === 'x') m.set(u, y, Math.round(w.at / WS) - 1 + s, c); else m.set(Math.round(w.at / WS) - 1 + s, y, u, c); }

function buildFloors() {
  for (const r of ROOMS) {
    const m = new VOX.Model(), [x0, x1, z0, z1] = r.r.map(v => Math.round(v / WS));
    for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
      let c; const h = VOX.hash(x, 7, z);
      switch (r.floor) {
        case 'tiles': c = ((x >> 1) + (z >> 1)) % 2 ? 0xf4efe4 : 0xcfe3de; break;
        case 'smalltiles': c = (x + z) % 2 ? 0xffffff : 0xd5eef0; break;
        case 'carpet': c = h > .75 ? 0xe9d8c0 : 0xeedfc9; break;
        default: {
          const base = r.floor === 'wood' ? 0xd9a676 : r.floor === 'wood2' ? 0xc99566 : 0xa8774f;
          const off = Math.floor(VOX.hash(0, 3, z) * 10), pl = Math.floor((x + off) / 10), ph = VOX.hash(pl, 5, z);
          c = VOX.mix(base, ph > .5 ? 0xffffff : 0x8a5a36, Math.abs(ph - .5) * .16);
          if ((x + off) % 10 === 0) c = VOX.mix(base, 0x6a4428, .22);
        }
      }
      // sombra de contacto junto a las paredes
      const edge = Math.min(x - x0, x1 - 1 - x, z - z0, z1 - 1 - z);
      if (edge === 0) c = VOX.mix(c, 0x3a2a20, .22); else if (edge === 1) c = VOX.mix(c, 0x3a2a20, .1);
      m.set(x, -1, z, c);
    }
    const g = VOX.mesh(m, WS, [0, 0, 0], {skipBottom:true, jitter:.04, ao:false});
    const fm = new T.Mesh(g, [VOX.MAT, VOX.GLOWMAT]); fm.receiveShadow = true; scene.add(fm);
  }
  addCol(-40, 60, -1, 0, -40, 60, {floor:1});
  // pasto alrededor
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d');
  for (let x = 0; x < 64; x++) for (let y = 0; y < 64; y++) { const h = VOX.hash(x, y, 3); cx.fillStyle = h > .85 ? '#7fbf5c' : h > .5 ? '#8cc96a' : h > .1 ? '#94cf6f' : '#c9e07e'; cx.fillRect(x, y, 1, 1); }
  const tex = new T.CanvasTexture(cv); tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(30, 30); tex.encoding = T.sRGBEncoding;
  const grass = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({map:tex, roughness:1})); grass.rotation.x = -Math.PI / 2; grass.position.set(10, -.13, 6.5); grass.receiveShadow = true; scene.add(grass);
  // camino a la puerta
  const pm = new VOX.Model(); for (let x = 0; x < 10; x++) for (let z = 0; z < 32; z++) if (VOX.hash(x, 1, z) > .12) pm.set(x, 0, z, VOX.hash(x, 2, z) > .5 ? 0xd9d2c3 : 0xc9c0ae);
  const path = VOX.obj(pm, WS, [0, 1, 0], {noCast:1}); path.position.set(10.0, -.12, 13.1); scene.add(path);
  // techo invisible: solo da sombra, así el sol entra por las ventanas
  const roof = new T.Mesh(new T.BoxGeometry(20.6, .2, 13.6), new T.MeshBasicMaterial({colorWrite:false, depthWrite:false})); roof.position.set(10, HOUSE.wallH + .15, 6.5); roof.castShadow = true; scene.add(roof);
}

// rayos de sol que entran por las ventanas
const shaftMat = new T.MeshBasicMaterial({color:0xffe6b8, transparent:true, opacity:.1, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide, vertexColors:true, fog:false});
let dust;
function buildShafts() {
  const P = [], C = [], toward = SUNDIR.clone().negate();
  for (const wi of windows) {
    const w = wi.w;
    // solo ventanas por donde entra el sol (norte y oeste)
    if (!((w.ax === 'x' && w.at === 0) || (w.ax === 'z' && w.at === 0))) continue;
    const pts = [[wi.a, HOUSE.sill], [wi.b, HOUSE.sill], [wi.b, HOUSE.lintel], [wi.a, HOUSE.lintel]].map(([u, y]) => w.ax === 'x' ? new T.Vector3(u, y, w.at) : new T.Vector3(w.at, y, u));
    const far = pts.map(p => p.clone().addScaledVector(toward, p.y / -toward.y));
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4], c = far[(i + 1) % 4], d = far[i];
      for (const p of [a, b, c, a, c, d]) P.push(p.x, p.y, p.z);
      for (const k of [1, 1, 0, 1, 0, 0]) C.push(k, k * .92, k * .8);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const m = new T.Mesh(g, shaftMat); m.renderOrder = 5; scene.add(m);
  const n = 260, dp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { dp[i * 3] = rnd(.3, 19.7); dp[i * 3 + 1] = rnd(.2, 2.3); dp[i * 3 + 2] = rnd(.3, 12.7); }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  dust = new T.Points(dg, new T.PointsMaterial({color:0xfff1cf, size:.035, transparent:true, opacity:.7, blending:T.AdditiveBlending, depthWrite:false}));
  scene.add(dust);
}

/* ---------- muebles ---------- */
const FURNS = [];
function rotPt(lx, lz, w, d, r) { let x = lx - w / 2, z = lz - d / 2; for (let i = 0; i < r; i++) { const t = x; x = z; z = -t; } return [x, z]; }
function placeFurniture() {
  for (const [type, cx, cz, r, args] of PLACE) {
    const f = FURN[type].apply(null, args || []);
    const fm = new T.Mesh(VOX.mesh(f.m, S_FURN, [0, 0, 0], {jitter:.05}), [VOX.MAT, VOX.GLOWMAT]);
    fm.castShadow = !f.flat; fm.receiveShadow = true;
    // el modelo va de 0..w, 0..d: lo centramos y giramos
    const inner = new T.Group(); fm.position.set(-f.w / 2, f.flat ? -.05 : 0, -f.d / 2); inner.add(fm); inner.rotation.y = r * Math.PI / 2;
    const piv = new T.Group(); piv.position.set(cx, 0, cz); piv.add(inner); scene.add(piv);
    const F = {type, f, piv, inner, cx, cz, r, cols:[], soft:['sofa', 'sillon', 'cama'].includes(type), hp:f.topple ? f.topple.hp : 0, state:'up'};
    for (const [x0, y0, z0, x1, y1, z1] of f.col) {
      const a = rotPt(x0, z0, f.w, f.d, r), b = rotPt(x1, z1, f.w, f.d, r);
      F.cols.push(addCol(cx + Math.min(a[0], b[0]), cx + Math.max(a[0], b[0]), y0, y1, cz + Math.min(a[1], b[1]), cz + Math.max(a[1], b[1]), {f:F, soft:F.soft}));
    }
    F.spots = f.spots.map(([x, y, z, k]) => { const p = rotPt(x, z, f.w, f.d, r); return {x:cx + p[0], y, z:cz + p[1], k}; });
    const ext = rotPt(f.w, f.d, f.w, f.d, r); F.hx = Math.abs(ext[0]); F.hz = Math.abs(ext[1]);
    if (f.light && type === 'lamparaPie') { const p = rotPt(f.light[0], f.light[2], f.w, f.d, r); const L = new T.PointLight(0xffc27a, 0, 6.5, 1.6); L.userData.base = 1.1; L.position.set(cx + p[0], f.light[1], cz + p[1]); scene.add(L); lampLights.push(L); F.light = L; }
    FURNS.push(F);
  }
  // camita de Michi
  const bm = new VOX.Model(); bm.cyl(0, 0, 8, 0, 3, (x, y, z) => Math.hypot(x, z) > 6 ? PAL.coral : (y < 2 ? 0xfff1dc : null)); bm.paint((x, y, z, c) => c == null ? null : undefined);
  for (const [k, c] of [...bm.m]) if (c == null) bm.m.delete(k);
  const bed = VOX.obj(bm, .04, [0, 0, 0]); bed.position.set(CAT_BED[0], 0, CAT_BED[1]); scene.add(bed);
  // luces de los cuartos (de noche)
  for (const r of ROOMS) { const L = new T.PointLight(0xffc98a, 0, 7.5, 1.8); L.userData.base = .34; L.position.set((r.r[0] + r.r[1]) / 2, 2.35, (r.r[2] + r.r[3]) / 2); scene.add(L); lampLights.push(L); }
}

/* ---------- puerta principal ---------- */
const door = new T.Group();
{
  const m = new VOX.Model(); m.box(0, 0, 0, 9, 16, 1, (x, y) => (x === 0 || x === 9 || y === 16 || y === 8) ? 0xe14b41 : PAL.coral); m.set(8, 8, 2, PAL.gold);
  const o = VOX.obj(m, WS, [0, 0, 1]); door.add(o); door.position.set(10, 0, 13); scene.add(door);
}
let doorOpen = 0, doorTarget = 0;
let doorCol = null;

/* =================== personajes =================== */
const michi = makeMichi(); scene.add(michi);
const dani = makeDani(); scene.add(dani); dani.visible = false;
const roomba = makeRoomba(); scene.add(roomba); roomba.visible = false;
const boss = makeBoss(); scene.add(boss); boss.visible = false;
const C = {p:new T.Vector3(CAT_BED[0], 0, CAT_BED[1]), v:new T.Vector3(), yaw:Math.PI, ground:true, stun:0, paw:0, pawCd:0, zoom:0, zoomCd:0, ballCd:0, walk:0, blink:0, sit:0};
const D = {on:false, p:new T.Vector3(), yaw:0, path:[], mode:'out', t:0, look:0, speed:2, walk:0, after:null, scold:0, inv:null};
const R = {on:false, p:new T.Vector3(10, 0, 9), yaw:0, tgt:null, stun:0};
const B = {on:false, p:new T.Vector3(), yaw:0, hp:6, cool:0, wind:0, lunge:0, next:3, ld:[0, 0], flash:0, hits:0};

/* =================== colisión =================== */
function groundAt(x, z, maxY, r) {
  let g = 0;
  for (const c of COL) { if (c.y1 > maxY + 1e-4 || c.y1 <= g) continue; if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1) g = c.y1; }
  return g;
}
function groundCol(x, z, maxY, r) { let g = null, y = -1; for (const c of COL) { if (c.y1 > maxY + 1e-4 || c.y1 <= y) continue; if (x + r > c.x0 && x - r < c.x1 && z + r > c.z0 && z - r < c.z1) { y = c.y1; g = c; } } return g; }
function pushOut(p, r, feet, h, step) {
  let hit = null;
  for (const c of COL) {
    if (c.floor || c.y1 <= feet + step || c.y0 >= feet + h) continue;
    const nx = clamp(p.x, c.x0, c.x1), nz = clamp(p.z, c.z0, c.z1), dx = p.x - nx, dz = p.z - nz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
    else { const o = [p.x - c.x0 + r, c.x1 - p.x + r, p.z - c.z0 + r, c.z1 - p.z + r], m = Math.min(...o); if (m === o[0]) p.x = c.x0 - r; else if (m === o[1]) p.x = c.x1 + r; else if (m === o[2]) p.z = c.z0 - r; else p.z = c.z1 + r; }
    hit = c;
  }
  return hit;
}
// línea de vista a la altura de los ojos de Dani: solo la cortan paredes altas
function sight(ax, az, bx, bz) {
  for (const c of COL) {
    if (!c.wall || c.y1 < 1.9 || c.y0 > 1.2) continue;
    let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
    const clip = (p, q) => { if (Math.abs(p) < 1e-9) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
    if (clip(-dx, ax - c.x0) && clip(dx, c.x1 - ax) && clip(-dz, az - c.z0) && clip(dz, c.z1 - az) && t0 < t1) return false;
  }
  return true;
}

/* =================== objetos =================== */
let items = [];
const shardGeo = new T.BoxGeometry(1, 1, 1);
const SHARDS = 1600;
const shards = new T.InstancedMesh(shardGeo, new T.MeshStandardMaterial({roughness:.8}), SHARDS); shards.castShadow = true; shards.receiveShadow = true;
shards.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(shards);
const SH = []; for (let i = 0; i < SHARDS; i++) SH.push({p:new T.Vector3(0, -50, 0), v:new T.Vector3(), s:0, rx:0, ry:0, live:0, rest:1});
let shardNext = 0; const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _c = new T.Color();
function setShardColor(i, hex) { _c.set(hex); shards.setColorAt(i, _c); }
for (let i = 0; i < SHARDS; i++) setShardColor(i, 0xffffff);
function burst(pos, colors, n, speed, size) {
  for (let k = 0; k < n; k++) {
    const i = shardNext; shardNext = (shardNext + 1) % SHARDS; const s = SH[i];
    s.p.set(pos.x + rnd(-.05, .05), pos.y + rnd(0, .1), pos.z + rnd(-.05, .05)); s.v.set(rnd(-1, 1) * speed, rnd(.5, 1.6) * speed, rnd(-1, 1) * speed);
    s.s = (size || .035) * rnd(.6, 1.3); s.rx = rnd(0, 6); s.ry = rnd(0, 6); s.live = 1; s.rest = 0; setShardColor(i, pick(colors));
  }
  shards.instanceColor.needsUpdate = true;
}
function shardTick(dt) {
  let any = false;
  for (let i = 0; i < SHARDS; i++) {
    const s = SH[i]; if (!s.live) continue;
    if (!s.rest) {
      s.v.y -= 18 * dt; s.p.addScaledVector(s.v, dt); s.rx += s.v.x * dt * 8; s.ry += s.v.z * dt * 8;
      const g = groundAt(s.p.x, s.p.z, s.p.y + .05, 0);
      if (s.p.y < g + s.s / 2) { s.p.y = g + s.s / 2; if (Math.abs(s.v.y) < 1.2) { s.rest = 1; s.v.set(0, 0, 0); } else { s.v.y *= -.3; s.v.x *= .5; s.v.z *= .5; } }
      if (s.p.y < -2) s.live = 0;
    }
    _q.setFromEuler(_e.set(s.rx, s.ry, 0)); _s.setScalar(s.live ? s.s : 0); _m.compose(s.p, _q, _s); shards.setMatrixAt(i, _m); any = true;
  }
  if (any) shards.instanceMatrix.needsUpdate = true;
}
function clearShards() { for (let i = 0; i < SHARDS; i++) { SH[i].live = 0; _m.makeScale(0, 0, 0); shards.setMatrixAt(i, _m); } shards.instanceMatrix.needsUpdate = true; }

function makeItem(type, x, y, z, extra) {
  const d = ITEMS[type], im = itemMesh(type);
  const it = Object.assign({type, d, mesh:im.mesh, colors:im.colors, hx:im.size[0] / 2, hy:im.size[1], hz:im.size[2] / 2, p:new T.Vector3(x, y, z), v:new T.Vector3(), spin:new T.Vector3(), rot:new T.Euler(0, rnd(0, Math.PI * 2), 0), sleep:1, alive:1, cid:0, scored:0, moved:0}, extra || {});
  if (it.golden) { it.mesh.material = [VOX.SHINY, VOX.GLOWMAT]; it.mesh.scale.setScalar(1.15); it.colors = [PAL.gold, PAL.sun, 0xffffff]; }
  if (type === 'tele') it.rot.y = 0;
  it.mesh.position.copy(it.p); it.mesh.rotation.copy(it.rot); scene.add(it.mesh); items.push(it); return it;
}
function pickItemType() {
  const tiers = S.cat + 1, t = Math.min(S.cat, Math.floor(Math.pow(Math.random(), .75) * tiers));
  const pool = Object.keys(ITEMS).filter(k => ITEMS[k].t === t && !['libro', 'cojin', 'papel', 'patito', 'vajilla', 'estatua', 'galletero', 'control'].includes(k));
  return pick(pool.length ? pool : ['vaso']);
}
function spawnItems(day) {
  for (const it of items) scene.remove(it.mesh);
  items = [];
  const dd = dayDef(day);
  for (const F of FURNS) for (const s of F.spots) {
    let k = s.k;
    if (k === 'centro') k = pick(S.cat >= 3 ? ['cristal', 'jarron', 'florero'] : S.cat >= 1 ? ['jarron', 'florero', 'fruta', 'velas'] : ['florero', 'fruta', 'velas']);
    else if (k === 'fina') k = S.cat >= 2 ? 'vajilla' : S.cat >= 1 ? 'copa' : 'vaso';
    else if (k === 'abuela' && day < 3) k = 'jarron';
    else if (!k) { if (Math.random() < .12) continue; k = pickItemType(); }
    if (!ITEMS[k]) continue;
    if (ITEMS[k].stack || k === 'plato') { let y = s.y; for (let i = 0; i < 3; i++) { const it = makeItem(k, s.x, y, s.z); it.rot.y = 0; y += it.hy; } continue; }
    makeItem(k, s.x, s.y, s.z);
  }
  if (S.cat >= 4) makeItem('estatua', 10.5, .78, 9.9);
  if ((dd && dd.golden) || R0.perk === 'dorado') { const it = pick(items.filter(i => i.d.fr && i.type !== 'tele')); if (it) { it.golden = 1; it.mesh.material = [VOX.SHINY, VOX.GLOWMAT]; it.colors = [PAL.gold, PAL.sun]; } }
  // mirar hacia el sur
  items.forEach(it => { it.mesh.rotation.copy(it.rot); });
}
function itemGround(it) {
  let g = groundAt(it.p.x, it.p.z, it.p.y + .06, Math.min(it.hx, it.hz) * .5);
  for (const o of items) {
    if (o === it || !o.alive || o.v.lengthSq() > .5) continue;
    const top = o.p.y + o.hy; if (top > it.p.y + .06 || top <= g) continue;
    if (Math.abs(o.p.x - it.p.x) < (o.hx + it.hx) * .6 && Math.abs(o.p.z - it.p.z) < (o.hz + it.hz) * .6) g = top;
  }
  return g;
}

/* ---------- puntos y cadenas ---------- */
const R0 = {}; // estado de la ronda
let chains = {}, chainSeq = 0;
function newChain() { chainSeq++; chains[chainSeq] = {n:0, t:0, best:0}; return chainSeq; }
function mult(it) {
  let m = 1 + .2 * up('garras');
  if (R0.perk === 'iman') m *= 1.15;
  if (R0.perk === 'mantequilla' && it && ['vaso', 'plato', 'taza', 'copa', 'vajilla'].includes(it.type)) m *= 2;
  if (timeNow === 'night') m *= 1.15;
  if (it && it.golden) m *= 5;
  return m;
}
function chainHit(cid, pos) {
  const ch = chains[cid]; if (!ch) return 1;
  ch.n++; ch.t = 2.2;
  if (ch.n >= 2) {
    showChain(ch.n);
    if (ch.n > R0.chainBest) R0.chainBest = ch.n;
  }
  const per = .12 * (1 + .15 * up('cadena')) * (R0.perk === 'domino' ? 2 : 1);
  return Math.min(1 + (ch.n - 1) * per, 3 + up('cadena') * .6 + (R0.perk === 'domino' ? 2 : 0));
}
function score(base, it, cid, pos, label) {
  if (!R0.on) return;
  const cm = cid ? chainHit(cid, pos) : 1;
  const v = Math.round(base * mult(it) * cm);
  R0.dmg += v; R0.broken++;
  floatText('+$' + fmt(v), pos, cm > 1.5 || v > 150);
  if (D.on) daniNoise(pos);
  if (D.on && daniSees()) caught();
  if (it && R0.reto && R0.reto.k === 'item' && R0.reto.id === it.type) R0.retoDone = 1;
  if (it && it.golden) toast(tr('golden'));
}
function breakItem(it, cid) {
  if (!it.alive) return;
  it.alive = 0; scene.remove(it.mesh);
  const vol = it.hx * it.hy * it.hz * 8;
  burst(it.p.clone().add(new T.Vector3(0, it.hy / 2, 0)), it.colors, clamp(Math.round(vol * 9000), 8, 30), 2.2, clamp(Math.cbrt(vol) * .35, .025, .06));
  sfx.crash(vol > .004);
  if (vol > .01) shake(.25);
  score(it.d.v, it, cid || it.cid, it.p.clone().add(new T.Vector3(0, it.hy, 0)));
  if (it.type === 'tele' || it.type === 'pecera') shake(.4);
}
function knock(it, vx, vy, vz, cid) {
  if (!it.alive) return;
  it.v.set(vx, vy, vz); it.sleep = 0; it.cid = cid; it.moved = 1;
  it.spin.set(rnd(-8, 8), rnd(-6, 6), rnd(-8, 8));
}
function itemsTick(dt) {
  for (const it of items) {
    if (!it.alive || it.sleep) continue;
    it.v.y -= 20 * dt;
    const prev = it.p.clone();
    it.p.addScaledVector(it.v, dt);
    // paredes y muebles de lado
    for (const c of COL) {
      if (c.floor || c.y1 <= it.p.y + .03 || c.y0 >= it.p.y + it.hy) continue;
      if (it.p.x + it.hx * .7 > c.x0 && it.p.x - it.hx * .7 < c.x1 && it.p.z + it.hz * .7 > c.z0 && it.p.z - it.hz * .7 < c.z1) {
        const sp = Math.hypot(it.v.x, it.v.z);
        if (it.d.fr && sp > (R0.perk === 'explosivo' ? 2.5 : 5.5)) { breakItem(it); break; }
        if (prev.x + it.hx * .7 <= c.x0 || prev.x - it.hx * .7 >= c.x1) { it.v.x *= -.35; it.p.x = prev.x; } else { it.v.z *= -.35; it.p.z = prev.z; }
      }
    }
    if (!it.alive) continue;
    const g = itemGround(it);
    if (it.p.y <= g) {
      const impact = -it.v.y; it.p.y = g;
      const soft = groundCol(it.p.x, it.p.z, g + .01, Math.min(it.hx, it.hz) * .5);
      const thr = R0.perk === 'explosivo' ? 1.4 : 3.1;
      if (it.d.fr && impact > thr && !(soft && soft.soft)) { breakItem(it); continue; }
      if (!it.d.fr && !it.scored && it.moved && g < .05 && R0.on) { it.scored = 1; score(it.d.v, it, it.cid, it.p.clone()); sfx.thud(); }
      if (impact > 1.5) { it.v.y = impact * .25; it.v.x *= .6; it.v.z *= .6; it.spin.multiplyScalar(.5); }
      else {
        it.v.y = 0; const sp = Math.hypot(it.v.x, it.v.z), f = Math.max(0, sp - 7 * dt);
        if (sp > 0) { it.v.x *= f / sp; it.v.z *= f / sp; }
        it.spin.multiplyScalar(Math.max(0, 1 - dt * 10));
        // asentarse derechito
        it.rot.x = lerp(it.rot.x, Math.round(it.rot.x / (Math.PI / 2)) * Math.PI / 2, dt * 10); it.rot.z = lerp(it.rot.z, Math.round(it.rot.z / (Math.PI / 2)) * Math.PI / 2, dt * 10);
        if (f < .05) { it.v.set(0, 0, 0); it.sleep = 1; }
      }
    }
    it.rot.x += it.spin.x * dt; it.rot.y += it.spin.y * dt; it.rot.z += it.spin.z * dt;
    if (it.p.y < -3) { it.alive = 0; scene.remove(it.mesh); continue; }
    it.mesh.position.copy(it.p); it.mesh.rotation.copy(it.rot);
    // choca con otros objetos: reacción en cadena
    const sp = it.v.length();
    if (sp > 2) for (const o of items) {
      if (o === it || !o.alive || !o.sleep) continue;
      if (Math.abs(o.p.x - it.p.x) < o.hx + it.hx && Math.abs(o.p.z - it.p.z) < o.hz + it.hz && it.p.y < o.p.y + o.hy && it.p.y + it.hy > o.p.y) {
        knock(o, it.v.x * .7 + rnd(-.5, .5), Math.max(1.5, it.v.y * .3 + 2), it.v.z * .7 + rnd(-.5, .5), it.cid);
        it.v.multiplyScalar(.6);
      }
    }
    // golpea a la Aspiradora 3000
    if (B.on && sp > 2.5 && Math.hypot(it.p.x - B.p.x, it.p.z - B.p.z) < .9 && it.p.y < 1.5) { hitBoss(1); if (it.d.fr) breakItem(it); else it.v.multiplyScalar(-.3); }
  }
  // objetos que se quedan sin apoyo
  R0.supT = (R0.supT || 0) - dt;
  if (R0.supT <= 0) {
    R0.supT = .08;
    for (const it of items) if (it.alive && it.sleep && it.p.y > .02) { const g = itemGround(it); if (g < it.p.y - .02) { it.sleep = 0; it.moved = 1; } }
  }
  for (const k in chains) { const ch = chains[k]; if (ch.n > 0) { ch.t -= dt; if (ch.t <= 0) delete chains[k]; } else if ((ch.t -= dt) < -3) delete chains[k]; }
}

/* ---------- muebles que se caen ---------- */
function hitFurn(F, dirx, dirz, cid, power) {
  if (!F.f.topple || F.state !== 'up') return false;
  F.hp -= power || 1; F.wob = .5; sfx.thud();
  if (F.hp > 0) return true;
  // dirección de caída: el eje más cercano
  const ax = Math.abs(dirx) > Math.abs(dirz);
  F.dir = ax ? [Math.sign(dirx), 0] : [0, Math.sign(dirz)];
  const ext = ax ? F.hx : F.hz;
  const E = new T.Vector3(F.cx + F.dir[0] * ext, 0, F.cz + F.dir[1] * ext);
  F.piv.position.copy(E); F.inner.position.set(F.cx - E.x, 0, F.cz - E.z);
  F.axis = new T.Vector3(F.dir[1], 0, -F.dir[0]); F.ang = 0; F.w = .4; F.state = 'fall'; F.cid = cid || newChain();
  for (const c of F.cols) { const i = COL.indexOf(c); if (i >= 0) COL.splice(i, 1); }
  // lo que estaba encima sale volando
  for (const it of items) if (it.alive && Math.abs(it.p.x - F.cx) <= F.hx + .05 && Math.abs(it.p.z - F.cz) <= F.hz + .05 && it.p.y > .05) knock(it, F.dir[0] * rnd(1.5, 3.5), rnd(.5, 2), F.dir[1] * rnd(1.5, 3.5), F.cid);
  if (F.light) F.light.intensity = 0;
  return true;
}
function furnTick(dt) {
  for (const F of FURNS) {
    if (F.wob > 0) { F.wob -= dt; F.inner.rotation.z = Math.sin(F.wob * 40) * F.wob * .08; if (F.wob <= 0) F.inner.rotation.z = 0; }
    if (F.state !== 'fall') continue;
    F.w += dt * 7; F.ang = Math.min(Math.PI / 2 - .04, F.ang + F.w * dt);
    F.piv.quaternion.setFromAxisAngle(F.axis, F.ang);
    if (F.ang >= Math.PI / 2 - .05) {
      F.state = 'down'; sfx.crash(true); sfx.thud(); shake(.6);
      const h = F.f.h, wx = F.dir[0] ? h : F.hx * 2, wz = F.dir[1] ? h : F.hz * 2;
      const ex = F.piv.position.x + F.dir[0] * h / 2, ez = F.piv.position.z + F.dir[1] * h / 2;
      burst(new T.Vector3(ex, .1, ez), [0xe8dccb, 0xd9c9b0, 0xffffff], 14, 1.4, .05);
      for (const it of items) if (it.alive && Math.abs(it.p.x - ex) < wx / 2 + .1 && Math.abs(it.p.z - ez) < wz / 2 + .1 && it.p.y < 1.2) knock(it, F.dir[0] * rnd(2, 4) + rnd(-1, 1), rnd(2, 4), F.dir[1] * rnd(2, 4) + rnd(-1, 1), F.cid);
      for (const O of FURNS) if (O !== F && O.state === 'up' && O.f.topple && Math.abs(O.cx - ex) < wx / 2 + O.hx && Math.abs(O.cz - ez) < wz / 2 + O.hz) { O.hp = 1; hitFurn(O, F.dir[0], F.dir[1], F.cid, 1); }
      if (B.on && Math.abs(B.p.x - ex) < wx / 2 + .6 && Math.abs(B.p.z - ez) < wz / 2 + .6) hitBoss(2);
      score(F.f.topple.v, null, F.cid, new T.Vector3(ex, 1, ez));
      if (R0.on) R0.topples++;
    }
  }
}
function resetFurniture() {
  for (const F of FURNS) {
    F.piv.position.set(F.cx, 0, F.cz); F.inner.position.set(0, 0, 0); F.piv.quaternion.identity(); F.inner.rotation.z = 0;
    if (F.state !== 'up') { for (const c of F.cols) if (!COL.includes(c)) COL.push(c); }
    F.state = 'up'; F.hp = F.f.topple ? F.f.topple.hp : 0; F.wob = 0;
  }
}

/* =================== Michi =================== */
const K = {};
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.key.toLowerCase(); K[k] = 1;
  if (mode !== 'play') { if (k === 'escape' && mode === 'pause') resume(); return; }
  if (k === ' ') { e.preventDefault(); jump(); }
  if (k === 'e' || k === 'j') paw();
  if (k === 'shift') zoomies();
  if (k === 'q' || k === 'k') hairball();
  if (k === 'escape' || k === 'p') pauseGame();
});
addEventListener('keyup', e => { K[e.key.toLowerCase()] = 0; });
addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const jumpV = () => Math.sqrt(2 * 20 * (1.02 + .15 * up('salto')) * (R0.perk === 'resortes' ? 1.35 : 1));
function jump() { if (C.ground && C.stun <= 0) { C.v.y = jumpV(); C.ground = false; sfx.jump(); C.sit = 0; } }
function paw() {
  if (C.pawCd > 0 || C.stun > 0) return; C.paw = .28; C.pawCd = .32; C.sit = 0;
  const fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
  let best = null, bd = 1e9;
  for (const it of items) {
    if (!it.alive) continue; const dx = it.p.x - C.p.x, dz = it.p.z - C.p.z, dy = it.p.y - C.p.y;
    if (dy < -.25 || dy > .55) continue; const d = Math.hypot(dx, dz); if (d > .62) continue;
    const dot = (dx * fx + dz * fz) / (d || 1); if (dot < .2 && d > .2) continue;
    const sc = d - dot * .3; if (sc < bd) { bd = sc; best = it; }
  }
  const cid = newChain();
  if (best) {
    const dx = best.p.x - C.p.x, dz = best.p.z - C.p.z, d = Math.hypot(dx, dz) || 1, pw = 3.2 + up('garras') * .05;
    knock(best, (dx / d * .5 + fx * .5) * pw, 2.2, (dz / d * .5 + fz * .5) * pw, cid); sfx.swipe(); return;
  }
  for (const F of FURNS) if (F.f.topple && F.state === 'up' && Math.abs(C.p.x + fx * .35 - F.cx) < F.hx + .25 && Math.abs(C.p.z + fz * .35 - F.cz) < F.hz + .25 && C.p.y < F.f.h) { hitFurn(F, fx, fz, cid); return; }
  if (B.on && Math.hypot(B.p.x - C.p.x, B.p.z - C.p.z) < 1) { B.flash = .15; sfx.thud(); }
  sfx.swipe();
}
function zoomies() {
  if (!up('zoomies') || C.zoomCd > 0 || C.stun > 0) { if (!up('zoomies')) toast(tr('need_zoom')); return; }
  C.zoom = 2.5 + .5 * up('zoomies'); C.zoomCd = (14 - 1.5 * up('zoomies')) * (R0.perk === 'zoom2' ? .5 : 1); C.zcid = newChain(); sfx.zoom(); toast(tr('zoom_go'));
}
const balls = [];
const ballMesh = (() => { const m = new VOX.Model(); m.ball(0, 0, 0, 2, 2, 2, (x, y, z) => VOX.hash(x, y, z) > .5 ? PAL.orange : PAL.stripe); return VOX.mesh(m, .025, [0, 0, 0]); })();
function hairball() {
  if (!up('bola') || C.ballCd > 0 || C.stun > 0) { if (!up('bola')) toast(tr('need_ball')); return; }
  C.ballCd = 6 - up('bola'); const fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
  const m = new T.Mesh(ballMesh, [VOX.MAT, VOX.GLOWMAT]); m.castShadow = true; scene.add(m);
  balls.push({m, p:new T.Vector3(C.p.x + fx * .3, C.p.y + .3, C.p.z + fz * .3), v:new T.Vector3(fx * 9, 3.2, fz * 9), t:0, cid:newChain()}); sfx.hack();
}
function ballsTick(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i]; b.t += dt; b.v.y -= 14 * dt; b.p.addScaledVector(b.v, dt); b.m.position.copy(b.p); b.m.rotation.x += dt * 10;
    let hit = false;
    for (const it of items) if (it.alive && Math.abs(it.p.x - b.p.x) < it.hx + .07 && Math.abs(it.p.z - b.p.z) < it.hz + .07 && b.p.y > it.p.y - .05 && b.p.y < it.p.y + it.hy + .07) { knock(it, b.v.x * .55, 3, b.v.z * .55, b.cid); hit = true; break; }
    if (!hit) for (const F of FURNS) if (F.f.topple && F.state === 'up' && Math.abs(b.p.x - F.cx) < F.hx && Math.abs(b.p.z - F.cz) < F.hz && b.p.y < F.f.h) { hitFurn(F, b.v.x, b.v.z, b.cid, 2); hit = true; break; }
    if (!hit && B.on && Math.hypot(b.p.x - B.p.x, b.p.z - B.p.z) < .8 && b.p.y < 1.6) { hitBoss(1); hit = true; }
    if (!hit && (b.p.y < groundAt(b.p.x, b.p.z, b.p.y + .1, .03) || pushOut(b.p.clone(), .05, b.p.y, .1, 0) || b.t > 3)) hit = true;
    if (hit) { burst(b.p, [PAL.orange, PAL.stripe], 6, 1, .025); scene.remove(b.m); balls.splice(i, 1); }
  }
}
function catTick(dt) {
  C.pawCd -= dt; C.zoomCd -= dt; C.ballCd -= dt; C.paw -= dt; C.stun -= dt;
  let ix = 0, iz = 0;
  if (K.w || K.arrowup) iz -= 1; if (K.s || K.arrowdown) iz += 1; if (K.a || K.arrowleft) ix -= 1; if (K.d || K.arrowright) ix += 1;
  if (joy.on) { ix = joy.x; iz = joy.y; }
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
  const cy = camYaw, wx = ix * Math.cos(cy) + iz * Math.sin(cy), wz = -ix * Math.sin(cy) + iz * Math.cos(cy);
  let sp = 3.3 * (1 + .09 * up('patas')) * (R0.perk === 'cafe' ? 1.25 : 1);
  if (C.zoom > 0) { C.zoom -= dt; sp *= 2.1; }
  const zoomMove = C.zoom > 0 && il < .1;
  let mx = wx, mz = wz;
  if (zoomMove) { mx = Math.sin(C.yaw); mz = Math.cos(C.yaw); }
  if (C.stun > 0) { mx = 0; mz = 0; }
  const ml = Math.hypot(mx, mz);
  const acc = C.ground ? 18 : 7;
  C.v.x = lerp(C.v.x, mx * sp, clamp(acc * dt, 0, 1)); C.v.z = lerp(C.v.z, mz * sp, clamp(acc * dt, 0, 1));
  if (ml > .1) { C.yaw = lerpAng(C.yaw, Math.atan2(mx, mz), dt * 12); C.sit = 0; } else C.sit += dt;
  C.v.y -= 20 * dt;
  const feet = C.p.y;
  // pasos cortos para no atravesar paredes a toda velocidad
  const stepN = Math.max(1, Math.ceil(Math.hypot(C.v.x, C.v.z) * dt / .06));
  let bump = null;
  for (let i = 0; i < stepN; i++) { C.p.x += C.v.x * dt / stepN; C.p.z += C.v.z * dt / stepN; bump = pushOut(C.p, .16, feet, .32, .14) || bump; }
  if (!bump && C.zoom > 0) for (const c of COL) if (c.f && c.y0 > feet && c.y0 < feet + 1.1 && C.p.x > c.x0 && C.p.x < c.x1 && C.p.z > c.z0 && C.p.z < c.z1) { bump = c; break; }
  // zoomies: chocar contra un mueble lo sacude y tira lo que tiene encima
  if (bump && bump.f && C.zoom > 0 && bump.f.zz !== C.zcid) {
    const F = bump.f; F.zz = C.zcid; F.wob = .5; sfx.thud(); shake(.2);
    for (const it of items) if (it.alive && it.sleep && Math.abs(it.p.x - F.cx) <= F.hx + .05 && Math.abs(it.p.z - F.cz) <= F.hz + .05 && it.p.y > .1) knock(it, C.v.x * .25 + rnd(-1.6, 1.6), rnd(1.2, 2.6), C.v.z * .25 + rnd(-1.6, 1.6), C.zcid);
    if (F.f.topple && F.state === 'up') hitFurn(F, C.v.x, C.v.z, C.zcid, 9);
  }
  C.p.y += C.v.y * dt;
  const g = groundAt(C.p.x, C.p.z, Math.max(C.p.y, feet) + (C.ground ? .14 : .02), .1);
  if (C.p.y <= g) { if (!C.ground && C.v.y < -9) sfx.land(); C.p.y = g; C.v.y = 0; C.ground = true; } else if (C.p.y > g + .02) C.ground = false;
  // techo
  if (C.p.y > HOUSE.wallH - .4) { C.p.y = HOUSE.wallH - .4; C.v.y = Math.min(0, C.v.y); }
  C.p.x = clamp(C.p.x, .2, 19.8); C.p.z = clamp(C.p.z, .2, 12.8);
  // empuja cosas al caminar (¡las tira de la mesa!)
  const hsp = Math.hypot(C.v.x, C.v.z);
  for (const it of items) {
    if (!it.alive) continue; const dx = it.p.x - C.p.x, dz = it.p.z - C.p.z;
    if (it.p.y + it.hy < C.p.y + .02 || it.p.y > C.p.y + .3) continue;
    const r = .17 + Math.max(it.hx, it.hz), d = Math.hypot(dx, dz);
    if (d > r) continue;
    if (C.zoom > 0) { if (!it.zhit) { it.zhit = 1; knock(it, C.v.x * .8 + rnd(-1, 1), rnd(2.5, 4), C.v.z * .8 + rnd(-1, 1), C.zcid); } continue; }
    if (hsp > .5 && it.d.v < 400) { const n = d || 1; const push = Math.min(hsp, 1.6); it.v.x = dx / n * push; it.v.z = dz / n * push; it.sleep = 0; it.moved = 1; if (!it.cid || !chains[it.cid]) it.cid = newChain(); }
  }
  if (C.zoom > 0) {
    for (const F of FURNS) if (F.f.topple && F.state === 'up' && Math.abs(C.p.x - F.cx) < F.hx + .25 && Math.abs(C.p.z - F.cz) < F.hz + .25 && C.p.y < F.f.h) hitFurn(F, C.v.x, C.v.z, C.zcid, 9);
    if (Math.random() < dt * 30) burst(new T.Vector3(C.p.x, C.p.y + .05, C.p.z), [0xffffff, 0xf3ead8], 1, .4, .03);
  } else items.forEach(it => it.zhit = 0);
  // pelea con la Roomba y la Aspiradora
  if (R.on && C.stun <= 0 && C.p.y < .3 && Math.hypot(R.p.x - C.p.x, R.p.z - C.p.z) < .45) scare(R.p, .9);
  // animación
  michi.position.copy(C.p); michi.rotation.y = C.yaw;
  const u = michi.userData; C.walk += hsp * dt * 3.2;
  const sw = C.ground ? Math.sin(C.walk * 2.4) * Math.min(1, hsp / 2) * .7 : .5;
  u.legs[0].rotation.x = sw; u.legs[3].rotation.x = sw; u.legs[1].rotation.x = -sw; u.legs[2].rotation.x = -sw;
  if (!C.ground) { u.legs[0].rotation.x = -.7; u.legs[1].rotation.x = -.7; u.legs[2].rotation.x = .7; u.legs[3].rotation.x = .7; }
  if (C.paw > 0) { const k = Math.sin((1 - C.paw / .28) * Math.PI); u.legs[1].rotation.x = -1.6 * k; u.legs[1].position.y = .125 + .06 * k; } else u.legs[1].position.y = .125;
  const now = performance.now() / 1000;
  u.tail.forEach((t, i) => { t.rotation.x = .35 + (C.zoom > 0 ? -.5 : 0); t.rotation.y = Math.sin(now * (C.zoom > 0 ? 14 : 2.2) - i * .7) * .35; });
  u.tail[0].rotation.x = C.zoom > 0 ? -.3 : .5;
  u.body.position.y = .1 + (C.ground ? Math.abs(Math.sin(C.walk * 2.4)) * .012 * Math.min(1, hsp) : 0);
  u.head.rotation.x = C.sit > 3 ? Math.sin(now * .8) * .08 : 0; u.head.rotation.z = C.stun > 0 ? Math.sin(now * 30) * .15 : 0;
  u.head.position.y = .26 + Math.sin(now * 1.6) * .004;
}
function scare(from, t) {
  const dx = C.p.x - from.x, dz = C.p.z - from.z, d = Math.hypot(dx, dz) || 1;
  C.v.set(dx / d * 5, 5.5, dz / d * 5); C.ground = false; C.stun = t; sfx.meow(); toast(tr('scared'));
}

/* =================== Dani =================== */
const DSEE = 7.5;
function daniGo(path, then) { D.path = path.map(p => new T.Vector3(p[0], 0, p[1])); D.after = then; D.mode = 'walk'; }
function daniEnter(room, stay) {
  D.on = true; dani.visible = true; D.p.set(ENTRY[0][0], 0, ENTRY[0][1]); doorTarget = 1; sfx.door();
  const route = [ENTRY[1]].concat(room ? ROUTES[room] : []);
  daniGo(route, () => { D.mode = 'look'; D.t = stay; D.look = D.yaw; });
  D.room = room;
}
function daniLeave() {
  const route = (D.room ? ROUTES[D.room].slice(0, -1).reverse() : []).concat([ENTRY[1], ENTRY[0]]);
  daniGo(route, () => { D.on = false; dani.visible = false; D.mode = 'out'; doorTarget = 0; sfx.door(); });
}
function daniSees() {
  if (!D.on || D.mode === 'out' || D.blind) return false;
  const dx = C.p.x - D.p.x, dz = C.p.z - D.p.z, d = Math.hypot(dx, dz);
  const range = DSEE * (R0.perk === 'sigilo' ? .6 : 1);
  if (d > range) return false;
  let a = Math.atan2(dx, dz) - D.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
  if (Math.abs(a) > 1 && d > 1.2) return false;
  return sight(D.p.x, D.p.z, C.p.x, C.p.z);
}
function daniNoise(pos) {
  if (D.mode !== 'look' && D.mode !== 'walk') return;
  if (Math.hypot(pos.x - D.p.x, pos.z - D.p.z) > 8) return;
  D.look = Math.atan2(pos.x - D.p.x, pos.z - D.p.z); D.alert = 1.2;
}
function caught() {
  if (R0.caughtCd > 0) return; R0.caughtCd = 3;
  if (up('ojitos') && !R0.forgiven) { R0.forgiven = 1; say(tr('forgive')); sfx.purr(); return; }
  const lost = Math.round(R0.dmg * .3); R0.dmg -= lost; R0.caught++;
  say(tr('caught')); floatText('-$' + fmt(lost), C.p.clone().add(new T.Vector3(0, .6, 0)), true, 1);
  sfx.alert(); shake(.3); C.stun = 1.2; D.scold = 1.5;
}
function daniTick(dt) {
  R0.caughtCd = (R0.caughtCd || 0) - dt;
  if (!D.on) return;
  D.alert = (D.alert || 0) - dt;
  if (D.mode === 'walk') {
    const t = D.path[0];
    if (!t) { D.mode = 'idle'; if (D.after) { const f = D.after; D.after = null; f(); } }
    else {
      const dx = t.x - D.p.x, dz = t.z - D.p.z, d = Math.hypot(dx, dz);
      if (d < .08) D.path.shift();
      else { const s = Math.min(d, D.speed * dt); D.p.x += dx / d * s; D.p.z += dz / d * s; D.yaw = lerpAng(D.yaw, Math.atan2(dx, dz), dt * 8); D.walk += dt * 7; }
    }
  } else if (D.mode === 'look') {
    D.t -= dt; D.walk = 0;
    if (D.alert > 0) D.yaw = lerpAng(D.yaw, D.look, dt * 6);
    else D.yaw += Math.sin(performance.now() / 700) * dt * 1.2;
    if (D.t <= 0 && D.onDone) { const f = D.onDone; D.onDone = null; f(); }
  }
  if (D.scold > 0) D.scold -= dt;
  dani.position.copy(D.p); dani.rotation.y = D.yaw;
  const u = dani.userData, s = Math.sin(D.walk) * .5 * (D.mode === 'walk' ? 1 : 0);
  u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s; u.arms[0].rotation.x = -s * .8; u.arms[1].rotation.x = s * .8;
  if (D.scold > 0) { u.arms[0].rotation.x = -2.6 + Math.sin(performance.now() / 60) * .3; u.arms[1].rotation.z = .3; }
  else u.arms[1].rotation.z = 0;
  // cono de visión visible en el piso
  visCone.visible = D.mode !== 'out' && mode === 'play';
  visCone.position.set(D.p.x, .03, D.p.z); visCone.rotation.y = D.yaw; visCone.material.opacity = (daniSees() ? .3 : .13) * (D.alert > 0 ? 1.4 : 1);
}
const visCone = (() => {
  const sh = new T.Shape(); sh.moveTo(0, 0); for (let a = -1; a <= 1.001; a += .1) sh.lineTo(Math.sin(a) * DSEE, Math.cos(a) * DSEE); sh.lineTo(0, 0);
  const g = new T.ShapeGeometry(sh); g.rotateX(Math.PI / 2); g.scale(1, 1, -1);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({color:0xff5a4e, transparent:true, opacity:.13, depthWrite:false, side:T.DoubleSide})); m.visible = false; m.renderOrder = 3; scene.add(m); return m;
})();

/* =================== Roomba y jefe =================== */
function roombaTick(dt) {
  if (!R.on) return;
  if (!R.tgt || Math.hypot(R.tgt.x - R.p.x, R.tgt.z - R.p.z) < .3 || (R.tt -= dt) < 0) {
    const room = pick(ROOMS.filter(r => r.id !== 'bano'));
    R.tgt = new T.Vector3(rnd(room.r[0] + .6, room.r[1] - .6), 0, rnd(room.r[2] + .6, room.r[3] - .6)); R.tt = 7;
    if (Math.random() < .35 && C.p.y < .3) R.tgt.set(C.p.x, 0, C.p.z);
  }
  const dx = R.tgt.x - R.p.x, dz = R.tgt.z - R.p.z, d = Math.hypot(dx, dz) || 1;
  R.yaw = lerpAng(R.yaw, Math.atan2(dx, dz), dt * 3);
  const before = R.p.clone(); R.p.x += Math.sin(R.yaw) * 1.3 * dt; R.p.z += Math.cos(R.yaw) * 1.3 * dt;
  if (pushOut(R.p, .3, 0, .15, 0)) { R.tgt = null; R.p.copy(before); }
  roomba.position.copy(R.p); roomba.rotation.y = R.yaw;
  // empuja muebles altos y lo que encuentre en el piso
  for (const F of FURNS) if (F.f.topple && F.state === 'up' && Math.abs(R.p.x - F.cx) < F.hx + .32 && Math.abs(R.p.z - F.cz) < F.hz + .32 && Math.random() < dt * .4) hitFurn(F, Math.sin(R.yaw), Math.cos(R.yaw), newChain(), 1);
}
function startBoss() {
  B.on = true; B.hp = 6; B.cool = 0; B.wind = 0; B.lunge = 0; B.next = 3; B.hits = 0; boss.visible = true; B.p.set(10.5, 0, 2.2); boss.scale.setScalar(1);
  toast(tr('boss_in')); setMood('boss');
}
function hitBoss(n) {
  if (!B.on || B.inv > 0) return; B.inv = .6; B.hp -= n; B.flash = .5; sfx.crash(true); shake(.4); burst(B.p.clone().add(new T.Vector3(0, 1, 0)), [PAL.dark, PAL.coral, PAL.sun, PAL.steel], 18, 2.5, .06);
  floatText(tr('boss_hit'), B.p.clone().add(new T.Vector3(0, 1.8, 0)), true);
  if (B.hp <= 0) { B.on = false; boss.visible = false; burst(B.p.clone().add(new T.Vector3(0, .8, 0)), [PAL.dark, PAL.coral, PAL.sun, PAL.steel, 0x2b2d42], 90, 4, .07); shake(1); sfx.crash(true); R0.bossWin = 1; endRound(); }
}
function bossTick(dt) {
  if (!B.on) return;
  B.inv = (B.inv || 0) - dt; B.flash -= dt;
  const dx = C.p.x - B.p.x, dz = C.p.z - B.p.z, d = Math.max(.01, Math.hypot(dx, dz)), tx = dx / d, tz = dz / d, high = C.p.y > .3;
  const spd = 2.4 + (6 - B.hp) * .15; let want = 2.6, mx = 0, mz = 0, shk = 0;
  B.cool = Math.max(0, B.cool - dt);
  if (B.lunge > 0) { B.lunge -= dt; mx = B.ld[0] * spd * 2.3; mz = B.ld[1] * spd * 2.3; if (B.lunge <= 0) B.cool = 1.4; }
  else if (B.wind > 0) { B.wind -= dt; shk = .06; if (B.wind <= 0) { B.lunge = .8; B.ld = [tx, tz]; } }
  else {
    if (B.cool > 0) want = 3.4; else if (high) want = 1.1;
    const err = d - want, k = clamp(err * 1.5, -1, 1); mx = tx * k * spd; mz = tz * k * spd;
    if (!high && B.cool <= 0 && Math.abs(err) < 1) { mx += -tz * spd * .4; mz += tx * spd * .4; }
    B.next -= dt; if (!high && B.cool <= 0 && B.next <= 0 && d < 5) { B.wind = .75; B.next = rnd(2.8, 4.5); sfx.alert(); }
  }
  B.p.x += mx * dt; B.p.z += mz * dt; pushOut(B.p, .45, 0, .8, 0);
  B.p.x = clamp(B.p.x, 7.6, 13.5); B.p.z = clamp(B.p.z, .8, 12.4);
  B.yaw = lerpAng(B.yaw, Math.atan2(tx, tz), dt * (B.lunge > 0 ? 2 : 6));
  boss.position.set(B.p.x + rnd(-1, 1) * shk, 0, B.p.z + rnd(-1, 1) * shk); boss.rotation.y = B.yaw;
  boss.visible = !(B.flash > 0 && Math.floor(B.flash * 20) % 2);
  if (d < .75 && C.p.y < .35 && C.stun <= 0) { scare(B.p, 1); B.cool = 2.2; B.lunge = 0; B.wind = 0; B.hits++; }
  // su succión arrastra objetos del piso
  for (const it of items) if (it.alive && it.sleep && it.p.y < .05 && Math.hypot(it.p.x - B.p.x, it.p.z - B.p.z) < .7) { it.alive = 0; scene.remove(it.mesh); }
}

/* =================== cámara =================== */
let camYaw = 0, camDist = 7.2, camPitch = .92, shakeT = 0;
const camTgt = new T.Vector3(C.p.x, .3, C.p.z);
function shake(t) { shakeT = Math.max(shakeT, t); }
function camTick(dt) {
  const pitch = camPitch, dist = (window.__dist || camDist) * (innerWidth < innerHeight ? 1.05 : 1);
  camTgt.lerp(new T.Vector3(C.p.x, C.p.y * .6 + .3, C.p.z), clamp(dt * 5, 0, 1));
  cam.position.set(camTgt.x + Math.sin(camYaw) * Math.cos(pitch) * dist, camTgt.y + Math.sin(pitch) * dist, camTgt.z + Math.cos(camYaw) * Math.cos(pitch) * dist);
  if (shakeT > 0) { shakeT -= dt; const k = shakeT * .25; cam.position.x += rnd(-k, k); cam.position.y += rnd(-k, k); }
  cam.lookAt(camTgt);
  // paredes que tapan a Michi se bajan
  const cx = Math.sin(camYaw), cz = Math.cos(camYaw);
  for (const w of walls) {
    const ax = w.A[0], az = w.A[1], bx = w.B[0], bz = w.B[1], vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz;
    const t = clamp(((camTgt.x - ax) * vx + (camTgt.z - az) * vz) / l2, 0, 1), px = ax + vx * t, pz = az + vz * t;
    const rx = px - camTgt.x, rz = pz - camTgt.z, f = rx * cx + rz * cz, lat = Math.abs(rx * cz - rz * cx);
    const want = (f > .15 && lat < 4.5) || (f > .15 && f < 9 && lat < 9 && (Math.abs(vx) > .01 ? Math.abs(cz) > .5 : Math.abs(cx) > .5)) ? 1 : 0;
    w.cut = lerp(w.cut, want, clamp(dt * 8, 0, 1));
    const sc = 1 - w.cut * .84; w.vis.scale.y = w.top ? (w.cut > .5 ? 0.001 : 1) : sc; w.vis.visible = !(w.top && w.cut > .5);
  }
}
// arrastrar para girar la cámara
let drag = null;
$('c').addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.clientX < innerWidth * .45) return; drag = {id:e.pointerId, x:e.clientX, yaw:camYaw, moved:0}; });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = 1; camYaw = drag.yaw - dx * .008; });
addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) { if (!drag.moved && e.pointerType === 'mouse' && mode === 'play') paw(); drag = null; } });
addEventListener('wheel', e => { camDist = clamp(camDist + e.deltaY * .004, 5, 13); }, {passive:true});

/* ---------- joystick ---------- */
const joy = {on:false, x:0, y:0, id:null, cx:0, cy:0};
{
  const pad = $('joy'), knob = $('knob');
  pad.addEventListener('pointerdown', e => { joy.on = true; joy.id = e.pointerId; const r = pad.getBoundingClientRect(); joy.cx = r.left + r.width / 2; joy.cy = r.top + r.height / 2; pad.setPointerCapture(e.pointerId); move(e); });
  const move = e => { if (!joy.on || e.pointerId !== joy.id) return; let dx = (e.clientX - joy.cx) / 48, dy = (e.clientY - joy.cy) / 48; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * 36}px,${dy * 36}px)`; };
  pad.addEventListener('pointermove', move);
  const end = e => { if (e.pointerId !== joy.id) return; joy.on = false; joy.x = joy.y = 0; knob.style.transform = ''; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  const bind = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') f(); });
  bind('bPaw', paw); bind('bJump', jump); bind('bZoom', zoomies); bind('bBall', hairball);
}

/* =================== sonido =================== */
let ac = null;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {}); return ac; }
const MOODS = {
  day:{bpm:96, prog:[[48, 0], [45, 1], [41, 0], [43, 0]], scale:[60, 62, 64, 67, 69, 72, 74, 76], lead:'triangle', drums:1, rest:.4},
  night:{bpm:70, prog:[[45, 1], [41, 0], [48, 0], [43, 0]], scale:[57, 60, 62, 64, 67, 69, 72], lead:'sine', drums:0, rest:.55},
  tense:{bpm:132, prog:[[45, 1], [45, 1], [41, 0], [43, 0]], scale:[57, 60, 62, 64, 67, 69], lead:'square', drums:2, rest:.3},
  boss:{bpm:142, prog:[[45, 1], [41, 0], [43, 0], [40, 0]], scale:[57, 59, 60, 64, 65, 69, 71, 72], lead:'square', drums:2, rest:.22},
  hub:{bpm:84, prog:[[41, 0], [45, 1], [43, 0], [48, 0]], scale:[60, 64, 65, 67, 69, 72], lead:'triangle', drums:0, rest:.45}
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const MU = {gain:null, step:0, next:0, timer:null, mood:'hub'};
const hsh = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
function mnote(m, t, dur, type, vol, lp) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = mtof(m);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
  let n = o; if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); n = f; }
  n.connect(g).connect(MU.gain); o.start(t); o.stop(t + dur + .05);
}
function mdrum(k, t) {
  if (k === 'k') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .15); g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g).connect(MU.gain); o.start(t); o.stop(t + .2); return; }
  const len = Math.floor(ac.sampleRate * (k === 's' ? .15 : .04)), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const sr = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  sr.buffer = b; f.type = k === 's' ? 'bandpass' : 'highpass'; f.frequency.value = k === 's' ? 1800 : 7000; g.gain.value = k === 's' ? .07 : .025;
  sr.connect(f).connect(g).connect(MU.gain); sr.start(t);
}
function mstep(i, t) {
  const md = MOODS[MU.mood], e = 60 / md.bpm / 2, bar = Math.floor(i / 8) % 4, b = i % 8, [root, minor] = md.prog[bar];
  const chord = [root, root + (minor ? 3 : 4), root + 7];
  if (b === 0) chord.forEach(n => mnote(n + 12, t, e * 7.5, 'triangle', .02, 1200));
  if (md.drums === 2) mnote(root - 12 + (b % 2 ? 12 : 0), t, e * .9, 'square', .03, 500);
  else if (b === 0 || b === 4 || (b === 6 && md.drums)) mnote(root - 12, t, e * (md.drums ? 2.5 : 6), 'sine', .09);
  const h = hsh((i % 32) + (Math.floor(i / 32) % 2) * 13);
  if (h > md.rest) { const n = b === 0 ? chord[Math.floor(h * 3)] + 12 : md.scale[Math.floor(hsh(i % 32 + 7) * md.scale.length)]; mnote(n, t, e * (md.drums === 2 ? .9 : 1.8), md.lead, md.drums === 2 ? .022 : .042, md.lead === 'square' ? 2200 : 0); }
  if (md.drums) { if (b % 4 === 0) mdrum('k', t); if (md.drums === 2 && b % 4 === 2) mdrum('s', t); if (b % 2 === 1) mdrum('h', t); }
}
function musicTick() { if (!ac || !MU.gain || ac.state !== 'running') return; if (MU.next < ac.currentTime) MU.next = ac.currentTime + .05; while (MU.next < ac.currentTime + .25) { mstep(MU.step, MU.next); MU.next += 60 / MOODS[MU.mood].bpm / 2; MU.step++; } }
function musicStart() { const a = ctx(); if (!a) return; if (!MU.gain) { MU.gain = a.createGain(); MU.gain.connect(a.destination); } MU.gain.gain.value = S.music ? .5 : 0; if (!MU.timer) { MU.next = a.currentTime + .1; MU.timer = setInterval(musicTick, 60); } }
function setMood(m) { if (MU.mood !== m) { MU.mood = m; MU.step = 0; } }
function audio() { const a = ctx(); return S.sfx ? a : null; }
function noise(dur, f, vol, type) {
  const a = audio(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; fl.type = type || 'bandpass'; fl.frequency.value = f; g.gain.value = vol; s.connect(fl).connect(g).connect(a.destination); s.start();
}
function tone(f1, f2, dur, type, vol, delay) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (delay || 0);
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
let lastCrash = 0;
const sfx = {
  crash:big => { const n = performance.now(); if (n - lastCrash < 40) return; lastCrash = n; noise(big ? .55 : .25, rnd(1800, 4200), big ? .45 : .26); if (big) noise(.4, 300, .3, 'lowpass'); tone(rnd(1800, 2600), rnd(900, 1400), .12, 'triangle', .04); },
  thud:() => noise(.18, 200, .35, 'lowpass'),
  meow:() => { tone(650, 1050, .18, 'sawtooth', .07); tone(1000, 480, .28, 'sawtooth', .06, .17); },
  jump:() => tone(300, 600, .12, 'triangle', .07),
  land:() => noise(.08, 400, .15, 'lowpass'),
  swipe:() => noise(.09, 3500, .08, 'highpass'),
  pop:() => tone(500, 950, .1, 'square', .05),
  coin:() => { tone(900, 900, .08, 'square', .05); tone(1350, 1350, .12, 'square', .05, .08); },
  alert:() => tone(500, 300, .3, 'sawtooth', .05),
  purr:() => noise(.6, 120, .3),
  door:() => { tone(220, 180, .15, 'square', .04); noise(.2, 600, .2); },
  zoom:() => { tone(400, 1600, .35, 'sawtooth', .05); },
  hack:() => { tone(200, 120, .2, 'sawtooth', .07); noise(.15, 900, .2); },
  chain:n => tone(500 + n * 80, 700 + n * 120, .15, 'square', .04),
  keys:() => { for (let i = 0; i < 4; i++) tone(2400 + i * 300, 2200, .06, 'triangle', .04, i * .07); },
  thunder:() => { noise(1.6, 120, .6, 'lowpass'); noise(.5, 800, .2); },
  star:i => tone(700 + i * 200, 1400 + i * 300, .25, 'triangle', .07),
  win:() => [0, 4, 7, 12].forEach((n, i) => tone(mtof(72 + n), mtof(72 + n), .3, 'triangle', .07, i * .12))
};

/* =================== interfaz =================== */
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }
function say(t, who) { const e = $('say'); e.innerHTML = `<b>${who || tr('dani')}</b>`; e.appendChild(document.createTextNode(t)); e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 3000); }
function floatText(text, pos, big, bad) {
  const v = pos.clone().project(cam); if (v.z > 1) return;
  const d = document.createElement('div'); d.className = 'fl' + (big ? ' big' : '') + (bad ? ' bad' : ''); d.textContent = text;
  d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((-v.y + 1) / 2 * innerHeight) + 'px';
  $('fx').appendChild(d); setTimeout(() => d.remove(), 1100);
}
function showChain(n) {
  const e = $('chain'); e.innerHTML = `<small>${tr('chain')}</small>x${n}`; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop');
  clearTimeout(showChain.t); showChain.t = setTimeout(() => e.classList.remove('pop'), 1500); sfx.chain(n);
  if (n >= 5) shake(.15);
}
let mode = 'title';
function setMode(m) {
  mode = m;
  document.body.dataset.mode = m;
}
function hud(dt) {
  if (mode !== 'play') return;
  $('dmg').textContent = '$' + fmt(R0.dmg);
  const t = Math.max(0, Math.ceil(R0.left)); $('time').textContent = R0.boss ? tr('boss_hp', {n:Math.max(0, B.hp)}) : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('timer').classList.toggle('warn', !R0.boss && R0.left < 10 && R0.left > 0);
  const st = R0.def.st; let s = 0; if (!R0.boss) for (const x of st) if (R0.dmg >= x) s++;
  $('hstars').innerHTML = R0.boss ? '' : [0, 1, 2].map(i => `<i class="${i < s ? 'on' : ''}"></i>`).join('');
  $('goal').textContent = R0.boss ? tr('boss_goal') : (s < 3 ? tr('next_star', {n:'$' + fmt(st[s])}) : tr('all_stars'));
  $('reto').textContent = R0.reto ? (R0.retoDone ? '✓ ' : '') + retoText(R0.reto) : '';
  $('reto').classList.toggle('done', !!R0.retoDone);
  const cd = (id, v, m, lock) => { const b = $(id); b.style.setProperty('--cd', lock ? 1 : clamp(v / m, 0, 1)); b.classList.toggle('lock', !!lock); };
  cd('bZoom', C.zoomCd, 14, !up('zoomies')); cd('bBall', C.ballCd, 6, !up('bola'));
  if (savedFlash > 0) savedFlash -= dt; $('saved').classList.toggle('on', savedFlash > 0);
}
function retoText(r) {
  if (r.k === 'break') return tr('reto_break', {n:r.n, c:Math.min(R0.broken || 0, r.n)});
  if (r.k === 'chain') return tr('reto_chain', {n:r.n});
  if (r.k === 'item') return tr('reto_item_' + r.id);
  return tr('reto_nocatch');
}

/* =================== rondas =================== */
function startRound(day, perk) {
  const def = dayDef(day);
  Object.keys(R0).forEach(k => delete R0[k]);
  Object.assign(R0, {on:false, day, def, perk, dmg:0, broken:0, chainBest:0, caught:0, topples:0, left:def.T + 8 * up('tiempo') + (perk === 'hora' ? 15 : 0), reto:def.reto ? Object.assign({}, def.reto) : null, retoDone:0, boss:!!def.boss, events:[], phase:'intro', t:0});
  chains = {}; resetFurniture(); spawnItems(day); clearShards();
  balls.forEach(b => scene.remove(b.m)); balls.length = 0;
  C.p.set(CAT_BED[0], 0, CAT_BED[1]); C.v.set(0, 0, 0); C.yaw = Math.PI; C.zoom = 0; C.zoomCd = 0; C.ballCd = 0; C.stun = 0; camYaw = 0; camTgt.set(C.p.x, .3, C.p.z);
  setTime(def.night ? 'night' : (day % 2 === 0 ? 'gold' : 'day'));
  R.on = !!def.roomba && !def.boss; roomba.visible = R.on; R.p.set(16.5, 0, 9.5); R.tgt = null;
  B.on = false; boss.visible = false;
  D.blind = 0;
  if (def.visit) R0.events.push({t:rnd(.35, .6) * R0.left, k:'visit'});
  if (def.storm) for (let t = 6; t < R0.left - 4; t += rnd(7, 12)) R0.events.push({t, k:'storm'});
  setMode('play'); applyLang();
  $('hdayn').textContent = tr('day_n', {n:day}); $('hdayt').textContent = dayTitle(day);
  if (def.boss) { R0.phase = 'play'; R0.on = true; startBoss(); say(tr('boss_say'), tr('boss_name')); D.on = false; dani.visible = false; }
  else { daniEnter(null, 0); D.p.set(ENTRY[1][0], 0, ENTRY[1][1]); D.path = []; D.mode = 'look'; D.t = 2.6; D.yaw = Math.PI; D.onDone = () => { daniLeave(); }; say(tr('bye_' + Math.min(day, 7))); setMood(def.night ? 'night' : 'day'); }
  const hint = tr('hint_' + day); if (day <= 7 && hint !== 'hint_' + day) setTimeout(() => { if (mode === 'play') toast(hint); }, 3200);
  musicStart();
}
function dayTitle(n) { return n <= 7 ? tr('dt_' + n) : tr('dt_extra'); }
function roundTick(dt) {
  if (mode !== 'play') return;
  R0.t += dt;
  if (R0.phase === 'intro') { if (!D.on || D.mode === 'out' || (D.mode === 'walk' && D.path.length <= 1 && D.p.z > 12.5)) { R0.phase = 'play'; R0.on = true; toast(tr('go')); } return; }
  if (R0.boss) { if (R0.t > R0.def.T && B.on) { B.on = false; boss.visible = false; endRound(); } return; }
  if (R0.phase === 'play') {
    R0.left -= dt;
    for (const ev of R0.events) if (!ev.done && R0.def.T + 8 * up('tiempo') - R0.left > ev.t) { ev.done = 1; runEvent(ev.k); }
    if (R0.left < 10 && !R0.keys) { R0.keys = 1; sfx.keys(); toast(tr('keys')); setMood('tense'); }
    if (R0.left <= 0) { R0.phase = 'return'; R0.on = false; R0.left = 0; daniEnter('comedor', 99); D.speed = 2.4; say(tr('home')); }
  } else if (R0.phase === 'return') {
    if (D.mode === 'look') { R0.phase = 'done'; setTimeout(endRound, 900); }
  }
  if (R0.storm > 0) { R0.storm -= dt; if (finalPass) finalPass.uniforms.flash.value = Math.max(0, R0.storm - .35) * 1.6; else renderer.toneMappingExposure = .95 + Math.max(0, R0.storm - .35) * 4; }
  if (R0.dark > 0) { R0.dark -= dt; if (R0.dark <= 0) { lampLights.forEach(l => l.intensity = l.userData.base * TIMES[timeNow].lamps); toast(tr('light_back')); } }
}
function runEvent(k) {
  if (k === 'visit' && R0.phase === 'play' && !D.on) {
    const room = pick(Object.keys(ROUTES)); daniEnter(room, R0.perk === 'sigilo' ? 3 : 5.5); D.speed = 2.2; D.onDone = daniLeave; sfx.keys(); toast(tr('visit')); say(tr('forgot'));
  }
  if (k === 'storm') {
    R0.storm = .7; setTimeout(() => sfx.thunder(), 250);
    if (Math.random() < .5) { R0.dark = 5; lampLights.forEach(l => l.intensity = 0); toast(tr('blackout')); }
  }
}
function stars() {
  if (R0.boss) return R0.bossWin ? 1 + (R0.t < 150 ? 1 : 0) + (B.hits <= 2 ? 1 : 0) : 0;
  let s = 0; for (const x of R0.def.st) if (R0.dmg >= x) s++; return s;
}
function endRound() {
  if (mode !== 'play') return;
  R0.on = false;
  if (R0.reto && R0.reto.k === 'nocatch' && R0.caught === 0 && R0.events.some(e => e.k === 'visit' && e.done)) R0.retoDone = 1;
  if (R0.reto && R0.reto.k === 'chain' && R0.chainBest >= R0.reto.n) R0.retoDone = 1;
  if (R0.reto && R0.reto.k === 'break' && R0.broken >= R0.reto.n) R0.retoDone = 1;
  const st = stars(), bonus = R0.retoDone ? Math.round(R0.dmg * .5) : 0, earned = R0.dmg + bonus;
  const prev = S.stars[R0.day] || 0;
  S.stars[R0.day] = Math.max(prev, st); S.bank += earned; S.total += earned; S.rounds++; S.broken += R0.broken; S.chainBest = Math.max(S.chainBest, R0.chainBest);
  S.best[R0.day] = Math.max(S.best[R0.day] || 0, R0.dmg);
  if (st > 0 && R0.day === S.maxDay) { S.maxDay++; S.day = S.maxDay; }
  if (R0.boss && R0.bossWin) S.bossDone = true;
  save(true);
  showResults(st, bonus, earned, prev);
}
function showResults(st, bonus, earned, prev) {
  setMode('results'); setMood('hub');
  D.on = false; dani.visible = false; visCone.visible = false; R.on = false; roomba.visible = false; B.on = false; boss.visible = false;
  const r = R0, line = r.boss ? (r.bossWin ? tr('boss_win_line') : tr('boss_lose_line')) : tr('react_' + st);
  $('res').innerHTML = `
    <div class="rhead"><span>${tr('day_n', {n:r.day})} · ${dayTitle(r.day)}</span><b>${r.boss ? (r.bossWin ? tr('boss_win') : tr('boss_lose')) : tr('res_title')}</b></div>
    <div class="rstars">${[0, 1, 2].map(i => `<i class="${i < st ? 'on' : ''}" style="animation-delay:${.25 + i * .25}s"></i>`).join('')}</div>
    <div class="rbig"><small>${tr('res_dmg')}</small>$${fmt(r.dmg)}</div>
    <div class="rgrid">
      <div><b>${r.broken}</b><span>${tr('res_broken')}</span></div>
      <div><b>x${r.chainBest || 1}</b><span>${tr('res_chain')}</span></div>
      <div><b>${r.topples}</b><span>${tr('res_topples')}</span></div>
      <div><b>${r.caught}</b><span>${tr('res_caught')}</span></div>
    </div>
    ${r.reto ? `<div class="rreto ${r.retoDone ? 'ok' : ''}">${r.retoDone ? tr('reto_ok', {n:'$' + fmt(bonus)}) : tr('reto_no')}: ${retoText(r.reto)}</div>` : ''}
    <p class="rdani"><b>${tr('dani')}</b>${line}</p>
    ${r.boss && r.bossWin ? `<p class="rteaser">${tr('teaser')}</p>` : ''}
    <div class="rearn">${tr('res_earn', {n:'$' + fmt(earned)})}</div>
    <div class="row"><button class="btn ghost" id="rRetry">${tr('retry')}</button><button class="btn" id="rNext">${st > 0 ? tr('continue') : tr('to_hub')}</button></div>
    <small class="tag">${tr('share_tag')}</small>`;
  $('rRetry').onclick = () => openPerks(r.day);
  $('rNext').onclick = () => openHub();
  for (let i = 0; i < st; i++) setTimeout(() => sfx.star(i), 300 + i * 250);
  if (st === 3) setTimeout(() => sfx.win(), 1100);
}

/* =================== entre días: tienda =================== */
let hubTab = 'up';
function openHub() {
  setMode('hub'); setMood('hub'); renderHub();
  // escena tranquila de fondo: Michi en su camita
  C.p.set(CAT_BED[0], 0, CAT_BED[1]); C.v.set(0, 0, 0); C.sit = 5;
}
function renderHub() {
  const nd = S.day, def = dayDef(nd);
  let h = `<div class="hhead"><div><small>${tr('bank')}</small><b>$${fmt(S.bank)}</b></div><button class="btn" id="hPlay">${tr('play_day', {n:nd})}</button></div>
  <div class="hday"><b>${tr('day_n', {n:nd})} · ${dayTitle(nd)}</b><span>${tr('dd_' + Math.min(nd, 8))}</span></div>
  <div class="tabs">${['up', 'cat', 'days', 'opt'].map(t => `<button data-tab="${t}" class="${hubTab === t ? 'on' : ''}">${tr('tab_' + t)}</button>`).join('')}</div><div class="tabbody">`;
  if (hubTab === 'up') {
    h += UPS.map(u => {
      const l = up(u.id), max = l >= u.max, c = Math.round(u.c(l)), ok = S.bank >= c;
      return `<div class="card"><div><b>${tr('up_' + u.id)} <em>${tr('lvl', {n:l, m:u.max})}</em></b><span>${tr('upd_' + u.id)}</span></div><button class="buy" data-up="${u.id}" ${max || !ok ? 'disabled' : ''}>${max ? tr('max') : '$' + fmt(c)}</button></div>`;
    }).join('');
  } else if (hubTab === 'cat') {
    h += `<p class="note">${tr('cat_note')}</p>` + CAT_COST.map((c, i) => {
      const have = S.cat > i, next = S.cat === i, ok = S.bank >= c;
      const names = Object.keys(ITEMS).filter(k => ITEMS[k].t === i + 1).map(k => tr('it_' + k)).join(', ');
      return `<div class="card ${have ? 'have' : ''}"><div><b>${tr('cat_' + (i + 1))}</b><span>${names}</span></div><button class="buy" data-cat="${i}" ${have || !next || !ok ? 'disabled' : ''}>${have ? '✓' : '$' + fmt(c)}</button></div>`;
    }).join('');
  } else if (hubTab === 'days') {
    const n = Math.max(S.maxDay, 1);
    for (let d = 1; d <= n; d++) h += `<div class="card day ${d === S.day ? 'sel' : ''}" data-day="${d}"><div><b>${tr('day_n', {n:d})} · ${dayTitle(d)}</b><span>${S.best[d] ? tr('best', {n:'$' + fmt(S.best[d])}) : tr('new')}</span></div><div class="mini">${[0, 1, 2].map(i => `<i class="${i < (S.stars[d] || 0) ? 'on' : ''}"></i>`).join('')}</div></div>`;
  } else {
    h += optionsHTML();
  }
  h += '</div>';
  $('hub').innerHTML = h;
  $('hPlay').onclick = () => openPerks(S.day);
  $('hub').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { hubTab = b.dataset.tab; renderHub(); });
  $('hub').querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const u = UPS.find(x => x.id === b.dataset.up), c = Math.round(u.c(up(u.id))); if (S.bank >= c && up(u.id) < u.max) { S.bank -= c; S.up[u.id] = up(u.id) + 1; sfx.coin(); save(true); renderHub(); } });
  $('hub').querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const i = +b.dataset.cat, c = CAT_COST[i]; if (S.bank >= c && S.cat === i) { S.bank -= c; S.cat++; sfx.coin(); save(true); toast(tr('cat_bought')); renderHub(); } });
  $('hub').querySelectorAll('[data-day]').forEach(b => b.onclick = () => { S.day = +b.dataset.day; save(); renderHub(); });
  bindOptions($('hub'));
}
function optionsHTML() {
  return `<div class="card"><div><b>${tr('o_lang')}</b></div><button class="buy" data-o="lang">${lang === 'es' ? 'English' : 'Español'}</button></div>
  <div class="card"><div><b>${tr('o_music')}</b></div><button class="buy" data-o="music">${tr(S.music ? 'on' : 'off')}</button></div>
  <div class="card"><div><b>${tr('o_sfx')}</b></div><button class="buy" data-o="sfx">${tr(S.sfx ? 'on' : 'off')}</button></div>
  <div class="card"><div><b>${tr('o_gfx')}</b><span>${tr('o_gfx_d')}</span></div><button class="buy" data-o="gfx">${tr(quality === 'high' ? 'gfx_high' : 'gfx_low')}</button></div>
  <div class="card col"><div><b>${tr('o_code')}</b><span>${tr('o_code_d')}</span></div><textarea id="code" rows="2" spellcheck="false"></textarea><div class="row"><button class="buy" data-o="copy">${tr('copy')}</button><button class="buy" data-o="paste">${tr('load_code')}</button></div></div>
  <div class="card"><div><b>${tr('o_reset')}</b></div><button class="buy danger" data-o="reset">${tr('reset')}</button></div>`;
}
function bindOptions(root) {
  root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    const o = b.dataset.o;
    if (o === 'lang') { lang = lang === 'es' ? 'en' : 'es'; S.lang = lang; applyLang(); }
    if (o === 'music') { S.music = !S.music; if (MU.gain) MU.gain.gain.value = S.music ? .5 : 0; musicStart(); }
    if (o === 'sfx') S.sfx = !S.sfx;
    if (o === 'gfx') { quality = quality === 'high' ? 'low' : 'high'; S.q = quality; setupQuality(); setTime(timeNow); }
    if (o === 'copy') { const t = root.querySelector('#code'); t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast(tr('copied')), () => {}); } catch (e) {} return; }
    if (o === 'paste') { const t = root.querySelector('#code'); try { const d = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (typeof d.bank !== 'number') throw 0; S = Object.assign(fresh(), d); lang = S.lang || lang; save(true); toast(tr('code_ok')); } catch (e) { toast(tr('code_bad')); return; } }
    if (o === 'reset') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = tr('sure'); return; } const keep = {lang:S.lang, music:S.music, sfx:S.sfx, q:S.q}; S = Object.assign(fresh(), keep); save(); }
    save(); if (mode === 'hub') renderHub(); else if (mode === 'pause') renderPause(); else if (mode === 'title') renderTitle();
  });
}
function openPerks(day) {
  setMode('perks');
  const pool = PERKS.filter(p => (p !== 'zoom2' || up('zoomies')) && (p !== 'sigilo' || dayDef(day).visit));
  const three = []; while (three.length < 3 && pool.length) three.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  $('perks').innerHTML = `<b class="ptitle">${tr('perk_title')}</b><span class="psub">${tr('perk_sub')}</span><div class="pgrid">${three.map(p => `<button class="perk" data-p="${p}"><b>${tr('pk_' + p)}</b><span>${tr('pkd_' + p)}</span></button>`).join('')}</div>`;
  $('perks').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { sfx.pop(); startRound(day, b.dataset.p); });
}
function pauseGame() { if (mode !== 'play') return; setMode('pause'); renderPause(); }
function renderPause() {
  $('pause').innerHTML = `<b class="ptitle">${tr('paused')}</b><div class="tabbody">${optionsHTML()}</div><div class="row"><button class="btn ghost" id="pQuit">${tr('quit_round')}</button><button class="btn" id="pRes">${tr('resume')}</button></div>`;
  $('pRes').onclick = resume; $('pQuit').onclick = () => { R0.on = false; D.on = false; dani.visible = false; R.on = false; roomba.visible = false; B.on = false; boss.visible = false; visCone.visible = false; openHub(); };
  bindOptions($('pause'));
}
function resume() { setMode('play'); applyLang(); }
$('bPause').onclick = pauseGame;
function renderTitle() {
  $('title').innerHTML = `<h1>${tr('title_h')}</h1><p>${tr('title_sub')}</p>
  <div class="row">${S.rounds ? `<button class="btn" id="tCont">${tr('continue_game')}</button>` : `<button class="btn" id="tNew">${tr('play')}</button>`}<button class="btn ghost" id="tLang">${lang === 'es' ? 'English' : 'Español'}</button></div>
  <small>${isTouch ? tr('ctrl_touch') : tr('ctrl_keys')}</small>`;
  const go = () => { ctx(); musicStart(); if (S.rounds) openHub(); else { S.started = true; startRound(1, null); } };
  if ($('tCont')) $('tCont').onclick = go; if ($('tNew')) $('tNew').onclick = go;
  $('tLang').onclick = () => { lang = lang === 'es' ? 'en' : 'es'; S.lang = lang; save(); applyLang(); renderTitle(); };
}

/* =================== bucle =================== */
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (mode === 'play') {
    catTick(dt); itemsTick(dt); furnTick(dt); ballsTick(dt); daniTick(dt); roombaTick(dt); bossTick(dt); roundTick(dt);
  } else {
    // en menús: Michi descansa en su camita
    michi.position.copy(C.p); const u = michi.userData; u.tail.forEach((tl, i) => { tl.rotation.y = Math.sin(t * 1.5 - i * .7) * .3; tl.rotation.x = .4; }); u.legs.forEach(l => l.rotation.x = 0);
    if (mode === 'title' || mode === 'hub' || mode === 'perks' || mode === 'results') { camYaw += dt * .05; }
    furnTick(dt); itemsTick(dt); daniTick(dt);
  }
  shardTick(dt);
  doorOpen = lerp(doorOpen, doorTarget, clamp(dt * 5, 0, 1)); door.rotation.y = -doorOpen * 1.6;
  if (dust) { const a = dust.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + Math.sin(t * .5 + i) * .0015; a.setY(i, y); a.setX(i, a.getX(i) + Math.cos(t * .3 + i * 1.7) * .001); } a.needsUpdate = true; }
  camTick(dt); hud(dt);
  if (composer) composer.render(); else renderer.render(scene, cam);
}

/* =================== arranque =================== */
buildWalls(); wallCasters(); buildFloors(); buildShafts(); placeFurniture();
doorCol = null;
setupQuality(); setTime('gold');
spawnItems(1);
applyLang(); renderTitle(); setMode('title');
camYaw = .5;
requestAnimationFrame(loop);
window.__g = {renderer, scene, S:() => S, C, D, R, B, R0, items:() => items, FURNS, COL, startRound, endRound, openHub, setMode, get mode() { return mode; }, hitFurn, knock, newChain, paw, zoomies, camTick, setTime, set camYaw(v) { camYaw = v; }, set camPitch(v) { camPitch = v; }};
}
