// priority: 15
// Этап 3: гарантированные дропы ключевых трофеев боссов и элиты по правилу «трофей босса + производство»
// Для кооператива на двоих ключевые боссы выдают по 2 шт. тирового пропуска.

LootJS.modifiers(event => {
  // --- Этап 1 -> 2: Чип допуска Карантина [Тир 2] ---
  event
    .addEntityLootModifier('alexscaves:magnetron')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 2));

  event
    .addEntityLootModifier('cataclysm:the_prowler')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 1));

  event
    .addEntityLootModifier('sculkhorde:sculk_ravager')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 1));

  event
    .addEntityLootModifier('minecraft:evoker')
    .addLoot(LootEntry.of('kubejs:quarantine_chip_t2', 1).when(c => c.randomChance(0.5)));

  // --- Этап 2: пещеры Alex's Caves (подготовка ресурсов к The Harbinger и сплавам) ---
  event
    .addEntityLootModifier('alexscaves:nucleeper')
    .addLoot(LootEntry.of('alexscaves:fissile_core', 1));

  event
    .addEntityLootModifier('alexscaves:luxtructosaurus')
    .addLoot(
      LootEntry.of('kubejs:quarantine_chip_t2', 2),
      LootEntry.of('thermal:invar_ingot', 4)
    );

  // --- Этап 2 -> 3: The Harbinger (Cataclysm) -> Ядро Предвестника [Тир 3] ---
  event
    .addEntityLootModifier('cataclysm:the_harbinger')
    .addLoot(LootEntry.of('kubejs:harbinger_core_t3', 2));

  // --- Этап 3 -> 4: Deeper and Darker + глубинные боссы Alex's Caves -> Матрица Изнанки [Тир 4] ---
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
    .addLoot(LootEntry.of('kubejs:otherside_matrix_t4', 1));

  event
    .addEntityLootModifier('alexscaves:forsaken')
    .addLoot(LootEntry.of('kubejs:otherside_matrix_t4', 1));

  // --- Этап 4 -> 5: Эндгейм-боссы Cataclysm + элита Sculk Horde -> Катализатор Апекса [Тир 5] ---
  event
    .addEntityLootModifier('cataclysm:ancient_remnant')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 2));

  event
    .addEntityLootModifier('cataclysm:the_leviathan')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 2));

  event
    .addEntityLootModifier('cataclysm:ignis')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 2));

  event
    .addEntityLootModifier('sculkhorde:angel_of_reaping_soul')
    .addLoot(LootEntry.of('kubejs:apex_catalyst_t5', 1));
});
