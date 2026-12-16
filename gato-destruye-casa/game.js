{
'use strict';
const $ = id => document.getElementById(id);
const T = window.THREE;
if (!T) { document.querySelector('#title p').textContent = 'No se pudo cargar el 3D. Recarga la página. · The 3D could not load. Reload the page.'; throw new Error('three'); }
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const U = ['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No'];
const LANGS = window.GDC_LANG;
const KEY = 'gdc-v2';
const fresh = () => ({chaos:0, all:0, q:0, qp:0, up:{}, band:{}, socks:[], hats:['none'], hat:'none', broken:0, unseen:0, caught:0, cuddles:0, doors:[], night:false, done:false, mouse:false, last:Date.now(), started:false, lang:null, music:true, sfx:true, photos:0});
let S = fresh();
try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {}
function save(show) { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); if (show) { const e = document.getElementById('saved'); if (e) { e.classList.add('on'); clearTimeout(save.t); save.t = setTimeout(() => e.classList.remove('on'), 1400); } } } catch (e) {} }
const saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const lv = id => S.up[id] || 0;
let lang = S.lang || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');
const L = () => LANGS[lang];
function tr(k, v) { let s = L()[k]; if (s == null) s = LANGS.es[k]; if (s == null) return k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
const dec = s => lang === 'es' ? s.replace('.', ',') : s;
function fmt(n) {
  if (n < 1000) return n < 10 ? dec(String(Math.floor(n * 10) / 10)) : String(Math.floor(n));
  let i = -1; while (n >= 1000 && i < U.length - 1) { n /= 1000; i++; }
  return dec(n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : n.toFixed(0)) + ' ' + U[i];
}

/* =================== datos del juego =================== */
const JUMPS = [1.05, 1.55, 2.1, 2.6];
const UPS = [
  {id:'jump', h:l => dec(JUMPS[Math.min(l + 1, 3)].toFixed(1)), cost:l => [60, 900, 9000][l], max:3},
  {id:'claw', cost:l => Math.ceil(40 * Math.pow(1.6, l))},
  {id:'combo', cost:l => Math.ceil(120 * Math.pow(2, l)), max:6},
  {id:'quiet', cost:l => Math.ceil(80 * Math.pow(2.1, l)), max:5},
  {id:'speed', cost:l => Math.ceil(100 * Math.pow(2, l)), max:5},
  {id:'purr', cost:l => Math.ceil(150 * Math.pow(2.2, l)), max:5},
  {id:'dash', cost:() => 1500, max:1}
];
const BAND = [
  {id:'mouse', b:100, cps:.6}, {id:'kitten', b:1100, cps:4}, {id:'pigeon', b:9000, cps:22},
  {id:'raccoon', b:7e4, cps:120}, {id:'ghost', b:6e5, cps:700}, {id:'roomba', b:6e6, cps:4500}
];
const bandCost = b => Math.ceil(b.b * Math.pow(1.17, S.band[b.id] || 0));
const HATS = [
  {id:'none', ok:() => true}, {id:'party', ok:() => S.broken >= 25}, {id:'chef', ok:() => S.broken >= 100},
  {id:'crown', ok:() => S.socks.length >= 5}, {id:'cowboy', ok:() => S.all >= 25000}, {id:'space', ok:() => S.done}
];
// dificultad: sube con cada misión (y con cada capítulo cuando existan)
const diff = () => 1 + Math.min(S.q, 9) * .08;

/* =================== render base =================== */
const MOBILE = matchMedia('(pointer:coarse)').matches;
const canvas = $('c');
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.75 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
const DAYBG = new T.Color(0x0f3d3e), NIGHTBG = new T.Color(0x0a1026);
scene.background = DAYBG.clone();
const cam = new T.PerspectiveCamera(45, 1, .1, 120);
const hemi = new T.HemisphereLight(0xfff3e6, 0x9a8676, .9); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff4e0, .65);
sun.castShadow = true; sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, {left:-12, right:12, top:12, bottom:-12, near:1, far:40});
scene.add(sun); scene.add(sun.target);
const lamp = new T.PointLight(0xffb45a, 0, 4.5, 2); lamp.position.set(13.5, 1.4, 3.5); scene.add(lamp);

