// priority: 15
// Правило анти-сыра концепта: никакого готового оружия, патронов и обвесов TaCZ в сундуках мира.
// Не зависит от вариантов Ветки А дизайн-брифа баланса.

LootJS.modifiers(event => {
  event
    .addLootTypeModifier(LootType.CHEST)
    .removeLoot('@tacz');
});
