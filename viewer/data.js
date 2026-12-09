// All sizes in cm. North is up: x grows east, y grows south, z is height.
// Geometry follows the 2019 permit plan (flat 7-4-1, IMG_1471) plus the owner's own measurements.
// rot: 0 faces south (+y), 90 faces west, 180 faces north, 270 faces east.
export const CEIL = 250;

export const ROOMS = {
  living: { name: 'Living + kitchen', c: [540, 400], label: [470, 330], poly: [[315, 0], [661, 0], [661, 440], [766, 440], [766, 800], [315, 800]], floor: '#b9b6ae' },
  cabinet: { name: 'Study', c: [150, 290], label: [150, 225], poly: [[0, 0], [138, 0], [138, 187], [300, 187], [300, 394], [0, 394]], floor: '#b9b6ae' },
  corridor: { name: 'Passage', c: [226, 92], label: [226, 30], poly: [[153, 0], [300, 0], [300, 184], [153, 184]], floor: '#b0ada5' },
  bigbalc: { name: 'Big balcony', c: [488, -78], label: [488, -110], poly: [[315, -140], [661, -140], [661, -12], [315, -12]], floor: '#8a6248' },
  smallbalc: { name: 'Small balcony', c: [-65, 260], label: [-65, 330], vertical: true, poly: [[-118, 0], [-12, 0], [-12, 523], [-118, 523]], floor: '#8f988a' },
  bath: { name: 'Bathroom', c: [105, 506], label: [105, 470], poly: [[0, 406], [209, 406], [209, 607], [0, 607]], floor: '#9fa4a3' },
  hall: { name: '', c: [260, 510], poly: [[221, 406], [300, 406], [300, 607], [221, 607]], floor: '#b0ada5' },
  bedroom: { name: 'Bedroom', c: [150, 718], label: [110, 640], poly: [[0, 619], [299, 619], [299, 817], [0, 817]], floor: '#b9b6ae' },
  child: { name: "Kid's room: not touched", c: [100, -172], label: [140, -118], closed: true, poly: [[-85, -316], [284, -316], [284, -28], [-85, -28]], floor: '#c9c6cf' },
  tech: { name: 'Service balcony: boiler', c: [305, 904], label: [320, 930], closed: true, poly: [[140, 829], [470, 829], [470, 979], [140, 979]], floor: '#a9aaa4' },
};

