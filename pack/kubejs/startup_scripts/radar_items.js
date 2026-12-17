// priority: 10
// Этап 3: регистрация 4 тиров крафтовых радаров «Ковчег в карантине»

StartupEvents.registry('item', event => {
  event.create('radar_scanner_t1')
    .displayName('Полевой пеленгатор [Тир 1]')
    .tooltip('Shift+ПКМ: смена цели | ПКМ: скан (1x редстоун). Цели: Магнитные пещеры, Аванпост, Разрушенный портал.')
    .maxStackSize(1)
    .rarity('common');

  event.create('radar_scanner_t2')
    .displayName('Промышленный георадар [Тир 2]')
    .tooltip('Shift+ПКМ: смена цели | ПКМ: скан (2x редстоун). Цели: The Harbinger, Токсичные и Первобытные пещеры.')
    .maxStackSize(1)
    .rarity('uncommon')
    .glow(true);

  event.create('radar_scanner_t3')
    .displayName('Тактический сканер Разлома [Тир 3]')
    .tooltip('Shift+ПКМ: смена цели | ПКМ: скан (4x редстоун). Цели: Ancient City, Изнанка (Otherside), Глубинная бездна.')
    .maxStackSize(1)
    .rarity('rare')
    .glow(true);

  event.create('radar_scanner_t4')
    .displayName('Глубинный маяк Апекса [Тир 4]')
    .tooltip('Shift+ПКМ: смена цели | ПКМ: скан (6x редстоун). Цели: Ancient Remnant, Leviathan, Ignis, Sculk Tomb.')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true);
});