// sombreado suave: degradado de 5 tonos con filtro lineal (toon pero sin cortes duros)
const grad = new T.DataTexture(new Uint8Array([120, 160, 200, 232, 255]), 5, 1, T.LuminanceFormat);
grad.minFilter = grad.magFilter = T.LinearFilter; grad.needsUpdate = true;
const mc = {};
function TM(c, o) { const k = c + (o ? JSON.stringify(o) : ''); return mc[k] || (mc[k] = new T.MeshToonMaterial(Object.assign({color:c, gradientMap:grad}, o || {}))); }
const OUTLINE = new T.MeshBasicMaterial({color:0x4a2c1c, side:T.BackSide});
function mk(geo, mat, x, y, z, parent, noShadow) {
  const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0);
  if (!noShadow) { m.castShadow = true; m.receiveShadow = true; }
  if (parent) parent.add(m); return m;
}
function outline(m, s) { const o = new T.Mesh(m.geometry, OUTLINE); o.scale.setScalar(s || 1.05); m.add(o); return m; }
const SPH = new T.SphereGeometry(1, 24, 18), BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 20);
function box(w, h, d, x, y, z, c, parent) { const m = mk(BOX, typeof c === 'number' ? TM(c) : c, x, y + h / 2, z, parent || scene); m.scale.set(w, h, d); return m; }
function ball(sx, sy, sz, x, y, z, mat, parent) { const m = mk(SPH, mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; }

/* =================== la casa =================== */
const ROOMS = {
  cocina:{n:'Cocina', x0:-10, x1:-2, z0:-6, z1:4, wall:0xffd56b, floor:'check'},
  sala:{n:'Sala', x0:-2, x1:8, z0:-6, z1:4, wall:0xff9fb2, floor:'wood'},
  pasillo:{n:'Pasillo', x0:8, x1:11, z0:-6, z1:4, wall:0xa9d6cc, floor:'wood2'},
  oficina:{n:'Oficina', x0:11, x1:18, z0:-6, z1:-1, wall:0xb8e0d2, floor:'carpet'},
  dormitorio:{n:'Dormitorio', x0:11, x1:18, z0:-1, z1:4, wall:0x9ad1ff, floor:'carpet2'}
};
function roomAt(x, z) { return x < -2 ? 'cocina' : x < 8 ? 'sala' : x < 11 ? 'pasillo' : z < -1 ? 'oficina' : 'dormitorio'; }
function floorTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (kind === 'check') { g.fillStyle = '#eef7f1'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2f8f83'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }
  else if (kind.startsWith('wood')) { g.fillStyle = kind === 'wood' ? '#d99a5b' : '#c98a52'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 3; for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } for (let i = 0; i < 4; i++) { const x = (i * 47) % 128, y = i * 32; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } }
  else { g.fillStyle = kind === 'carpet' ? '#6fb7a8' : '#f2b8c6'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 300; i++) g.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
for (const id in ROOMS) {
  const r = ROOMS[id], w = r.x1 - r.x0, d = r.z1 - r.z0, t = floorTex(r.floor);
  t.repeat.set(w / (r.floor === 'check' ? 1.6 : 2.4), d / (r.floor === 'check' ? 1.6 : 2.4));
  const f = mk(new T.PlaneGeometry(w, d), new T.MeshToonMaterial({map:t, gradientMap:grad}), (r.x0 + r.x1) / 2, 0, (r.z0 + r.z1) / 2, scene);
  f.rotation.x = -Math.PI / 2; f.castShadow = false;
}
const ground = mk(new T.PlaneGeometry(80, 60), TM(0x16524f), 4, -.02, 0, scene); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;

// colisionadores: {x0,x1,z0,z1,y0,y1, wall, forbid, door}
const COL = [];
const WALLH = 2.6, WT = .18;
const walls = [];
function wallSeg(x0, z0, x1, z1, color) {
  const horiz = z0 === z1, len = horiz ? x1 - x0 : z1 - z0;
  const g = new T.Group(); g.position.set(horiz ? (x0 + x1) / 2 : x0, 0, horiz ? z0 : (z0 + z1) / 2); scene.add(g);
  const m = mk(BOX, TM(color), 0, WALLH / 2, 0, g); m.scale.set(horiz ? len + WT : WT, WALLH, horiz ? WT : len + WT);
  const cap = mk(BOX, TM(0xfff8e7), 0, WALLH + .03, 0, g); cap.scale.set(horiz ? len + WT : WT + .02, .06, horiz ? WT + .02 : len + WT);
  const base = mk(BOX, TM(0xffffff), 0, .07, 0, g); base.scale.set(horiz ? len + WT + .01 : WT + .04, .14, horiz ? WT + .04 : len + WT + .01);
  walls.push({g, x0, z0, x1, z1, k:1});
  COL.push({x0:Math.min(x0, x1) - WT / 2, x1:Math.max(x0, x1) + WT / 2, z0:Math.min(z0, z1) - WT / 2, z1:Math.max(z0, z1) + WT / 2, y0:0, y1:WALLH, wall:true});
}
wallSeg(-10, -6, 18, -6, 0xffe9a8); wallSeg(-10, 4, 18, 4, 0xffe9a8); wallSeg(-10, -6, -10, 4, 0xffd56b); wallSeg(18, -6, 18, 4, 0x9ad1ff);
wallSeg(-2, -6, -2, -.2, 0xff9fb2); wallSeg(-2, 1, -2, 4, 0xff9fb2);
wallSeg(8, -6, 8, -.6, 0xa9d6cc); wallSeg(8, .6, 8, 4, 0xa9d6cc);
wallSeg(11, -6, 11, -4, 0xb8e0d2); wallSeg(11, -2.8, 11, 1, 0xb8e0d2); wallSeg(11, 2.2, 11, 4, 0x9ad1ff);
wallSeg(11, -1, 18, -1, 0xb8e0d2);
// cuadros y ventanas para dar vida
function pic(x, z, w, h, y, c, ny) { const m = box(ny ? .04 : w, h, ny ? w : .04, x, y, z, c); outline(m, 1.04); }
pic(-6.5, -5.88, 1.6, 1.1, 1.5, 0x9fe3ff); pic(3, -5.88, 1.3, .9, 1.6, 0x2f8f83); pic(9.5, -5.88, .8, 1, 1.5, 0xff5a4e); pic(14.5, 3.88, 1.6, .9, 1.6, 0xffc533); pic(-9.88, 0, 1.4, 1, 1.4, 0x9fe3ff, true);

// puertas
const DOORS = [
  {id:'sala', a:'cocina', b:'sala', x:-2, z:.4, z0:-.2, z1:1},
  {id:'pasillo', a:'sala', b:'pasillo', x:8, z:0, z0:-.6, z1:.6},
  {id:'oficina', a:'pasillo', b:'oficina', x:11, z:-3.4, z0:-4, z1:-2.8},
  {id:'dormitorio', a:'pasillo', b:'dormitorio', x:11, z:1.6, z0:1, z1:2.2}
];
for (const d of DOORS) {
  d.mesh = box(.12, 2.2, d.z1 - d.z0, d.x, 0, d.z, 0xb5793f); outline(d.mesh, 1.03);
  box(.16, .08, .08, d.x, 1.05, d.z1 - .15, 0xffc533, d.mesh.parent);
  d.knob = d.mesh.parent.children[d.mesh.parent.children.length - 1];
  d.col = {x0:d.x - .1, x1:d.x + .1, z0:d.z0, z1:d.z1, y0:0, y1:2.2, door:d};
  COL.push(d.col);
}
function doorOpen(d) { return S.doors.includes(d.id); }

// muebles
const FURN = [];
function plat(x0, x1, z0, z1, y0, y1, o) { const p = Object.assign({x0, x1, z0, z1, y0, y1}, o || {}); COL.push(p); return p; }
function furniture() {
  // cocina
  box(5.8, .9, .8, -6.9, 0, -5.6, 0x2f8f83); box(5.9, .06, .86, -6.9, .9, -5.6, 0xeef7f1);
  for (let x = -9.4; x < -4.2; x += 1) box(.3, .04, .02, x, .55, -5.19, 0xffc533);
  plat(-9.8, -4, -6, -5.17, 0, .96, {forbid:true, name:'encimera'});
  box(.9, 1.9, .8, -3.35, 0, -5.6, 0xeef7f1); box(.04, .5, .04, -3.0, .9, -5.19, 0xb0b0b0); box(.04, .3, .04, -3.0, 1.5, -5.19, 0xb0b0b0);
  plat(-3.8, -2.9, -6, -5.2, 0, 1.9, {forbid:true});
  box(2, .1, .3, -7, 1.55, -5.85, 0xb5793f); plat(-8, -6, -6, -5.7, 1.55, 1.65, {forbid:true});
  box(1.6, .06, 1.6, -6.4, .7, -.7, 0xd99a5b); for (const [x, z] of [[-7.1,-1.4],[-5.7,-1.4],[-7.1,0],[-5.7,0]]) box(.08, .7, .08, x, 0, z, 0xb5793f);
  plat(-7.2, -5.6, -1.5, .1, .7, .76, {forbid:true, table:true});
  for (const z of [-2, .6]) { box(.5, .06, .5, -6.4, .45, z, 0xff5a4e); for (const [dx, dz] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]]) box(.05, .45, .05, -6.4 + dx, 0, z + dz, 0xb5793f); plat(-6.65, -6.15, z - .25, z + .25, .44, .51); }
  const bed = box(.9, .14, .7, -3.4, 0, 2.9, 0xff5a4e); box(.7, .06, .5, -3.4, .14, 2.9, 0xfff8e7);
  box(.36, .1, .36, -4.4, 0, 3.4, 0x2f8f83);
  // sala
  box(3.6, .45, 1.1, 1.8, 0, 3.3, 0x2f8f83); box(3.6, .5, .3, 1.8, .45, 3.75, 0x2a7f75); box(.3, .25, 1.1, .15, .45, 3.3, 0x2a7f75); box(.3, .25, 1.1, 3.45, .45, 3.3, 0x2a7f75);
  for (const x of [.95, 1.8, 2.65]) box(.8, .1, .8, x, .45, 3.2, 0x3aa395);
  plat(0, 3.6, 2.75, 3.6, 0, .55); plat(0, 3.6, 3.6, 3.9, 0, .95);
  box(1.6, .06, .9, 1.8, .38, 1, 0xb5793f); for (const [x, z] of [[1.1,.65],[2.5,.65],[1.1,1.35],[2.5,1.35]]) box(.06, .38, .06, x, 0, z, 0x8a5a2b);
  plat(1, 2.6, .55, 1.45, .38, .44, {table:true});
  const rug = mk(new T.CircleGeometry(1.7, 32), TM(0xffe9a8), 1.8, .01, 1.4, scene); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  box(3, .5, .6, 1.5, 0, -5.65, 0x8a5a2b); plat(0, 3, -5.95, -5.35, 0, .5, {forbid:true});
  box(1.8, 1, .1, 1.5, .55, -5.8, 0x14302f); box(1.66, .86, .02, 1.5, .62, -5.74, 0x2a4a6a); plat(.6, 2.4, -5.9, -5.7, .5, 1.55);
  box(1.8, .1, .3, 5.8, 1.4, -5.85, 0xb5793f); plat(4.9, 6.7, -6, -5.7, 1.4, 1.5, {forbid:true});
  box(1, 2.1, .6, 7.35, 0, -5.65, 0x8a5a2b);
  for (const y of [.3, 1.2]) box(.9, .05, .55, 7.35, y, -5.6, 0xb5793f);
  for (let i = 0; i < 5; i++) box(.1, .3, .3, 6.95 + i * .17, .35, -5.65, pick([0xff5a4e, 0x2f8f83, 0xffc533, 0x3b7dd8]));
  plat(6.85, 7.85, -5.95, -5.35, 0, .35); plat(6.85, 7.85, -5.95, -5.35, 1.15, 1.25); plat(6.85, 7.85, -5.95, -5.35, 2.05, 2.1);
  // pasillo
  box(.6, .8, 1.4, 8.5, 0, 2.7, 0xb5793f); plat(8.2, 8.8, 2, 3.4, 0, .8, {forbid:true});
  // oficina
  box(2.6, .06, 1, 15.25, .74, -5.5, 0xeef7f1); box(.08, .74, .9, 14, 0, -5.5, 0x9aa5b1); box(.08, .74, .9, 16.5, 0, -5.5, 0x9aa5b1);
  plat(13.95, 16.55, -6, -5, .74, .8, {forbid:true, table:true});
  box(.6, .45, .6, 15.2, 0, -4.4, 0x14302f); box(.6, .6, .1, 15.2, .45, -4.1, 0x14302f); plat(14.9, 15.5, -4.7, -4.1, 0, .47);
  box(.8, 2.1, 2.6, 17.55, 0, -2.7, 0x8a5a2b); for (const y of [.35, 1.2]) box(.7, .05, 2.4, 17.5, y, -2.7, 0xb5793f);
  plat(17.15, 17.95, -4, -1.4, 0, .4); plat(17.15, 17.95, -4, -1.4, 1.15, 1.25); plat(17.15, 17.95, -4, -1.4, 2.05, 2.1);
  box(.5, .5, .5, 11.6, 0, -5.5, 0xc0663a); ball(.45, .5, .45, 11.6, .95, -5.5, TM(0x4caf50), scene);
  plat(11.35, 11.85, -5.75, -5.25, 0, .5);
  // dormitorio
  box(3, .45, 2.5, 15.5, 0, 2.7, 0xfff8e7); box(3, .12, 1.7, 15.5, .45, 2.3, 0x3b7dd8); box(1, .15, .5, 15, .45, 3.5, 0xffffff); box(1, .15, .5, 16.1, .45, 3.5, 0xffffff);
  box(3, .7, .12, 15.5, 0, 3.95, 0xb5793f);
  plat(14, 17, 1.45, 3.9, 0, .6); plat(14, 17, 3.85, 4, 0, .7);
  for (const x of [13.5, 17.5]) { box(.7, .6, .6, x, 0, 3.6, 0xb5793f); plat(x - .35, x + .35, 3.3, 3.9, 0, .6, {forbid:true}); }
  box(1.6, 2.1, .7, 12, 0, -.6, 0xd99a5b); box(.02, 1.6, .02, 12, .3, -.24, 0x8a5a2b); plat(11.2, 12.8, -.95, -.25, 0, 2.1);
  box(1.6, 1, .5, 15.8, 0, -.7, 0xffffff); plat(15, 16.6, -.95, -.45, 0, 1, {forbid:true});
  const rug2 = mk(new T.PlaneGeometry(2.4, 1.4), TM(0xffe9a8), 15.5, .01, .6, scene); rug2.rotation.x = -Math.PI / 2; rug2.castShadow = false;
}
furniture();
function groundAt(x, z, feet, r) {
  let g = 0; r = r || 0;
  for (const c of COL) {
    if (c.wall || c.door) continue;
    if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r && c.y1 <= feet + .12 && c.y1 > g) g = c.y1;
  }
  return g;
}
function platUnder(x, z, feet) {
  let best = null;
  for (const c of COL) { if (c.wall || c.door) continue; if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && Math.abs(c.y1 - feet) < .05) best = c; }
  return best;
}
function hiddenUnder(x, z, feet) {
  for (const c of COL) if (c.table && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && c.y0 > feet + .3 && feet < .05) return true;
  return false;
}
function collide(p, r, feet, h, isCat) {
  for (const c of COL) {
    if (c.door && (doorOpen(c.door) || c.door.ajar)) continue;
    if (!(c.y0 < feet + h && c.y1 > feet + .1)) continue;
    const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1);
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (r - d) / d; p.x += dx * k; p.z += dz * k; }
    else {
      const pen = [p.x - c.x0 + r, c.x1 - p.x + r, p.z - c.z0 + r, c.z1 - p.z + r], m = Math.min(...pen);
      if (m === pen[0]) p.x = c.x0 - r; else if (m === pen[1]) p.x = c.x1 + r; else if (m === pen[2]) p.z = c.z0 - r; else p.z = c.z1 + r;
    }
  }
}

