// Capítulo 2: la casa de Doña Rosa y su jardín (metros). x hacia la derecha, z hacia abajo (sur). Piso en y = 0.
'use strict';
const HOUSE = {w:14, d:10, wallH:2.5, sill:.875, lintel:2.0, doorH:2.125};
const ROOMS = [
  {id:'cocina', r:[0, 6, 0, 4.5], floor:'tiles', wall:'kitchen'},
  {id:'costura', r:[6, 14, 0, 4.5], floor:'wood', wall:'lilac'},
  {id:'sala', r:[0, 8, 4.5, 10], floor:'wood2', wall:'floral'},
  {id:'dormitorio', r:[8, 14, 4.5, 10], floor:'rosecarpet', wall:'rose'},
  {id:'patio', r:[14, 22, 0, 10], floor:'grass', wall:'stucco', yard:1},
  {id:'jardin', r:[0, 22, 10, 16], floor:'grass', wall:'stucco', yard:1}
];
function roomAt(x, z) { for (const r of ROOMS) if (x >= r.r[0] && x < r.r[1] && z >= r.r[2] && z < r.r[3]) return r; return null; }
const WALLS = [
  {ax:'x', at:0, from:0, to:14, holes:[[1.5, 3.5, 'w'], [8.5, 11, 'w']]},
  {ax:'x', at:10, from:0, to:14, holes:[[1, 2.6, 'w'], [3.5, 4.7, 'f'], [5.8, 7.4, 'w'], [9.5, 12, 'w']]},
  {ax:'z', at:0, from:0, to:10, holes:[[1.5, 3, 'w'], [6.5, 8.5, 'w']]},
  {ax:'z', at:14, from:0, to:10, holes:[[1.5, 2.7, 'd'], [6, 8.5, 'w']]},
  {ax:'x', at:4.5, from:0, to:14, holes:[[1.5, 3.5, 'a'], [10, 11.2, 'd']]},
  {ax:'z', at:6, from:0, to:4.5, holes:[[1.6, 2.8, 'd']]},
  {ax:'z', at:8, from:4.5, to:10, holes:[[5.2, 6.4, 'd']]}
];
const PLACE = [
  // cocina
  ['encimera', 2.3, .44, 0, [4.2]], ['estufa', 4.85, .44, 0], ['refri', .5, 3.4, 1], ['repisa', 2.3, .13, 0, [1.6]],
  ['mesa', 3.6, 2.6, 0, [1.4, .9]], ['silla', 3.3, 3.45, 2], ['silla', 3.9, 3.45, 2],
  // cuarto de costura
  ['maquinaCoser', 8.6, .45, 0], ['canasta', 9.9, .45, 0], ['vitrina', 12.4, .4, 0], ['mecedora', 11.6, 3.3, 2],
  ['mesa', 8.6, 3.0, 0, [1.4, .9]], ['lamparaPie', 13.6, 4.1, 0], ['repisa', 6.26, 3.6, 1, [1.2]], ['tapete', 10.4, 2.4, 0, [3, 1.8, 0xd7c8ee, 0x9b86c9]], ['plantaAlta', 13.5, .5, 0],
  // sala
  ['mueble_tv', 5.8, 4.85, 0], ['sofa', 5.8, 8.3, 2], ['mesaCentro', 5.8, 6.6, 0], ['tapete', 5.8, 6.8, 0, [3.2, 2.2, 0xf2c55c, 0xd96b4f]],
  ['sillon', .95, 6.8, 1], ['vitrina', .4, 8.8, 1], ['lamparaPie', 7.6, 9.6, 0], ['plantaAlta', .5, 5.0, 0], ['perchero', 2.8, 9.55, 0], ['consolaEntrada', 5.6, 9.78, 2],
  // dormitorio
  ['cama', 12.7, 8.85, 2], ['buro', 11.3, 9.5, 2], ['comoda', 9.0, 4.9, 0], ['ropero', 12.6, 4.93, 0], ['lamparaPie', 8.5, 9.5, 0], ['tapete', 11, 7.4, 0, [2.4, 1.6, 0xfbd9e1, 0xe58fa5]],
  // patio
  ['tapete', 15.9, 2.1, 0, [3.2, 3, 0xd8d0c2, 0xb7ada0]], ['mesaJardin', 16.3, 2.4, 0], ['casitaPerro', 20.6, 1.4, 0], ['arriate', 17.8, .62, 0, [3]],
  ['bebedero', 18.3, 4.8, 0], ['arbol', 20.2, 7.6, 0], ['maceton', 14.55, 4.2, 0], ['maceton', 14.55, 5.2, 0], ['farol', 15.2, 9.3, 0], ['banca', 17, 8.8, 2],
  // jardín de enfrente
  ['arriate', 1.7, 10.65, 0, [2.4]], ['arriate', 7.0, 10.65, 0, [2.6]], ['arriate', 11, 10.65, 0, [2.6]], ['tapete', 4.1, 13, 0, [1.1, 5.8, 0xd8d0c2, 0xc9c0ae]],
  ['rosal', 13.2, 10.4, 0], ['banca', 9.5, 15.3, 2], ['maceton', 2.0, 15.3, 0], ['maceton', 6.2, 15.3, 0], ['bebedero', 15.5, 13.2, 0], ['mesaJardin', 18.8, 13.0, 0],
  ['arbol', 20.3, 14.4, 0], ['farol', 3.1, 15.4, 0], ['farol', 12.5, 15.4, 0],
  // vallas (se puede caminar encima)
  ['valla', 18, .1, 0, [8]], ['valla', 21.9, 8, 1, [16]], ['valla', 1.7, 15.9, 0, [3.4]], ['valla', 13.4, 15.9, 0, [17.2]], ['valla', .1, 13, 1, [6]],
  // afuera
  ['arbusto', -1.6, 11, 0], ['arbusto', -1.6, 14.5, 0], ['arbusto', 23, 3, 0], ['arbusto', 23, 11, 0], ['arbusto', 15, -1.2, 0], ['arbusto', 20, -1.2, 0], ['arbol', -3, 5, 0], ['arbol', 25, 15, 0]
];
// ruta de Doña Rosa: de la calle a la sala, y de ahí a cada cuarto
const ENTRY = [[4.1, 19], [4.1, 16.6], [4.1, 12.5], [4.1, 10.7], [4.1, 9.3]];
const ROUTES = {
  sala:[[4.1, 7.4], [3.0, 6.2]],
  cocina:[[4.1, 7.4], [2.5, 5.6], [2.5, 3.9], [1.9, 3.9]],
  costura:[[4.1, 7.4], [2.5, 5.6], [2.5, 3.9], [5.2, 3.9], [5.2, 2.2], [7.2, 2.2], [9.9, 2.0]],
  dormitorio:[[4.1, 7.4], [4.4, 5.6], [7.2, 5.8], [9.2, 5.8], [10.6, 6.9]],
  patio:[[4.1, 10.7], [4.1, 12.2], [13, 12.2], [15.5, 10.5], [17.4, 6.5]],
  jardin:[[4.1, 10.7], [4.1, 12.6], [7, 13.4]]
};
const CAT_BED = [9.2, 13.2];

