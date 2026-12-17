// priority: 10
// Этап 5: производство медикаментов «Медблока» в Индукционной плавильне крепости (Thermal)
// с использованием заражённой биомассы Sculk Horde из рейдов.

ServerEvents.recipes(event => {
  event.custom({
    type: 'thermal:smelter',
    ingredients: [
      { item: 'sculkhorde:sculk_resin', count: 2 },
      { tag: 'forge:ingots/invar', count: 1 },
      { item: 'minecraft:glistering_melon_slice', count: 1 }
    ],
    result: [
      { item: 'kubejs:bio_medkit_t1', count: 1 }
    ],
    energy: 6000
  }).id('kovcheg:smelter_bio_medkit_t1');

  event.custom({
    type: 'thermal:smelter',
    ingredients: [
      { item: 'kubejs:bio_medkit_t1', count: 1 },
      { item: 'sculkhorde:sculk_matter', count: 4 },
      { tag: 'forge:ingots/signalum', count: 2 }
    ],
    result: [
      { item: 'kubejs:military_stim_t2', count: 1 }
    ],
    energy: 10000
  }).id('kovcheg:smelter_military_stim_t2');
});
