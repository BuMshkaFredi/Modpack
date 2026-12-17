# Скрипты KubeJS (Этап 2+)

Начиная с Этапа 2 (`0.2.0-stage2-wip`), **KubeJS**, **Rhino** и **LootJS** включены в Packwiz-манифест `pack/`, а рабочие скрипты размещаются в `pack/kubejs/`:
- `pack/kubejs/startup_scripts/progression_items.js` — регистрация 4 тировых пропусков (`quarantine_chip_t2`, `harbinger_core_t3`, `otherside_matrix_t4`, `apex_catalyst_t5`).
- `pack/kubejs/server_scripts/tags_and_protection.js` — гибридная политика `#sculkhorde:not_infestable` (защита ядра и корабля) и План Б по турелям (`#vs_eureka:assemble_blacklist`).
- `pack/kubejs/server_scripts/loot_cleanup.js` — глобальное удаление `@tacz` из сундуков мира через `LootJS`.
- `pack/kubejs/server_scripts/horde_director.js` — двухфазное пробуждение Орды (`Sculk Horde 0.12.7`) и система преследования базы + команда `/kovcheg_horde`.
- `pack/kubejs/server_scripts/sculk_psychosis.js` — модуль «Скалковый психоз» поверх `Sculk Horde`.

В этой папке (`scripts/`) сохраняются зеркальные копии `horde_director.js` и `sculk_psychosis.js` для удобства навигации по истории.
