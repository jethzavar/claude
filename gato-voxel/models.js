// Personajes, objetos y muebles hechos de cubitos
'use strict';
const PAL = {
  orange:0xf2a65a, stripe:0xd27a3c, cream:0xffe3bf, white:0xfff8ee, pink:0xff9aa8, nose:0xff6f8e, eye:0x221d30,
  coral:0xff5a4e, sun:0xffc533, mint:0xa9d6cc, teal:0x0f3d3e, tealL:0x2f7f7a,
  woodL:0xe0aa6e, wood:0xb97b48, woodD:0x7a4a2c, paint:0xf3ead8, grey:0x8d99a6, greyD:0x4b5361, dark:0x2a2a35,
  glass:0xbfe8f0, steel:0xc5ccd6, gold:0xffcf3f, skin:0xf3c9a2, hair:0x4a2f27, jeans:0x3d5a80, leaf:0x5daa5a, leafD:0x3f8448, soil:0x6b4630
};
const V = VOX.Model;
const S_CAT = .025, S_ITEM = .025, S_PERSON = .05, S_FURN = .0625;

/* ---------- Michi ---------- */
function makeMichi() {
  const g = new THREE.Group();
  const body = new V();
  body.box(-4, 0, -8, 3, 7, 7, (x, y, z) => {
    if (y <= 1) return PAL.cream;
    if (z >= 6 && y <= 5 && x >= -2 && x <= 1) return PAL.white;
    if (y >= 5 && (z + 20) % 4 === 0) return PAL.stripe;
    if ((x === -4 || x === 3) && y >= 3 && (z + 21) % 4 === 0) return PAL.stripe;
    return PAL.orange;
  });
  for (const [x, z] of [[-4, -8], [3, -8], [-4, 7], [3, 7]]) for (let y = 0; y <= 7; y++) if (y === 0 || y === 7) body.set(x, y, z, null);
  for (let x = -4; x <= 3; x++) { body.set(x, 7, -8, null); body.set(x, 7, 7, null); body.set(x, 0, -8, null); }
  for (let z = -8; z <= 7; z++) { body.set(-4, 7, z, null); body.set(3, 7, z, null); }
  // collar con cascabel
  for (let x = -4; x <= 3; x++) for (let y = 2; y <= 6; y++) if (body.has(x, y, 6) && (x === -4 || x === 3 || y === 6)) body.set(x, y, 6, PAL.coral);
  for (let x = -3; x <= 2; x++) body.set(x, 6, 6, PAL.coral);
  body.set(-1, 4, 8, PAL.gold | VOX.GLOW); body.set(0, 4, 8, PAL.gold); body.set(-1, 3, 8, PAL.gold); body.set(0, 3, 8, PAL.sun);
  const bm = VOX.obj(body, S_CAT, [0, 0, 0]); bm.position.y = .1; g.add(bm);

  const head = new V();
  head.box(-5, 0, -4, 4, 8, 4, (x, y, z) => (y >= 7 && (x === -2 || x === 0 || x === 2) && z >= 1) ? PAL.stripe : PAL.orange);
  for (const x of [-5, 4]) for (const y of [0, 8]) for (let z = -4; z <= 4; z++) head.set(x, y, z, null);
  for (const x of [-5, 4]) for (const z of [-4, 4]) for (let y = 0; y <= 8; y++) head.set(x, y, z, null);
  for (let x = -5; x <= 4; x++) { head.set(x, 8, 4, null); head.set(x, 8, -4, null); head.set(x, 0, 4, null); }
  // orejas
  const ear = (x0, dir) => { for (let i = 0; i < 3; i++) for (let k = 0; k < 3 - i; k++) { const x = x0 + dir * k; head.set(x, 9 + i, 0, PAL.orange); head.set(x, 9 + i, -1, PAL.orange); head.set(x, 9 + i, 1, i < 2 && k > 0 && k < 2 - i + 1 ? PAL.pink : PAL.orange); } };
  ear(-4, 1); ear(3, -1);
  // cara
  for (let x = -3; x <= 2; x++) for (let y = 0; y <= 2; y++) head.set(x, y, 4, PAL.white);
  for (const [x0] of [[-4], [1]]) { for (let y = 3; y <= 5; y++) { head.set(x0, y, 4, PAL.eye); head.set(x0 + 1, y, 4, PAL.eye); } head.set(x0, 5, 4, 0xffffff | VOX.GLOW); }
  head.set(-5 + 1, 2, 4, PAL.pink); head.set(3, 2, 4, PAL.pink);
  head.box(-2, 1, 5, 1, 2, 5, PAL.white); head.set(-1, 2, 5, 0xd9536e); head.set(0, 2, 5, 0xd9536e); head.set(-1, 3, 4, 0xf0907e); head.set(0, 3, 4, 0xf0907e); head.set(-1, 0, 5, PAL.white); head.set(0, 0, 5, PAL.white);
  head.set(-2, 1, 5, 0xf3e6da); head.set(1, 1, 5, 0xf3e6da); head.set(-1, 1, 5, 0x5a3a3a); head.set(0, 1, 5, 0x5a3a3a); head.set(-1, 0, 5, PAL.white); head.set(0, 0, 5, PAL.white);
  const hp = new THREE.Group(); hp.position.set(0, .26, .17); g.add(hp);
  const hm = VOX.obj(head, S_CAT, [0, 3, -2]); hp.add(hm);
  // patas
  const legs = [];
  for (const [x, z] of [[-3, 5], [1, 5], [-3, -6], [1, -6]]) {
    const lm = new V(); lm.box(0, -5, 0, 1, -1, 2, (xx, y) => y === -5 ? PAL.white : (y <= -4 ? PAL.cream : PAL.orange));
    const pv = new THREE.Group(); pv.position.set(x * S_CAT, .125, z * S_CAT); pv.add(VOX.obj(lm, S_CAT, [0, 0, 1])); g.add(pv); legs.push(pv);
  }
  // cola en tres partes
  const tail = []; let parent = g;
  for (let i = 0; i < 4; i++) {
    const tm = new V(); tm.box(-1, -1, -4, 0, 0, 0, (x, y, z) => i === 3 && z <= -2 ? PAL.stripe : (z === -2 ? PAL.stripe : PAL.orange));
    const pv = new THREE.Group(); if (i === 0) pv.position.set(0, .26, -.2); else pv.position.set(0, 0, -.1);
    pv.add(VOX.obj(tm, S_CAT, [-.5 + .5, -.5 + .5, 0])); parent.add(pv); parent = pv; tail.push(pv);
  }
  g.userData = {body:bm, head:hp, legs, tail};
  return g;
}

