# Структуры мира и «живость» («Ковчег в карантине», Вариант A)

**Дата:** `2026-12-18`  
**Статус:** реализовано и проверено на сервере `Forge 47.4.0` (новые структуры генерируются в новых/неисследованных чанках; для полного эффекта по всему миру рекомендуется новый мир).

---

## 1. Добавленные моды на структуры (`+7`, итого `87` модов: `86` клиент, `72` сервер)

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

## 2. Кастомные карантинные структуры (`kovcheg:*`, 6 штук)

Генератор: [tools/worldgen/build_quarantine_structures.py](../tools/worldgen/build_quarantine_structures.py)  
Датапак: `pack/kubejs/data/kovcheg/` (`structures/*.nbt`, `worldgen/template_pool/`, `worldgen/structure/`, `worldgen/structure_set/`, `tags/worldgen/biome/has_quarantine_poi.json`, `loot_tables/chests/`).

| Структура (`kovcheg:*`) | Габариты (`X×Y×Z`) | Блоков | Стиль / описание | Таблица лута | Набор (`structure_set`) |
|---|---:|---:|---|---|---|
| `quarantine_checkpoint` | `11×6×9` | `161` | КПП на дороге, бетон с жёлтой разметкой, баррикады, шлагбаум, будка охраны (`КПП-04`) | `quarantine_military` | `quarantine_common` (вес `3`) |
| `abandoned_convoy` | `7×5×13` | `175` | Брошенный военный грузовик с резиновыми колёсами, пробитым тентом и грузом | `quarantine_military` | `quarantine_common` (вес `3`) |
| `watchtower` | `7×13×7` | `174` | Стальная вышка наблюдения на 4 опорах, лестница, маяк `radon_lamp_white`, громоотвод | `quarantine_military` | `quarantine_common` (вес `2`) |
| `field_lab` | `9×6×9` | `199` | Полевая научная палатка, зельеварка/верстак/котёл, свет `radon_lamp_cyan`, табличка `ЛАБ. БИО-2` | `quarantine_medical` | `quarantine_major` (вес `2`) |
| `ruined_warehouse` | `13×7×11` | `359` | Полуразрушенный склад с обрушенной крышей, арматурой, паллетами и 2 сундуками | `quarantine_supply` | `quarantine_major` (вес `2`) |
| `field_hospital` | `11×6×9` | `254` | Палаточный медпункт с красным крестом на крыше, 3 койками и табличкой `МЕДПУНКТ` | `quarantine_medical` | `quarantine_major` (вес `2`) |

### Частота и биомы генерации
- **Биомы:** тег `#kovcheg:has_quarantine_poi` (`25` стандартных наземных биомов Оверворлда — равнины, леса, тайга, пустыни, саванна, болота, холмы; океаны, реки, `ice_maze` и подземные биомы *Alex's Caves* исключены).
- **`quarantine_common` (`checkpoint`, `convoy`, `watchtower`):** `spacing = 18` чанков, `separation = 8` чанков (~раз в `128–288` блоков в подходящих биомах).
- **`quarantine_major` (`field_lab`, `ruined_warehouse`, `field_hospital`):** `spacing = 28` чанков, `separation = 14` чанков (~раз в `224–448` блоков).
- **Посадка:** `minecraft:jigsaw` (`step = "surface_structures"`, `terrain_adaptation = "beard_thin"`, `project_start_to_heightmap = "WORLD_SURFACE_WG"`).

### Лут и совместимость с `loot_cleanup.js`
- Во всех 6 структурах отсутствуют ценные ресурсные блоки (`iron_block`, `gold_block`, `diamond_block`, `netherite_block`, `thermal:lead_block`) и блоки из `#vs_eureka:assemble_blacklist` (`securitycraft:*`, `tacz_turrets:*`).
- В таблицах лута (`quarantine_military`, `quarantine_medical`, `quarantine_supply`) намеренно **нет** готовых пушек/патронов `@tacz` (так как [loot_cleanup.js](../pack/kubejs/server_scripts/loot_cleanup.js) их вырезает) — вместо них лежат ингредиенты для боеприпасов (`gunpowder`, `thermal:sulfur_dust`, `thermal:lead_ingot`, `iron_nugget`), еда, уголь, стрелы и редкие `kubejs:bio_medkit_t1` / `kubejs:military_stim_t2`.

---

## 3. Проверка (`tools/server-smoke-world-structures.log` и `tools/server-smoke-world-place.log`)

- **Генератор:** все `6` `.nbt` прошли `100%` 6-соседнюю BFS-связность, проверку опор декора и отсутствие ценных/запрещённых блоков.
- **Сервер `Forge 47.4.0`:**
  - Загрузился с `87` модами (`72` на сервере) без ошибок.
  - KubeJS: `15/15` серверных скриптов загружены с `0` ошибок.
  - `/locate structure` нашёл в мире **все 6** `kovcheg:*` структур (`493–1280` блоков от спавна), а также `structory:graveyard`, `betterdungeons:small_dungeon`, `bettermineshafts:mineshaft_oak`.
  - `/place structure` успешно сгенерировал все `6` `kovcheg:*` структур.
  - `spark tps`: **`20.0, *20.0, *20.0, *20.0, *20.0` TPS**.
