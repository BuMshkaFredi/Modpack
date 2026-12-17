// priority: 10
// Этап 2: регистрация тировых ключей прогрессии кампании «Ковчег в карантине»

StartupEvents.registry('item', event => {
  event.create('quarantine_chip_t2')
    .displayName('Чип допуска Карантина [Тир 2]')
    .tooltip('Открывает промышленные сплавы, цеха крепости и Фазу 1 пробуждения Орды.')
    .rarity('uncommon')
    .glow(true);

  event.create('harbinger_core_t3')
    .displayName('Ядро Предвестника [Тир 3]')
    .tooltip('Трофей The Harbinger. Открывает эскалацию вооружения и Фазу 2 «Прорыв карантина».')
    .rarity('rare')
    .glow(true);

  event.create('otherside_matrix_t4')
    .displayName('Матрица Изнанки [Тир 4]')
    .tooltip('Артефакт измерения Deeper and Darker. Открывает тяжёлое вооружение и штурмовые апгрейды.')
    .rarity('epic')
    .glow(true);

  event.create('apex_catalyst_t5')
    .displayName('Катализатор Апекса [Тир 5]')
    .tooltip('Ключ эндгейма для синтеза Heart of Purity и очищения Ancient Node.')
    .rarity('epic')
    .glow(true);

  event.create('harbinger_pulse_activator')
    .displayName('Импульсный активатор Предвестника [Тир 2]')
    .tooltip('ПКМ по спящему The Harbinger в Древней фабрике для запуска боя. Заменяет Незер-звезду по ритму кампании.')
    .maxStackSize(1)
    .rarity('rare')
    .glow(true);
});