/* ---------- personas (Dani, la abuela) ---------- */
// proporciones de persona: cabeza ~1/6 de la altura, voxeles de 3.5 cm
const PERSONS = {
  dani:{top:PAL.tealL, top2:0x23706a, trim:0x268c84, legs:PAL.jeans, shoes:PAL.coral, hair:PAL.hair, skin:PAL.skin, style:'short'},
  abuela:{top:0xb79ad6, top2:0x8e74b5, trim:0xd8c8ee, legs:0x6b5b95, shoes:0x5a3f28, hair:0xdedde6, skin:0xf0c7a8, style:'bun', glasses:1, skirt:1},
  rosa:{top:0xf07aa0, top2:0xd85f88, trim:0xfff4e6, legs:0xf07aa0, shoes:0x8a5a3c, hair:0x9b8a86, skin:0xe9b996, style:'curlers', skirt:1, floral:1, apron:1, glasses:1}
};
function makePerson(kind) {
  const o = PERSONS[kind || 'dani'], s = .035, g = new THREE.Group();
  const HIP = .84, SH = 1.36, NECK = 1.46;
  const legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const m = new V();
    m.box(0, -24, 0, 3, -1, 3, (x, y) => y <= -22 ? (y === -24 ? 0xf4efe6 : o.shoes) : (o.skirt && y >= -10 ? o.legs : (o.skirt ? o.skin : o.legs)));
    m.box(0, -24, 4, 3, -23, 4, (x, y) => y === -24 ? 0xf4efe6 : o.shoes);
    if (!o.skirt) for (let x = 0; x <= 3; x++) m.set(x, -21, 3, VOX.mix(o.legs, 0x000000, .15));
    const pv = new THREE.Group(); pv.position.set(sx * .1, HIP, 0); pv.add(VOX.obj(m, s, [2, 0, 2])); g.add(pv); legs.push(pv);
  }
  const t = new V();
  t.box(-6, 0, -3, 5, 15, 2, (x, y, z) => {
    if (y <= 1) return o.skirt ? o.legs : (y === 1 && x === -1 && z === 2 ? 0xd9b45a : 0x5b4636);
    if (y === 2) return o.top2;
    if (z === 2 && y >= 3 && y <= 5 && x >= -3 && x <= 2) return o.top2;
    return o.top;
  });
  if (o.skirt) { t.box(-7, -1, -4, 6, 1, 3, o.legs); t.box(-7, -4, -4, 6, -2, 3, (x, y) => y === -4 ? VOX.mix(o.legs, 0x000000, .2) : o.legs); }
  for (const x of [-6, 5]) for (const z of [-3, 2]) t.set(x, 15, z, null);
  for (let z = -3; z <= 2; z++) { t.set(-6, 15, z, null); t.set(5, 15, z, null); }
  if (o.floral) t.paint((x, y, z, c) => (c === o.top || c === o.legs) && VOX.hash(x, y, z) > .8 ? (VOX.hash(z, x, y) > .5 ? 0xfff3a0 : 0xffffff) : undefined);
  if (o.apron) { t.box(-4, -3, 3, 3, 9, 3, (x, y) => y === 9 || x === -4 || x === 3 ? 0xf6d7e0 : o.trim); t.box(-6, 9, 2, 5, 9, 2, 0xf6d7e0); t.box(-2, 1, 4, 1, 3, 4, 0xf6d7e0); }
  if (kind === 'abuela') { for (let y = 3; y <= 14; y++) t.set(-1, y, 2, o.trim); for (const y of [6, 9, 12]) t.set(-1, y, 3, 0xffffff); }
  else {
    t.set(-2, 13, 3, 0xffffff); t.set(-2, 12, 3, 0xffffff); t.set(1, 13, 3, 0xffffff); t.set(1, 11, 3, 0xffffff);
    // huellita en el pecho
    t.box(2, 8, 2, 3, 9, 2, PAL.coral); t.set(1, 10, 2, PAL.coral); t.set(2, 11, 2, PAL.coral); t.set(4, 10, 2, PAL.coral);
    t.box(-4, 14, -4, 3, 16, -4, o.top); t.box(-4, 16, -3, 3, 16, -3, o.top);
  }
  t.box(-2, 16, -2, 1, 17, 1, o.skin);
  const tm = VOX.obj(t, s, [0, 0, 0]); tm.position.y = HIP; g.add(tm);
  for (const sx of [-1, 1]) {
    const m = new V();
    m.box(0, -17, 0, 2, 0, 2, (x, y) => y <= -15 ? o.skin : (y === -14 ? o.top2 : o.top));
    const pv = new THREE.Group(); pv.position.set(sx * .262, SH, 0); pv.add(VOX.obj(m, s, [1.5, 0, 1.5])); g.add(pv); arms.push(pv);
  }
  const h = new V();
  h.box(-4, 0, -4, 3, 7, 3, o.skin);
  // pelo
  h.box(-5, 6, -5, 4, 8, 4, o.hair);
  h.box(-5, 1, -5, 4, 5, -4, o.hair);
  h.box(-5, 3, -4, -5, 5, 1, o.hair); h.box(4, 3, -4, 4, 5, 1, o.hair);
  for (let x = -5; x <= 4; x++) for (let z = -3; z <= 4; z++) if (z === 4) { h.set(x, 6, z, (x >= -1 && x <= 0) ? null : o.hair); }
  if (o.style === 'short') { h.set(-5, 5, 2, o.hair); h.set(4, 5, 2, o.hair); h.box(-3, 9, -2, 1, 9, 2, o.hair); h.set(0, 10, 0, o.hair); h.set(-4, 5, 4, o.hair); h.set(3, 5, 4, o.hair); }
  else if (o.style === 'curlers') {
    h.box(-4, 9, -4, 3, 9, 3, o.hair);
    const cc = [0xff8fb0, 0x7fc4e8, 0xffd25a];
    for (let i = 0, x = -4; x <= 2; x += 2) for (let z = -4; z <= 2; z += 2, i++) { const c = cc[i % 3]; h.box(x, 10, z, x + 1, 10, z + 1, c); }
    h.box(-3, 10, 4, 2, 10, 4, cc[0]);
  }
  else { h.box(-2, 9, -4, 1, 11, -1, o.hair); h.box(-1, 12, -3, 0, 12, -2, o.hair); h.set(-3, 10, -3, 0xb79ad6); }
  // cara
  for (const x of [-3, 1]) { h.box(x, 2, 3, x + 1, 3, 3, PAL.eye); h.set(x, 3, 3, 0xffffff | VOX.GLOW); }
  h.set(-4, 1, 3, 0xf4a3a3); h.set(3, 1, 3, 0xf4a3a3);
  h.box(-1, 2, 3, 0, 2, 3, VOX.mix(o.skin, 0x9b4b4b, .25));
  h.box(-1, 0, 3, 0, 0, 3, 0x9b4b4b);
  h.set(-5, 3, 0, o.skin); h.set(4, 3, 0, o.skin);
  if (o.glasses) for (const x0 of [-3, 1]) for (let x = x0 - 1; x <= x0 + 2; x++) for (let y = 1; y <= 4; y++) if (y >= 2 && (y === 4 ? x >= x0 && x <= x0 + 1 : (x === x0 - 1 || x === x0 + 2))) h.set(x, y, 4, 0xc9a24a);
  const hp = new THREE.Group(); hp.position.set(0, NECK, 0); g.add(hp); hp.add(VOX.obj(h, s, [0, 0, 0]));
  g.userData = {legs, arms, head:hp, kind};
  return g;
}
const makeDani = () => makePerson('dani');

