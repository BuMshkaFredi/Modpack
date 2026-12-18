// priority: 20
// Гибридная политика защиты ядра крепости (#sculkhorde:not_infestable)
// и План Б по умолчанию для турелей на корабле VS2 (#vs_eureka:assemble_blacklist).

// План Б по умолчанию (итоги стресс-теста 2026-12-17):
// турели (TACZ Turrets — сущности + верстак) не тестировались на борту VS2, поэтому запрещены к сборке на корабль
// до отдельного живого теста. Мод остаётся в паке для стационарной крепости.
const ALLOW_SHIP_TURRETS = false;

ServerEvents.tags('block', event => {
  // 1. Защита ядра крепости, цехов, складов и узлов корабля от скалк-конверсии.
  // Внешние стены (камень, булыжник, дерево, бетон) и природный рельеф НАМЕРЕННО не добавляются.
  event.add('sculkhorde:not_infestable', [
    '/^(refinedstorage|thermal|securitycraft|enderstorage|sophisticatedstorage|sophisticatedbackpacks|tacz_turrets|vs_eureka):.*/',
    'apotheosis:reforging_table',
    'apotheosis:simple_reforging_table',
    'apotheosis:salvaging_table',
    'apotheosis:gem_cutting_table',
    'tacz:gun_smith_table',
    'tacz:workbench_a',
    'tacz:workbench_b',
    'tacz:workbench_c',
    'minecraft:obsidian',
    'minecraft:crying_obsidian',
    'minecraft:reinforced_deepslate',
    'minecraft:iron_block',
    'minecraft:iron_door',
    'minecraft:iron_trapdoor',
    'minecraft:anvil',
    'minecraft:chipped_anvil',
    'minecraft:damaged_anvil'
  ]);

  // 2. Изоляция SecurityCraft от сборки кораблей Eureka!/VS2 (ломает логику в тике корабля).
  event.add('vs_eureka:assemble_blacklist', [
    '/^securitycraft:.*/'
  ]);

  // 3. План Б для TACZ Turrets: до живого теста на борту запрещаем сборку блоков мода на корабль.
  if (!ALLOW_SHIP_TURRETS) {
    event.add('vs_eureka:assemble_blacklist', [
      '/^tacz_turrets:.*/',
      'tacz:workbench_b'
    ]);
  }
});
