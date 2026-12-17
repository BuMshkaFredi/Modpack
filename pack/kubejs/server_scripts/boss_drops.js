// priority: 15
// Этап 3: гарантированные дропы ключевых трофеев боссов по лестнице возрастания сложности
// (без Cataclysm; с Aquamirae 7.1.14, Alex's Caves, Deeper and Darker и Sculk Horde).
// Для кооператива на двоих ключевые боссы выдают по 2 шт. тирового пропуска.

LootJS.modifiers(event => {
  // --- Тир 1 -> 2: Чип допуска Карантина [Тир 2] ---
  event
    .addEntityLootModifier('alexscaves:magnetron')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 2));

  event
    .addEntityLootModifier('sculkhorde:sculk_ravager')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 1));

  event
    .addEntityLootModifier('minecraft:evoker')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 1).when(c => c.randomChance(0.5)));

  // --- Тир 2: подготовка ресурсов Alex's Caves ---
  event
    .addEntityLootModifier('alexscaves:nucleeper')
    .addLoot(LootEntry.of('alexscaves:fissile_core', 1));

  event
    .addEntityLootModifier('alexscaves:tremorsaurus')
    .addLoot(LootEntry.of('thermal:invar_ingot', 4));

  // --- Тир 2 -> 3: Forsaken (Alex's Caves) и Maze Mother (Aquamirae) -> Ядро Контейнмента [Тир 3] ---
  event
    .addEntityLootModifier('alexscaves:forsaken')
    .addLoot(LootEntry.of('kubejs:containment_core_t3', 2));

  event
    .addEntityLootModifier('aquamirae:maze_mother')
    .addLoot(LootEntry.of('kubejs:containment_core_t3', 1));

  // --- Тир 3 -> 4: Stalker (Deeper & Darker) и Hullbreaker (Alex's Caves) -> Матрица Изнанки [Тир 4] ---
  event
    .addEntityLootModifier('deeperdarker:stalker')
    .addLoot(
      LootEntry.of('kubejs:otherside_matrix_t4', 2),
      LootEntry.of('deeperdarker:heart_of_the_deep', 1).when(c => c.randomChance(0.5))
    );

  event
    .addEntityLootModifier('deeperdarker:shattered')
    .addLoot(LootEntry.of('kubejs:otherside_matrix_t4', 1).when(c => c.randomChance(0.15)));

  event
    .addEntityLootModifier('alexscaves:hullbreaker')
    .addLoot(LootEntry.of('kubejs:otherside_matrix_t4', 2));

  // --- Тир 4 -> 5: Captain Cornelia (Aquamirae) + Luxtructosaurus (Alex's Caves) + Angel of Reaping -> Катализатор Апекса [Тир 5] ---
  event
    .addEntityLootModifier('aquamirae:captain_cornelia')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 2));

  event
    .addEntityLootModifier('alexscaves:luxtructosaurus')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 2));

  event
    .addEntityLootModifier('sculkhorde:angel_of_reaping_soul')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 1));
});
