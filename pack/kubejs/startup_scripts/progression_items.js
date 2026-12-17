// priority: 10
// Этап 2-3: регистрация тировых ключей прогрессии кампании «Ковчег в карантине»

StartupEvents.registry('item', event => {
  event.create('quarantine_chip_t2')
    .displayName('Чип допуска Карантина [Тир 2]')
    .tooltip('Открывает промышленные сплавы, цеха крепости и Фазу 1 пробуждения Орды.')
    .rarity('uncommon')
    .glow(true);

  event.create('containment_core_t3')
    .displayName('Ядро Контейнмента [Тир 3]')
    .tooltip('Трофей Forsaken / Maze Mother. Открывает вооружение Тира 3 и Фазу 2 «Прорыв карантина».')
    .rarity('rare')
    .glow(true);

  event.create('otherside_matrix_t4')
    .displayName('Матрица Изнанки [Тир 4]')
    .tooltip('Трофей Stalker / Hullbreaker. Открывает тяжёлое вооружение и Маяк Апекса [Тир 4].')
    .rarity('epic')
    .glow(true);

  event.create('apex_catalyst_t5')
    .displayName('Катализатор Апекса [Тир 5]')
    .tooltip('Трофей Captain Cornelia / Luxtructosaurus. Ключ эндгейма для синтеза Heart of Purity.')
    .rarity('epic')
    .glow(true);
});