// o: 'h' runs along x, 'v' along y; f is the wall axis; a..b its extent; op are openings
// op.t: door | glass (door with glass) | win (window with a sill) | pass (open doorway)
export const WALLS = [
  // safe room (mamad) = kid's room, thick concrete
  { o: 'h', f: -330, a: -113, b: 312, th: 28, r: ['child'] },
  { o: 'v', f: -99, a: -344, b: 0, th: 28, r: ['child', 'smallbalc'] },
  { o: 'v', f: 298, a: -344, b: -14, th: 28, r: ['child', 'bigbalc'] },
  { o: 'h', f: -14, a: -124, b: 312, th: 28, r: ['child', 'cabinet', 'corridor', 'smallbalc'], op: [{ a: 205, b: 285, t: 'door', hinge: 'a', side: -1 }] },
  // study: balcony wall, ledge, niche wall, passage wall
  { o: 'v', f: -6, a: 0, b: 400, r: ['cabinet', 'smallbalc'], op: [{ a: 258, b: 378, t: 'glass', hinge: 'b', side: 1, leaf: 120 }] },
  { o: 'h', f: 173.5, a: -6, b: 23, th: 27, r: ['cabinet'] },
  { o: 'v', f: 145.5, a: 0, b: 184, th: 15, r: ['cabinet', 'corridor'] },
  { o: 'h', f: 190.5, a: 138, b: 307, th: 13, r: ['cabinet', 'corridor'], op: [{ a: 160, b: 240, t: 'door', hinge: 'a', side: 1 }] },
  { o: 'h', f: 400, a: -12, b: 307, r: ['cabinet', 'bath', 'hall'] },
  // wall between the west rooms and the living room
  { o: 'v', f: 307.5, a: 0, b: 829, th: 15, r: ['cabinet', 'corridor', 'living', 'hall', 'bedroom'], op: [{ a: 20, b: 160, t: 'pass' }, { a: 406, b: 480, t: 'pass' }] },
  // living room
  { o: 'h', f: -6, a: 301, b: 673, r: ['living', 'bigbalc'], op: [{ a: 320, b: 656, t: 'glass', slide: true }] },
  { o: 'v', f: 667, a: -12, b: 446, r: ['living', 'bigbalc'] },
  { o: 'h', f: 446, a: 661, b: 778, r: ['living'] },
  { o: 'v', f: 772, a: 440, b: 812, r: ['living'], op: [{ a: 455, b: 545, t: 'door', hinge: 'a', side: -1, dark: true }] },
  { o: 'h', f: 806, a: 301, b: 778, r: ['living', 'tech'], op: [{ a: 330, b: 490, t: 'win', sill: 95 }] },
  // bathroom, hall, bedroom
  { o: 'v', f: 215, a: 400, b: 613, r: ['bath', 'hall'], op: [{ a: 430, b: 500, t: 'door', hinge: 'a', side: -1 }] },
  { o: 'h', f: 613, a: -12, b: 307, r: ['bath', 'hall', 'bedroom'], op: [{ a: 224, b: 296, t: 'door', hinge: 'b', side: 1 }] },
  { o: 'v', f: -6, a: 400, b: 829, r: ['bath', 'bedroom', 'smallbalc'], op: [{ a: 450, b: 510, t: 'win', sill: 130 }] },
  { o: 'h', f: 823, a: -12, b: 313, r: ['bedroom', 'tech'], op: [{ a: 25, b: 140, t: 'win', sill: 90 }] },
  // balconies
  { o: 'v', f: -124, a: -6, b: 529, r: ['smallbalc'], low: 105 },
  { o: 'h', f: 529, a: -124, b: -6, r: ['smallbalc'], low: 105 },
  { o: 'h', f: -146, a: 301, b: 673, r: ['bigbalc'], low: 105 },
  { o: 'v', f: 667, a: -146, b: -12, r: ['bigbalc'], low: 105 },
  { o: 'h', f: 985, a: 134, b: 476, r: ['tech'], low: 105 },
  { o: 'v', f: 134, a: 829, b: 991, r: ['tech'], low: 105 },
  { o: 'v', f: 476, a: 812, b: 991, r: ['tech'], low: 105 },
];

const I = (id, name, kind, room, x, y, w, d, h, rot = 0, o = {}) => ({ id, name, kind, room, x, y, w, d, h, rot, ...o });

// Living-room furniture was measured in an older, rotated sketch. LV() turns those numbers into this plan.
// xo ran from the kitchen end towards the balcony window, yo from the TV wall towards the front door.
const WMAP = { N: 'W', S: 'E', E: 'N', W: 'S' };
const LV = (id, name, kind, room, xo, yo, w, d, h, rot = 0, o = {}) => {
  const k = xo < 244 ? 1.06 : 0.96;
  return I(id, name, kind, room, Math.round(315 + yo * k) + (o.dx || 0), Math.round(800 - xo) + (o.dy || 0), w, d, h, (rot + 270) % 360, { ...o, ...(o.on ? { on: WMAP[o.on] } : {}) });
};
const P = (xo, yo) => [Math.round(315 + yo * (xo < 244 ? 1.06 : 0.96)), Math.round(800 - xo)];

