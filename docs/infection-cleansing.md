# Как избавиться от скалк-заражения и победить Орду (`Sculk Horde 0.12.7`)

Полный разбор нативных механик *Sculk Horde `0.12.7`* (верифицировано по байткоду JAR, рецептам и лут-таблицам), конфига [sculkhorde_config.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/sculkhorde_config.toml), KubeJS-скриптов [tags_and_protection.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/tags_and_protection.js) / [boss_progression.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/boss_progression.js) и квестов [Глава 3](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/03_escalation_and_otherside.snbt) / [Глава 5](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/05_gravemind_finale.snbt).

---

## 1. Нативные инструменты очистки и защиты

### 1.1. `Infestation Purifier` (`sculkhorde:infestation_purifier`) — главный инструмент очистки периметра
В отличие от `Soul Harvester`, **именно `Infestation Purifier` реально очищает заражённые блоки** и защищает периметр:
- **Крафт (`×2`):** `4× sculkhorde:calcite_clump` + `4× sculkhorde:sculk_resin` + `1× sculkhorde:pure_souls`.
  - Цепочка реагентов: `1× minecraft:golden_apple` + `4× minecraft:amethyst_shard` → **`4× sculkhorde:essence_of_purity`**; `1× sculkhorde:crying_souls` (из `infested_crying_obsidian`) + `8× essence_of_purity` → **`1× sculkhorde:pure_souls`**.
- **Параметры сущности:** `200.0 HP`, `10.0` брони. Забрать обратно в инвентарь — **ПКМ** по сущности.
- **Механика работы (по байткоду `InfestationPurifierEntity` и `CursorSurfacePurifierEntity`):**
  1. С шансом `1/100` за тик (в среднем **раз в ~5 секунд**) проверяет необходимость спавна и запускает очищающий курсор `CursorSurfacePurifierEntity`.
  2. **Дальность и объём:** в нашем [sculkhorde_config.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/sculkhorde_config.toml) задано `purifier_range = 48` блоков и `purification_speed_multiplier = 1.0`. Один курсор очищает до **`100` блоков** (`setMaxTransformations(100)`), возвращая каждый заражённый блок в его исходное состояние (`BlockInfestationSystem.tryToCureBlock`).
  3. **Подавление вражеского распространения:** курсор очищения уничтожает любые активные курсоры заражения (`CursorSurfaceInfectorEntity`) в радиусе **`5.0` блоков**.
  4. **Боевая аура:** каждые ~5 с в радиусе **`10.0` блоков** вокруг очистителя поджигает (`60` тиков) и накладывает ослабляющие эффекты IV уровня на всех враждебных мобов *Sculk Horde*.

### 1.2. `Soul Harvester` (`sculkhorde:soul_harvester`) — алтарь зарядки душ (НЕ чистит блоки!)
- **Важное уточнение:** `Soul Harvester` **не очищает блоки от скалка** сам по себе — это станция зарядки предметов душами для крафта финального сердца.
- **Крафт:** `1× minecraft:sculk_catalyst` + `1× minecraft:sculk_shrieker` + `1× sculkhorde:chunk_o_brain`.
- **Механика (`SoulHarvesterBlockEntity`):**
  - Слушает события смерти (`GameEvent.ENTITY_DIE`) в радиусе **`8` блоков**.
  - **Критический фильтр:** засчитываются смерти **НЕ-скалковых** живых существ (кроме мобов `Sculk Horde` и `InfestationPurifierEntity`). При смерти подходящего моба в счётчик `healthHarvested` добавляется его `maxHealth` (включая скейлинг *Improved Mobs* / обычных мобов или скот на ферме).
  - Используется для рецептов типа `sculkhorde:soul_harvesting` — в частности, превращает `dormant_heart_of_the_horde` в `heart_of_the_horde` при накоплении **`1000 HP`** душ.

