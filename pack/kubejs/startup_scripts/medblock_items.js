// priority: 10
// Этап 5: регистрация медикаментов «Медблока» (D6 = Вариант А, 100% на KubeJS)

StartupEvents.registry('item', event => {
  event.create('bio_medkit_t1')
    .displayName('Био-аптечка [Тир 2]')
    .maxStackSize(8)
    .rarity('uncommon')
    .tooltip('Восстанавливает +1 потерянное макс. сердце (−2 HP травмы) и +4 HP. Производится в Индукционной плавильне крепости (Этап 2).');

  event.create('military_stim_t2')
    .displayName('Военный стимулятор [Тир 3]')
    .maxStackSize(4)
    .rarity('rare')
    .glow(true)
    .tooltip('Восстанавливает +3 потерянных макс. сердца (−6 HP травмы), +10 HP и даёт Сопротивление II на 10 с. Производится в Индукционной плавильне крепости (Этап 3).');
});
