// Plano de la casa de Dani (metros). x hacia la derecha, z hacia abajo (sur). Piso en y = 0.
'use strict';
const HOUSE = {w:20, d:13, wallH:2.5, sill:.875, lintel:2.0, doorH:2.125};
const ROOMS = [
  {id:'cocina', r:[0, 7, 0, 6], floor:'tiles', wall:'kitchen'},
  {id:'dormitorio', r:[0, 7, 6, 13], floor:'carpet', wall:'bedroom'},
  {id:'sala', r:[7, 14, 0, 7], floor:'wood', wall:'stripes'},
  {id:'comedor', r:[7, 14, 7, 13], floor:'wood2', wall:'wainscot'},
  {id:'oficina', r:[14, 20, 0, 6.5], floor:'wood3', wall:'mint'},
  {id:'bano', r:[14, 20, 6.5, 13], floor:'smalltiles', wall:'bath'}
];
function roomAt(x, z) { for (const r of ROOMS) if (x >= r.r[0] && x < r.r[1] && z >= r.r[2] && z < r.r[3]) return r; return null; }
// paredes: eje 'x' (a lo largo de x, en z fija) o 'z'; huecos: [desde, hasta, tipo] con tipo 'w' ventana, 'd' puerta, 'a' arco, 'f' puerta principal
const WALLS = [
  {ax:'x', at:0, from:0, to:20, holes:[[2, 4.5, 'w'], [9, 12, 'w'], [16, 18.5, 'w']]},
  {ax:'x', at:13, from:0, to:20, holes:[[4.3, 5.8, 'w'], [8, 9.3, 'w'], [10, 11.2, 'f'], [12, 13.3, 'w'], [16, 18, 'w']]},
  {ax:'z', at:0, from:0, to:13, holes:[[2, 4, 'w'], [8.5, 11, 'w']]},
  {ax:'z', at:20, from:0, to:13, holes:[[2, 4, 'w'], [9, 11, 'w']]},
  {ax:'z', at:7, from:0, to:13, holes:[[3, 4.2, 'd'], [9.5, 10.7, 'd']]},
  {ax:'x', at:6, from:0, to:7, holes:[]},
  {ax:'x', at:7, from:7, to:14, holes:[[9, 12.4, 'a']]},
  {ax:'z', at:14, from:0, to:13, holes:[[2.5, 3.7, 'd'], [9.5, 10.7, 'd']]},
  {ax:'x', at:6.5, from:14, to:20, holes:[]}
];
// muebles: [tipo, centro x, centro z, giro (0 = el frente mira al sur, 1 = este, 2 = norte, 3 = oeste), argumentos]
const PLACE = [
  ['encimera', 2.5, .44, 0, [4.4]], ['estufa', 5.1, .44, 0], ['refri', 6.3, .5, 0], ['mesa', 3, 3.4, 0, [1.6, 1]],
  ['silla', 2.6, 2.6, 0], ['silla', 3.4, 2.6, 0], ['silla', 2.6, 4.2, 2], ['silla', 3.4, 4.2, 2], ['plantaAlta', .5, 5.5, 0], ['repisa', .26, 1.25, 1, [1.4]],
  ['mueble_tv', 10.5, .4, 0], ['sofa', 10.5, 4.9, 2], ['mesaCentro', 10.5, 2.9, 0], ['tapete', 10.5, 3.3, 0, [3.4, 2.4, 0xf2c55c, 0xd96b4f]],
  ['estante', 13.66, 1.25, 3], ['sillon', 8.15, 1.6, 1], ['lamparaPie', 7.55, 5.95, 0], ['plantaAlta', 13.5, 6.4, 0],
  ['mesa', 10.5, 9.9, 0, [2.6, 1.3]], ['silla', 9.7, 8.95, 0], ['silla', 10.5, 8.95, 0], ['silla', 11.3, 8.95, 0], ['silla', 9.7, 10.85, 2], ['silla', 10.5, 10.85, 2], ['silla', 11.3, 10.85, 2],
  ['vitrina', 7.36, 11.7, 1], ['perchero', 13.55, 11.6, 0], ['consolaEntrada', 12.6, 12.68, 2], ['tapete', 10.6, 12.3, 0, [1.4, .8, 0x7b5a3c, 0x5a3f28]],
  ['cama', 2, 11.8, 2], ['buro', .62, 12.6, 2], ['buro', 3.3, 12.6, 2], ['ropero', 6.56, 7.15, 3], ['comoda', 2.5, 6.39, 0], ['buro', 5.4, 6.4, 0], ['repisa', 5.65, 6.26, 0, [1.1]], ['tapete', 2.1, 9.1, 0, [2.2, 1.4, 0xa9d6cc, 0x6fb3a9]], ['lamparaPie', .5, 7, 0],
  ['escritorio', 17.2, .53, 0], ['silla', 17.2, 1.45, 2], ['archivero', 14.6, .47, 0], ['estante', 19.66, 5.3, 3], ['plantaAlta', 19.5, .6, 0], ['lamparaPie', 14.55, 6, 0],
  ['tina', 19.46, 11.9, 3], ['lavabo', 15.2, 6.89, 0], ['wc', 16.6, 6.98, 0], ['lavadora', 18.7, 6.97, 0], ['repisa', 17.3, 12.74, 2, [1.2]], ['tapete', 16.6, 10, 0, [1.6, 1, 0xffffff, 0x8fd3e8]],
  // jardín
  ['arbol', -3, -3, 0], ['arbol', 23.5, -2, 0], ['arbol', -3.5, 16, 0], ['arbol', 24, 15.5, 0], ['arbol', 26, 6, 0],
  ['arbusto', 1, -1.2, 0], ['arbusto', 6, -1.2, 0], ['arbusto', 14, -1.2, 0], ['arbusto', 19, -1.2, 0], ['arbusto', 7.5, 13.9, 0], ['arbusto', 14.2, 13.9, 0], ['arbusto', 2, 13.9, 0], ['arbusto', 18, 13.9, 0], ['arbusto', -1.4, 6, 0], ['arbusto', 21.4, 7, 0]
];
// ruta de Dani: de la puerta a cada cuarto (puntos libres de muebles)
const ENTRY = [[10.6, 14.2], [10.6, 12.1]];
const ROUTES = {
  comedor:[[12.8, 11.9], [12.8, 8.3]],
  sala:[[12.8, 11.9], [12.8, 8.3], [12.6, 6.2], [12.6, 3.3]],
  cocina:[[12.8, 11.9], [12.8, 8.3], [8.9, 6.3], [8.9, 3.6], [7, 3.6], [5.4, 2.2]],
  oficina:[[12.8, 11.9], [12.8, 8.3], [12.6, 6.2], [12.6, 3.1], [14, 3.1], [16, 3.3]],
  dormitorio:[[8.4, 12], [8.4, 10.1], [7, 10.1], [5.2, 9.6]],
  bano:[[12.8, 11.9], [12.8, 10.1], [14, 10.1], [16, 9.8]]
};
const CAT_BED = [8.1, 6.35];

