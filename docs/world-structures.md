# Структуры мира и «живость» («Ковчег в карантине», Вариант A, v2)

**Дата:** `2026-12-18`  
**Статус:** реализована **полная переработка v2** всех `6` карантинных структур (`12` `.nbt`-шаблонов: по 2 варианта `_a` / `_b` + 4 случайных поворота = **8 визуальных вариаций на каждый тип**), проверено на сервере `Forge 47.4.0`. Новые структуры генерируются в новых (неисследованных) чанках; для полного эффекта по всему миру рекомендуется новый мир.

---

## 1. Добавленные моды на структуры (`+7`, итого `90` модов в паке: `89` клиент, `72` сервер)

Выбран **лёгкий гибридный набор без городов** (`The Lost Cities`, `Big Lost City` и `Towns and Towers` сознательно не включались):

| Мод | Версия | Файл | Modrinth ID | Зависимости | Сторона | Роль |
|---|---|---|---|---|---|---|
| **Structory** | `1.3.5` | `Structory_1.20.x_v1.3.5.jar` | `aKCwCJlY` | нет | `both` | Заброшенные руины, лагеря, кладбища, развалины |
| **Structory: Towers** | `1.0.7` | `Structory_Towers_1.20.x_v1.0.7.jar` | `j3FONRYr` | нет | `both` | Сторожевые и заброшенные башни по биомам |
| **Explorify** | `v1.6.6` | `Explorify v1.6.6.mod.jar` | `HSfsxuTo` | нет | `both` | Малые придорожные руины и данжи в ванильном стиле |
| **YUNG's API** | `1.20-Forge-4.0.6` | `YungsApi-1.20-Forge-4.0.6.jar` | `Ua7DFN59` | нет | `both` | Обязательная библиотека серии YUNG's |
| **YUNG's Better Mineshafts** | `1.20-Forge-4.0.4` | `YungsBetterMineshafts-1.20-Forge-4.0.4.jar` | `HjmxVlSr` | `yungs-api` | `both` | Переработка подземных шахт (13 биомных вариантов) |
| **YUNG's Bridges** | `1.20-Forge-4.0.3` | `YungsBridges-1.20-Forge-4.0.3.jar` | `Ht4BfYp6` | `yungs-api` | `both` | Мосты через реки и ущелья |
| **YUNG's Better Dungeons** | `1.20-Forge-4.0.4` | `YungsBetterDungeons-1.20-Forge-4.0.4.jar` | `o1C1Dkj5` | `yungs-api` | `both` | Переработанные подземные данжи/катакомбы |

---

## 2. Кастомные карантинные комплексы v2 (`kovcheg:*`, 6 типов × 2 варианта = 12 `.nbt`)

Генератор: [tools/worldgen/build_quarantine_structures.py](../tools/worldgen/build_quarantine_structures.py)  
Датапак: `pack/kubejs/data/kovcheg/` (`structures/*_a.nbt`, `*_b.nbt`, `worldgen/template_pool/`, `worldgen/structure/`, `worldgen/structure_set/`, `tags/worldgen/biome/has_quarantine_poi.json`, `loot_tables/chests/`).

| Структура (`kovcheg:*`) | Габариты (`X×Y×Z`) | Блоков (`_a` / `_b`) | Сундуки | Идея и детали | Набор (`spacing / sep`) |
|---|---|---:|---:|---|---|
| **`quarantine_checkpoint`** | `28×13×24` | `1314 / 1301` | **5** (`3` воен., `1` мед., `1` снаб.) | Двухполосный КПП: асфальт с разметкой, дренаж, двойной шлагбаум с прожекторной аркой, баррикады из мешков песка и бетона, 2-комнатная будка охраны (`КПП-04`), стальная вышка с пулемётом, палатка досмотра, 2 машины в очереди, следы боя и скалк (в `_b` — прорыв крыши и усиленный скалк) | `quarantine_common` (`24 / 11`, вес `3`) |
| **`abandoned_convoy`** | `26×8×34` | `1335 / 1332` | **5** (`3` воен., `2` снаб.) | Потрескавшееся шоссе с воронками: **4 машины** (головной броневик Humvee с турелью, грузовик снабжения с рваным тентом, бензовоз и машина сопровождения), придорожная баррикада последнего боя, ящики, костёр, останки и кровь (`КОНВОЙ-09`) | `quarantine_common` (`24 / 11`, вес `3`) |
| **`watchtower`** | `15×27×15` | `877 / 877` | **4** (`2` воен., `1` снаб., `1` редк.) | Укреплённый периметр из `cinder_block_wall` + `rusty_rebar`, нижний бункер-генераторная, 27-блочная стальная вышка с промежуточной площадкой, панорамная рубка (`steelframe/glass`, 2 пулемётные точки, радиоузел), тарелка радара, антенна до `y=26`, маяк и сирена (`ВЫШКА-12`) | `quarantine_common` (`24 / 11`, вес `2`) |
| **`field_lab`** | `26×11×24` | `1488 / 1463` | **5** (`2` мед., `1` снаб., `1` воен., `1` редк.) | Огороженный научный комплекс из 3 модулей: шлюз дезинфекции с дренажом и кнопками, главная хим-палатка (`brewing_stand`, котлы, мониторы, вентиляция), блок изоляции со стеклянным цилиндром образца скалка и серверной `refinedstorage`, внешний дизель-генератор (`ЛАБ. БИО-2 / BSL-4`; в `_b` — побег образца и обрушение) | `quarantine_major` (`34 / 16`, вес `2`) |
| **`ruined_warehouse`** | `32×12×24` | `1869 / 1876` | **6** (`4` снаб., `1` воен., `1` редк.) | Логистическая база с погрузочной рампой, 2 воротами, ангаром с пробитой крышей и торчащей арматурой, 3 рядами высоких стеллажей (`metal_scaffolding` + ящики/бочки), кран-балкой с цепью, жёлтым мини-погрузчиком и офисом кладовщика (`СКЛАД-07`) | `quarantine_major` (`34 / 16`, вес `2`) |
| **`field_hospital`** | `26×9×24` | `1382 / 1377` | **5** (`3` мед., `1` снаб., `1` редк.) | Эвакогоспиталь: вход с баррикадами, красной дорожкой и вывеской (`МЕДПУНКТ-3`), главная палата с красным крестом на крыше и 6 койками за ширмами, соединённая операционная, дизель-генератор, скорая помощь с мигалками во дворе (в `_b` — прорыв скалка в операционную) | `quarantine_major` (`34 / 16`, вес `2`) |