const fixed = () => [
  LV('counter', 'Kitchen: hob and sink', 'counter', 'living', 30, 272, 305, 60, 90, 270, { fixed: 1 }),
  LV('counter2', 'Kitchen corner', 'counter', 'living', 80, 395, 40, 60, 90, 180, { fixed: 1, nolabel: 1 }),
  LV('oven', 'Oven tower', 'tower', 'living', 131, 395, 62, 60, 205, 180, { fixed: 1 }),
  LV('fridge', 'Fridge', 'fridge', 'living', 195, 393, 62, 64, 185, 180, { fixed: 1 }),
  LV('island', 'Island', 'island', 'living', 200, 205, 150, 80, 92, 270, { fixed: 1 }),
  LV('st1', 'Bar stool', 'stool', 'living', 262, 155, 42, 42, 98, 90, { soft: 1, seats: 1, nolabel: 1 }),
  LV('st2', 'Bar stool', 'stool', 'living', 262, 205, 42, 42, 98, 90, { soft: 1, seats: 1, nolabel: 1 }),
  LV('st3', 'Bar stool', 'stool', 'living', 262, 255, 42, 42, 98, 90, { soft: 1, seats: 1, nolabel: 1 }),
  LV('shoji', 'Screen', 'shoji', 'living', 10, 62, 100, 5, 180, 270, { soft: 1 }),
  LV('sofaL', 'Corner sofa', 'sofaL', 'living', 575, 280, 240, 160, 78, 180, { color: '#1f5a45', seats: 5, dx: -5 }),
  LV('tv', 'TV', 'tv', 'living', 560, 4, 145, 7, 83, 0, { z: 95, on: 'N', nolabel: 1 }),
  LV('tvstand', 'TV stand', 'lowunit', 'living', 560, 21, 180, 40, 45, 0, { color: '#26231f' }),
  LV('shoes', 'Shoe cabinet', 'drawers', 'living', 411, 344, 80, 30, 120, 180, { color: '#4a2b20' }),
  LV('tree', 'Christmas tree', 'xmas', 'living', 752, 328, 70, 70, 165, 0, { dx: -6 }),
  LV('pelican', 'Pelican', 'poster', 'living', 545, 358, 80, 3, 128, 180, { z: 100, on: 'S', tex: 'pelican', nolabel: 1 }),
  LV('acL', 'Air conditioner', 'ac', 'living', 500, 12, 90, 22, 30, 0, { z: 208, on: 'N', fixed: 1, nolabel: 1 }),
  LV('pl1', 'Plants', 'plant', 'bigbalc', 838, 38, 50, 50, 170, 0, {}),
  LV('pl2', 'Plant', 'plant', 'bigbalc', 900, 32, 34, 34, 80, 0, { nolabel: 1 }),
  LV('ac1', 'Wicker chair', 'acapulco', 'bigbalc', 905, 110, 72, 72, 85, 90, { soft: 1, seats: 1 }),
  LV('ac2', 'Wicker chair', 'acapulco', 'bigbalc', 905, 225, 72, 72, 85, 90, { soft: 1, seats: 1, nolabel: 1 }),
  LV('bst', 'Stool', 'pouf', 'bigbalc', 912, 168, 38, 38, 42, 0, { soft: 1, seats: 1, color: '#33363a', nolabel: 1 }),
  // study
  I('acC', 'Air conditioner', 'ac', 'cabinet', 11, 318, 80, 20, 28, 270, { z: 218, on: 'W', fixed: 1, nolabel: 1 }),
  I('poster3', 'Poster', 'poster', 'cabinet', 2, 222, 50, 3, 75, 270, { z: 125, on: 'W', tex: 'poster3', nolabel: 1 }),
  I('pull', 'Pull-up bar', 'pullup', 'smallbalc', -65, 460, 80, 70, 215, 0, {}),
  // bedroom (from the new video)
  I('bed', 'Bed', 'bed', 'bedroom', 103, 699, 160, 205, 95, 270, { color: '#1f2a3a' }),
  I('bedtv', 'TV unit', 'lowunit', 'bedroom', 279, 755, 110, 40, 42, 90, { color: '#f1efe9' }),
  I('acB', 'Air conditioner', 'ac', 'bedroom', 82, 811, 80, 20, 28, 180, { z: 212, on: 'S', fixed: 1, nolabel: 1 }),
  // bathroom
  I('vanity', 'Vanity with sink', 'vanity', 'bath', 110, 430, 100, 48, 86, 0, { fixed: 1 }),
  I('shower', 'Shower', 'shower', 'bath', 45, 562, 90, 90, 200, 0, { fixed: 1, soft: 1 }),
  I('toilet', 'Toilet', 'toilet', 'bath', 175, 572, 40, 62, 78, 180, { fixed: 1 }),
  // kid's room: shown as it is, nothing moves
  I('kwA', 'Wardrobe', 'wardrobe', 'child', -10, -286, 150, 60, 210, 0, { color: '#f1efe9', fixed: 1, nolabel: 1 }),
  I('kwB', 'Wardrobe', 'wardrobe', 'child', 130, -286, 100, 60, 210, 0, { color: '#f1efe9', fixed: 1, nolabel: 1 }),
  I('kdesk', 'Desk', 'desk', 'child', 254, -200, 120, 60, 75, 90, { color: '#f1efe9', fixed: 1, nolabel: 1 }),
  I('kbed', 'Bed', 'bed', 'child', -25, -140, 120, 200, 60, 0, { color: '#e98a90', fixed: 1, nolabel: 1 }),
  I('kshelf', 'Shelves', 'rack', 'child', 125, -45, 120, 30, 190, 180, { color: '#f1efe9', frame: '#f1efe9', tiers: 6, fixed: 1, nolabel: 1 }),
  I('boiler', 'Boiler', 'boiler', 'tech', 190, 880, 55, 55, 150, 0, { fixed: 1 }),
];