const CH = {
  id:2, key:'gdc-vox-2', owner:'rosa', homeRoom:'sala', bounds:[.2, 21.8, .2, 15.8], door:[3.5, 10], center:[11, 8], shadow:19,
  bossStart:[11, 13], roombaStart:[3, 7], boss:'drone', outWall:'stucco', yard:1,
  links:[['patio', 'jardin', [18, 9.3], [18, 10.7]]],
  dogStart:[20.6, 2.7, 0],
  pool:['enano', 'tetera', 'figurita', 'pajaro', 'regadera'],
  fina:['figurita', 'tetera', 'pajaro', 'copa'],
  bone:[13.2, 0, 14.4],
  yarn:[[10.6, 0, 2.6], [8.6, .78, 3.0], [17, .46, 8.8], [9.5, .46, 15.3], [12, 0, 13.4], [6.5, 0, 12.8], [16.8, 0, 4.5], [19, 0, 11.5], [3, 0, 7.4], [18.8, .74, 13.3]],
  balloons:[[2.5, 1.4, 2.8], [9.6, 1.5, 2.2], [12.5, 1.45, 3.5], [3, 1.5, 6.2], [6.5, 1.6, 7.2], [10.5, 1.4, 6], [12, 1.7, 7.5], [16.3, 2.1, 2.4], [18.5, 1.4, 5.5], [17, 1.3, 8.2], [7, 1.5, 13.4], [11, 1.4, 14.2], [15.5, 1.6, 13.2], [19, 1.5, 11.8], [2.5, 1.4, 13.5]],
  fresh:{up:{salto:1, garras:4, patas:1, tiempo:1, zoomies:1, cadena:1}, bank:2500, cat:1},
  days:[
    null,
    {T:60, st:[500, 1200, 2200], dog:'sleep', reto:{k:'break', n:14}},
    {T:70, st:[900, 2000, 3600], dog:1, reto:{k:'item', id:'enano'}},
    {T:75, st:[1300, 2900, 5200], dog:1, reto:{k:'chain', n:5}, tw:['estambre']},
    {T:80, st:[1800, 3900, 6800], dog:1, visit:1, reto:{k:'friend'}, tw:['hueso']},
    {T:90, st:[2400, 5200, 9000], night:1, storm:1, visit:1, dog:1, reto:{k:'item', id:'tetera'}, tw:['laser']},
    {T:90, st:[3200, 7000, 12000], visit:1, golden:1, dog:1, reto:{k:'chain', n:10}, tw:['globos', 'mosca']},
    {T:240, boss:1, st:[1, 2, 3]}
  ],
  extra(n, DAYS) {
    const k = Math.pow(1.32, n - 6), b = DAYS[6].st;
    const r = [{k:'break', n:22 + n}, {k:'chain', n:Math.min(14, 5 + (n >> 1))}, {k:'friend'}, {k:'item', id:'tetera'}];
    const pairs = [['estambre'], ['laser'], ['globos'], ['hueso'], ['mosca', 'estambre'], ['globos', 'hueso'], ['laser', 'estambre'], ['mosca', 'laser'], ['hueso', 'laser'], ['globos', 'estambre']];
    let tw = pairs[(n * 7) % 10], reto = r[n % 4]; if (reto.k === 'friend' && !tw.includes('hueso')) tw = tw.concat('hueso');
    return {T:90, st:b.map(x => Math.round(x * k / 50) * 50), dog:1, visit:n % 2 === 0 ? 1 : 0, night:n % 3 === 0 ? 1 : 0, storm:n % 6 === 0 ? 1 : 0, golden:1, reto, extra:1, tw};
  },
  // vecinos y calle (solo decoración, fuera del mapa)
  decor({scene, T, VOX}) {
    const house = (w, d, h, wall, roof, trim, door) => {
      const m = new VOX.Model(), W = w * 4, D = d * 4, H = h * 4;
      for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) {
        if (x > 0 && x < W - 1 && z > 0 && z < D - 1) continue;
        const face = z === D - 1 || z === 0 ? x : z, win = y >= 4 && y <= 7 && face % 8 >= 3 && face % 8 <= 5 && face > 1 && face < (z === D - 1 || z === 0 ? W : D) - 2;
        m.set(x, y, z, y === 0 ? 0x9c8f80 : win ? (y === 4 ? trim : 0xbfe8f0) : (y === H - 1 ? trim : wall));
      }
      if (door) for (let x = door; x < door + 3; x++) for (let y = 1; y < 8; y++) m.set(x, y, D - 1, y === 4 && x === door + 2 ? 0xffc533 : 0x7a4a2c);
      for (let i = 0; i <= D / 2 + 1; i++) for (let x = -1; x <= W; x++) { m.set(x, H + i, i - 1, roof); m.set(x, H + i, D - i, roof); }
      for (let i = 0; i <= D / 2; i++) for (let z = i; z < D - i; z++) { m.set(0, H + i, z, wall); m.set(W - 1, H + i, z, wall); }
      return VOX.obj(m, .25, [0, 0, 0], {jitter:.03});
    };
    const put = (o, x, z, ry) => { o.position.set(x, 0, z); o.rotation.y = ry || 0; scene.add(o); };
    put(house(9, 7, 3, 0xa9d6cc, 0x2f7f7a, 0xfff8ee, 16), 1, -9.5);
    put(house(8, 7, 3, 0xffe1a8, 0xd96b4f, 0xfff8ee, 14), 13, -9.5);
    put(house(7, 9, 3, 0xcfd8f5, 0x5a6fb0, 0xfff8ee, 12), 31, 1, Math.PI / 2);
    put(house(7, 9, 3, 0xf5d0c5, 0x9c5a4a, 0xfff8ee, 12), -2.5, 10, -Math.PI / 2);
    // banqueta y calle
    const plane = (w, d, c, x, z, y) => { const g = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({color:c, roughness:.95})); g.rotation.x = -Math.PI / 2; g.position.set(x, y, z); g.receiveShadow = true; scene.add(g); };
    plane(70, 1.2, 0xd8d0c2, 11, 16.75, -.115); plane(70, 6, 0x4b4f5c, 11, 20.4, -.11);
    for (let x = -20; x < 44; x += 3) plane(1.4, .14, 0xffd25a, x, 20.4, -.1);
    // carrito estacionado
    const car = new VOX.Model();
    car.box(0, 2, 0, 31, 7, 14, (x, y) => y === 2 ? 0x2a2a35 : 0x5fc6b8); car.box(6, 8, 1, 22, 12, 13, (x, y, z) => z === 1 || z === 13 || x === 6 || x === 22 ? 0xbfe8f0 : 0x5fc6b8);
    car.box(6, 13, 1, 22, 13, 13, 0x4fb0a3); for (const [x, z] of [[6, -1], [24, -1], [6, 15], [24, 15]]) car.box(x - 2, 0, z, x + 2, 4, z, 0x2a2a35); car.set(31, 5, 2, 0xfff1c9 | VOX.GLOW); car.set(31, 5, 12, 0xfff1c9 | VOX.GLOW);
    const co = VOX.obj(car, .0625, [16, 0, 7]); co.position.set(12, -.1, 19.3); scene.add(co);
    // buzón
    const mb = new VOX.Model(); mb.box(2, 0, 2, 3, 14, 3, 0x7a4a2c); mb.box(0, 15, 0, 5, 19, 5, 0xff5a4e); mb.box(6, 17, 2, 6, 21, 2, 0xffc533);
    const mo = VOX.obj(mb, .0625, [2.5, 0, 2.5]); mo.position.set(5.3, -.1, 16.5); scene.add(mo);
  }
};