/* =================== objetos rompibles =================== */
const TYPES = {
  taza:['la taza', 'cup', 0xffffff, 2, 1], plato:['el plato', 'plate', 0xf3ead2, 3, 1.2], vaso:['el vaso', 'glass', 0xbfe8ff, 2, 1.1], huevo:['un huevo', 'egg', 0xfff3d6, 1, .5],
  tarro:['el tarro de miel', 'jar', 0xffb627, 4, 1], galletas:['el tarro de galletas', 'jar', 0x3b7dd8, 8, 1.2], tupper:['el tupper misterioso', 'box', 0x9fe3ff, 6, .7], frutero:['el frutero', 'bowl', 0xff5a4e, 5, 1],
  control:['el control remoto', 'remote', 0x333333, 5, .6], revista:['la revista', 'mag', 0xff5a4e, 3, .3], consola:['la consola', 'box', 0x222831, 30, 1], planta:['la planta', 'plant', 0x4caf50, 10, 1.3],
  jarron:['el jarrón de la abuela', 'vase', 0x3b7dd8, 120, 2, true], foto:['la foto de la boda', 'frame', 0xc58b4a, 15, .8], libro:['un libro', 'book', 0xff5a4e, 4, .6], reloj:['el reloj de arena', 'hour', 0xffc533, 25, 1],
  llaves:['las llaves', 'remote', 0xffc533, 6, .8], laptop:['la laptop', 'laptop', 0x9aa5b1, 90, 1.5, true], monitor:['el monitor', 'monitor', 0x222831, 60, 1.6], cafe:['el café del lunes', 'cup', 0x6f4e37, 8, 1],
  trofeo:['el trofeo de bolos', 'trophy', 0xffc533, 45, 1.4], lampara:['la lámpara', 'lamp', 0xffe066, 14, 1.2], despertador:['el despertador', 'box', 0xff5a4e, 12, 1.5], perfume:['el perfume', 'glass', 0xff9fb2, 18, 1], joyero:['el joyero', 'box', 0x8a5a2b, 22, 1], caja:['la caja de recuerdos', 'box', 0xfff8e7, 35, 1]
};
const SPOTS = [
  ['taza', -9.2, -5.6], ['plato', -8.5, -5.55], ['tarro', -7.7, -5.6], ['vaso', -5.9, -5.55], ['huevo', -5.2, -5.6], ['taza', -4.5, -5.55],
  ['galletas', -7.5, -5.85], ['taza', -6.6, -5.85], ['tupper', -3.35, -5.6], ['vaso', -6.9, -1], ['frutero', -6.3, -.6], ['huevo', -5.9, -.3],
  ['control', 1.5, .9], ['taza', 2.2, 1.1], ['revista', 1.2, 1.2], ['consola', .5, -5.6], ['planta', 2.6, -5.6], ['jarron', 5.4, -5.85], ['foto', 6.3, -5.85],
  ['libro', 7.1, -5.6, .35], ['libro', 7.6, -5.6, .35], ['reloj', 7.35, -5.6, 2.1], ['llaves', 8.5, 2.4], ['reloj', 8.5, 3.0], ['foto', 8.5, 2.0],
  ['laptop', 15, -5.5], ['monitor', 15.9, -5.7], ['cafe', 14.3, -5.3], ['trofeo', 17.55, -2, 2.1], ['libro', 17.55, -3.2, 1.25], ['libro', 17.55, -2.5, 1.25],
  ['lampara', 13.5, 3.6], ['despertador', 17.5, 3.6], ['perfume', 15.3, -.7], ['joyero', 16.1, -.7], ['caja', 12, -.6, 2.1]
];
function build(shape, c) {
  const g = new T.Group(), m = TM(c), s = .62;
  const cyl = (rt, rb, h, y, mm, seg) => mk(new T.CylinderGeometry(rt * s, rb * s, h * s, seg || 18), mm || m, 0, y * s, 0, g);
  const bx = (w, h, d, x, y, z, mm) => { const b = mk(BOX, mm || m, x * s, y * s, z * s, g); b.scale.set(w * s, h * s, d * s); return b; };
  const sp = (r, x, y, z, mm) => { const b = mk(SPH, mm || m, x * s, y * s, z * s, g); b.scale.setScalar(r * s); return b; };
  switch (shape) {
    case 'cup': cyl(.22, .18, .4, .2); mk(new T.TorusGeometry(.11 * s, .035 * s, 8, 16), m, .25 * s, .22 * s, 0, g); break;
    case 'plate': cyl(.4, .32, .06, .03); break;
    case 'bowl': cyl(.38, .2, .22, .11); sp(.12, -.1, .25, 0, TM(0xff3b3b)); sp(.12, .12, .25, .05, TM(0xffc533)); break;
    case 'glass': cyl(.17, .14, .45, .225, TM(c, {transparent:true, opacity:.7})); break;
    case 'egg': sp(.2, 0, .26, 0).scale.y *= 1.3; break;
    case 'jar': cyl(.22, .22, .38, .19); cyl(.23, .23, .08, .42, TM(0x7a4a1e)); break;
    case 'vase': cyl(.16, .28, .6, .3); cyl(.12, .16, .2, .7); cyl(.15, .12, .05, .82, TM(0xfff8e7)); break;
    case 'lamp': cyl(.16, .18, .06, .03, TM(0x444444)); cyl(.03, .03, .45, .27, TM(0x444444)); cyl(.12, .3, .3, .62, TM(c, {emissive:0x665500})); break;
    case 'remote': bx(.16, .07, .5, 0, .035, 0); bx(.06, .02, .06, 0, .08, -.15, TM(0xff3b3b)); break;
    case 'mag': bx(.4, .04, .55, 0, .02, 0); break;
    case 'book': bx(.12, .55, .4, 0, .275, 0); break;
    case 'plant': cyl(.2, .15, .32, .16, TM(0xc0663a)); sp(.28, 0, .5, 0); sp(.17, .17, .66, .05); break;
    case 'frame': { const f = bx(.42, .52, .05, 0, .27, 0); f.rotation.x = -.15; const p = bx(.32, .4, .02, 0, .28, .03, TM(0xfff8e7)); p.rotation.x = -.15; } break;
    case 'hour': cyl(.18, .18, .05, .025, TM(0x8a5a2b)); cyl(.05, .16, .22, .16, TM(0xbfe8ff, {transparent:true, opacity:.7})); cyl(.16, .05, .22, .38, TM(0xbfe8ff, {transparent:true, opacity:.7})); cyl(.18, .18, .05, .51, TM(0x8a5a2b)); break;
    case 'laptop': bx(.62, .04, .42, 0, .02, 0); { const sc = bx(.62, .42, .03, 0, .23, -.2); sc.rotation.x = -.25; } break;
    case 'monitor': bx(.75, .48, .05, 0, .5, 0); cyl(.04, .04, .26, .13, TM(0x555555)); cyl(.16, .18, .03, .015, TM(0x555555)); break;
    case 'trophy': cyl(.12, .14, .12, .06); cyl(.03, .03, .14, .19); cyl(.2, .08, .3, .41); sp(.06, 0, .6, 0); break;
    case 'box': bx(.42, .32, .38, 0, .16, 0); bx(.3, .04, .2, 0, .33, 0, TM(0x14302f)); break;
  }
  return g;
}
const items = [];
function spawnItem(it) {
  const t = TYPES[it.t]; it.def = t;
  const g = build(t[1], t[2]);
  const y = it.y != null ? it.y : groundAt(it.x, it.z, 5);
  g.position.set(it.x, y, it.z); g.rotation.y = rnd(-.5, .5); g.scale.setScalar(.01);
  g.traverse(o => { o.userData.item = it; });
  scene.add(g); it.g = g; it.alive = true; it.grow = 0;
}
SPOTS.forEach(([t, x, z, y]) => { const it = {t, x, z, y, timer:0}; items.push(it); spawnItem(it); });

// calcetines coleccionables
const SOCKS = [[-3.35, -5.4], [-6.3, -5.85], [3.4, 3.75], [7.35, -5.6, 2.1], [1.5, -5.8, 1.55], [8.5, 3.2], [17.55, -3.6, 2.1], [12, -.6, 2.1], [15.5, 2.6], [-9.5, 3.4]];
const sockMeshes = SOCKS.map(([x, z, y], i) => {
  const g = new T.Group(); g.position.set(x, (y != null ? y : groundAt(x, z, 5)) + .18, z);
  const a = box(.1, .22, .1, 0, -.1, 0, 0xffffff, g), b = box(.18, .08, .1, .04, -.14, 0, 0xffffff, g);
  box(.11, .05, .11, 0, .05, 0, 0xff5a4e, g);
  outline(a, 1.15); outline(b, 1.15);
  scene.add(g); g.visible = !S.socks.includes(i); return g;
});
// ratón de juguete (misión)
const toyMouse = new T.Group(); toyMouse.position.set(3.95, 0, 3.75);
{ const b = ball(.12, .09, .16, 0, .09, 0, TM(0x9aa5b1), toyMouse); outline(b, 1.1); ball(.05, .05, .02, -.06, .17, .08, TM(0xff9eb0), toyMouse); ball(.05, .05, .02, .06, .17, .08, TM(0xff9eb0), toyMouse); }
scene.add(toyMouse);

/* =================== Michi =================== */
function tabby() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f28c28'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = 'rgba(194,90,23,.85)'; g.lineCap = 'round'; try { g.filter = 'blur(1.5px)'; } catch (e) {}
  for (let i = 0; i < 9; i++) {
    const y = 12 + i * 13; g.lineWidth = rnd(4, 7); g.beginPath();
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * .05 + i) * 4);
    g.stroke();
  }
  return new T.CanvasTexture(c);
}
const FUR = new T.MeshToonMaterial({color:0xffffff, map:tabby(), gradientMap:grad});
const OR = TM(0xf6913a), DK = TM(0xc25a17), WH = TM(0xfff6ea), PK = TM(0xff9eb0), BK = TM(0x1b1210), IRIS = TM(0x6b4423);
const BLUSH = TM(0xff7b9c, {transparent:true, opacity:.55});
const SPH2 = new T.SphereGeometry(1, 40, 30);
function sball(sx, sy, sz, x, y, z, mat, parent) { const m = mk(SPH2, mat, x, y, z, parent); m.scale.set(sx, sy, sz); return m; }
const cat = new T.Group(); scene.add(cat);
const rig = {legs:[], tail:[], eyes:[]};
{
  const body = sball(.25, .38, .23, 0, .36, -.02, FUR, cat); body.rotation.x = Math.PI / 2; outline(body, 1.045); rig.body = body;
  sball(.2, .12, .28, 0, .27, 0, WH, cat);
  sball(.17, .2, .13, 0, .4, .25, WH, cat);
  const head = new T.Group(); head.position.set(0, .67, .33); cat.add(head); rig.head = head;
  const skull = sball(.25, .215, .225, 0, 0, 0, OR, head); outline(skull, 1.04);
  for (const s of [-1, 1]) {
    sball(.11, .085, .095, s * .14, -.065, .05, OR, head);
    const ear = mk(new T.ConeGeometry(.088, .18, 12), OR, s * .145, .185, -.02, head); ear.rotation.set(-.12, 0, -s * .38); outline(ear, 1.07);
    const inner = mk(new T.ConeGeometry(.05, .11, 12), PK, s * .142, .175, .018, head); inner.rotation.set(-.12, 0, -s * .38);
    const eye = new T.Group(); eye.position.set(s * .1, .02, .19); eye.rotation.y = s * .32; head.add(eye); rig.eyes.push(eye);
    sball(.066, .078, .03, 0, 0, 0, IRIS, eye);
    sball(.05, .062, .02, 0, -.006, .013, BK, eye);
    sball(.021, .021, .01, .02, .028, .032, TM(0xffffff, {emissive:0xffffff}), eye);
    sball(.009, .009, .006, -.02, -.026, .032, TM(0xffffff, {emissive:0xffffff}), eye);
    const bl = sball(.045, .024, .01, s * .155, -.07, .17, BLUSH, head); bl.rotation.y = s * .55; bl.castShadow = false;
    for (let k = 0; k < 3; k++) { const w = mk(CYL, WH, s * .24, -.085 + k * .022, .14, head, true); w.scale.set(.0035, .22, .0035); w.rotation.z = Math.PI / 2 + s * (k - 1) * .16; }
  }
  sball(.11, .07, .08, 0, -.085, .165, WH, head);
  sball(.03, .02, .02, 0, -.048, .238, PK, head);
  for (const s of [-1, 1]) { const m = mk(new T.TorusGeometry(.017, .0045, 6, 14, Math.PI), TM(0x4a2c1c), s * .017, -.09, .237, head, true); m.rotation.z = Math.PI; }
  for (const [x, r] of [[-.06, .5], [0, 0], [.06, -.5]]) { const st = sball(.013, .008, .055, x, .2, .06, DK, head); st.rotation.set(-.6, r * .3, 0); }
  for (const [x, z] of [[-.13, .22], [.13, .22], [-.13, -.22], [.13, -.22]]) {
    const Lg = new T.Group(); Lg.position.set(x, .3, z); cat.add(Lg); rig.legs.push(Lg);
    sball(.078, .12, .088, 0, -.06, 0, z > 0 ? OR : FUR, Lg);
    const lo = mk(CYL, OR, 0, -.19, 0, Lg); lo.scale.set(.047, .2, .047);
    const paw = sball(.064, .042, .078, 0, -.29, .02, WH, Lg); outline(paw, 1.1);
  }
  let parent = cat;
  for (let i = 0; i < 13; i++) {
    const g = new T.Group(); g.position.set(0, i ? .045 : .42, i ? 0 : -.38); parent.add(g); rig.tail.push(g);
    const r = .058 - i * .002, seg = sball(r, r * 1.15, r, 0, .022, 0, i > 9 ? DK : OR, g);
    if (i === 12) outline(seg, 1.12);
    parent = g;
  }
  rig.hat = new T.Group(); rig.hat.position.set(0, .2, -.01); rig.hat.scale.setScalar(1.15); head.add(rig.hat);
}
function setHat(id) {
  const h = rig.hat; while (h.children.length) h.remove(h.children[0]);
  if (id === 'party') { const c = mk(new T.ConeGeometry(.08, .22, 16), TM(0xff5a4e), 0, .1, 0, h); outline(c, 1.08); ball(.03, .03, .03, 0, .22, 0, TM(0xffc533), h); }
  if (id === 'chef') { const b = mk(CYL, TM(0xffffff), 0, .05, 0, h); b.scale.set(.11, .1, .11); ball(.14, .09, .14, 0, .13, 0, TM(0xffffff), h); }
  if (id === 'crown') { const b = mk(new T.CylinderGeometry(.1, .09, .07, 6, 1, true), TM(0xffc533, {side:T.DoubleSide}), 0, .03, 0, h); for (let i = 0; i < 6; i++) ball(.018, .018, .018, Math.sin(i) * .1, .08, Math.cos(i) * .1, TM(0xff5a4e), h); }
  if (id === 'cowboy') { const b = mk(CYL, TM(0x8a5a2b), 0, 0, 0, h); b.scale.set(.22, .015, .22); const t = mk(CYL, TM(0x8a5a2b), 0, .06, 0, h); t.scale.set(.1, .11, .1); box(.21, .02, .21, 0, .015, 0, TM(0x14302f), h).scale.set(.205, .02, .205); }
  if (id === 'space') { const s = ball(.3, .28, .3, 0, -.17, .02, TM(0xbfe8ff, {transparent:true, opacity:.28}), h); s.castShadow = false; const r = mk(new T.TorusGeometry(.2, .025, 8, 24), TM(0xeeeeee), 0, -.38, .02, h); r.rotation.x = Math.PI / 2; }
}
setHat(S.hat);
const C = {p:new T.Vector3(-3.4, .2, 2.4), v:new T.Vector3(), yaw:Math.PI, ground:true, coyote:0, swipe:1, walk:0, dash:0, dashCd:0, hideT:0, stun:0};
cat.position.copy(C.p);