const now = () => [
  ...fixed(),
  I('desk0', 'Desk 180×80', 'desk', 'cabinet', 208, 354, 180, 80, 75, 180, { color: '#5b3429', st: 'go' }),
  I('mon1', 'Dell 27"', 'monitor', 'cabinet', 178, 388, 61, 5, 36, 180, { z: 90, nolabel: 1 }),
  I('mon2', 'Dell 27"', 'monitor', 'cabinet', 240, 388, 61, 5, 36, 180, { z: 90, nolabel: 1 }),
  I('mon3', 'LG 30"', 'monitor', 'cabinet', 290, 345, 70, 5, 31, 90, { z: 88, nolabel: 1 }),
  I('chair', 'Gamdias chair', 'gaming', 'cabinet', 208, 282, 66, 64, 130, 0, { soft: 1, seats: 1 }),
  I('prack', 'Metal rack with printers', 'rack', 'cabinet', 62, 374, 80, 40, 150, 180, { color: '#7a4a2e', frame: '#17181a', tiers: 4, mess: 1, st: 'go' }),
  I('bambu', 'Bambu Lab', 'printer3d', 'cabinet', 62, 374, 39, 38, 42, 180, { z: 150, nolabel: 1 }),
  I('hp', 'HP', 'printer', 'cabinet', 62, 374, 42, 34, 18, 180, { z: 98, nolabel: 1 }),
  I('dryer', 'Clothes dryer', 'dryer', 'cabinet', 120, 262, 170, 50, 92, 0, { st: 'go', seeThrough: 1 }),
  I('sofaB', 'Sofa in the niche', 'sofa', 'cabinet', 44, 82, 150, 85, 80, 270, { color: '#3d3936', seats: 2, st: 'move' }),
  I('shelf0', 'Open wooden shelf', 'rack', 'cabinet', 279, 250, 80, 40, 180, 90, { color: '#c07a3a', frame: '#b46f33', tiers: 5, mess: 1, st: 'go' }),
  I('snow', 'Snowboard', 'board', 'cabinet', 118, 6, 30, 8, 160, 0, { color: '#1c1d20', z: 2, nolabel: 1, on: 'N' }),
  I('kite', 'Kiteboard', 'board', 'cabinet', 90, 6, 42, 8, 135, 0, { color: '#e9e2d0', z: 2, square: 1, nolabel: 1, on: 'N' }),
  I('poster1', 'Poster', 'poster', 'cabinet', 95, 392, 50, 3, 75, 180, { z: 155, on: 'S', tex: 'poster1', nolabel: 1 }),
  I('poster2', 'Poster', 'poster', 'cabinet', 165, 392, 50, 3, 75, 180, { z: 165, on: 'S', tex: 'poster2', nolabel: 1 }),
  LV('krack', 'Black shelf', 'rack', 'living', 128, 19, 85, 35, 150, 0, { color: '#6b3d2b', frame: '#17181a', tiers: 4, jars: 1, st: 'go' }),
  LV('green', 'Folding armchair', 'armchair', 'living', 275, 47, 80, 88, 84, 0, { color: '#4a5b34', seats: 1, mess: 1 }),
  LV('gray', 'Grey armchair', 'armchair', 'living', 738, 205, 95, 92, 98, 90, { color: '#6f6b6b', seats: 1 }),
  LV('rug', 'Rug', 'rug', 'living', 575, 130, 230, 160, 2, 0, { color: '#3b3b3d' }),
  LV('table', 'Coffee table', 'roundtable', 'living', 628, 205, 74, 74, 45, 0, { color: '#1d1e20' }),
  LV('mirror', 'Mirror', 'mirror', 'living', 448, 46, 60, 42, 168, 300, { st: 'go' }),
  LV('cat', 'Cat scratcher', 'cattree', 'living', 455, 22, 34, 34, 62, 0, { nolabel: 1 }),
  LV('vac', 'Vacuum', 'vacuum', 'living', 676, 45, 38, 38, 60, 0, { color: '#a3261f', st: 'go' }),
  LV('basket', 'Basket', 'basket', 'living', 340, 405, 45, 35, 65, 0, { color: '#d19a53', st: 'go', dy: 10 }),
  LV('wshelf', 'Plant shelf', 'rack', 'bigbalc', 871, 336, 120, 40, 180, 180, { color: '#a8683a', frame: '#9c5f33', tiers: 4, green: 1, st: 'go', dx: -4, dy: -3 }),
  LV('surf', 'Surfboard', 'board', 'bigbalc', 816, 300, 57, 8, 240, 270, { color: '#e6efdf', z: 2, nolabel: 1 }),
];