// datos del capítulo para el motor
const CH = {
  id:1, key:'gdc-vox-1', owner:'dani', homeRoom:'comedor', bounds:[.2, 19.8, .2, 12.8], door:[10, 13], center:[10, 6.5], shadow:17,
  bossStart:[10.5, 2.2], roombaStart:[16.5, 9.5], boss:'vacuum',
  balloons:[[3, 1.4, 4.5], [5.6, 1.3, 2], [9, 1.5, 2.5], [12, 1.35, 4.2], [10.5, 1.55, 6.2], [8.5, 1.4, 9.6], [12.4, 1.6, 10.5], [10.5, 1.8, 9.9], [16.5, 1.4, 3], [18.6, 1.5, 4.5], [2, 1.5, 9], [4.5, 1.3, 11], [16.5, 1.5, 9.5], [9.2, 1.7, 11.5]],
  gran:{lie:[11.42, .5, 4.82], rot:Math.PI / 2, head:[9.75, .7, 4.82], stand:[10.2, 4.1], clear:[9.3, 11.7, 4.4, 5.4]},
  days:[
    null,
    {T:60, st:[300, 800, 1500], reto:{k:'break', n:12}},
    {T:70, st:[700, 1600, 3000], reto:{k:'chain', n:4}, tw:['mosca']},
    {T:75, st:[1100, 2500, 4500], roomba:1, reto:{k:'item', id:'abuela'}},
    {T:80, st:[1600, 3500, 6000], roomba:1, visit:1, reto:{k:'nocatch'}, tw:['globos']},
    {T:90, st:[2200, 4800, 8000], night:1, storm:1, roomba:1, visit:1, reto:{k:'item', id:'tele'}, tw:['laser']},
    {T:90, st:[3000, 6500, 11000], roomba:1, golden:1, reto:{k:'chain', n:10}, tw:['abuela']},
    {T:240, boss:1, st:[1, 2, 3]}
  ],
  extra(n, DAYS) {
    const k = Math.pow(1.32, n - 6), b = DAYS[6].st;
    const r = [{k:'break', n:20 + n}, {k:'chain', n:Math.min(14, 5 + (n >> 1))}, {k:'nocatch'}, {k:'item', id:'tele'}];
    const pairs = [['mosca'], ['laser'], ['globos'], ['abuela'], ['mosca', 'laser'], ['globos', 'mosca'], ['laser', 'abuela'], ['globos', 'laser'], ['mosca', 'abuela'], ['globos', 'abuela']], tw = pairs[(n * 7) % 10];
    return {T:90, st:b.map(x => Math.round(x * k / 50) * 50), roomba:1, visit:n % 2 === 0 && !tw.includes('abuela') ? 1 : 0, night:n % 3 === 0 ? 1 : 0, storm:n % 6 === 0 ? 1 : 0, golden:1, reto:r[n % 4], extra:1, tw};
  }
};