/* =================== Dani =================== */
const dani = new T.Group(); scene.add(dani);
const DR = {};
{
  const SK = TM(0xe0ac7e), SH = TM(0x3bb273), PA = TM(0x2b4a8b);
  DR.shirt = SH; DR.pants = PA;
  DR.legs = [-1, 1].map(s => { const L = new T.Group(); L.position.set(s * .1, .86, 0); dani.add(L); box(.14, .82, .16, 0, -.82, 0, PA, L); box(.15, .08, .26, 0, -.86, .04, TM(0x14302f), L); return L; });
  const torso = box(.46, .62, .26, 0, .84, 0, SH, dani); outline(torso, 1.04);
  DR.arms = [-1, 1].map(s => { const A = new T.Group(); A.position.set(s * .29, 1.42, 0); dani.add(A); box(.12, .58, .14, 0, -.58, 0, SH, A); ball(.06, .06, .06, 0, -.62, 0, SK, A); return A; });
  const head = new T.Group(); head.position.set(0, 1.64, 0); dani.add(head); DR.head = head;
  const sk = ball(.15, .17, .15, 0, 0, 0, SK, head); outline(sk, 1.05);
  ball(.16, .09, .16, 0, .1, -.02, TM(0x3a2618), head); box(.3, .06, .1, 0, .1, .1, TM(0x3a2618), head);
  for (const s of [-1, 1]) { ball(.022, .03, .01, s * .06, .02, .145, BK, head); DR['b' + s] = box(.06, .015, .01, s * .06, .065, .145, TM(0x3a2618), head); }
  DR.mouth = box(.06, .015, .01, 0, -.07, .145, TM(0x7a2a2a), head);
}
const D = {p:new T.Vector3(-6, 0, -4.2), yaw:Math.PI, path:[], state:'idle', t:3, act:0, sus:0, see:false, lineCd:0, cuddleCd:0, sleep:false, walk:0, inv:null};
dani.position.copy(D.p);
const SCHED = [
  {p:[-6, -4.4], yaw:Math.PI, dur:16},
  {p:[1.8, 2.25], yaw:Math.PI, dur:24},
  {p:[9.5, -2], yaw:0, dur:4},
  {p:[15.2, -4.35], yaw:Math.PI, dur:22},
  {p:[15.5, .5], yaw:0, dur:10},
  {p:[4, -1], yaw:-1, dur:8},
  {p:[-6.4, -2.4], yaw:0, dur:12}
];
// icono sobre Dani
function iconTex(txt, bg) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#14302f'; g.stroke(); g.fillStyle = '#14302f'; g.font = 'bold 34px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 32, 34); return new T.CanvasTexture(c); }
const ICONS = {q:iconTex('?', '#ffc533'), x:iconTex('!', '#ff5a4e'), z:iconTex('z', '#9ad1ff'), h:iconTex('♥', '#ff9eb0')};
const dIcon = new T.Sprite(new T.SpriteMaterial({map:ICONS.q, depthTest:false})); dIcon.scale.set(.4, .4, 1); dIcon.position.y = 2.15; dani.add(dIcon); dIcon.visible = false;

/* =================== aspiradora =================== */
const vac = new T.Group(); vac.visible = false; scene.add(vac);
{ const b = mk(new T.CylinderGeometry(.34, .36, .12, 28), TM(0x2b2d42), 0, .08, 0, vac); outline(b, 1.05);
  mk(new T.CylinderGeometry(.22, .22, .02, 24), TM(0x9aa5b1), 0, .15, 0, vac);
  const eye = mk(SPH, TM(0xff3b3b, {emissive:0xff2020}), 0, .13, .3, vac); eye.scale.set(.06, .03, .03);
  const bump = mk(new T.TorusGeometry(.35, .025, 6, 28, Math.PI), TM(0xffc533), 0, .08, 0, vac); bump.rotation.x = Math.PI / 2; bump.rotation.z = Math.PI; }
const V = {p:new T.Vector3(2, 0, -2), yaw:0, hp:3, active:false, flash:0, dir:new T.Vector3(1, 0, 0), t:0};

/* =================== efectos =================== */
const shards = [], SHG = new T.BoxGeometry(.05, .05, .05);
function shatter(p, color, n) {
  for (let k = 0; k < n; k++) {
    let s = shards.find(x => !x.alive);
    if (!s) { if (shards.length > 240) break; s = {m:mk(SHG, TM(color), 0, 0, 0, scene)}; shards.push(s); }
    s.m.material = TM(color); s.m.visible = true; s.alive = true; s.t = 0; s.m.scale.setScalar(rnd(.6, 1.6));
    s.m.position.copy(p); s.floor = p.y; s.v = new T.Vector3(rnd(-1.6, 1.6), rnd(1.2, 3.2), rnd(-1.6, 1.6)); s.r = new T.Vector3(rnd(-9, 9), rnd(-9, 9), 0);
  }
}
function puff(p) {
  for (let k = 0; k < 6; k++) {
    let sh = shards.find(z => !z.alive); if (!sh) { if (shards.length > 240) return; sh = {m:mk(SHG, TM(0xffffff), 0, 0, 0, scene)}; shards.push(sh); }
    sh.m.material = TM(0xfff8e7); sh.m.visible = true; sh.alive = true; sh.t = .9; sh.m.scale.setScalar(rnd(.8, 1.4)); sh.m.position.set(p.x, p.y + .05, p.z);
    const a = k / 6 * Math.PI * 2; sh.v = new T.Vector3(Math.sin(a) * 1.4, .6, Math.cos(a) * 1.4); sh.r = new T.Vector3(0, 0, 0);
  }
}
const marker = mk(new T.OctahedronGeometry(.16), TM(0xff5a4e, {emissive:0x551100}), 0, 0, 0, scene); outline(marker, 1.15); marker.visible = false;