// The owner's plan from the new video: desk into the niche, sofa to the poster wall, shelves above it.
const fresh = () => [
  ...fixed(),
  I('desk', 'Sit-stand desk 160×70', 'desk', 'cabinet', 35, 80, 160, 70, 75, 270, { color: '#8a5a3c', legs: 'T', st: 'buy', note: 'Fits the niche exactly: 160 cm along the balcony wall. Two motors. Behind the chair only 68 cm are left up to the niche wall; a 60 cm deep top gives 78 cm.' }),
  I('mon1', 'Dell 27"', 'monitor', 'cabinet', 5, 50, 61, 5, 36, 270, { z: 92, nolabel: 1 }),
  I('mon2', 'Dell 27"', 'monitor', 'cabinet', 5, 111, 61, 5, 36, 270, { z: 92, nolabel: 1 }),
  I('mon3', 'LG 30" on top', 'monitor', 'cabinet', 5, 80, 70, 5, 31, 270, { z: 131, st: 'move', note: 'Three screens in a row need about 190 cm and the niche is 160. So the LG goes on an upper arm.' }),
  I('chair', 'Gamdias chair', 'gaming', 'cabinet', 106, 80, 66, 64, 130, 90, { soft: 1, seats: 1 }),
  I('sofaB', 'Sofa by the poster wall', 'sofa', 'cabinet', 202, 351, 160, 85, 80, 180, { color: '#3d3936', seats: 2, st: 'move', note: 'Where the desk is now. Kept clear of the balcony door swing.' }),
  I('wshelves', 'Wall shelves above the sofa', 'wallshelf', 'cabinet', 202, 388, 150, 22, 30, 180, { z: 112, on: 'S', st: 'buy', note: 'Two boards of 150×22 cm. Books, figures, decor.' }),
  I('poster1', 'Poster', 'poster', 'cabinet', 160, 392, 50, 3, 75, 180, { z: 158, on: 'S', tex: 'poster1', nolabel: 1 }),
  I('poster2', 'Poster', 'poster', 'cabinet', 245, 392, 50, 3, 75, 180, { z: 158, on: 'S', tex: 'poster2', nolabel: 1 }),
  I('krack', 'Kitchen shelf: printers and books', 'rack', 'cabinet', 282, 252, 85, 35, 150, 90, { color: '#6b3d2b', frame: '#17181a', tiers: 4, studio: 1, st: 'move', note: 'Your idea. Fix it to the wall: the 3D printer shakes it. Check the shelf depth and tier height against your Bambu model.' }),
  I('ward', 'Closed wardrobe 100×45', 'wardrobe', 'corridor', 176, 115, 100, 45, 210, 270, { color: '#efece4', st: 'buy', note: 'In the passage, by the niche wall. 1 m stays free. Snowboard and kite go inside, standing up.' }),
  I('dryer', 'Wall dryer', 'walldry', 'smallbalc', -18, 150, 100, 12, 60, 90, { z: 120, on: 'E', st: 'buy', note: 'Folds flat. Fold it up when the sea wind is strong.' }),
  LV('mirror', 'Mirror by the entrance', 'mirror', 'living', 362, 430, 60, 5, 168, 90, { flat: 1, z: 15, on: 'E', st: 'move', note: 'Hung flat on the wall: frees the way to the hall.' }),
  LV('cat', 'Cat scratcher', 'cattree', 'living', 660, 22, 34, 34, 62, 0, { nolabel: 1 }),
  LV('rug', 'Rug', 'rug', 'living', 575, 130, 230, 160, 2, 0, { color: '#3b3b3d' }),
  LV('table', 'Coffee table', 'roundtable', 'living', 628, 180, 74, 74, 45, 0, { color: '#1d1e20' }),
  LV('surf', 'Surfboard on the wall', 'board', 'living', 172, 5, 240, 7, 57, 0, { horiz: 1, color: '#b5d6ae', z: 168, on: 'N', st: 'move', note: 'Instead of a picture, on two soft brackets. 240 cm length is a guess.' }),
  LV('wshelf', 'Plant shelf', 'rack', 'bigbalc', 871, 336, 120, 40, 180, 180, { color: '#a8683a', frame: '#9c5f33', tiers: 4, green: 1, dx: -4, dy: -3 }),
  LV('gray', 'Grey armchair', 'armchair', 'living', 738, 205, 95, 92, 98, 90, { color: '#6f6b6b', seats: 1 }),
  I('green', 'Folding armchair', 'armchair', 'living', 361, 680, 80, 88, 84, 270, { color: '#4a5b34', seats: 1, st: 'move', note: 'Moved off the hall doorway, next to the kitchen wall.' }),
];