### Использованные модовые блоки, лут и ограничения
- **Палитра:** `Chisel Reborn` (`array`, `cracked`, `plates`, `rivets`, `vents`, `gears`, `crate_dark`, `crate_light`, `steelframe/glass`), `Alex's Caves` (`cinder_block*`, `scrap_metal*`, `rusty_scrap_metal*`, `metal_scaffolding`, `metal_barrel`, `rusty_barrel`, `metal_rebar`, `rusty_rebar`, `drain`, `siren_light`, `radon_lamp_*`), `Thermal` (`cured_rubber_block`), `Refined Storage` (`machine_casing`), `Sculk Horde` (`infested_cobblestone`, `fungal_sculk_block`) и ваниль.
- **Исключено сознательно:** ценные ресурсные блоки (`iron_block`, `gold_block`, `diamond_block`, `netherite_block`, `thermal:lead_block`), узорчатые `space/`/`spaceblack/`, `alexscaves:nuclear_bomb` и `securitycraft:*` (т.к. `securitycraft:*` находится в `#vs_eureka:assemble_blacklist`).
- **4 таблицы лута (`kovcheg:chests/*`):**
  - `quarantine_military` (4–7 бросков): `gunpowder`, `iron_nugget`, `thermal:sulfur_dust`, `thermal:lead_ingot`, `iron_ingot`, `arrow`, еда, факелы, `flint_and_steel`, `shield`, редкий `kubejs:bio_medkit_t1`.
  - `quarantine_medical` (4–6 бросков): склянки, бумага, нитки, яблоки, `golden_apple` (редко), `redstone`, `bio_medkit_t1`, редкий `kubejs:military_stim_t2`.
  - `quarantine_supply` (4–7 бросков): уголь, стройблоки, медь, `thermal:tin_ingot`, `iron_nugget`, железные инструменты, еда, ведро, компас.
  - `quarantine_rare` (3–5 бросков): слитки, `redstone`, `diamond` (1–2 редко), `ender_pearl`, `clock`, `spyglass`, `bio_medkit_t1`, `military_stim_t2`.
  - Готовых пушек `@tacz` и алмазной/незеритовой брони в сундуках нет (согласовано с [loot_cleanup.js](../pack/kubejs/server_scripts/loot_cleanup.js)).

---

## 3. Как посмотреть в игре и что проверено

Чтобы быстро осмотреть любой вариант на тестовом полигоне в одиночной игре или на сервере (однострочные команды):

```powershell
/place template kovcheg:quarantine_checkpoint_a ~5 ~ ~5
```

```powershell
/place template kovcheg:abandoned_convoy_a ~5 ~ ~5
```

```powershell
/place template kovcheg:watchtower_a ~5 ~ ~5
```

```powershell
/place template kovcheg:field_lab_a ~5 ~ ~5
```

```powershell
/place template kovcheg:ruined_warehouse_a ~5 ~ ~5
```

```powershell
/place template kovcheg:field_hospital_a ~5 ~ ~5
```

*(Замени `_a` на `_b`, чтобы увидеть повреждённый/заражённый вариант.)*

### Результаты проверки (`tools/server-smoke-quarantine-v2.log`)
- **Генератор:** все `12` `.nbt` (`877–1876` блоков) прошли `100%` 6-соседнюю BFS-связность, проверку опор декора, доступности всех `4–6` сундуков с `LootTable` и отсутствия запрещённых/ценных блоков.
- **Сервер `Forge 47.4.0`:**
  - `/locate structure` нашёл в мире все `6` типов (`452–1052` блоков от спавна).
  - `/place structure` успешно сгенерировал все `6` комплексов (`Generated structure "kovcheg:..."`).
  - `spark tps`: **`*20.0, *20.0, *20.0, *20.0, *20.0` TPS**, `0` ошибок KubeJS (`15/15`), `0` ошибок структур/лута.