### 1.3. Прочие нативные предметы очищения
| Предмет | Крафт | Эффект / назначение |
| :--- | :--- | :--- |
| **`Purification Flask`** (`×8`) | `1× essence_of_purity` + `8× glass_bottle` | Метательная колба: при попадании накладывает эффект `sculkhorde:purity` на `15` минут в радиусе `4.0` блоков. |
| **`Blade of Purity`** | `4× essence_of_purity` + `2× soulite_shard` + `2× infestation_purifier` + `1× diamond_sword` | Специализированный клинок для зачистки скалка и охраны узлов. |
| **`Eye of Purity`** | `4× essence_of_purity` + `1× ender_eye` | Нативный поиск активных/ближайших узлов (дополнение к крафтовому радару KubeJS). |
| **Очищающая еда (`*_of_purity`)** | `8×` еды (`bread`/`cooked_beef`/`cooked_porkchop`/`cooked_chicken`/`baked_potato`) + `1× essence_of_purity` | Снимает негативные эффекты заражения и восстанавливает сытость. |

---

## 2. Можно ли просто ломать заражённые блоки руками/киркой?

- **Нет — ломание не лечит блок.** По лут-таблицам *Sculk Horde* (`infested_stone.json`, `infested_deepslate.json`, `infested_cobblestone.json`):
  - Обычная кирка с `sculkhorde:infested_stone` / `infested_deepslate` роняет **`infested_cobblestone`** / **`infested_cobbled_deepslate`**.
  - Кирка с `Silk Touch` роняет тот же **`infested_stone`** / **`infested_deepslate`**.
  - Ни один инструмент не превращает заражённый блок обратно в чистый камень/кирпич — вернуть исходный блок может только **`Infestation Purifier`** (или финальное очищение). При ручной замене стены придётся выломать заражённый блок и поставить новый чистый блок.
- **Единственное полезное исключение:** добыча **`sculkhorde:infested_crying_obsidian`** (падает сам блок), который напрямую перекрафчивается в `sculkhorde:crying_souls` → `sculkhorde:pure_souls` (нужны для `Infestation Purifier` и `Heart of Purity`).

---

## 3. Защита от повторного заражения (`#sculkhorde:not_infestable`)

1. **Что защищено в сборке ([tags_and_protection.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/tags_and_protection.js)):**
   - Все блоки модов: `refinedstorage:*`, `thermal:*`, `securitycraft:*`, `enderstorage:*`, `sophisticatedstorage:*`, `sophisticatedbackpacks:*`, `tacz_turrets:*`, `vs_eureka:*`.
   - Верстаки и столы: `tacz:gun_smith_table`, `apotheosis:reforging_table`, `simple_reforging_table`, `salvaging_table`, `gem_cutting_table`.
   - Строительные/ядровые блоки: `minecraft:obsidian`, `crying_obsidian`, `reinforced_deepslate`, `iron_block`, `iron_door`, `iron_trapdoor`, `anvil`, `chipped_anvil`, `damaged_anvil`.
   - Плюс встроенный список мода (`not_infestable.json`): `piston`, `sticky_piston`, `sculk`, `sculk_arachnoid`, `sculk_dura_matter`, все блоки `soulite_*`.
2. **Гибридная политика D1:** ядро крепости, склады, цеха и корпус корабля защищены тегом `#sculkhorde:not_infestable`, а **внешние стены** (`cobblestone`, `stone_bricks`, `deepslate_bricks`) намеренно оставлены открытыми заражению.
3. **Важное ограничение:** тег `#sculkhorde:not_infestable` предотвращает конверсию **только ещё не заражённых** блоков. Если блок уже превратился в `sculkhorde:infested_*`, его нужно сначала вылечить `Infestation Purifier`-ом (или заменить вручную).

---

## 4. Уничтожение мировых и передовых `Sculk Nodes`

- **Как находить:**
  1. Уведомления директора [horde_director.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/horde_director.js) указывают примерную дистанцию при высадке/перемещении узла (`150–300` бл, а при `0` узлов fallback ставится ровно в `200` бл и выводит точные координаты `(x, y, z)`).
  2. Нативный **`sculkhorde:eye_of_purity`** указывает направление на ближайший узел.
  3. Финальный **`Sculk Tomb`** (с `Ancient Node`) пеленгуется крафтовым радаром **Тира 4** (`kubejs:radar_scanner_t4`, режим «Очаг Орды — Финал»).
- **Как уничтожать и что падает:**
  - `sculkhorde:sculk_node` ломается киркой (после зачистки спавнящейся охраны и `sculk_spitter` вокруг).
  - При разрушении гарантированно выпадает **`1× sculkhorde:chunk_o_brain`** (`data/sculkhorde/loot_tables/blocks/sculk_node.json`).
