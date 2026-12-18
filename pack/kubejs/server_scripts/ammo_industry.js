// priority: 10
// Вариант А1 (жёсткий дефицит): промышленное производство патронов TaCZ в Thermal Expansion (Induction Smelter)
// Выгоднее ручного крафта на Gun Smith Table в 3–4 раза.
// Правило калибров: 9mm и 12g — без свинца/серы Thermal; средние/тяжёлые калибры — со свинцом и серой.

ServerEvents.recipes(event => {
  function smelterAmmo(ammoId, count, ingredients, energy) {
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
    }).id(`kovcheg:smelter_ammo_${ammoId.replace('tacz:', '')}`);
  }

  // Стартовые калибры (ванильные ресурсы, без свинца/серы)
  smelterAmmo('tacz:9mm', 48, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:gunpowder', count: 4 },
    { tag: 'forge:ingots/iron', count: 2 }
  ], 4800);

  smelterAmmo('tacz:12g', 24, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:gunpowder', count: 6 },
    { tag: 'forge:ingots/iron', count: 4 }
  ], 4800);

  // Пистолетные / ПП калибры (со свинцом и серой)
  smelterAmmo('tacz:45acp', 48, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:dusts/sulfur', count: 3 }
  ], 5600);

  smelterAmmo('tacz:57x28', 48, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:dusts/sulfur', count: 3 }
  ], 6000);

  // Средние винтовочные калибры
  smelterAmmo('tacz:556x45', 48, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  smelterAmmo('tacz:762x39', 40, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  smelterAmmo('tacz:545x39', 48, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  // Тяжёлые винтовочные / снайперские / пулемётные калибры
  smelterAmmo('tacz:308', 32, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 8800);

  smelterAmmo('tacz:762x54', 32, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 8800);

  smelterAmmo('tacz:338', 20, [
    { tag: 'forge:ingots/copper', count: 20 },
    { tag: 'forge:ingots/lead', count: 10 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 10400);

  smelterAmmo('tacz:50bmg', 16, [
    { tag: 'forge:ingots/copper', count: 24 },
    { tag: 'forge:ingots/lead', count: 12 },
    { tag: 'forge:dusts/sulfur', count: 8 }
  ], 12800);

  // Взрывные боеприпасы
  smelterAmmo('tacz:40mm', 4, [
    { tag: 'forge:ingots/iron', count: 4 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 12000);

  smelterAmmo('tacz:rpg_rocket', 4, [
    { tag: 'forge:ingots/iron', count: 6 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 8 }
  ], 16000);

  // Редкие и специализированные калибры (4.0x от ручного крафта, <= 3 входа)
  smelterAmmo('tacz:22wmr', 64, [
    { tag: 'forge:ingots/copper', count: 10 },
    { tag: 'forge:ingots/lead', count: 3 },
    { tag: 'forge:dusts/sulfur', count: 2 }
  ], 5600);

  smelterAmmo('tacz:300blk', 40, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  smelterAmmo('tacz:30_06', 32, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 8800);

  smelterAmmo('tacz:357mag', 40, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:dusts/sulfur', count: 3 }
  ], 6400);

  smelterAmmo('tacz:45_70', 32, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7600);

  smelterAmmo('tacz:46x30', 48, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:dusts/sulfur', count: 3 }
  ], 6800);

  smelterAmmo('tacz:500mag', 32, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7600);

  smelterAmmo('tacz:50ae', 32, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7600);

  smelterAmmo('tacz:58x42', 48, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:dusts/sulfur', count: 4 }
  ], 7200);

  smelterAmmo('tacz:792x57', 32, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:dusts/sulfur', count: 6 }
  ], 8800);
});