/* =================== sonido =================== */
let ac = null;
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {}); return ac; }
function audio() { const a = ctx(); return S.sfx ? a : null; }
// música procedural: tres ambientes que cambian según la situación
const MOODS = {
  day:{bpm:92, prog:[[48, 0], [45, 1], [41, 0], [43, 0]], scale:[60, 62, 64, 67, 69, 72, 74, 76], lead:'triangle', drums:1, rest:.38},
  night:{bpm:66, prog:[[45, 1], [41, 0], [48, 0], [43, 0]], scale:[57, 60, 62, 64, 67, 69, 72], lead:'sine', drums:0, rest:.55},
  boss:{bpm:138, prog:[[45, 1], [41, 0], [43, 0], [40, 0]], scale:[57, 59, 60, 64, 65, 69, 71, 72], lead:'square', drums:2, rest:.22}
};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const MU = {gain:null, step:0, next:0, timer:null, mood:'day'};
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
  if (h > md.rest) {
    const n = b === 0 ? chord[Math.floor(h * 3)] + 12 : md.scale[Math.floor(hsh(i % 32 + 7) * md.scale.length)];
    mnote(n, t, e * (md.drums === 2 ? .9 : 1.8), md.lead, md.drums === 2 ? .022 : .042, md.lead === 'square' ? 2200 : 0);
  }
  if (md.drums) { if (b % 4 === 0) mdrum('k', t); if (md.drums === 2 && b % 4 === 2) mdrum('s', t); if (b % 2 === 1) mdrum('h', t); }
}
function musicTick() { if (!ac || !MU.gain || ac.state !== 'running') return; if (MU.next < ac.currentTime) MU.next = ac.currentTime + .05; while (MU.next < ac.currentTime + .25) { mstep(MU.step, MU.next); MU.next += 60 / MOODS[MU.mood].bpm / 2; MU.step++; } }
function musicStart() { const a = ctx(); if (!a) return; if (!MU.gain) { MU.gain = a.createGain(); MU.gain.connect(a.destination); } MU.gain.gain.value = S.music ? .55 : 0; if (!MU.timer) { MU.next = a.currentTime + .1; MU.timer = setInterval(musicTick, 60); } }
function setMood(m) { if (MU.mood !== m) { MU.mood = m; MU.step = 0; } }
function setMusic(on) { S.music = on; if (MU.gain) MU.gain.gain.setTargetAtTime(on ? .55 : 0, ac.currentTime, .1); }
function noise(dur, f, vol) {
  const a = audio(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = vol; s.connect(fl).connect(g).connect(a.destination); s.start();
}
function tone(f1, f2, dur, type, vol, delay) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (delay || 0);
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
const sfx = {
  crash:big => noise(big ? .5 : .25, rnd(1800, 4000), big ? .45 : .28),
  meow:() => { tone(650, 1050, .18, 'sawtooth', .07); tone(1000, 480, .28, 'sawtooth', .06, .17); },
  jump:() => tone(300, 600, .12, 'triangle', .08),
  pop:() => tone(500, 950, .1, 'square', .05),
  coin:() => { tone(900, 900, .08, 'square', .05); tone(1350, 1350, .12, 'square', .05, .08); },
  alert:() => tone(500, 300, .3, 'sawtooth', .05),
  purr:() => noise(.6, 120, .3)
};

/* =================== UI helpers =================== */
let toastT = 0;
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
function float(text, pos, big) {
  const v = pos.clone().project(cam); if (v.z > 1) return;
  const d = document.createElement('div'); d.className = 'fl' + (big ? ' big' : ''); d.textContent = text;
  d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((-v.y + 1) / 2 * innerHeight) + 'px';
  $('floats').appendChild(d); setTimeout(() => d.remove(), 1150);
}
let bubbleT = 0;
function say(t, dur) { const b = $('bubble'); b.textContent = t; b.style.display = 'block'; bubbleT = dur || 2.6; }

/* =================== diálogos =================== */
let dq = [], dCb = null, typing = 0, dFull = '';
function dialog(lines, cb) { dq = lines.slice(); dCb = cb || null; mode = 'dialog'; $('dialog').style.display = 'block'; nextLine(); }
function nextLine() {
  if (typing < dFull.length && dFull) { typing = dFull.length; $('dText').textContent = dFull; return; }
  if (!dq.length) { $('dialog').style.display = 'none'; dFull = ''; mode = 'play'; const cb = dCb; dCb = null; if (cb) cb(); return; }
  const [who, txt] = dq.shift();
  $('dName').textContent = L().who[who]; $('dName').className = 'chip' + (who === 'D' ? '' : who === 'M' ? ' hot' : ' gold');
  dFull = txt; typing = 0; $('dText').textContent = '';
  if (who === 'M') sfx.meow(); else if (who === 'V') tone(880, 440, .2, 'square', .05);
}
$('dialog').addEventListener('click', nextLine);

/* =================== misiones =================== */
const QUESTS = [
  {n:1, at:[-4.4, 3.4]}, {n:1, at:[-6.8, -5.6]}, {n:3}, {n:5, open:'sala'}, {n:1, at:[3.95, 3.75]}, {n:1},
  {n:1, at:[5.4, -5.85, 1.5], open:['pasillo', 'oficina']}, {n:1, at:[15, -5.5, .8], open:'dormitorio', night:true},
  {n:3, day:true, boss:true}, {n:3, final:true}
];
QUESTS.forEach((q, i) => { Object.defineProperty(q, 'txt', {get:() => L().q[i]}); });
const Q = () => QUESTS[S.q];
function qEvent(type, data) {
  if (mode !== 'play' && type !== 'buy') return;
  const i = S.q, q = QUESTS[i]; if (!q || S.done) return;
  let ok = false;
  if (i === 0 && type === 'pos') ok = Math.hypot(data.x - q.at[0], data.z - q.at[1]) < .7;
  if (i === 1 && type === 'pos') { const p = platUnder(data.x, data.z, data.y); ok = !!(p && p.name === 'encimera'); }
  if (i === 2 && type === 'break') ok = true;
  if (i === 3 && type === 'break' && !data.seen) ok = true;
  if (i === 4 && type === 'mouse') ok = true;
  if (i === 5 && type === 'buy' && lv('jump') >= 1) ok = true;
  if (i === 6 && type === 'break' && data.t === 'jarron') ok = true;
  if (i === 7 && type === 'break' && data.t === 'laptop') ok = true;
  if (i === 8 && type === 'break' && data.room === 'dormitorio') ok = true;
  if (i === 9 && type === 'boss') ok = true;
  if (!ok) return;
  S.qp++; refreshQuest();
  if (S.qp >= q.n) completeQuest();
}
function completeQuest() {
  const q = Q();
  sfx.coin(); $('menu').classList.remove('on');
  const after = () => {
    if (q.open) [].concat(q.open).forEach(id => { if (!S.doors.includes(id)) S.doors.push(id); });
    if (q.night) setNight(true);
    if (q.day) setNight(false);
    if (q.boss) startBoss();
    if (q.final) { S.done = true; vac.visible = false; V.active = false; save(); refreshQuest(); $('end').classList.add('on'); mode = 'menu'; return; }
    S.q++; S.qp = 0; save(true); refreshQuest();
    const nq = Q(); if (nq && nq.txt.start) dialog(nq.txt.start);
    toast(tr('new_q') + L().q[S.q].t);
  };
  if (q.txt.end) dialog(q.txt.end, after); else after();
}
function refreshQuest() {
  const q = Q();
  if (S.done || !q) { $('qTitle').textContent = tr('free_t'); $('qDesc').textContent = tr('free_d'); $('qFill').style.width = (S.socks.length * 10) + '%'; marker.visible = false; return; }
  $('qTitle').textContent = q.txt.t; $('qDesc').textContent = q.txt.d;
  $('qFill').style.width = (S.qp / q.n * 100) + '%';
  marker.visible = !!q.at;
  if (q.at) marker.position.set(q.at[0], (q.at[2] || 0) + .9, q.at[1]);
}

/* =================== noche, jefe =================== */
function setNight(on) {
  S.night = on;
  hemi.intensity = on ? .32 : .85; hemi.color.set(on ? 0x5d6fc0 : 0xfff6e0); hemi.groundColor.set(on ? 0x1a1a40 : 0x7a6a5a); sun.intensity = on ? .08 : .7; sun.color.set(on ? 0x8fa0ff : 0xffffff); lamp.intensity = on ? .9 : 0;
  scene.background.copy(on ? NIGHTBG : DAYBG);
  DR.shirt.color.set(on ? 0x9ad1ff : 0x3bb273); DR.pants.color.set(on ? 0x9ad1ff : 0x2b4a8b);
  if (on) { D.sleep = true; D.path = []; D.p.set(15.5, .6, 2.6); D.state = 'sleep'; }
  else { D.sleep = false; D.state = 'idle'; D.t = 2; D.p.set(15.5, 0, .5); }
}
function startBoss() { V.active = true; V.hp = 3; vac.visible = true; V.p.set(3, 0, -1.5); toast(tr('boss_here')); }

/* =================== cálculo de caos =================== */
let combo = 0, comboT = 0;
const comboWin = () => 2.4 + lv('combo') * .5;
const mult = () => (1 + .25 * lv('claw')) * (1 + .05 * S.socks.length) * (S.done ? 1.5 : 1);
const cps = () => BAND.reduce((a, b) => a + b.cps * (S.band[b.id] || 0), 0) * (1 + .05 * S.socks.length);
function gain(v) { S.chaos += v; S.all += v; }

/* =================== acciones de Michi =================== */
const flying = [];
function paw() {
  if (mode !== 'play' || C.stun > 0) return;
  C.swipe = 0;
  const fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
  let best = null, bs = 1e9;
  for (const it of items) {
    if (!it.alive) continue;
    const dx = it.g.position.x - C.p.x, dz = it.g.position.z - C.p.z, dy = it.g.position.y - C.p.y, d = Math.hypot(dx, dz);
    if (d > .9 || dy < -.3 || dy > .7) continue;
    const s = d - (dx * fx + dz * fz) / (d || 1) * .4;
    if (s < bs) { bs = s; best = it; }
  }
  if (best) { knock(best); return; }
  if (Math.hypot(D.p.x - C.p.x, D.p.z - C.p.z) < 1.4 && !D.sleep && mode === 'play') cuddle();
}
function knock(it) {
  it.alive = false; it.timer = rnd(40, 75);
  const g = it.g, dx = g.position.x - C.p.x, dz = g.position.z - C.p.z, d = Math.hypot(dx, dz) || 1;
  const fx = Math.sin(C.yaw) * .6 + dx / d * .4, fz = Math.cos(C.yaw) * .6 + dz / d * .4;
  const seen = canSee();
  flying.push({it, g, v:new T.Vector3(fx * 2.4, 2.2, fz * 2.4), r:new T.Vector3(rnd(-8, 8), rnd(-4, 4), rnd(-8, 8)), seen});
  if (Math.random() < .15) sfx.meow();
}
function cuddle() {
  if (D.cuddleCd > 0) { say(tr('not_now'), 1.5); return; }
  D.cuddleCd = Math.max(8, 20 - lv('purr') * 2.5);
  D.sus = Math.max(0, D.sus - (30 + lv('purr') * 12));
  S.cuddles++; sfx.purr();
  say(pick(L().say.cuddle), 2.5);
  dIcon.material.map = ICONS.h; dIcon.visible = true; D.heart = 1.6;
}
function onShatter(f) {
  const it = f.it, p = f.g.position.clone(), t = it.def;
  shatter(p, t[2], t[5] ? 26 : 14); sfx.crash(t[4] > 1.2);
  scene.remove(f.g); f.g.traverse(o => { if (o.geometry && o.geometry !== SPH && o.geometry !== BOX && o.geometry !== CYL && o.material !== OUTLINE) o.geometry.dispose(); });
  combo = comboT > 0 ? combo + 1 : 1; comboT = comboWin();
  const seen = f.seen || canSee();
  const cm = 1 + .2 * Math.min(combo - 1, 15);
  const v = t[3] * mult() * cm * (seen ? 1 : 1.5);
  gain(v); S.broken++; if (!seen) S.unseen++;
  float('+' + fmt(v), p.clone().add(new T.Vector3(0, .4, 0)), t[5] || combo > 4);
  if (seen) { D.sus = Math.min(100, D.sus + 28 * diff()); say(pick(L().say.seen), 2); sfx.alert(); }
  else if (!D.sleep) hear(p, t[4]);
  if (V.active && Math.hypot(p.x - V.p.x, p.z - V.p.z) < 1.2) hitVac();
  const room = roomAt(p.x, p.z);
  qEvent('break', {t:it.t, seen, room});
  if (D.sleep && room === 'dormitorio' && S.q !== 8) {}
}
function hear(p, loud) {
  const r = 7 * loud * diff() * Math.pow(.88, lv('quiet'));
  const d = Math.hypot(p.x - D.p.x, p.z - D.p.z);
  if (d < r || roomAt(p.x, p.z) === roomAt(D.p.x, D.p.z) && loud > .8) {
    D.inv = p.clone(); D.state = 'inv'; D.path = route(D.p, p); say(pick(L().say.hear), 2);
    dIcon.material.map = ICONS.q; dIcon.visible = true;
  }
}
function hitVac() {
  V.hp--; V.flash = .6; sfx.crash(true); tone(200, 80, .4, 'square', .06);
  float('¡PUM!', V.p.clone().add(new T.Vector3(0, .6, 0)), true);
  qEvent('boss');
}

/* =================== IA de Dani =================== */
function route(from, to) {
  const a = roomAt(from.x, from.z), b = roomAt(to.x, to.z), pts = [];
  if (a !== b) {
    const prev = {[a]:null}, qu = [a];
    while (qu.length) { const r = qu.shift(); if (r === b) break; for (const d of DOORS) { const n = d.a === r ? d.b : d.b === r ? d.a : null; if (n && !(n in prev)) { prev[n] = [r, d]; qu.push(n); } } }
    const chain = []; let r = b; while (prev[r]) { chain.unshift(prev[r]); r = prev[r][0]; }
    for (const [rr, d] of chain) { const s = ROOMS[rr].x0 < d.x ? -1 : 1; pts.push(new T.Vector3(d.x + s * .7, 0, d.z), new T.Vector3(d.x - s * .7, 0, d.z)); }
  }
  pts.push(new T.Vector3(to.x, 0, to.z));
  return pts;
}
function canSee() {
  if (D.sleep || mode !== 'play') return false;
  if (roomAt(C.p.x, C.p.z) !== roomAt(D.p.x, D.p.z)) return false;
  if (hiddenUnder(C.p.x, C.p.z, C.p.y)) return false;
  const dx = C.p.x - D.p.x, dz = C.p.z - D.p.z, d = Math.hypot(dx, dz);
  if (d > 6 + Math.min(S.q, 9) * .25) return false;
  const fx = Math.sin(D.yaw), fz = Math.cos(D.yaw);
  return (dx * fx + dz * fz) / d > Math.cos(1 + Math.min(S.q, 9) * .03);
}
function updateDani(dt) {
  D.lineCd -= dt; D.cuddleCd -= dt;
  if (D.heart > 0) { D.heart -= dt; if (D.heart <= 0) dIcon.visible = false; }
  let moving = false;
  if (D.sleep) {
    dani.position.set(15.5, .62, 1.9); dani.rotation.set(-Math.PI / 2, 0, Math.PI); dIcon.material.map = ICONS.z; dIcon.visible = true;
    dIcon.position.set(0, 1.75, .5 + Math.sin(now * 2) * .05);
    return;
  }
  dani.rotation.set(0, D.yaw, 0); dIcon.position.set(0, 2.15, 0);
  if (D.path.length) {
    const tg = D.path[0], dx = tg.x - D.p.x, dz = tg.z - D.p.z, d = Math.hypot(dx, dz);
    const sp = (D.state === 'inv' ? 2.1 : 1.45) * (1 + Math.min(S.q, 9) * .025);
    if (d < .08) D.path.shift();
    else { D.p.x += dx / d * Math.min(d, sp * dt); D.p.z += dz / d * Math.min(d, sp * dt); D.yaw = lerpAng(D.yaw, Math.atan2(dx, dz), dt * 8); moving = true; }
    if (!D.path.length) {
      if (D.state === 'inv') { D.state = 'look'; D.t = 3.2; }
      else { D.state = 'idle'; D.t = SCHED[D.act].dur; const l = L().say.sched[D.act]; if (l && Math.random() < .7) say(l, 2.4); }
    }
  } else if (D.state === 'idle') {
    D.yaw = lerpAng(D.yaw, SCHED[D.act].yaw, dt * 3);
    if ((D.t -= dt) <= 0) { D.act = (D.act + 1) % SCHED.length; const s = SCHED[D.act]; D.state = 'walk'; D.path = route(D.p, new T.Vector3(s.p[0], 0, s.p[1])); }
  } else if (D.state === 'look') {
    D.yaw += Math.sin(now * 2) * dt * 2.4;
    if ((D.t -= dt) <= 0) { D.state = 'walk'; D.inv = null; if (!D.heart) dIcon.visible = false; const s = SCHED[D.act]; D.path = route(D.p, new T.Vector3(s.p[0], 0, s.p[1])); if (Math.random() < .6) say(pick(L().say.lookend), 2); }
  }
  // puertas: Dani las abre al pasar
  for (const d of DOORS) d.ajar = !doorOpen(d) && Math.hypot(D.p.x - d.x, D.p.z - d.z) < 1.3;
  D.walk += moving ? dt * 7 : 0;
  const sw = moving ? Math.sin(D.walk) * .5 : 0;
  DR.legs[0].rotation.x = sw; DR.legs[1].rotation.x = -sw; DR.arms[0].rotation.x = -sw * .8; DR.arms[1].rotation.x = sw * .8;
  dani.position.set(D.p.x, Math.abs(Math.sin(D.walk)) * .03, D.p.z);
  // visión
  D.see = canSee();
  if (D.see) {
    const p = platUnder(C.p.x, C.p.z, C.p.y);
    if (p && p.forbid) {
      D.sus = Math.min(100, D.sus + 16 * diff() * dt);
      if (D.lineCd <= 0) { say(pick(L().say.forbid), 2); D.lineCd = 5; }
    }
    if (D.inv && D.state === 'look' && Math.hypot(C.p.x - D.inv.x, C.p.z - D.inv.z) < 2.2) { D.sus = Math.min(100, D.sus + 30); say(pick(L().say.gotcha), 2); D.inv = null; sfx.alert(); }
  } else D.sus = Math.max(0, D.sus - 3 * dt);
  if (D.sus > 60 && !D.heart && D.state !== 'inv') { dIcon.material.map = ICONS.x; dIcon.visible = true; }
  else if (D.state !== 'inv' && D.state !== 'look' && !D.heart) dIcon.visible = false;
  const e = DR.b1, e2 = DR['b-1']; const ang = D.sus / 100 * .6; e.rotation.z = ang; e2.rotation.z = -ang;
  if (D.sus >= 100) caught();
}
function lerpAng(a, b, k) { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * Math.min(1, k); }
function caught() {
  D.sus = 35; S.caught++; combo = 0; comboT = 0;
  say(pick(L().say.caught), 2.6);
  toast(tr('caught'));
  C.p.set(-3.4, .2, 2.9); C.v.set(0, 0, 0); C.stun = 3;
}

/* =================== entrada =================== */
const keys = {};
let joy = {x:0, z:0, id:null, ox:0, oy:0};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (mode === 'dialog' && ['Space', 'Enter', 'KeyE'].includes(e.code)) { e.preventDefault(); nextLine(); return; }
  if (mode !== 'play') { if (e.code === 'Escape' && mode === 'menu') closeMenu(); if (e.code === 'Escape' && mode === 'photo') closePhoto(); return; }
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  if (e.code === 'KeyE' || e.code === 'KeyJ') paw();
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') dash();
  if (e.code === 'Escape' || e.code === 'KeyM') openMenu();
  if (e.code === 'KeyF') photo();
});
addEventListener('keyup', e => { keys[e.code] = false; });
let camYaw = 0, camDist = 7.2, drag = null;
canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.clientX > innerWidth / 2) drag = {id:e.pointerId, x:e.clientX}; });
addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { camYaw -= (e.clientX - drag.x) * .008; drag.x = e.clientX; } });
addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) drag = null; });
canvas.addEventListener('wheel', e => { camDist = clamp(camDist + e.deltaY * .005, 4.5, 11); e.preventDefault(); }, {passive:false});
const joyEl = $('joy'), knob = $('knob');
joyEl.addEventListener('pointerdown', e => { joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; knob.style.display = 'block'; knob.style.left = e.clientX + 'px'; knob.style.top = e.clientY + 'px'; joyEl.setPointerCapture(e.pointerId); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { dx *= m / d; dy *= m / d; } joy.x = dx / m; joy.z = dy / m; knob.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; });
const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.z = 0; knob.style.display = 'none'; knob.firstElementChild.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
const tap = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audio(); if (mode === 'play') fn(); else if (mode === 'dialog') nextLine(); });
tap('bJump', jump); tap('bPaw', paw); tap('bDash', dash);
function jump() {
  if (C.stun > 0) return;
  if (C.ground || C.coyote > 0) { C.v.y = Math.sqrt(2 * 22 * JUMPS[lv('jump')]); C.ground = false; C.coyote = 0; sfx.jump(); }
}
function dash() { if (!lv('dash') || C.dashCd > 0 || C.stun > 0) return; C.dash = .35; C.dashCd = 2; tone(200, 900, .25, 'sawtooth', .05); }