const party = () => {
  const a = fresh().filter((i) => !['rug', 'cat', 'table'].includes(i.id));
  const set = (id, o) => { const i = a.find((k) => k.id === id); if (i) Object.assign(i, o); };
  set('desk', { name: 'Desk raised: board games standing', h: 105 });
  for (const m of ['mon1', 'mon2']) set(m, { z: 122 });
  set('mon3', { z: 161, name: 'LG 30"', st: undefined });
  set('chair', { x: 230, y: 245, rot: 160 });
  set('bed', { seats: 2, name: 'Coats and a quiet corner', coats: 1 });
  set('island', { name: 'Food', food: 1 });
  set('sofaB', { seats: 3 });
  const f = (id, room, x, y, rot) => I(id, 'Folding chair', 'folding', room, x, y, 42, 42, 80, rot, { soft: 1, seats: 1, st: 'buy', nolabel: 1 });
  const fl = (id, xo, yo, rot) => LV(id, 'Folding chair', 'folding', 'living', xo, yo, 42, 42, 80, rot, { soft: 1, seats: 1, st: 'buy', nolabel: 1 });
  a.push(
    LV('table', 'Coffee table', 'roundtable', 'living', 628, 205, 74, 74, 45, 0, { color: '#1d1e20' }),
    LV('bar', 'Bar', 'bartable', 'living', 150, 24, 120, 44, 90, 0, { color: '#2a2624', st: 'buy', note: 'Folding table 120×45. Away from the food, so there is no single queue.' }),
    LV('bin1', 'Trash', 'bin', 'living', 215, 335, 34, 34, 62, 0, { color: '#2f3a36' }),
    LV('bin2', 'Ashtray and trash', 'bin', 'bigbalc', 830, 285, 30, 30, 55, 0, { color: '#2f3a36' }),
    fl('f1', 452, 62, 340), fl('f2', 408, 290, 180), fl('f3', 690, 32, 0), fl('f4', 360, 290, 180),
    f('f5', 'cabinet', 95, 240, 120), f('f6', 'cabinet', 150, 225, 180), f('f7', 'cabinet', 255, 330, 90),
  );
  return a;
};

export const layout = (mode) => (mode === 'now' ? now() : mode === 'new' ? fresh() : party());