/* ---------- Toby, el perro de Doña Rosa ---------- */
function makeDog() {
  const s = .03, g = new THREE.Group(), BR = 0xc98a4b, BRD = 0x9c6534, WH = 0xfff3e2;
  const body = new V();
  body.box(-4, 0, -9, 3, 7, 8, (x, y, z) => (y <= 2 || (z >= 6 && x >= -2 && x <= 1)) ? WH : (y >= 6 && z > -6 && z < 3 && x > -4 && x < 3 ? BRD : BR));
  for (const x of [-4, 3]) for (const y of [0, 7]) for (let z = -9; z <= 8; z++) body.set(x, y, z, null);
  // collar con placa
  for (let x = -4; x <= 3; x++) for (let y = 1; y <= 7; y++) if (body.has(x, y, 7)) body.set(x, y, 7, x === -4 || x === 3 || y === 7 ? 0x3d7bd9 : body.get(x, y, 7));
  for (let x = -3; x <= 2; x++) body.set(x, 7, 7, 0x3d7bd9);
  body.set(-1, 3, 9, PAL.gold); body.set(0, 3, 9, PAL.gold); body.set(-1, 2, 9, PAL.gold);
  const bm = VOX.obj(body, s, [0, 0, 0]); bm.position.y = .2; g.add(bm);
  const head = new V();
  head.box(-4, 0, -3, 3, 7, 4, (x, y, z) => (z >= 3 && x >= -1 && x <= 0) || y <= 1 ? WH : BR);
  head.box(-2, 0, 5, 1, 3, 8, (x, y, z) => z === 8 && y >= 2 ? 0x2a1d1d : WH);
  head.box(-1, 4, 5, 0, 4, 6, WH);
  for (const x0 of [-3, 1]) { head.set(x0, 5, 5, PAL.eye); head.set(x0 + 1, 5, 5, PAL.eye); head.set(x0, 6, 5, 0xffffff | VOX.GLOW); head.set(x0 + 1, 6, 5, BRD); }
  head.box(-1, -1, 6, 0, -1, 7, 0xff8a9a);
  const hp = new THREE.Group(); hp.position.set(0, .41, .27); g.add(hp); hp.add(VOX.obj(head, s, [0, 2, 0]));
  const ears = [];
  for (const sx of [-1, 1]) { const em = new V(); em.box(0, -6, 0, 1, 0, 3, BRD); const pv = new THREE.Group(); pv.position.set(sx * .135, .16, .02); pv.add(VOX.obj(em, s, [.5, 0, 1.5])); hp.add(pv); ears.push(pv); }
  const legs = [];
  for (const [x, z] of [[-3, 5], [1, 5], [-3, -8], [1, -8]]) {
    const lm = new V(); lm.box(0, -7, 0, 1, 0, 2, (xx, y) => y <= -6 ? WH : BR);
    const pv = new THREE.Group(); pv.position.set((x + 1) * s, .23, z * s); pv.add(VOX.obj(lm, s, [1, 0, 1])); g.add(pv); legs.push(pv);
  }
  const tm = new V(); tm.box(0, 0, -6, 1, 1, 0, (x, y, z) => z <= -5 ? WH : BR);
  const tail = new THREE.Group(); tail.position.set(0, .38, -.27); tail.add(VOX.obj(tm, s, [1, .5, 0])); g.add(tail);
  // huesito en la boca (se ve cuando es amigo y juega)
  g.userData = {body:bm, head:hp, legs, tail, ears};
  return g;
}

/* ---------- Dron Vigía ---------- */
function makeDrone() {
  const s = .04, g = new THREE.Group(), m = new V();
  m.cyl(0, 0, 6, 0, 3, (x, y, z) => y === 3 ? 0x3a3f52 : (y === 0 ? PAL.dark : 0x2b2d42));
  m.cyl(0, 0, 4, 4, 5, 0x3a3f52);
  // franja coral de "seguridad"
  m.cyl(0, 0, 6.2, 1, 1, PAL.coral);
  // ojo
  m.box(-2, 1, 5, 1, 3, 6, PAL.dark); m.box(-1, 1, 7, 0, 2, 7, 0x46e0ff | VOX.GLOW); m.set(-1, 3, 6, 0x46e0ff | VOX.GLOW); m.set(0, 3, 6, 0x46e0ff | VOX.GLOW);
  // sirena
  m.box(-1, 6, -1, 0, 7, 0, 0xff2d2d | VOX.GLOW);
  // brazos
  for (const [ax, az] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let i = 4; i <= 10; i++) { m.set(Math.round(ax * i * .72), 2, Math.round(az * i * .72), PAL.greyD); m.set(Math.round(ax * i * .72) + (ax > 0 ? -1 : 1) * 0, 3, Math.round(az * i * .72), i === 10 ? PAL.steel : PAL.greyD); }
  // garra con globo de agua
  m.box(-1, -3, -1, 0, -1, 0, PAL.steel); m.box(-2, -4, -2, 1, -4, 1, PAL.steel);
  const body = VOX.obj(m, s, [0, 0, 0]); g.add(body);
  const rotors = [];
  const rm = new V(); for (let i = -6; i <= 6; i++) { rm.set(i, 0, 0, 0xd8e0ea); rm.set(0, 0, i, 0xd8e0ea); }
  const rg = VOX.mesh(rm, s, [0, 0, 0]);
  for (const [ax, az] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const r = new THREE.Mesh(rg, [VOX.MAT, VOX.GLOWMAT]); r.position.set(ax * 7.2 * s, 4.2 * s, az * 7.2 * s); g.add(r); rotors.push(r); }
  const wb = new V(); wb.ball(0, 0, 0, 2.4, 2.6, 2.4, (x, y, z) => x === -1 && y === 1 && z === 2 ? 0xffffff : 0x5fb7f0); wb.set(0, 3, 0, 0x3d7bd9);
  const balloon = VOX.obj(wb, s, [0, 0, 0]); balloon.position.y = -7 * s; g.add(balloon);
  g.userData = {rotors, balloon, body};
  return g;
}

/* ---------- Roomba y Aspiradora 3000 ---------- */
function makeRoomba() {
  const m = new V();
  m.cyl(0, 0, 7.5, 0, 1, PAL.greyD); m.cyl(0, 0, 7.5, 2, 2, 0x6b7584); m.cyl(0, 0, 4.5, 3, 3, 0x7d8898);
  m.set(-2, 3, 5, 0x7cf29a | VOX.GLOW); m.set(2, 3, 5, 0x7cf29a | VOX.GLOW); m.box(-6, 1, 6, 6, 1, 7, PAL.dark);
  const o = VOX.obj(m, .04, [0, 0, 0]); const g = new THREE.Group(); g.add(o); return g;
}
function makeBoss() {
  const m = new V();
  m.box(-6, 0, -5, 6, 3, 6, PAL.dark); m.box(-7, 0, 4, 7, 1, 7, PAL.coral);
  m.box(-4, 4, -4, 4, 14, 2, 0x2b2d42); m.box(-4, 7, 3, 4, 10, 3, (x, y) => (x + 4) % 2 === 0 && y > 7 && y < 10 ? PAL.dark : PAL.sun);
  m.box(-3, 12, 3, -2, 13, 3, 0xff2d2d | VOX.GLOW); m.box(2, 12, 3, 3, 13, 3, 0xff2d2d | VOX.GLOW);
  m.set(-4, 15, 3, PAL.dark); m.set(-3, 15, 3, PAL.dark); m.set(-2, 14, 3, PAL.dark); m.set(2, 14, 3, PAL.dark); m.set(3, 15, 3, PAL.dark); m.set(4, 15, 3, PAL.dark);
  m.box(-5, 6, -8, 5, 12, -5, (x, y, z) => VOX.hash(x, y, z) > .7 ? 0xd95a4e : PAL.coral);
  m.box(-1, 15, -2, 0, 26, -1, PAL.steel); m.box(-3, 26, -2, 2, 27, -1, PAL.dark);
  m.box(-5, 4, -5, 5, 5, -5, PAL.coral);
  for (const x of [-6, 6]) m.cyl(x, -3, 2.2, 0, 0, PAL.dark);
  const g = new THREE.Group(); g.add(VOX.obj(m, .043, [0, 0, 0])); return g;
}