- **Сколько нужно на кампанию:**
  - `1× chunk_o_brain` на `Soul Harvester` + **`6× chunk_o_brain`** на `Dormant Heart of the Horde` = **`7` штук** (с учётом `+1` бонусного `chunk_o_brain` за квест `Soul Harvester` в Главе 3 — минимум **`6` уничтоженных узлов**).

---

## 5. Финальный ритуал: `Heart of Purity` и полная деактивация Орды

В нашей сборке финальный крафт усилен через [boss_progression.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/boss_progression.js) и связан с квестами [Главы 5](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/05_gravemind_finale.snbt):

1. **Крафт `sculkhorde:dormant_heart_of_the_horde`:**
   - **`6× sculkhorde:chunk_o_brain`** *(уточнение: в версии 0.12.7 рецепт требует 6 штук, не 8!)* + `2× minecraft:echo_shard` + `1× minecraft:heart_of_the_sea`.
2. **Зарядка в `sculkhorde:soul_harvester`:**
   - Поместите `Dormant Heart of the Horde` во входной слот `Soul Harvester` и убейте вокруг (в радиусе `8` блоков) **не-скалковых** мобов суммарно на **`1000 HP`** макс. здоровья → получите **`sculkhorde:heart_of_the_horde`**.
3. **Синтез `sculkhorde:heart_of_purity` (рецепт сборки `kovcheg:heart_of_purity_apex`):**
   - `4× sculkhorde:essence_of_purity` + `2× sculkhorde:pure_souls` + **`2× kubejs:apex_catalyst_t5`** (по 2 шт. падает с *Captain Cornelia*, *Luxtructosaurus* или *Angel of Reaping*) + `1× sculkhorde:heart_of_the_horde`.
4. **Применение по `Ancient Node` в `Sculk Tomb`:**
   - Нажмите **ПКМ `Heart of Purity` по `Ancient Node`** (`sculkhorde:sculk_ancient_node`):
     - `ModSavedData` навсегда переключается в **`HordeState.DEFEATED`**, накопленная масса сбрасывается в `0`;
     - прекращаются все новые узлы, рейды `RaidEvent` и воздушные десанты `GhastDeploymentEvent`;
     - активируется **`AncientNodePurificationHandler`** — 6 независимых ветвей очищения (`PurificationTree` на Север, Юг, Восток, Запад, Вверх, Вниз), запускающих глобальное очищение от эпицентра гробницы.
   - **Важное предупреждение:** после победы **не нажимайте ПКМ `Heart of the Horde` по `Ancient Node`** — этот предмет служит для пробуждения Орды.

---

## 6. Пошаговые памятки для кооператива

### А. Как чистить периметр крепости на Этапах 2–4
1. Поставьте на внешнем дворе или у проломленного сектора стен **`1–2× sculkhorde:infestation_purifier`** (дальность до `48` бл — покрывает всю крепость и ближайший периметр).
2. Если рядом стоит активный передовой `Sculk Node` (сообщение директора или луч `Eye of Purity`) — **сначала выйдите и сломайте узел**, иначе он будет бесконечно толкать новые волны заражения. Заберите `chunk_o_brain`.
3. Подождите, пока `Infestation Purifier` автоматически вылечит заражённую кладку `deepslate_bricks` и уничтожит остаточные курсоры. При необходимости заберите очиститель на **ПКМ**.
4. Критичные двери, станки и переходы стройте из материалов тега `#sculkhorde:not_infestable` (блоки *SecurityCraft*, `obsidian`, `iron_door`, `iron_block`).

### Б. Как завершить финал кампании (Этап 5)
1. Накопите минимум `6` `chunk_o_brain` с уничтоженных узлов (`+1` даст квест в Главе 3) и добудьте `2× kubejs:apex_catalyst_t5` (Глава 4: *Captain Cornelia* / *Luxtructosaurus* / *Angel of Reaping*).
2. Скрафтите `Soul Harvester`, `Dormant Heart of the Horde` и зарядите его на `1000 HP` не-скалковых мобов → `Heart of the Horde`.
3. Объедините реагенты в `Heart of Purity` (`kovcheg:heart_of_purity_apex`).
4. Пеленгуйте **`Sculk Tomb`** радаром Тира 4 (`kubejs:radar_scanner_t4`), прорвитесь к `Ancient Node` и примените **ПКМ `Heart of Purity`** — Орда перейдёт в состояние `DEFEATED` навсегда.
