// The picture library. Renders were modelled for Brass Awning; photos are the ones already in the Reels engine.
// They are samples: an owner's own photos should replace them, and the Publish panel says so while any are left.
const R = 'render', P = 'photo';
export const LIB = {
  house: ['Modern concrete house lit up at dusk', R], house_a: ['Terrace and pool of a house at dusk', R], court: ['Clay-coloured arches in sunlight', R], court_a: ['Sunlit steps behind an arch', R],
  lake: ['Wooden dock on a misty mountain lake', R], lake_a: ['Dock boards leading over still water', R],
  still: ['Fragrance bottle on wet stones', R], still_a: ['Close view of a fragrance bottle', R],
  chrome: ['Liquid chrome form reflecting blue and orange', R], discs: ['Overlapping coloured glass discs', R],
  speaker_a: ['Speaker cone with a copper centre', R], speaker_b: ['Black arched speaker on red', R], kettle_a: ['Kettlebell on a dark floor', R], kettle_b: ['Steel kettlebell handle', R], cup_a: ['Flat white from above on orange', R], cup_b: ['Green cup close up', R],
  speaker: ['Black arched speaker, cut out', R, 1], kettle: ['Kettlebell, cut out', R, 1], cup: ['Green cup and saucer, cut out', R, 1],
  donuts: ['Stack of iced doughnuts on blue', R], juice: ['Iced citrus drink on red', R], pole_a: ['Barber pole close up on navy', R], ring: ['Gold ring with a green stone on dark silk', R], ring_a: ['Green gemstone close up', R], house_day: ['The same concrete house by day', R],
  donut_a: ['Pink iced doughnut, cut out', R, 1], donut_b: ['Chocolate doughnut, cut out', R, 1], donut_c: ['Pistachio iced doughnut, cut out', R, 1], orange: ['Orange half, cut out', R, 1], lime: ['Lime slice, cut out', R, 1], grapefruit: ['Grapefruit slice, cut out', R, 1], pole: ['Barber pole, cut out', R, 1],
  bakery: ['Bakery counter with pastries', P], barista: ['Barista smiling at the machine', P], latte: ['Milk poured into a latte', P], 'cafe-tall': ['Warm restaurant seen through its window', P], restaurant: ['Restaurant dining room', P], jollof: ['Bowl of stew held in two hands', P], florist: ['Buckets of flowers outside a florist', P], salon: ['Bright hair salon', P], sgold: ['Shopfront with a green awning', P], owner: ['Shop owner in her store', P],
};
export const ART_IDS = Object.keys(LIB);
export const isCut = (id) => !!LIB[id]?.[2];
export const BASE = new URL('./img/', import.meta.url).href;
export const fileOf = (id) => `${id}.webp`;