/* =================== menú =================== */
let tab = 'up';
const TABS = ['up', 'band', 'hat', 'diary', 'opt'];
function renderTabs() { $('tabs').innerHTML = TABS.map(id => `<button data-t="${id}">${tr('tab_' + id)}</button>`).join('') + `<button class="x" data-t="x">${tr('close')}</button>`; }
$('tabs').addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return; if (t === 'x') return closeMenu(); tab = t; renderMenu(); });
$('menuBtn').addEventListener('click', openMenu);
function openMenu() { if (mode !== 'play') return; mode = 'menu'; $('menu').classList.add('on'); renderMenu(); }
function closeMenu() { mode = 'play'; $('menu').classList.remove('on'); save(); }
const shopOpen = () => S.q > 4 || S.done;
const row = (cls, name, chip, desc, btn) => `<div class="it ${cls}"><b>${name}${chip != null ? `<em class="chip">${chip}</em>` : ''}</b><p>${desc}</p>${btn}</div>`;
function renderMenu() {
  renderTabs();
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.t === tab);
  const p = $('pane'), lx = L(); let h = '';
  if (tab === 'up') {
    h += `<h3>${tr('shop_t')}</h3><p class="n">${tr('shop_have', {n:fmt(S.chaos)})}</p>`;
    if (!shopOpen()) h += row('lock', tr('shop_closed'), null, tr('shop_closed_d'), '');
    else h += UPS.map(u => { const l = lv(u.id), mx = u.max && l >= u.max, c = mx ? 0 : u.cost(l), [nm, ds] = lx.up[u.id];
      return row('', nm, u.max ? l + '/' + u.max : 'nv ' + l, mx ? tr('maxed') : ds.replace('{h}', u.h ? u.h(l) : ''), `<button data-u="${u.id}" ${mx || S.chaos < c ? 'disabled' : ''}>${mx ? tr('done') : fmt(c)}</button>`); }).join('');
  }
  if (tab === 'band') {
    h += `<h3>${tr('band_t')}</h3><p class="n">${tr('band_d', {n:fmt(cps())})}</p>`;
    if (!shopOpen()) h += row('lock', tr('band_lock_t'), null, tr('band_lock_d'), '');
    else h += BAND.map((b, i) => { const n = S.band[b.id] || 0, c = bandCost(b), locked = i > 0 && !(S.band[BAND[i - 1].id]), [nm, ds] = lx.band[b.id];
      return row(locked ? 'lock' : '', locked ? tr('unknown') : nm, n, locked ? tr('recruit_prev') : ds + ' · +' + fmt(b.cps) + '/s', `<button data-b="${b.id}" ${locked || S.chaos < c ? 'disabled' : ''}>${fmt(c)}</button>`); }).join('');
  }
  if (tab === 'hat') {
    h += `<h3>${tr('hat_t')}</h3><p class="n">${tr('hat_d')}</p>`;
    h += HATS.map(x => { const own = x.ok(), [nm, how] = lx.hats[x.id], on = S.hat === x.id;
      return row(own ? '' : 'lock', nm, null, own ? tr(on ? 'worn' : 'avail') : how, `<button data-h="${x.id}" ${!own || on ? 'disabled' : ''}>${tr(on ? 'worn' : 'wear')}</button>`); }).join('');
  }
  if (tab === 'diary') {
    h += `<h3>${tr('diary_t')}</h3><div class="grid2">` + [['st_broken', fmt(S.broken)], ['st_unseen', fmt(S.unseen)], ['st_caught', S.caught], ['st_cuddles', S.cuddles], ['st_socks', S.socks.length + '/10'], ['st_all', fmt(S.all)]].map(([a, v]) => `<div class="stat"><b>${v}</b>${tr(a)}</div>`).join('') + '</div>';
    h += `<h3>${tr('socks_t')}</h3><p class="n">${tr('socks_d')}</p>`;
    h += `<h3>${tr('chap_t')}</h3>` + lx.chapters.map((c, i) => `<div class="chap ${i ? 'lock' : ''}"><i>${i + 1}</i><div><b>${c}</b><br><small>${i ? tr('ch_dev') : S.done ? tr('ch_done') : tr('ch_now', {q:S.q + 1})}</small></div></div>`).join('');
  }
  if (tab === 'opt') {
    h += `<h3>${tr('opt_t')}</h3>`;
    h += row('', tr('music'), null, tr(S.music ? 'on' : 'off'), `<button data-o="music">${tr(S.music ? 'turn_off' : 'turn_on')}</button>`);
    h += row('', tr('sfx'), null, tr(S.sfx ? 'on' : 'off'), `<button data-o="sfx">${tr(S.sfx ? 'turn_off' : 'turn_on')}</button>`);
    h += row('', tr('lang'), null, tr('lang_d'), `<button data-o="lang">${lang === 'es' ? 'English' : 'Español'}</button>`);
    h += `<h3>${tr('save_t')}</h3><p class="n">${tr('save_d')}</p><textarea id="code" readonly rows="3">${saveCode()}</textarea><div class="pbtns"><button class="btn" data-o="copy">${tr('copy')}</button></div><textarea id="codeIn" rows="3" placeholder="${tr('load_ph')}"></textarea><div class="pbtns"><button class="btn alt" data-o="load">${tr('load')}</button></div><h3></h3>`;
    h += row('', tr('reset'), null, tr('reset_d'), `<button data-o="reset">${tr(resetArm ? 'reset_sure' : 'reset_btn')}</button>`);
  }
  p.innerHTML = h;
}
function setLang(l) { lang = l; S.lang = l; applyLang(); refreshQuest(); save(); }
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => { if (!e.closest('#tabs')) e.innerHTML = tr(e.dataset.t); });
  document.querySelectorAll('.lg').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
}
let resetArm = 0;
$('pane').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.u) { const u = UPS.find(x => x.id === b.dataset.u), l = lv(u.id), c = u.cost(l); if (S.chaos >= c && !(u.max && l >= u.max)) { S.chaos -= c; S.up[u.id] = l + 1; sfx.coin(); if (u.id === 'dash') $('bDash').style.display = 'block'; qEvent('buy'); } }
  if (b.dataset.b) { const x = BAND.find(y => y.id === b.dataset.b), c = bandCost(x); if (S.chaos >= c) { S.chaos -= c; S.band[x.id] = (S.band[x.id] || 0) + 1; sfx.coin(); } }
  if (b.dataset.h) { S.hat = b.dataset.h; setHat(S.hat); sfx.pop(); }
  if (b.dataset.o === 'music') setMusic(!S.music);
  if (b.dataset.o === 'sfx') S.sfx = !S.sfx;
  if (b.dataset.o === 'lang') setLang(lang === 'es' ? 'en' : 'es');
  if (b.dataset.o === 'copy') { const t = $('code'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => toast(tr('code_copied')), () => { try { document.execCommand('copy'); toast(tr('code_copied')); } catch (er) {} }); return; }
  if (b.dataset.o === 'load') { try { const d = JSON.parse(decodeURIComponent(escape(atob($('codeIn').value.trim())))); if (typeof d !== 'object' || d.q == null || d.chaos == null) throw 0; S = Object.assign(fresh(), d); save(); toast(tr('load_ok')); setTimeout(() => location.reload(), 900); } catch (er) { toast(tr('load_bad')); } return; }
  if (b.dataset.o === 'reset') { if (!resetArm) { resetArm = 1; setTimeout(() => { resetArm = 0; }, 3000); } else { try { localStorage.removeItem(KEY); } catch (er) {} location.reload(); return; } }
  save(true); if (mode === 'menu') renderMenu();
});
$('bEnd').addEventListener('click', () => { $('end').classList.remove('on'); mode = 'play'; });
document.querySelectorAll('.lg').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));