const Z = (name, xo, yo, rx, ry, stand, c) => { const [x, y] = P(xo, yo); return { name, x, y, rx: ry, ry: rx, stand, c }; };
export const ZONES = [
  Z('Food', 200, 205, 95, 110, 5, '#d9822b'),
  Z('Bar', 150, 60, 95, 55, 3, '#b3402f'),
  Z('Dancing', 540, 115, 115, 68, 8, '#7a4fb0'),
  Z('Lounge', 620, 275, 165, 80, 2, '#1f7a5a'),
  { name: 'Smoking', x: 488, y: -78, rx: 160, ry: 58, stand: 5, c: '#5d6a73' },
  { name: 'Games and talk', x: 160, y: 290, rx: 135, ry: 92, stand: 4, c: '#2c6fa8' },
  { name: 'Coats, quiet', x: 150, y: 718, rx: 140, ry: 90, stand: 2, c: '#8b5a74' },
];
export const ROUTE = [[790, 500], [700, 500], [560, 470], [330, 443], [260, 443], [260, 600], [260, 660], [260, 443], [330, 443], [520, 560], [440, 470], [480, 300], [480, 60], [480, -60]];
const g = (xo, yo, sit = 0) => [...P(xo, yo), sit];
export const GUESTS = [
  g(120, 190), g(125, 260), g(300, 180), g(305, 250), g(190, 325), g(130, 92), g(205, 92), g(470, 110), g(520, 80), g(560, 130), g(610, 85), g(500, 160), g(650, 130), g(580, 170),
  g(495, 225, 1), g(590, 300, 1), g(640, 300, 1), g(690, 300, 1), g(738, 205, 1), g(345, 200), g(308, 400),
  g(850, 120), g(855, 190), g(860, 240), g(905, 225, 1), g(905, 110, 1),
  [150, 265, 0], [215, 280, 0], [170, 345, 1], [235, 345, 1],
];

// ---------- geometry ----------
export const corners = (i) => {
  const r = (i.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const X = a * i.w / 2, Y = b * i.d / 2; return [i.x + X * c - Y * s, i.y + X * s + Y * c]; });
};
export const bbox = (i) => { const p = corners(i), X = p.map((q) => q[0]), Y = p.map((q) => q[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
const blocks = (i) => !i.soft && i.kind !== 'rug' && !(i.z > 1) && !i.on;
const rects = (i) => {
  if (i.kind !== 'sofaL') return [bbox(i)];
  const r = (i.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  // back runs along -d; the chaise is on the local right
  return [[-i.w / 2, -i.d / 2, i.w / 2, -i.d / 2 + 90], [i.w / 2 - 90, -i.d / 2, i.w / 2, i.d / 2]].map(([a, b, e, f]) => {
    const Q = [[a, b], [e, f]].map(([X, Y]) => [i.x + X * c - Y * s, i.y + X * s + Y * c]);
    return [Math.min(Q[0][0], Q[1][0]), Math.min(Q[0][1], Q[1][1]), Math.max(Q[0][0], Q[1][0]), Math.max(Q[0][1], Q[1][1])];
  });
};
export const inPoly = (x, y, Pl) => { let k = false; for (let a = 0, b = Pl.length - 1; a < Pl.length; b = a++) if (Pl[a][1] > y !== Pl[b][1] > y && x < ((Pl[b][0] - Pl[a][0]) * (y - Pl[a][1])) / (Pl[b][1] - Pl[a][1]) + Pl[a][0]) k = !k; return k; };
export const roomAt = (x, y) => Object.keys(ROOMS).find((k) => inPoly(x, y, ROOMS[k].poly)) || null;
const segD = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };

// The widest "bottleneck" on the way between two points of a room, cm
export function widest(items, room, from, to) {
  const Pl = ROOMS[room].poly, S = 5, obs = items.filter((i) => i.room === room && blocks(i)).flatMap(rects);
  const X0 = Math.min(...Pl.map((p) => p[0])), Y0 = Math.min(...Pl.map((p) => p[1])), X1 = Math.max(...Pl.map((p) => p[0])), Y1 = Math.max(...Pl.map((p) => p[1]));
  const W = Math.ceil((X1 - X0) / S), H = Math.ceil((Y1 - Y0) / S), clr = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = X0 + (i + 0.5) * S, y = Y0 + (j + 0.5) * S; if (!inPoly(x, y, Pl)) continue;
    let d = 1e9; for (let k = 0; k < Pl.length; k++) d = Math.min(d, segD(x, y, Pl[k], Pl[(k + 1) % Pl.length]));
    for (const r of obs) d = Math.min(d, Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3])));
    clr[j * W + i] = d;
  }
  const id = ([x, y]) => Math.floor((y - Y0) / S) * W + Math.floor((x - X0) / S), A = id(from), B = id(to);
  // points at doors sit close to a wall: their own clearance does not count
  for (const p of [from, to]) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = X0 + (i + 0.5) * S, y = Y0 + (j + 0.5) * S; if (Math.hypot(x - p[0], y - p[1]) < 30 && clr[j * W + i] > 0) clr[j * W + i] = Math.max(clr[j * W + i], 60); }
  let lo = 0, hi = 60;
  for (let n = 0; n < 8; n++) {
    const m = (lo + hi) / 2, seen = new Uint8Array(W * H), q = [A]; seen[A] = 1; let ok = false;
    while (q.length) { const c = q.pop(); if (c === B) { ok = true; break; } const i = c % W; for (const e of [i > 0 ? c - 1 : -1, i < W - 1 ? c + 1 : -1, c - W, c + W]) if (e >= 0 && e < W * H && !seen[e] && clr[e] >= m) { seen[e] = 1; q.push(e); } }
    if (ok) lo = m; else hi = m;
  }
  return Math.min(120, Math.round((lo * 2) / 5) * 5);
}

