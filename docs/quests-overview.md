# Обзор квестов FTB Quests («Ковчег в карантине»)

Кампания расширена с **6 глав / 58 квестов** до **7 глав / 118 квестов** (`+60` новых квестов).
Все исходные 58 квестов, их ID, координаты, зависимости, задачи и награды сохранены без изменений.

## Сводка по главам (до и после)

| Глава | Файл | До | После | Прирост | Ключевые новые ветки |
|---|---|---:|---:|---:|---|
| 0. Протокол Карантина | [00_quarantine_protocol.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/00_quarantine_protocol.snbt) | 5 | 9 | +4 | Верстак и кирка, рецепты KubeJS в JEI, зачистка первой ночи, тактика осад *Epic Siege* |
| 1. Карантин и закладка крепости | [01_quarantine_foundation.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/01_quarantine_foundation.snbt) | 9 | 17 | +8 | RF-катушка Thermal, фонари, решётки против подкопов, `bio_medkit_t1`, `radar_scanner_t1`, продовольствие, отстрел клещей и скалк-зомби |
| 2. Крепость и поиск боевого корабля | [02_fortress_and_airship.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/02_fortress_and_airship.snbt) | 12 | 22 | +10 | Корпус механизма Thermal, `radar_scanner_t2`, `quarantine_chip_t2`, ПНВ, **4 квеста по Thunderhawk v6b** (бортовые входы, 6 сопел и тяга, уголь, первый вылет), скалк-плеватели, рубеж День 25–50 |
| 3. Эскалация и Изнанка | [03_escalation_and_otherside.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/03_escalation_and_otherside.snbt) | 12 | 20 | +8 | `radar_scanner_t3`, `containment_core_t3`, `military_stim_t2`, `infestation_purifier`, фантомы и криперы Орды, калибр `.308`, скалк-смола, рубеж День 100 (`d=100`) |
| 4. Тотальная война | [04_total_war.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/04_total_war.snbt) | 12 | 19 | +7 | `otherside_matrix_t4`, `radar_scanner_t4`, `soul_harvester`, `purification_flask`, сбитие скалк-гастов, ликвидация `angel_of_reaping`, рубеж День 150 (`d=150`) |
| 5. Финал: Sculk Gravemind | [05_gravemind_finale.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/05_gravemind_finale.snbt) | 8 | 13 | +5 | `apex_catalyst_t5`, `essence_of_purity` + `eye_of_purity`, `blade_of_purity` *(позиционирован как утилити против заражения)*, `chunk_o_brain`, рубеж День 250 (потолок шкалы `d=250`) |
| 6. Карантинная зона и объекты | [06_quarantine_zone.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/06_quarantine_zone.snbt) | 0 | 18 | +18 | 6 карантинных структур `kovcheg:*` (12 квестов: найти + обыскать/зачистить), 4 квеста модов структур (`Structory`, `Structory: Towers`, `Explorify`, `YUNG's`), итоговая карта сектора и лорная книга; пререквизиты от Глав 1–2 (`0000000000000112`, `0000000000000114`, `000000000000021e`) |
| **Итого** | **7 глав** | **58** | **118** | **+60** | |

## Архитектура раскладки и наград

- **Трёхдорожечная сетка:** сохранена ось **Инженер** (`y = -2` / `-4`), **Вместе** (`y = 0`), **Боец** (`y = +2` / `+4`). Координатные коллизии отсутствуют (`0`).
- **Диапазон новых ID:** `0000000000010001`..`0000000000010102` (не пересекается с исходными `0000000000000011..00000000000006FF`).
- **Баланс наград:** выдаются только расходники (патроны `tacz:ammo`, еда, уголь, железо, редстоун, порох, `kubejs:bio_medkit_t1`, `kubejs:military_stim_t2`, `sculkhorde:purification_flask`, `xp` и лорная книга `minecraft:written_book`) — без OP-оружия, брони и ценных блоков.

## Проверка

- Серверный smoke-тест (`tools/server-smoke-quests-2x.log`):
  - `Loaded 2 chapter groups, 7 chapters, 118 quests, 0 reward tables`
  - `[QUEST_AUDIT_PASS] chapters=7 quests=118 items=233 entities=15 structures=10 books=11 bad=0`
  - `5/5` KubeJS startup, `0` ошибок, `20.0` TPS.