/* =================== modo foto =================== */
const POSES = ['sit', 'wave', 'wink', 'loaf'];
let poseI = 0, photoURL = '', photoCanvas = null;
function applyPose(p) {
  const [fl, fr, bl, br] = rig.legs;
  rig.legs.forEach(l => { l.rotation.set(0, 0, 0); l.position.y = .3; });
  cat.rotation.x = 0; rig.head.rotation.set(0, 0, 0); rig.eyes.forEach(e => e.scale.y = 1);
  if (p === 'sit' || p === 'wave' || p === 'wink') { bl.rotation.x = 1.3; br.rotation.x = 1.3; bl.position.y = .22; br.position.y = .22; cat.rotation.x = -.35; rig.head.rotation.x = .3; }
  if (p === 'wave') { fr.rotation.x = -2.4; fr.rotation.z = .3; rig.head.rotation.z = -.2; }
  if (p === 'wink') { rig.eyes[1].scale.y = .12; rig.head.rotation.z = .25; }
  if (p === 'loaf') { rig.legs.forEach(l => { l.rotation.x = l.position.z > 0 ? -1.4 : 1.4; l.position.y = .2; }); rig.head.rotation.z = .15; }
  rig.tail.forEach((t, i) => { t.rotation.set(i === 0 ? -1.3 : .1, 0, Math.sin(i * .5) * .11); });
}
function photo() {
  if (mode !== 'play') return;
  mode = 'photo'; S.photos++;
  $('hud').hidden = true; $('bubble').style.display = 'none';
  shoot();
  $('photo').classList.add('on');
}
function shoot() {
  const p = POSES[poseI++ % POSES.length]; applyPose(p);
  cat.position.copy(C.p); cat.rotation.y = C.yaw;
  const fx = Math.sin(C.yaw), fz = Math.cos(C.yaw);
  const sideA = (poseI % 2 ? .45 : -.45);
  cam.aspect = 4 / 5; cam.updateProjectionMatrix();
  cam.position.set(C.p.x + Math.sin(C.yaw + sideA) * 1.75, C.p.y + .5, C.p.z + Math.cos(C.yaw + sideA) * 1.75);
  cam.lookAt(C.p.x + fx * .15, C.p.y + .45, C.p.z + fz * .15);
  for (const w of walls) w.g.scale.y = .12;
  const W = 1080, H = 1350, rt = renderer.getPixelRatio();
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.render(scene, cam);
  const shot = new Image(); shot.src = canvas.toDataURL('image/jpeg', .92);
  renderer.setPixelRatio(rt); resize();
  shot.onload = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H + 260; const g = c.getContext('2d');
    g.fillStyle = '#fff8e7'; g.fillRect(0, 0, c.width, c.height);
    g.save(); roundRect(g, 40, 40, W - 80, H - 80, 36); g.clip(); g.drawImage(shot, 40, 40, W - 80, H - 80); g.restore();
    g.lineWidth = 8; g.strokeStyle = '#0f3d3e'; roundRect(g, 40, 40, W - 80, H - 80, 36); g.stroke();
    // bocadillo con frase de Michi
    const q = pick(tr('ph_quotes'));
    g.font = '600 46px Fredoka, sans-serif'; const tw = g.measureText(q).width;
    g.fillStyle = '#fff'; roundRect(g, 80, 80, tw + 60, 86, 28); g.fill(); g.stroke();
    g.fillStyle = '#14302f'; g.textBaseline = 'middle'; g.fillText(q, 110, 124);
    g.fillStyle = '#0f3d3e'; g.fillRect(0, H, c.width, 260);
    g.fillStyle = '#ffc533'; g.font = '700 74px Fredoka, sans-serif'; g.fillText(lang === 'es' ? 'Gato destruye casa' : 'Cat Wrecks House', 60, H + 80);
    g.fillStyle = '#fff8e7'; g.font = '600 38px Fredoka, sans-serif'; g.fillText(tr('ph_stats', {b:S.broken, s:S.socks.length, c:S.caught}), 60, H + 158);
    g.fillStyle = '#a9d6cc'; g.font = '500 34px Figtree, sans-serif'; g.fillText(tr('ph_tag'), 60, H + 214);
    photoURL = c.toDataURL('image/png'); photoCanvas = c;
    $('phImg').src = photoURL;
  };
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function closePhoto() { $('photo').classList.remove('on'); $('hud').hidden = false; applyPose('none'); mode = 'play'; resize(); updateCam(0, true); }
$('phAgain').addEventListener('click', shoot);
$('phBack').addEventListener('click', closePhoto);
$('phCopy').addEventListener('click', async () => {
  try { const blob = await new Promise(r => photoCanvas.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]); toast(tr('ph_copied')); }
  catch (e) { toast(tr('ph_nocopy')); }
});
$('photoBtn').addEventListener('click', photo);

/* =================== cámara y paredes =================== */
function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const camPos = new T.Vector3(), camLook = new T.Vector3();
function updateCam(dt, snap) {
  const d = camDist * (innerWidth < innerHeight ? 1.25 : 1);
  const tx = C.p.x + Math.sin(camYaw) * d * .72, tz = C.p.z + Math.cos(camYaw) * d * .72, ty = C.p.y + d * .78;
  const k = snap ? 1 : Math.min(1, dt * 5);
  camPos.x += (tx - camPos.x) * k; camPos.y += (ty - camPos.y) * k; camPos.z += (tz - camPos.z) * k;
  camLook.x += (C.p.x - camLook.x) * k; camLook.y += (C.p.y + .4 - camLook.y) * k; camLook.z += (C.p.z - camLook.z) * k;
  cam.position.copy(camPos); cam.lookAt(camLook);
  sun.position.set(C.p.x + 5, 12, C.p.z + 7); sun.target.position.set(C.p.x, 0, C.p.z);
  const hx = Math.sin(camYaw), hz = Math.cos(camYaw);
  for (const w of walls) {
    const px = clamp(C.p.x, Math.min(w.x0, w.x1), Math.max(w.x0, w.x1)), pz = clamp(C.p.z, Math.min(w.z0, w.z1), Math.max(w.z0, w.z1));
    const vx = px - C.p.x, vz = pz - C.p.z, l = Math.hypot(vx, vz) || .001;
    const cut = (vx * hx + vz * hz) / l > .25 && l < 9;
    w.k += ((cut ? .12 : 1) - w.k) * Math.min(1, dt * 8);
    w.g.scale.y = w.k;
  }
  for (const d of DOORS) {
    const open = doorOpen(d) || d.ajar;
    const vx = d.x - C.p.x, vz = d.z - C.p.z, l = Math.hypot(vx, vz) || .001, cut = (vx * hx + vz * hz) / l > .25 && l < 9;
    d.mesh.visible = !open; d.mesh.scale.y = cut ? .26 : 2.2; d.mesh.position.y = d.mesh.scale.y / 2;
    if (d.knob) d.knob.visible = !open && !cut;
  }
}