// Free floor in front of the desk, where the chair rolls, cm
function frontGap(items, desk) {
  const Pl = ROOMS[desk.room].poly, r = (desk.rot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), n = [-s, c];
  const obs = items.filter((i) => i !== desk && i.room === desk.room && blocks(i)).map(bbox);
  let best = 1e9;
  for (let t = -desk.w / 2 + 15; t <= desk.w / 2 - 15; t += 10) {
    const p = [desk.x + (n[0] * desk.d) / 2 + t * c, desk.y + (n[1] * desk.d) / 2 + t * s];
    let k = 0;
    for (; k < 200; k++) { const x = p[0] + n[0] * k, y = p[1] + n[1] * k; if (!inPoly(x, y, Pl) || obs.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3])) break; }
    best = Math.min(best, k);
  }
  return best;
}

export function checks(items, mode) {
  const out = [], cab = items.filter((i) => i.room === 'cabinet' && blocks(i)), desk = items.find((i) => i.kind === 'desk' && i.room === 'cabinet');
  if (mode !== 'party' && desk) out.push({ t: 'Chair space behind the desk', v: frontGap(items, desk), min: 100 });
  // balcony door: hinge at (0,378), 120 cm leaf opens into the room
  const hit = [];
  for (const i of cab) { const b = bbox(i), cx = Math.max(b[0], 0), cy = Math.max(b[1], Math.min(378, b[3])); if (b[2] > 0 && b[1] < 378 && b[3] > 258 && Math.hypot(cx, cy - 378) < 118) hit.push(i.name); }
  out.push({ t: 'Study balcony door', ok: !hit.length, txt: hit.length ? ['blocked by', hit] : 'opens fully' });
  out.push({ t: 'Study: door to balcony', v: widest(items, 'cabinet', [200, 210], [15, 318]), min: 80 });
  out.push({ t: "Passage: to the kid's room", v: widest(items, 'corridor', [275, 90], [245, 30]), min: 80 });
  out.push({ t: 'Living: entrance to big balcony', v: widest(items, 'living', [755, 500], [380, 16]), min: 80 });
  out.push({ t: 'Living: entrance to hall', v: widest(items, 'living', [755, 500], [345, 443]), min: 80 });
  if (mode === 'party') out.push({ t: 'Seats', v: seats(items), min: 25, unit: '' });
  return out;
}
export const seats = (items) => items.reduce((s, i) => s + (i.seats || 0), 0);
