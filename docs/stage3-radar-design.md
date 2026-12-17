# Дизайн крафтового радара этапов (`docs/stage3-radar-design.md`)

Вместо *Explorer's Compass* и *Nature's Compass* в сборке **«Ковчег в карантине»** используется **четырёхтировая система крафтовых KubeJS-радаров** (`kubejs:radar_scanner_t1` .. `kubejs:radar_scanner_t4`).

## Зачем это нужно

1. **Защита прогрессии (анти-сыр):** эндшпильные структуры (*Ancient Remnant*, *Sunken City*, *Sculk Tomb*) и глубокие зоны (*The Otherside*) нельзя просканировать в первый час игры — каждый следующий тир сканера требует трофей предыдущего босса (`quarantine_chip_t2`, `harbinger_core_t3`, `otherside_matrix_t4`).
2. **Экономический смысл роли Инженера:** для каждого сканирования расходуется редстоун (`1–6` шт. в зависимости от тира), а сборка старших сканеров завязана на сплавы *Thermal Series* (*Invar*, *Signalum*, *Enderium*).
3. **Защита TPS:** радиусы сканирования ограничены (`80–120` чанков для структур, `3200–4800` блоков для пещерных биомов), а общий кулдаун (`15 сек`) исключает спам-запросы генератора мира.

---

## Линейка сканеров и тировая привязка рецептов

| Тир | Предмет (`ID`) | Требуемый ключ прогрессии | Материалы рецепта | Расходник за скан | КД |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **T1** | `kubejs:radar_scanner_t1`<br>*Полевой пеленгатор [Тир 1]* | Нет (доступен с 1-го дня) | `minecraft:compass`, `copper_ingot`, `iron_ingot`, `redstone`, `glass_pane` | `1× redstone` | `15 с` |
| **T2** | `kubejs:radar_scanner_t2`<br>*Промышленный георадар [Тир 2]* | `kubejs:quarantine_chip_t2` | `radar_scanner_t1`, `quarantine_chip_t2`, `thermal:invar_ingot`, `thermal:rf_coil`, `redstone_block` | `2× redstone` | `15 с` |
| **T3** | `kubejs:radar_scanner_t3`<br>*Тактический сканер Разлома [Тир 3]* | `kubejs:harbinger_core_t3` | `radar_scanner_t2`, `harbinger_core_t3`, `thermal:signalum_ingot`, `ender_eye`, `compass` | `4× redstone` | `15 с` |
| **T4** | `kubejs:radar_scanner_t4`<br>*Глубинный маяк Апекса [Тир 4]* | `kubejs:otherside_matrix_t4` | `radar_scanner_t3`, `otherside_matrix_t4`, `thermal:enderium_ingot`, `crying_obsidian`, `ender_eye` | `6× redstone` | `15 с` |

---

## Цели сканирования (верифицированные ID из JAR-манифестов)

Цели жёстко привязаны к тирам кампании: радар Тира 1 не может искать ни *Ancient City*, ни финальный *Sculk Tomb*.

| Тир | Цель (выбор через `Shift + ПКМ`) | Тип и ID цели | Измерение | Радиус |
| :-: | :--- | :--- | :--- | :-: |
| **T1** | Магнитные пещеры (*Alex's Caves*) | `biome` `alexscaves:magnetic_caves` | `minecraft:overworld` | `3600` бл. |
| **T1** | Аванпост разбойников (*Pillager Outpost*) | `structure` `minecraft:pillager_outpost` | `minecraft:overworld` | `80` чанков |
| **T1** | Разрушенный портал (*Ruined Portal*) | `structure` `minecraft:ruined_portal` | `minecraft:overworld` | `80` чанков |
| **T2** | Древняя фабрика (*The Harbinger*) | `structure` `cataclysm:ancient_factory` | `minecraft:overworld` | `100` чанков |
| **T2** | Токсичные пещеры (*Alex's Caves*) | `biome` `alexscaves:toxic_caves` | `minecraft:overworld` | `3600` бл. |
| **T2** | Первобытные пещеры (*Alex's Caves*) | `biome` `alexscaves:primordial_caves` | `minecraft:overworld` | `4000` бл. |
| **T3** | Древний город (вход в *The Otherside*) | `structure` `minecraft:ancient_city` | `minecraft:overworld` | `100` чанков |
| **T3** | Древний храм Изнанки (*Deeper and Darker*) | `structure` `deeperdarker:ancient_temple` | `deeperdarker:otherside` | `100` чанков |
| **T3** | Эхо-лес Изнанки (*Deeper and Darker*) | `biome` `deeperdarker:echoing_forest` | `deeperdarker:otherside` | `3200` бл. |
| **T3** | Глубинная бездна (*Alex's Caves*) | `biome` `alexscaves:abyssal_chasm` | `minecraft:overworld` | `4800` бл. |
| **T4** | Проклятая пирамида (*Ancient Remnant*) | `structure` `cataclysm:cursed_pyramid` | `minecraft:overworld` | `120` чанков |
| **T4** | Затонувший город (*The Leviathan*) | `structure` `cataclysm:sunken_city` | `minecraft:overworld` | `120` чанков |
| **T4** | Пылающая арена (*Ignis*) | `structure` `cataclysm:burning_arena` | `minecraft:the_nether` | `100` чанков |
| **T4** | Очаг Орды — Финал (*Sculk Tomb / Ancient Node*) | `structure` `sculkhorde:sculk_tomb_main` | `minecraft:overworld` | `120` чанков |

---

## Управление и UX

- **`Shift + ПКМ` (держа радар в основной руке):** переключает активный канал/цель сканера (индекс сохраняется в `item.nbt.kovcheg_radar_idx`).
- **`ПКМ`:** выполняет импульсное сканирование (списывает `minecraft:redstone` согласно тиру; в креативе бесплатно), ставит кулдаун `15 сек`, выводит в чат **точное направление (8 румбов + градусы)**, **координаты `(X, Z)`** (и `Y` для пещер) и **дистанцию в блоках**.
- **Привязка к измерению:** если игрок пытается искать цель Изнанки в Overworld (или наоборот), сканер не тратит редстоун и подсказывает нужное измерение.
- **Серверная диагностика:** команда `/kovcheg_radar status` и `/kovcheg_radar scan <tier> <index>` (требует OP уровня `2`) позволяет тестировать поиск структур и биомов из консоли.