/* =================== bucle =================== */
let mode = 'title', now = 0, posT = 0, saveT = 0, uiT = 0, saveN = 0;
const clock = new T.Clock();
camPos.set(0, 8, 8);
function step(dt) {
  now += dt;
  gain(cps() * dt);
  // movimiento
  let ix = 0, iz = 0;
  if (mode === 'play' && C.stun <= 0) {
    if (keys.KeyW || keys.ArrowUp) iz -= 1; if (keys.KeyS || keys.ArrowDown) iz += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1; if (keys.KeyD || keys.ArrowRight) ix += 1;
    ix += joy.x; iz += joy.z;
  }
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
  const cs = Math.cos(camYaw), sn = Math.sin(camYaw);
  const wx = ix * cs + iz * sn, wz = -ix * sn + iz * cs;
  C.dash -= dt; C.dashCd -= dt; C.stun -= dt;
  const sp = 3.1 * (1 + .08 * lv('speed')) * (C.dash > 0 ? 2.4 : 1);
  const acc = C.ground ? 14 : 5;
  C.v.x += (wx * sp - C.v.x) * Math.min(1, dt * acc); C.v.z += (wz * sp - C.v.z) * Math.min(1, dt * acc);
  C.v.y -= 22 * dt;
  C.p.x += C.v.x * dt; C.p.z += C.v.z * dt;
  collide(C.p, .22, C.p.y, .45, true);
  C.p.y += C.v.y * dt;
  const g = groundAt(C.p.x, C.p.z, C.p.y - C.v.y * dt, .05);
  if (C.p.y <= g) { if (!C.ground && C.v.y < -6) { sfx.pop(); puff(C.p); } C.p.y = g; C.v.y = 0; C.ground = true; C.coyote = .1; }
  else { if (C.ground) C.coyote = .1; C.ground = false; C.coyote -= dt; }
  C.p.x = clamp(C.p.x, -9.75, 17.75); C.p.z = clamp(C.p.z, -5.75, 3.75);
  const spd = Math.hypot(C.v.x, C.v.z);
  if (spd > .3) C.yaw = lerpAng(C.yaw, Math.atan2(C.v.x, C.v.z), dt * 12);
  // animación de Michi
  cat.position.copy(C.p); cat.rotation.y = C.yaw;
  C.walk += dt * spd * 4.2;
  const amp = Math.min(1, spd / 2.5) * .7;
  const ph = [0, Math.PI, Math.PI, 0];
  rig.legs.forEach((L, i) => { L.rotation.x = C.ground ? Math.sin(C.walk + ph[i]) * amp : (i < 2 ? -.6 : .6); });
  C.swipe = Math.min(1, C.swipe + dt * 5);
  if (C.swipe < 1) { rig.legs[1].rotation.x = -1.8 * Math.sin(C.swipe * Math.PI); }
  rig.tail.forEach((t, i) => { t.rotation.x = (i === 0 ? -1.1 : .085) + Math.sin(now * 3 + i * .5) * .05; t.rotation.z = Math.sin(now * 2 + i * .45) * (.12 + .1 * (spd < .3)); });
  rig.head.rotation.y = Math.sin(now * .8) * .15; rig.head.rotation.x = C.stun > 0 ? .4 : 0;
  const bl = (now % 4) < .12; rig.eyes.forEach(e => e.scale.y = bl ? .1 : 1);
  rig.body.scale.x = .25 * (1 + Math.sin(now * 3) * .02);
  // posiciones de misión
  if ((posT -= dt) <= 0) {
    posT = .2; qEvent('pos', C.p);
    if (S.q === 4 && !S.mouse && Math.hypot(C.p.x - 3.95, C.p.z - 3.75) < .6) { S.mouse = true; toyMouse.visible = false; qEvent('mouse'); }
    SOCKS.forEach(([x, z], i) => { if (!S.socks.includes(i) && sockMeshes[i].position.distanceTo(new T.Vector3(C.p.x, C.p.y + .18, C.p.z)) < .5) { S.socks.push(i); sockMeshes[i].visible = false; sfx.coin(); toast(tr('sock', {n:S.socks.length})); save(true); } });
  }
  toyMouse.visible = !S.mouse && S.q >= 3;
  // objetos
  for (const it of items) {
    if (!it.alive) { if (!flying.some(f => f.it === it) && (it.timer -= dt) <= 0) spawnItem(it); continue; }
    if (it.grow < 1) { it.grow = Math.min(1, it.grow + dt * 3); it.g.scale.setScalar(it.grow * (1 + (1 - it.grow) * .6)); }
  }
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i]; f.v.y -= 22 * dt;
    const prevY = f.g.position.y;
    f.g.position.addScaledVector(f.v, dt);
    f.g.rotation.x += f.r.x * dt; f.g.rotation.z += f.r.z * dt;
    const p = f.g.position; p.x = clamp(p.x, -9.8, 17.8); p.z = clamp(p.z, -5.8, 3.8);
    const gy = groundAt(p.x, p.z, prevY);
    if (p.y <= gy && f.v.y < 0) { p.y = gy; onShatter(f); flying.splice(i, 1); }
  }
  for (const s of shards) {
    if (!s.alive) continue;
    s.t += dt; s.v.y -= 16 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += s.r.x * dt; s.m.rotation.y += s.r.y * dt;
    const gy = groundAt(s.m.position.x, s.m.position.z, s.m.position.y + .1);
    if (s.m.position.y < gy + .03) { s.m.position.y = gy + .03; s.v.y *= -.3; s.v.x *= .5; s.v.z *= .5; s.r.multiplyScalar(.5); }
    if (s.t > 1.3) s.m.scale.multiplyScalar(.9);
    if (s.t > 1.8) { s.alive = false; s.m.visible = false; }
  }
  // combo
  if (comboT > 0) { comboT -= dt; if (comboT <= 0) combo = 0; }
  // Dani
  if (mode === 'play' || mode === 'title') updateDani(dt);
  // aspiradora
  if (V.active) {
    const dx = C.p.x - V.p.x, dz = C.p.z - V.p.z, d = Math.hypot(dx, dz);
    let tx, tz;
    if (d < 6 && C.p.y < .2) { tx = dx / d; tz = dz / d; } else { V.t -= dt; if (V.t <= 0) { V.t = rnd(1.5, 3); const a = rnd(0, 7); V.dir.set(Math.sin(a), 0, Math.cos(a)); } tx = V.dir.x; tz = V.dir.z; }
    const vs = d < 6 ? 2.3 : 1.2;
    V.p.x += tx * vs * dt; V.p.z += tz * vs * dt;
    const before = V.p.clone(); collide(V.p, .36, 0, .2); if (before.distanceTo(V.p) > .001) V.t = 0;
    V.p.x = clamp(V.p.x, -9.6, 7.6); V.p.z = clamp(V.p.z, -5.6, 3.6);
    if (roomAt(V.p.x, V.p.z) !== 'sala' && roomAt(V.p.x, V.p.z) !== 'cocina') V.p.x = 7;
    V.yaw = lerpAng(V.yaw, Math.atan2(tx, tz), dt * 6);
    vac.position.set(V.p.x, 0, V.p.z); vac.rotation.y = V.yaw;
    V.flash -= dt; vac.children[0].material = V.flash > 0 && (now * 20 | 0) % 2 ? TM(0xffffff) : TM(0x2b2d42);
    if (d < .55 && C.p.y < .25 && C.stun <= 0 && mode === 'play') { C.v.set(dx / d * 7, 6, dz / d * 7); C.stun = .8; combo = 0; sfx.meow(); toast(tr('vac_scare')); }
  }
  marker.rotation.y += dt * 2; marker.position.y += Math.sin(now * 3) * .002;
  sockMeshes.forEach(m => { m.rotation.y += dt * 1.5; });
}
function updateUI(dt) {
  if (bubbleT > 0) {
    bubbleT -= dt; const b = $('bubble');
    if (bubbleT <= 0) b.style.display = 'none';
    else { const v = new T.Vector3(D.p.x, D.sleep ? 1.3 : 2.3, D.sleep ? 3.4 : D.p.z).project(cam); b.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; b.style.top = ((-v.y + 1) / 2 * innerHeight) + 'px'; b.style.visibility = v.z < 1 ? 'visible' : 'hidden'; }
  }
  if ((uiT -= dt) > 0) return; uiT = .1;
  $('chaos').textContent = fmt(S.chaos);
  $('cps').textContent = '+' + fmt(cps()) + '/s';
  const cb = $('combo'); cb.hidden = combo < 2; cb.textContent = tr('streak') + ' x' + dec((1 + .2 * Math.min(combo - 1, 15)).toFixed(1));
  $('susBar').style.width = D.sus + '%';
  $('susTxt').textContent = tr('dani') + ': ' + tr(D.sleep ? 'd_sleep' : D.see ? (D.sus > 60 ? 'd_staring' : 'd_seeing') : D.sus > 60 ? 'd_furious' : D.sus > 25 ? 'd_sus' : D.state === 'inv' ? 'd_inv' : 'd_calm');
  if (lv('dash')) $('bDash').style.display = 'block';
  drawMap();
}
const mapC = $('map').getContext('2d');
function drawMap() {
  const W = 448, H = 160, sx = W / 28, sz = H / 10, X = x => (x + 10) * sx, Z = z => (z + 6) * sz;
  mapC.clearRect(0, 0, W, H);
  for (const id in ROOMS) { const r = ROOMS[id]; mapC.fillStyle = '#' + r.wall.toString(16).padStart(6, '0'); mapC.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * sx, (r.z1 - r.z0) * sz); }
  mapC.fillStyle = 'rgba(20,48,47,.22)';
  for (const c of COL) if (!c.wall && !c.door) mapC.fillRect(X(c.x0), Z(c.z0), (c.x1 - c.x0) * sx, (c.z1 - c.z0) * sz);
  mapC.fillStyle = '#14302f'; for (const c of COL) if (c.wall) mapC.fillRect(X(c.x0), Z(c.z0), Math.max(3, (c.x1 - c.x0) * sx), Math.max(3, (c.z1 - c.z0) * sz));
  for (const d of DOORS) { mapC.fillStyle = doorOpen(d) ? '#fff8e7' : '#ff5a4e'; mapC.fillRect(X(d.x) - 3, Z(d.z0), 6, (d.z1 - d.z0) * sz); }
  const q = Q(); if (q && q.at && !S.done) { mapC.fillStyle = '#ff5a4e'; mapC.beginPath(); mapC.arc(X(q.at[0]), Z(q.at[1]), 7 + Math.sin(now * 5) * 2, 0, 7); mapC.fill(); }
  if (!D.sleep) { mapC.fillStyle = 'rgba(59,178,115,.25)'; mapC.beginPath(); mapC.moveTo(X(D.p.x), Z(D.p.z)); const va = 1 + Math.min(S.q, 9) * .03; mapC.arc(X(D.p.x), Z(D.p.z), (6 + Math.min(S.q, 9) * .25) * sx, Math.PI / 2 - D.yaw - va, Math.PI / 2 - D.yaw + va); mapC.fill(); }
  mapC.fillStyle = '#3bb273'; mapC.beginPath(); mapC.arc(X(D.p.x), Z(D.p.z), 6, 0, 7); mapC.fill();
  if (V.active) { mapC.fillStyle = '#2b2d42'; mapC.beginPath(); mapC.arc(X(V.p.x), Z(V.p.z), 6, 0, 7); mapC.fill(); }
  mapC.fillStyle = '#f28c28'; mapC.strokeStyle = '#14302f'; mapC.lineWidth = 3; mapC.beginPath(); mapC.arc(X(C.p.x), Z(C.p.z), 7, 0, 7); mapC.fill(); mapC.stroke();
}
function loop() {
  const dt = Math.min(clock.getDelta(), .05);
  if (mode === 'title') { camYaw += dt * .15; }
  if (mode === 'dialog' && typing < dFull.length) { typing = Math.min(dFull.length, typing + dt * 55); $('dText').textContent = dFull.slice(0, Math.floor(typing)); }
  if (mode === 'play' || mode === 'title') step(dt); else gain(cps() * dt);
  setMood(V.active ? 'boss' : S.night ? 'night' : 'day');
  updateCam(dt, false);
  renderer.render(scene, cam);
  if (mode !== 'title') updateUI(dt);
  if ((saveT -= dt) <= 0 && mode !== 'title') { saveT = 5; saveN = (saveN + 1) % 4; save(saveN === 0); }
  requestAnimationFrame(loop);
}

/* =================== inicio =================== */
function begin(isNew) {
  audio();
  if (isNew) { const keep = {lang, music:S.music, sfx:S.sfx}; try { localStorage.removeItem(KEY); } catch (e) {} S = Object.assign(fresh(), keep); setHat('none'); sockMeshes.forEach(m => m.visible = true); toyMouse.visible = true; }
  musicStart();
  S.started = true;
  $('title').classList.remove('on'); $('hud').hidden = false;
  C.p.set(-3.4, .2, 2.4); camYaw = 0; updateCam(0, true);
  if (S.night) setNight(true);
  if (S.q === 9 && !S.done) startBoss();
  refreshQuest(); mode = 'play';
  const away = Math.min((Date.now() - S.last) / 1000, 8 * 3600);
  if (!isNew && away > 60 && cps() > 0) { const v = cps() * away * .5; gain(v); toast(tr('away', {n:fmt(v)})); }
  if (isNew || (S.q === 0 && S.qp === 0)) dialog(QUESTS[0].txt.start);
  save();
}
if (S.started) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'bCont'; b.dataset.t = 'cont'; b.textContent = tr('cont'); $('tBtns').prepend(b); $('bNew').classList.add('alt'); b.addEventListener('click', () => begin(false)); }
$('bNew').addEventListener('click', () => begin(true));
applyLang();
addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
if (S.night) setNight(true);
D.p.set(-6, 0, -4.4);
requestAnimationFrame(loop);
addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'title') save(); });
addEventListener('pagehide', () => { if (mode !== 'title') save(); });
}
