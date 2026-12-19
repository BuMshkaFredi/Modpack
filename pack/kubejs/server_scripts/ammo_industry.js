// priority: 10
// Промышленное производство патронов TaCZ в Thermal Expansion (Induction Smelter).
// Выход ~2.5x от ручного крафта на Gun Smith Table (взрывчатка ~2x-4x) при обязательном расходе пороха (forge:gunpowder),
// чтобы станок не делал боеприпасы в 4.8-5.1x дешевле. Удалены мёртвые калибры 68x51fury и 762x25.

ServerEvents.recipes(event => {
  event.remove({ id: 'tacz:ammo/68x51fury' });
  event.remove({ id: 'tacz:ammo/762x25' });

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

  // Стартовые калибры (ванильные ресурсы, 2.5x от ручного крафта)
  smelterAmmo('tacz:9mm', 30, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:gunpowder', count: 4 },
    { tag: 'forge:ingots/iron', count: 2 }
  ], 4800);

  smelterAmmo('tacz:12g', 15, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:gunpowder', count: 6 },
    { tag: 'forge:ingots/iron', count: 4 }
  ], 4800);

  // Пистолетные / ПП калибры (медь + свинец + порох, 2.5x)
  smelterAmmo('tacz:45acp', 30, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:gunpowder', count: 4 }
  ], 5600);

  smelterAmmo('tacz:57x28', 30, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:gunpowder', count: 5 }
  ], 6000);

  // Средние винтовочные калибры (2.5x)
  smelterAmmo('tacz:556x45', 30, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7200);

  smelterAmmo('tacz:762x39', 25, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7200);

  smelterAmmo('tacz:545x39', 30, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7200);

  // Тяжёлые винтовочные / снайперские / пулемётные калибры (2.5x)
  smelterAmmo('tacz:308', 20, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:gunpowder', count: 8 }
  ], 8800);

  smelterAmmo('tacz:762x54', 20, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:gunpowder', count: 8 }
  ], 8800);

  smelterAmmo('tacz:338', 12, [
    { tag: 'forge:ingots/copper', count: 20 },
    { tag: 'forge:ingots/lead', count: 10 },
    { tag: 'forge:gunpowder', count: 10 }
  ], 10400);

  smelterAmmo('tacz:50bmg', 10, [
    { tag: 'forge:ingots/copper', count: 24 },
    { tag: 'forge:ingots/lead', count: 12 },
    { tag: 'forge:gunpowder', count: 12 }
  ], 12800);

  // Взрывные боеприпасы (2.0x от ручного, с полным расходом пороха и без 16-24 меди)
  smelterAmmo('tacz:40mm', 2, [
    { tag: 'forge:ingots/iron', count: 4 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 12 }
  ], 12000);

  smelterAmmo('tacz:rpg_rocket', 2, [
    { tag: 'forge:ingots/iron', count: 6 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:gunpowder', count: 16 }
  ], 16000);

  // Редкие и специализированные калибры (2.5x от ручного крафта, с порохом)
  smelterAmmo('tacz:22wmr', 40, [
    { tag: 'forge:ingots/copper', count: 10 },
    { tag: 'forge:ingots/lead', count: 3 },
    { tag: 'forge:gunpowder', count: 3 }
  ], 5600);

  smelterAmmo('tacz:300blk', 25, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7200);

  smelterAmmo('tacz:30_06', 20, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:gunpowder', count: 8 }
  ], 8800);

  smelterAmmo('tacz:357mag', 25, [
    { tag: 'forge:ingots/copper', count: 12 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:gunpowder', count: 4 }
  ], 6400);

  smelterAmmo('tacz:45_70', 20, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7600);

  smelterAmmo('tacz:46x30', 30, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 4 },
    { tag: 'forge:gunpowder', count: 5 }
  ], 6800);

  smelterAmmo('tacz:500mag', 20, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7600);

  smelterAmmo('tacz:50ae', 20, [
    { tag: 'forge:ingots/copper', count: 14 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7600);

  smelterAmmo('tacz:58x42', 30, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 6 },
    { tag: 'forge:gunpowder', count: 6 }
  ], 7200);

  smelterAmmo('tacz:792x57', 20, [
    { tag: 'forge:ingots/copper', count: 16 },
    { tag: 'forge:ingots/lead', count: 8 },
    { tag: 'forge:gunpowder', count: 8 }
  ], 8800);
});
