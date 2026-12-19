// priority: 10
// Этап 3: тировые промышленные партии тяжёлых калибров из трофеев боссов
// и привязка финального Heart of Purity к Катализатору Апекса [Тир 5].

ServerEvents.recipes(event => {
  function smelterBossAmmo(idSuffix, ammoId, count, ingredients, energy) {
    event.custom({
      type: 'thermal:smelter',
      ingredients: ingredients,
      result: [
        {
          item: 'tacz:ammo',
          count: count,
          nbt: { AmmoId: ammoId }
        }
      ],
      energy: energy
    }).id(`kovcheg:smelter_${idSuffix}`);
  }

  // Тир 3: Чистая тьма (трофей Forsaken) удешевляет партию .308
  smelterBossAmmo('t3_308_darkness', 'tacz:308', 48, [
    { item: 'alexscaves:pure_darkness', count: 1 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  // Тир 3-4: Бездный аметист (Aquamirae) даёт партию снайперских .338
  smelterBossAmmo('t3_338_abyssal', 'tacz:338', 32, [
    { item: 'aquamirae:abyssal_amethyst', count: 1 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 5 }
  ], 8800);

  // Тир 4: Уран Alex's Caves даёт 2x выход .50 BMG без меди и пороха (убрана 32x-дешевизна)
  smelterBossAmmo('t4_50bmg_uranium', 'tacz:50bmg', 8, [
    { item: 'alexscaves:uranium', count: 6 },
    { tag: 'forge:ingots/lead', count: 12 },
    { tag: 'forge:dusts/sulfur', count: 10 }
  ], 12000);

  // Тир 4: Ядро Nucleeper даёт x3 выход гранат 40mm
  smelterBossAmmo('t4_40mm_fissile', 'tacz:40mm', 12, [
    { item: 'alexscaves:fissile_core', count: 1 },
    { tag: 'forge:ingots/iron', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 10000);

  // Тир 4: Тектонический осколок Luxtructosaurus даёт партию ракет RPG
  smelterBossAmmo('t4_rpg_tectonic', 'tacz:rpg_rocket', 10, [
    { item: 'alexscaves:tectonic_shard', count: 1 },
    { tag: 'forge:ingots/iron', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 8 }
  ], 12000);

  // Финал Этапа 5: привязка Heart of Purity к Катализатору Апекса [Тир 5]
  event.remove({ output: 'sculkhorde:heart_of_purity' });
  event.shaped('sculkhorde:heart_of_purity', [
    'ESE',
    'AHA',
    'ESE'
  ], {
    E: 'sculkhorde:essence_of_purity',
    S: 'sculkhorde:pure_souls',
    A: 'kubejs:apex_catalyst_t5',
    H: 'sculkhorde:heart_of_the_horde'
  }).id('kovcheg:heart_of_purity_apex');
});