/* ---------- objetos ---------- */
// cada objeto: valor, frágil, tamaño (m), nivel de catálogo, constructor en voxeles de 2.5 cm
const ITEMS = {
  vaso:{v:15, fr:1, t:0, b:m => { m.cyl(0, 0, 1.6, 0, 4, 0xcdeef5, 1); m.cyl(0, 0, 1.6, 0, 0, 0xbfe8f0); m.cyl(0, 0, .8, 1, 2, 0xff9e5e); }},
  taza:{v:20, fr:1, t:0, b:m => { m.cyl(0, 0, 2, 0, 3, (x, y) => y === 2 ? PAL.coral : PAL.white); m.box(2, 1, 0, 3, 2, 0, PAL.white); m.set(3, 1, 0, null); m.cyl(0, 0, 1, 3, 3, 0x5a3a28); }},
  plato:{v:12, fr:1, t:0, stack:1, b:m => { m.cyl(0, 0, 3.4, 0, 0, (x, y, z) => Math.hypot(x, z) > 2.6 ? 0x7cc0d8 : PAL.white); }},
  botella:{v:25, fr:1, t:0, b:m => { m.cyl(0, 0, 1.5, 0, 5, 0x67b36a); m.box(-1, 2, 1, 0, 3, 1, PAL.cream); m.box(-1, 6, -1, 0, 8, 0, 0x67b36a); m.box(-1, 9, -1, 0, 9, 0, PAL.coral); }},
  maceta:{v:30, fr:1, t:0, b:m => { m.cyl(0, 0, 2.5, 0, 3, (x, y) => y === 3 ? 0xd9703f : 0xc0603a); m.cyl(0, 0, 2, 3, 3, PAL.soil); m.ball(0, 6, 0, 2.6, 2.6, 2.6, (x, y, z) => VOX.hash(x, y, z) > .6 ? PAL.leafD : PAL.leaf); m.set(1, 8, 1, 0xff8fb0); m.set(-1, 7, 2, 0xff8fb0); }},
  libro:{v:6, fr:0, t:0, b:m => { const c = [PAL.coral, PAL.tealL, PAL.sun, 0x7b6fd6][Math.floor(Math.random() * 4)]; m.box(-1, 0, -2, 0, 5, 2, c); m.box(-1, 1, 2, 0, 4, 2, PAL.cream); }},
  cojin:{v:4, fr:0, t:0, b:m => { m.box(-4, 0, -1, 4, 6, 1, PAL.sun); m.box(-3, 1, 2, 3, 5, 2, PAL.sun); m.box(-1, 2, 2, 1, 4, 2, PAL.coral); }},
  control:{v:10, fr:1, t:0, b:m => { m.box(-1, 0, -3, 0, 0, 3, PAL.dark); m.set(-1, 1, 2, PAL.coral); m.set(0, 1, 0, 0x888888); m.set(-1, 1, -1, 0x888888); }},
  fruta:{v:8, fr:0, t:0, b:m => { m.cyl(0, 0, 3, 0, 1, PAL.woodL); m.ball(-1, 3, 0, 1.5, 1.5, 1.5, 0xe8453c); m.ball(1.5, 3, 1, 1.4, 1.4, 1.4, 0xffd23a); m.ball(.5, 3, -1.5, 1.3, 1.3, 1.3, 0x8ccf4c); }},
  papel:{v:3, fr:0, t:0, b:m => { m.cyl(0, 0, 2, 0, 4, PAL.white); m.cyl(0, 0, .6, 0, 4, 0xd7c6a8); }},
  patito:{v:5, fr:0, t:0, b:m => { m.box(-2, 0, -2, 1, 2, 2, PAL.sun); m.box(-1, 3, 0, 0, 4, 2, PAL.sun); m.set(-1, 3, 3, 0xff8a3c); m.set(0, 3, 3, 0xff8a3c); m.set(-1, 4, 2, PAL.eye); }},
  lampara:{v:55, fr:1, t:0, b:m => { m.cyl(0, 0, 2, 0, 0, PAL.woodD); m.box(0, 1, 0, 0, 6, 0, PAL.woodD); m.cyl(0, 0, 3, 7, 10, 0xfff1c9 | VOX.GLOW); m.cyl(0, 0, 3.4, 10, 10, 0xffe3a0); }},
  florero:{v:40, fr:1, t:0, b:m => { m.cyl(0, 0, 2, 0, 4, 0x6aa9d8); m.cyl(0, 0, 1.2, 5, 6, 0x6aa9d8); for (const [x, z, c] of [[0, 0, PAL.coral], [1, 1, PAL.sun], [-1, 0, 0xff8fb0]]) { m.box(x, 7, z, x, 9, z, PAL.leafD); m.set(x, 10, z, c); } }},
  reloj:{v:35, fr:1, t:0, b:m => { m.box(-3, 0, -1, 2, 5, 1, PAL.coral); m.box(-2, 1, 2, 1, 4, 2, PAL.white); m.set(-1, 3, 2, PAL.dark); m.set(0, 2, 2, PAL.dark); m.box(-3, 6, 0, -2, 6, 0, PAL.sun); m.box(1, 6, 0, 2, 6, 0, PAL.sun); }},
  velas:{v:12, fr:1, t:0, b:m => { m.box(-1, 0, -1, 0, 4, 0, PAL.cream); m.set(-1, 5, -1, 0xffb53a | VOX.GLOW); }},
  galletero:{v:60, fr:1, t:0, b:m => { m.cyl(0, 0, 2.5, 0, 5, 0xf3e4c8); m.cyl(0, 0, 2.6, 6, 6, PAL.coral); m.box(0, 7, 0, 0, 7, 0, PAL.coral); m.box(-1, 2, 3, 0, 3, 3, 0xb5763d); }},
  // nivel 1 del catálogo
  copa:{v:50, fr:1, t:1, b:m => { m.cyl(0, 0, 1.5, 0, 0, 0xd6f0f5); m.box(0, 1, 0, 0, 3, 0, 0xd6f0f5); m.cyl(0, 0, 1.6, 4, 6, 0xcdeef5, 1); m.cyl(0, 0, 1, 4, 4, 0x9b2142); }},
  vino:{v:70, fr:1, t:1, b:m => { m.cyl(0, 0, 1.6, 0, 6, 0x3b1d2c); m.box(-1, 2, 1, 0, 4, 2, PAL.cream); m.box(-1, 7, -1, 0, 10, 0, 0x3b1d2c); m.box(-1, 10, -1, 0, 10, 0, PAL.gold); }},
  jarron:{v:110, fr:1, t:1, b:m => { m.cyl(0, 0, 2, 0, 1, 0x2f6fb0); m.cyl(0, 0, 3, 2, 6, (x, y) => y === 4 ? PAL.white : 0x2f6fb0); m.cyl(0, 0, 2, 7, 8, 0x2f6fb0); m.cyl(0, 0, 2.5, 9, 9, 0x2f6fb0); }},
  laptop:{v:180, fr:1, t:1, b:m => { m.box(-5, 0, -3, 4, 0, 3, PAL.steel); m.box(-5, 1, -4, 4, 6, -4, PAL.steel); m.box(-4, 2, -3, 3, 5, -3, 0x7fd3ff | VOX.GLOW); }},
  bocina:{v:85, fr:1, t:1, b:m => { m.box(-2, 0, -2, 1, 7, 1, PAL.dark); m.cyl(-.5, 2, 1.2, 2, 2, 0x555566); m.box(-1, 5, 2, 0, 6, 2, 0x555566); m.set(-1, 7, 2, PAL.coral | VOX.GLOW); }},
  pecera:{v:140, fr:1, t:1, b:m => { m.box(-4, 0, -3, 3, 0, 2, PAL.dark); m.box(-4, 1, -3, 3, 6, 2, (x, y, z) => (x === -4 || x === 3 || z === -3 || z === 2) ? 0x9fdcef : 0x5fb7e0); m.set(-1, 3, 2, 0xff8a3c); m.set(0, 3, 2, 0xff8a3c); m.set(1, 5, 2, PAL.sun); m.box(-3, 1, -1, -3, 3, -1, PAL.leaf); }},
  perfume:{v:65, fr:1, t:1, b:m => { m.box(-1, 0, -1, 1, 3, 1, 0xf7b7d2); m.set(0, 4, 0, PAL.gold); m.set(0, 5, 0, PAL.gold); }},
  // nivel 2
  trofeo:{v:150, fr:1, t:2, b:m => { m.box(-2, 0, -2, 1, 1, 1, PAL.woodD); m.box(-1, 2, -1, 0, 3, 0, PAL.gold); m.cyl(-.5, -.5, 2.2, 4, 7, PAL.gold); m.box(-4, 6, -1, -3, 7, 0, PAL.gold); m.box(2, 6, -1, 3, 7, 0, PAL.gold); }, shiny:1},
  consola:{v:230, fr:1, t:2, b:m => { m.box(-5, 0, -3, 4, 2, 3, 0xf0f0f0); m.box(-5, 3, -3, 4, 3, 3, PAL.dark); m.set(3, 1, 4, 0x46e0ff | VOX.GLOW); }},
  globo:{v:120, fr:1, t:2, b:m => { m.cyl(0, 0, 2, 0, 0, PAL.woodD); m.box(0, 1, 0, 0, 2, 0, PAL.woodD); m.ball(0, 6, 0, 3.5, 3.5, 3.5, (x, y, z) => VOX.hash(x >> 1, y >> 1, z >> 1) > .55 ? 0x6fbf5a : 0x4f9ad8); }},
  vajilla:{v:95, fr:1, t:2, stack:1, b:m => { m.cyl(0, 0, 3.4, 0, 0, (x, y, z) => Math.hypot(x, z) > 2.6 ? PAL.gold : PAL.white); }},
  // nivel 3
  escultura:{v:420, fr:1, t:3, b:m => { m.box(-3, 0, -3, 2, 1, 2, PAL.dark); m.ball(-.5, 6, -.5, 2.5, 4.5, 2.5, 0xe9e4dc); m.ball(-.5, 11, -.5, 1.6, 1.6, 1.6, 0xe9e4dc); }},
  antiguo:{v:380, fr:1, t:3, b:m => { m.box(-3, 0, -2, 2, 9, 1, 0x6b3a22); m.box(-2, 6, 2, 1, 8, 2, PAL.cream); m.set(-1, 7, 3, PAL.dark); m.box(-1, 1, 2, 0, 4, 2, PAL.gold); }},
  cristal:{v:520, fr:1, t:3, b:m => { m.cyl(0, 0, 2, 0, 0, PAL.gold); m.box(0, 1, 0, 0, 3, 0, PAL.gold); m.cyl(0, 0, 3, 4, 4, PAL.gold); for (const [x, z] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { m.set(x, 5, z, 0xfff6d0 | VOX.GLOW); m.set(x, 3, z, 0xd6f0f5); } m.set(0, 6, 0, 0xfff6d0 | VOX.GLOW); }},
  // nivel 4
  estatua:{v:2500, fr:1, t:4, shiny:1, b:m => { m.box(-4, 0, -4, 3, 1, 3, PAL.dark); m.box(-2, 2, -3, 1, 6, 2, PAL.gold); m.box(-3, 7, -1, 2, 11, 3, PAL.gold); m.box(-3, 12, 0, -2, 13, 1, PAL.gold); m.box(1, 12, 0, 2, 13, 1, PAL.gold); m.box(-1, 2, -5, 0, 3, -4, PAL.gold); m.set(-2, 9, 4, PAL.dark); m.set(1, 9, 4, PAL.dark); }},
  // capítulo 2: la casa de Doña Rosa
  enano:{v:70, fr:1, t:8, b:m => { m.box(-2, 0, -2, 1, 1, 1, 0x4a7fd0); m.box(-2, 2, -2, 1, 5, 1, (x, y) => y === 3 ? 0x5a3f28 : 0x4a7fd0); m.box(-2, 6, -1, 1, 8, 1, 0xf3c9a2); m.box(-2, 5, 2, 1, 7, 2, 0xffffff); m.set(-1, 4, 2, 0xffffff); m.set(0, 4, 2, 0xffffff); m.set(-1, 7, 2, 0xf09a8a); m.set(0, 7, 2, 0xf09a8a); m.set(-2, 8, 2, PAL.eye); m.set(1, 8, 2, PAL.eye); m.box(-2, 9, -2, 1, 10, 1, 0xe8453c); m.box(-1, 11, -1, 0, 12, 0, 0xe8453c); m.set(0, 13, 0, 0xe8453c); }},
  tetera:{v:80, fr:1, t:8, b:m => { m.cyl(0, 0, 3, 0, 4, (x, y, z) => VOX.hash(x, y, z) > .78 ? 0xff8fb0 : 0xfdf6ee); m.cyl(0, 0, 2, 5, 5, 0xfdf6ee); m.set(0, 6, 0, PAL.gold); m.box(3, 2, 0, 5, 2, 0, 0xfdf6ee); m.set(5, 3, 0, 0xfdf6ee); m.box(-4, 1, 0, -4, 3, 0, 0xfdf6ee); m.set(-3, 3, 0, 0xfdf6ee); }},
  figurita:{v:60, fr:1, t:8, b:m => { m.cyl(0, 0, 1.6, 0, 0, PAL.gold); m.box(-1, 1, -1, 0, 4, 0, 0xfdf6ee); m.box(-2, 5, -1, 1, 6, 0, 0xcfe9f5); m.box(-1, 7, -1, 0, 8, 0, 0xfde3d0); m.set(-1, 9, -1, 0x7a4a2c); }},
  pajaro:{v:55, fr:1, t:8, b:m => { m.box(-1, 0, -2, 1, 2, 2, 0x7fc4e8); m.box(-1, 3, 1, 1, 4, 2, 0x7fc4e8); m.set(0, 3, 3, 0xffb53a); m.set(-1, 4, 2, PAL.eye); m.set(1, 4, 2, PAL.eye); m.box(-1, 1, -4, 1, 1, -3, 0x5aa0d0); }},
  regadera:{v:30, fr:0, t:8, b:m => { m.cyl(0, 0, 2.5, 0, 5, 0x6fbf8a); m.box(3, 2, 0, 6, 2, 0, 0x6fbf8a); m.box(6, 3, -1, 7, 4, 1, 0x6fbf8a); m.box(-1, 6, 0, 1, 6, 0, 0x4f9a6a); }},
  estambre:{v:18, fr:0, t:8, roll:1, b:m => { const c = [0xff8fb0, 0x7fc4e8, 0xffd25a, 0x9be08a][Math.floor(Math.random() * 4)]; m.ball(0, 2.5, 0, 2.6, 2.6, 2.6, (x, y, z) => (x + y + z) % 3 ? c : VOX.mix(c, 0xffffff, .35)); m.box(3, 0, 0, 5, 0, 0, c); }},
  // especiales
  abuela:{v:500, fr:1, t:9, b:m => { m.cyl(0, 0, 2, 0, 1, 0xf3e4c8); m.cyl(0, 0, 3.5, 2, 8, (x, y, z) => (y === 4 || y === 6) ? 0x2f6fb0 : ((x + z + y) % 3 === 0 ? 0xc54b6c : 0xf3e4c8)); m.cyl(0, 0, 2, 9, 10, 0xf3e4c8); m.cyl(0, 0, 2.6, 11, 11, 0x2f6fb0); }},
  tele:{v:260, fr:1, t:9, b:m => { m.box(-14, 0, -2, 13, 0, 1, PAL.dark); m.box(-1, 1, -1, 0, 2, 0, PAL.dark); m.box(-16, 3, -1, 15, 19, 0, 0x1c1c24); m.box(-15, 4, 1, 14, 18, 1, 0x3a6fa8 | VOX.GLOW); m.box(-15, 4, 1, -8, 9, 1, 0x7fd36b | VOX.GLOW); m.box(4, 12, 1, 9, 15, 1, 0xffe082 | VOX.GLOW); }}
};
const geoCache = {};
function itemMesh(type) {
  const d = ITEMS[type];
  if (!geoCache[type] || type === 'libro' || type === 'estambre') {
    const m = new V(); d.b(m); const [a, b] = m.bounds();
    geoCache[type] = {g:VOX.mesh(m, S_ITEM, [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]), size:[(b[0] - a[0]) * S_ITEM, (b[1] - a[1]) * S_ITEM, (b[2] - a[2]) * S_ITEM], colors:m.colors()};
  }
  const c = geoCache[type];
  const mesh = new THREE.Mesh(c.g, [d.shiny ? VOX.SHINY : VOX.MAT, VOX.GLOWMAT]); mesh.castShadow = true; mesh.receiveShadow = true;
  return {mesh, size:c.size, colors:c.colors};
}

/* ---------- muebles ---------- */
// partes en metros: [x0,y0,z0,x1,y1,z1,color,sólido]; el frente del mueble mira hacia +z
function furn(parts, extra) {
  const s = S_FURN, m = new V(), col = [];
  let W = 0, D = 0, H = 0;
  for (const p of parts) {
    const [x0, y0, z0, x1, y1, z1, c, solid] = p;
    m.box(Math.round(x0 / s), Math.round(y0 / s), Math.round(z0 / s), Math.round(x1 / s) - 1, Math.round(y1 / s) - 1, Math.round(z1 / s) - 1, c);
    if (solid) col.push([x0, y0, z0, x1, y1, z1, solid === 2]);
    W = Math.max(W, x1); D = Math.max(D, z1); H = Math.max(H, y1);
  }
  if (extra) extra(m, s);
  return Object.assign({m, col, w:W, d:D, h:H, spots:[]}, {});
}
const wobble = (a, b) => (x, y, z) => VOX.hash(x, y >> 2, z) > .5 ? a : b;
const plank = (a, b) => (x, y, z) => (Math.floor(x / 3) + (z % 7 === 0 ? 1 : 0)) % 2 ? a : b;
const FURN = {
  sofa:() => { const c = PAL.coral, cd = 0xe14b41; const f = furn([[.05, 0, .05, .2, .1, .2, PAL.woodD], [2.2, 0, .05, 2.35, .1, .2, PAL.woodD], [.05, 0, .7, .2, .1, .85, PAL.woodD], [2.2, 0, .7, 2.35, .1, .85, PAL.woodD], [0, .1, 0, 2.4, .38, .9, cd, 1], [.19, .38, .22, 1.2, .48, .88, c, 1], [1.2, .38, .22, 2.21, .48, .88, c], [0, .38, 0, 2.4, .88, .22, c, 1], [0, .38, 0, .19, .62, .9, cd, 1], [2.21, .38, 0, 2.4, .62, .9, cd, 1]]); f.spots = [[.5, .48, .4, 'cojin'], [1.9, .48, .4, 'cojin']]; return f; },
  sillon:() => { const f = furn([[0, .1, 0, 1, .38, .9, 0x5e9e95, 1], [0, .38, 0, 1, .9, .22, 0x6fb3a9, 1], [0, .38, 0, .18, .62, .9, 0x5e9e95, 1], [.82, .38, 0, 1, .62, .9, 0x5e9e95, 1], [.18, .38, .22, .82, .46, .86, 0x7fc4b9, 1], [.05, 0, .05, .15, .1, .15, PAL.woodD], [.85, 0, .75, .95, .1, .85, PAL.woodD]]); return f; },
  mesaCentro:() => { const f = furn([[0, .3, 0, 1.6, .4, .8, PAL.woodL, 1], [.05, 0, .05, .15, .3, .15, PAL.wood], [1.45, 0, .05, 1.55, .3, .15, PAL.wood], [.05, 0, .65, .15, .3, .75, PAL.wood], [1.45, 0, .65, 1.55, .3, .75, PAL.wood], [.1, .12, .1, 1.5, .16, .7, PAL.wood, 1]]); f.spots = [[.3, .4, .4], [.8, .4, .3, 'control'], [1.3, .4, .45]]; return f; },
  mueble_tv:() => { const f = furn([[0, 0, 0, 2.2, .5, .5, PAL.paint, 1], [.1, .1, .51, 1.05, .4, .52, PAL.woodL], [1.15, .1, .51, 2.1, .4, .52, PAL.woodL]]); f.spots = [[1.1, .5, .25, 'tele'], [.2, .5, .3], [2, .5, .3, 'bocina']]; return f; },
  estante:(n) => { const c = PAL.woodL, f = furn([[0, 0, 0, 1.3, .06, .4, c, 1], [0, 0, 0, .06, 1.9, .4, c, 1], [1.24, 0, 0, 1.3, 1.9, .4, c, 1], [0, 0, 0, 1.3, 1.9, .05, PAL.wood], [0, .46, 0, 1.3, .52, .4, c, 1], [0, .92, 0, 1.3, .98, .4, c, 1], [0, 1.38, 0, 1.3, 1.44, .4, c, 1], [0, 1.84, 0, 1.3, 1.9, .4, c, 1]]);
    for (const y of [.06, .52, .98, 1.44]) for (const x of [.2, .4, .6]) f.spots.push([x, y, .22, 'libro']);
    for (const y of [.52, .98, 1.44, 1.9]) f.spots.push([.95, y, .22]);
    f.topple = {hp:3, v:220}; return f; },
  lamparaPie:() => { const f = furn([[0, 0, 0, .4, .06, .4, PAL.dark, 1], [.17, .06, .17, .23, 1.45, .23, PAL.dark], [.02, 1.45, .02, .38, 1.75, .38, 0xfff1c9]], (m, s) => { m.box(1, Math.round(1.46 / s), 1, 4, Math.round(1.46 / s), 4, 0xfff6d8 | VOX.GLOW); });
    f.col.push([.12, 0, .12, .28, 1.7, .28]); f.topple = {hp:1, v:90}; f.light = [.2, 1.5, .2]; return f; },
  encimera:(w) => { const f = furn([[0, 0, 0, w, .82, .6, PAL.paint, 1], [0, .82, -.02, w, .9, .62, 0x6e7a86, 1], [0, 0, .58, w, .08, .62, PAL.greyD]], (m, s) => { for (let x = 0; x < w / s; x += 8) m.box(x, 2, Math.round(.6 / s), x, 11, Math.round(.6 / s), 0xd8cdb8); for (let x = 3; x < w / s; x += 8) m.set(x, 11, Math.round(.6 / s), PAL.steel); });
    for (let x = .25; x < w - .1; x += .32) f.spots.push([x, .9, .3]); return f; },
  estufa:() => { const f = furn([[0, 0, 0, .7, .82, .6, PAL.steel, 1], [0, .82, 0, .7, .9, .6, PAL.dark, 1], [.05, .15, .6, .65, .6, .62, 0x2d2d36]], (m, s) => { for (const [x, z] of [[2, 2], [7, 2], [2, 6], [7, 6]]) m.box(x, 14, z, x + 2, 14, z + 2, 0x555560); m.box(1, 3, 10, 9, 9, 10, 0xff8a3c | VOX.GLOW); });
    f.spots = [[.2, .9, .2, 'taza'], [.5, .9, .4]]; return f; },
  refri:() => { const f = furn([[0, 0, 0, .8, 1.85, .7, 0xf4f1ea, 1], [.66, .9, .7, .72, 1.5, .74, PAL.steel], [.66, .3, .7, .72, .7, .74, PAL.steel], [0, .8, .7, .8, .84, .72, 0xd8d3c8]], (m, s) => { m.set(3, 22, 12, PAL.coral); m.set(6, 25, 12, PAL.sun); m.set(4, 18, 12, PAL.tealL); });
    f.spots = [[.4, 1.85, .35, 'galletero']]; return f; },
  mesa:(w, d) => { const f = furn([[0, .7, 0, w, .78, d, PAL.wood, 1], [.05, 0, .05, .15, .7, .15, PAL.woodD], [w - .15, 0, .05, w - .05, .7, .15, PAL.woodD], [.05, 0, d - .15, .15, .7, d - .05, PAL.woodD], [w - .15, 0, d - .15, w - .05, .7, d - .05, PAL.woodD]]);
    for (let x = .3; x < w - .1; x += .5) { f.spots.push([x, .78, .25]); f.spots.push([x, .78, d - .25]); } f.spots.push([w / 2, .78, d / 2, 'centro']); return f; },
  silla:() => furn([[0, .42, 0, .45, .48, .45, PAL.woodL, 1], [0, .48, 0, .45, .95, .06, PAL.woodL], [.03, 0, .03, .09, .42, .09, PAL.wood], [.36, 0, .03, .42, .42, .09, PAL.wood], [.03, 0, .36, .09, .42, .42, PAL.wood], [.36, 0, .36, .42, .42, .42, PAL.wood]]),
  cama:() => { const f = furn([[0, 0, 0, 1.7, .3, 2.1, PAL.woodD, 1], [0, 0, 0, 1.7, 1.05, .12, PAL.woodD, 1], [.05, .3, .1, 1.65, .5, 2.05, PAL.white, 1], [.05, .5, .8, 1.65, .56, 2.05, 0x7fb7d8, 1], [.15, .5, .15, .75, .62, .55, PAL.white], [.95, .5, .15, 1.55, .62, .55, PAL.white]], (m, s) => { m.paint((x, y, z, c) => (c === 0x7fb7d8 && (x + z) % 6 === 0) ? 0x9fcbe6 : undefined); });
    f.spots = [[.5, .62, .35, 'cojin'], [1.25, .62, .35, 'cojin']]; return f; },
  buro:() => { const f = furn([[0, 0, 0, .5, .55, .45, PAL.woodL, 1], [.05, .3, .45, .45, .32, .46, PAL.wood]]); f.spots = [[.25, .55, .22]]; return f; },
  ropero:() => { const f = furn([[0, 0, 0, 1.6, 2, .6, 0xc98d55, 1], [0, 1.94, 0, 1.6, 2, .6, PAL.woodD], [.79, .1, .6, .81, 1.9, .62, PAL.woodD], [.7, .9, .6, .74, 1.2, .64, PAL.gold], [.86, .9, .6, .9, 1.2, .64, PAL.gold]]); f.spots = [[.8, 2, .3, 'abuela']]; return f; },
  comoda:() => { const f = furn([[0, 0, 0, 1.2, .85, .5, 0xe6c79c, 1], [.1, .1, .5, 1.1, .3, .52, 0xd9b484], [.1, .35, .5, 1.1, .55, .52, 0xd9b484], [.1, .6, .5, 1.1, .8, .52, 0xd9b484]]); f.spots = [[.2, .85, .25, 'perfume'], [.55, .85, .25], [.95, .85, .25]]; return f; },
  escritorio:() => { const f = furn([[0, .72, 0, 1.8, .78, .75, PAL.woodL, 1], [0, 0, 0, .5, .72, .75, PAL.paint, 1], [1.72, 0, .05, 1.78, .72, .7, PAL.greyD]]); f.spots = [[.9, .78, .35, 'laptop'], [.3, .78, .25], [1.5, .78, .3, 'taza'], [1.3, .78, .55]]; return f; },
  archivero:() => { const f = furn([[0, 0, 0, .55, 1.1, .6, 0x8fa3b5, 1], [.1, .8, .6, .45, .82, .61, PAL.steel], [.1, .45, .6, .45, .47, .61, PAL.steel]]); f.spots = [[.27, 1.1, .3]]; return f; },
  perchero:() => { const f = furn([[0, 0, 0, .4, .05, .4, PAL.woodD], [.17, .05, .17, .23, 1.75, .23, PAL.woodD], [.05, 1.55, .17, .35, 1.6, .23, PAL.woodD], [.03, 1.1, .1, .25, 1.55, .3, PAL.coral], [.22, 1.25, .12, .38, 1.55, .3, 0x7b6fd6]]); f.col.push([.12, 0, .12, .28, 1.7, .28]); f.topple = {hp:1, v:70}; return f; },
  vitrina:() => { const f = furn([[0, 0, 0, 1.2, .1, .45, PAL.woodD, 1], [0, 0, 0, .07, 1.9, .45, PAL.woodD, 1], [1.13, 0, 0, 1.2, 1.9, .45, PAL.woodD, 1], [0, 0, 0, 1.2, 1.9, .05, PAL.wood], [0, .6, 0, 1.2, .65, .45, PAL.woodD, 1], [0, 1.15, 0, 1.2, 1.2, .45, PAL.woodD, 1], [0, 1.85, 0, 1.2, 1.95, .45, PAL.woodD, 1]]);
    for (const y of [.1, .65, 1.2]) for (const x of [.25, .6, .95]) f.spots.push([x, y, .22, y < .5 ? 'plato' : 'fina']); f.topple = {hp:3, v:300}; return f; },
  plantaAlta:() => { const f = furn([[.05, 0, .05, .45, .4, .45, 0xc0603a, 1]], (m, s) => { for (let i = 0; i < 22; i++) { const y = 7 + i, r = 4 - Math.abs(i - 12) / 4; m.ball(4, y, 4, Math.max(1, r), 1, Math.max(1, r), (x, yy, z) => VOX.hash(x, yy, z) > .5 ? PAL.leaf : PAL.leafD); } });
    f.col.push([.1, 0, .1, .4, 1.6, .4]); f.topple = {hp:1, v:80}; return f; },
  tina:() => furn([[0, 0, 0, 1.7, .55, .8, PAL.white, 1], [.1, .2, .1, 1.6, .56, .7, 0x8fd3e8]], (m, s) => { m.box(2, 9, 2, 25, 8, 10, null); for (let x = 2; x < 26; x++) for (let z = 2; z < 11; z++) { m.set(x, 3, z, 0x8fd3e8); for (let y = 4; y < 9; y++) m.set(x, y, z, null); } }),
  lavabo:() => { const f = furn([[0, 0, 0, .9, .85, .5, PAL.paint, 1], [0, .85, 0, .9, .9, .5, PAL.white, 1], [.4, .9, .05, .5, 1.1, .12, PAL.steel]]); f.spots = [[.15, .9, .3, 'perfume'], [.75, .9, .3, 'vaso']]; return f; },
  wc:() => furn([[.1, 0, .2, .5, .4, .7, PAL.white, 1], [0, .4, .15, .6, .46, .75, PAL.white, 1], [.05, .4, 0, .55, .85, .2, PAL.white, 1]]),
  lavadora:() => { const f = furn([[0, 0, 0, .7, .85, .65, PAL.white, 1]], (m, s) => { m.cyl(5.5, 0, 3.6, 3, 9, 0x9fb0c0); }); f.m.paint((x, y, z, c) => undefined); f.spots = [[.2, .85, .3, 'patito'], [.5, .85, .3, 'papel']]; return f; },
  repisa:(w) => { const f = furn([[0, 1.1, 0, w, 1.15, .25, PAL.woodL, 1]]); for (let x = .2; x < w; x += .3) f.spots.push([x, 1.15, .13]); return f; },
  tapete:(w, d, c1, c2) => { const f = furn([[0, 0, 0, w, .02, d, c1]], (m, s) => { const W = Math.round(w / s), D = Math.round(d / s); for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) if (x < 2 || z < 2 || x >= W - 2 || z >= D - 2 || (x + z) % 9 === 0) m.set(x, 0, z, c2); }); f.flat = 1; return f; },
  consolaEntrada:() => { const f = furn([[0, .75, 0, 1.1, .8, .35, PAL.woodD, 1], [.05, 0, .05, .1, .75, .3, PAL.woodD], [1, 0, .05, 1.05, .75, .3, PAL.woodD]]); f.spots = [[.25, .8, .17], [.8, .8, .17, 'florero']]; return f; },
  arbol:() => { const f = furn([[.4, 0, .4, .6, 1, .6, PAL.woodD, 1]], (m, s) => { m.ball(8, 24, 8, 9, 8, 9, (x, y, z) => VOX.hash(x, y, z) > .55 ? 0x4f9a4f : 0x67b65f); }); return f; },
  arbusto:() => furn([], (m) => { m.ball(5, 4, 5, 6, 4.5, 6, (x, y, z) => VOX.hash(x, y, z) > .8 ? 0xff8fb0 : (VOX.hash(x, y, z) > .4 ? 0x5aa857 : 0x4a9450)); }),
  // valla firme: el gato puede caminar encima
  valla:(w) => { const f = furn([], (m, s) => { const W = Math.round(w / s); for (let x = 0; x < W; x++) { const post = x % 5 === 0; for (let y = 0; y < (post ? 15 : 13); y++) if (post || y >= 12 || y === 3 || y === 8) m.set(x, y, 0, post ? 0xfff8ee : (y >= 12 ? 0xfdfbf5 : 0xf3ead8)); if (!post) m.set(x, 14, 0, null); } });
    f.col.push([0, 0, -.04, w, .875, .1]); f.d = .07; f.h = .94; return f; },
  casitaPerro:() => { const f = furn([[0, 0, 0, 1.1, .7, 1.1, 0xd9703f, 1], [-.06, .7, -.06, 1.16, .78, 1.16, 0x7a4a2c, 1], [.05, .78, .05, 1.05, .86, 1.05, 0x7a4a2c, 1], [.15, .86, .15, .95, .94, .95, 0x7a4a2c, 1]], (m, s) => { m.box(5, 0, 17, 12, 7, 17, null); m.box(6, 8, 17, 11, 8, 17, null); m.box(4, 9, 17, 13, 9, 17, PAL.cream); for (let x = 7; x <= 10; x++) m.set(x, 10, 18, 0x3d7bd9); });
    f.spots = [[.3, .94, .55, 'regadera']]; return f; },
  arriate:(w) => { const f = furn([[0, 0, 0, w, .3, .8, 0xb97b48, 1], [.06, .3, .06, w - .06, .32, .74, PAL.soil]], (m, s) => { const W = Math.round(w / s); for (let x = 2; x < W - 2; x += 3) { const h = 6 + Math.floor(VOX.hash(x, 1, 3) * 4); for (let y = 5; y < h; y++) m.set(x, y, 6, PAL.leafD); m.set(x, h, 6, [0xff8fb0, PAL.sun, 0xff5a4e, 0xffffff][x % 4]); m.set(x, h, 7, PAL.leaf); } });
    for (let x = .35; x < w - .2; x += .7) f.spots.push([x, .32, .4, 'enano']); return f; },
  bebedero:() => { const f = furn([[.15, 0, .15, .55, .1, .55, 0xbfb8ad], [.27, .1, .27, .43, .62, .43, 0xd3ccc0], [0, .62, 0, .7, .72, .7, 0xd3ccc0, 1]], (m, s) => { m.box(2, 11, 2, 8, 11, 8, 0x7fc4e8); }); f.col.push([.27, 0, .27, .43, .62, .43]); f.spots = [[.35, .72, .35, 'pajaro']]; f.topple = {hp:1, v:90}; return f; },
  banca:() => { const f = furn([[0, .4, 0, 1.6, .46, .5, 0x6fb3a9, 1], [0, .46, 0, 1.6, .9, .06, 0x6fb3a9], [.05, 0, .05, .12, .4, .45, PAL.dark], [1.48, 0, .05, 1.55, .4, .45, PAL.dark]]); f.spots = [[.4, .46, .3], [1.2, .46, .3]]; return f; },
  mesaJardin:() => { const f = furn([[0, .68, 0, 1.1, .74, 1.1, 0xfff8ee, 1], [.5, 0, .5, .6, .68, .6, PAL.dark], [.3, 0, .3, .8, .04, .8, PAL.dark], [.52, .74, .52, .58, 1.9, .58, PAL.steel]], (m, s) => { m.cyl(9, 9, 14, 30, 30, (x, y, z) => ((Math.atan2(x - 9, z - 9) * 4 / Math.PI) | 0) % 2 ? PAL.coral : 0xfff8ee); m.cyl(9, 9, 11, 31, 31, PAL.coral); });
    f.col.push([.5, 0, .5, .6, .68, .6]); f.spots = [[.3, .74, .5, 'tetera'], [.8, .74, .3], [.75, .74, .8]]; return f; },
  maceton:() => { const f = furn([[.05, 0, .05, .55, .55, .55, 0xc0603a, 1], [0, .5, 0, .6, .58, .6, 0xd9703f, 1]], (m, s) => { m.ball(5, 14, 5, 5, 6, 5, (x, y, z) => VOX.hash(x, y, z) > .85 ? 0xff5a4e : (VOX.hash(x, y, z) > .45 ? PAL.leaf : PAL.leafD)); }); f.col.push([.1, .5, .1, .5, 1.1, .5]); f.topple = {hp:1, v:60}; return f; },
  farol:() => { const f = furn([[.1, 0, .1, .4, .08, .4, PAL.dark, 1], [.22, .08, .22, .28, 1.7, .28, PAL.dark], [.08, 1.7, .08, .42, 2.0, .42, 0xfff1c9], [.05, 2.0, .05, .45, 2.06, .45, PAL.dark]], (m, s) => { m.box(2, 28, 2, 5, 30, 5, 0xfff6d8 | VOX.GLOW); });
    f.col.push([.18, 0, .18, .32, 1.9, .32]); f.topple = {hp:2, v:120}; f.light = [.25, 1.85, .25]; return f; },
  rosal:() => furn([], (m) => { m.ball(7, 6, 7, 8, 6, 8, (x, y, z) => { const h = VOX.hash(x, y, z); return h > .78 ? (h > .9 ? 0xff3d6e : 0xff8fb0) : (h > .4 ? 0x4f9a4f : 0x3f8448); }); }),
  maquinaCoser:() => { const f = furn([[0, .72, 0, 1.3, .78, .6, PAL.woodL, 1], [.05, 0, .05, .12, .72, .55, PAL.dark], [1.18, 0, .05, 1.25, .72, .55, PAL.dark], [.1, .1, .1, 1.2, .14, .5, PAL.dark]], (m, s) => { m.box(4, 13, 3, 14, 15, 7, 0x2b2d42); m.box(12, 16, 3, 14, 20, 7, 0x2b2d42); m.box(4, 21, 3, 14, 22, 7, 0x2b2d42); m.box(4, 18, 4, 5, 20, 6, PAL.gold); m.set(9, 16, 7, PAL.gold); });
    f.spots = [[1.05, .78, .35, 'estambre'], [.25, .78, .4, 'figurita']]; return f; },
  canasta:() => { const f = furn([[0, 0, 0, .6, .28, .5, 0xd9a066, 1]], (m, s) => { for (let x = 0; x < 10; x++) for (let z = 0; z < 8; z++) if ((x + z) % 2) m.set(x, 3, z, 0xc98d55); });
    f.spots = [[.17, .28, .25, 'estambre'], [.43, .28, .25, 'estambre']]; return f; },
  mecedora:() => { const f = furn([[0, .1, 0, .8, .42, .8, 0xd96b8a, 1], [0, .42, 0, .8, 1.05, .16, 0xc95a7a, 1], [0, .42, 0, .1, .62, .8, PAL.woodD, 1], [.7, .42, 0, .8, .62, .8, PAL.woodD, 1], [.02, 0, -.08, .1, .08, .9, PAL.woodD], [.7, 0, -.08, .78, .08, .9, PAL.woodD]]); f.spots = [[.4, .42, .45, 'estambre']]; return f; },
  cerca:(w) => furn([], (m, s) => { const W = Math.round(w / s); for (let x = 0; x < W; x++) { const post = x % 6 === 0; for (let y = 0; y < (post ? 14 : 12); y++) if (post || y === 4 || y === 10) m.set(x, y, 0, x % 6 === 0 ? 0xfff8ee : 0xf3ead8); } })
};
