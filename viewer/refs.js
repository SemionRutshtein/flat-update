import { t } from './i18n.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PHOTO = 'Your photo of 17 Dec, rearranged by AI. It shows the mood; trust the 3D model for sizes.';
const RENDER = 'Rendered from the 3D model with your sizes.';
const ROOMS = [
  { n: 'Living room and kitchen', cam: 'livin', img: [['living-photo.jpg', PHOTO, 1136, 1404], ['living-3d.jpg', RENDER, 1500, 1000], ['kitchen-3d.jpg', RENDER, 1500, 1000]],
    out: ['Rug: roll it up, under the bed.', 'Grey armchair: to the study niche. Green folding armchair: fold it, to storage.', 'Mirror: to the bedroom. With 30 people a leaning mirror can fall.', 'Laundry, basket, vacuum, tools, toys: out of the room.', 'Coffee machine, toaster, kettle, blender: into cupboards.'],
    put: ['Island: turn it 90° and push it to the wall between the hall doorway and the black shelf. This is the food table.', 'Drinks and ice on the kitchen counter by the fridge, glasses on the black shelf.', 'Sofa: about 1 m towards the window. Coffee table in its corner.', 'Christmas tree between the sofa and the shoe cabinet.', 'Two big bins: by the hall doorway and by the black shelf.'] },
  { n: 'Big balcony', cam: 'bigbalc', img: [['bigbalc-in-3d.jpg', RENDER, 1500, 1000], ['bigbalc-3d.jpg', RENDER, 1500, 1000]],
    out: ['Wooden shelf: take the pots off, unscrew it, store the boards flat.', 'Surfboard: to storage, or on the wall above the food table.', 'Both wicker chairs and the small table: to the small balcony.'],
    put: ['Floor stays empty: about 8 people at once, no more.', 'Rail table for glasses instead of a table on the floor.', 'Two bar stools and the ashtray at the far end, away from the door.', 'Two big plants stay by the left wall, small pots hang on the railing.'] },
  { n: 'Study: chill zone', cam: 'niche', img: [['study-sofa-3d.jpg', RENDER, 1500, 1000], ['study-niche-3d.jpg', RENDER, 1500, 1000]],
    out: ['Laptop, documents, microphone, keyboard: lock them away.', 'Office chair: into the corner of the passage.', 'Cables: off the floor, tie them under the desk.'],
    put: ['Sofa: 58 cm away from the balcony door, so the doorway is free.', 'Metal rack: into the corner. One curtain hides it and the wooden shelf.', 'Grey armchair in the niche, back to the desk. It also keeps guests away from the desk.', 'Desk raised to 105 cm and empty. A fireplace video on the screens, dim red or orange light on the wall.', 'A bar stool as a side table for drinks.'] },
  { n: 'Small balcony: quiet corner', cam: 'smallbalc', img: [['smallbalc-in-3d.jpg', RENDER, 1500, 1000], ['smallbalc-3d.jpg', RENDER, 1500, 1000]],
    out: ['Kiteboard, folded dryer, bottle and bucket: to storage.', 'The long black and orange cut-out along the railing: it takes 20 cm of 106.'],
    put: ['Two wicker chairs and the small table at the sea end.', 'A blanket on each chair, a battery lantern on the table.', 'No smoking here: the smoke goes straight into the study.', 'If the wind is strong, close it and bring the chairs inside.'] },
];
const LISTS = [
  ['Buy: light', [
    ['String lights, warm white 2700K, 2 × 12 m', 'Living room ceiling, zigzag of 21 m. Same colour everywhere, no blinking.'],
    ['Outdoor string lights IP44 or better, 10 m', 'Big balcony: railing and ceiling edge, 3.5 m each. You already have bulbs on the railing: test them first.'],
    ['Battery string lights, 5 m', 'Small balcony, along the house wall.'],
    ['Curtain lights, about 1.5 × 2 m', 'Over the curtain in the study.'],
    ['Battery fairy lights, 10 m', 'Around the study balcony door.'],
    ['Sunset lamp, 1', 'Study, shining on the wall by the niche.'],
    ['Battery candles, 10–12', 'Food table, balconies, bathroom. No live fire near curtains.'],
    ['Adhesive hooks for wires, 30', 'No drilling. Check them on your paint first.'],
  ]],
  ['Buy: furniture and supplies', [
    ['Rail table, up to 120 × 22 cm', 'Measure the railing tube first.'],
    ['Dark curtain, about 170 × 200 cm, with a rod or a cord', 'Hides both racks in the study.'],
    ['Two bins, 50 l, and 120 l bags', 'One for bottles, one for the rest.'],
    ['Metal ashtray with sand', 'Big balcony.'],
    ['Tub for ice and drinks, 30–40 l', 'On the counter by the fridge. Ice: about 15 kg.'],
    ['Cups 100, plates 60, napkins 200', 'Three cups and two plates per guest.'],
    ['Felt pads and two extension cords', 'For moving the island and the sofa. Tape the cords along the walls.'],
    ['Small fire extinguisher or fire blanket', 'If you do not have one in the kitchen.'],
  ]],
  ['Plan until 31 December', [
    ['17–19 Dec: measure and order', 'Railing tube, desk, doorways. Buy in local shops: foreign delivery may be late.'],
    ['18–20 Dec: sort the racks and the kitchen', 'Four boxes: keep, sell, give away, throw away. Start with the study floor and the kitchen counter.'],
    ['21–25 Dec: free the balconies', 'Take the wooden shelf apart, move the boards, sell what you do not need.'],
    ['26–27 Dec: rehearsal', 'Move the island and the sofa with 3–4 people. Walk the route with a tray.'],
    ['28–29 Dec: hang the lights', 'Check them in the evening, with the ceiling lights off.'],
    ['30 Dec: final layout and cleaning', 'Rug out, curtain up, bins and bar ready.'],
    ['31 Dec: ice, food, cat', 'The cat in the kid’s room. Its door stays unlocked: it is the shelter.'],
  ]],
];

export function refsHTML() {
  const ul = (a) => `<ul>${a.map((x) => `<li>${esc(t(x))}</li>`).join('')}</ul>`;
  return `<h1>${t('Party for 30: what goes where')}</h1><p>${t('The goal is one big empty floor, food and drinks in different places, and two quiet zones with seats.')}</p>`
    + ROOMS.map((r) => `<section class="room"><div>${r.img.map(([f, c, w, h]) => `<figure><img src="refs/${f}" width="${w}" height="${h}" loading="lazy" alt="${esc(t(r.n))}"><figcaption>${esc(t(c))}</figcaption></figure>`).join('')}</div><div><h2>${esc(t(r.n))}</h2><h3>${t('Take out')}</h3>${ul(r.out)}<h3>${t('Place')}</h3>${ul(r.put)}<button data-go="${r.cam}">${t('Open in 3D')}</button></div></section>`).join('')
    + `<div class="lists">${LISTS.map(([n, a]) => `<section><h2>${esc(t(n))}</h2><ul>${a.map(([x, y]) => `<li>${esc(t(x))}<small>${esc(t(y))}</small></li>`).join('')}</ul></section>`).join('')}</div>`;
}
