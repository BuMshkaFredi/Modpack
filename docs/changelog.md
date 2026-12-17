# Changelog сборки «Ковчег в карантине»

## [0.1.0-slice] — 2026-12-17
### Решения и инфраструктура (Этап 0)
- Зафиксированы одобренные Глебом (`2026-12-16`) решения в [PLAN.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/PLAN.md), [design-decisions-for-gleb.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/design-decisions-for-gleb.md) и [modpack_concept.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/modpack_concept.md):
  - **D3:** `Refined Storage`
  - **D4:** `Thermal Series`
  - **D5:** `TaCZ`
  - **D8:** `Prism Launcher + Packwiz (Git)`
  - **D6** (Этап 5) и **D7** (Этап 8) оставлены открытыми.
- Зафиксирована платформа: **Minecraft `1.20.1` + Forge `47.3.0`** (Java 17).
- Создана структура репозитория: `pack/`, `config/`, `defaultconfigs/`, `scripts/`, `quests/`, `docs/`, `.gitignore`.
- Настроен единый конфиг `config/sculkhorde_config.toml` (и зеркало в `defaultconfigs/`): `trigger_ancient_node_automatically = false`, `sculk_node_chunkload_radius = 4`, `difficulty_mode = "NORMAL"`, `sculk_raid_enabled = true`.
- Подготовлены заготовки KubeJS (`scripts/horde_director.js`, `scripts/sculk_psychosis.js`) и каркас FTB Quests (`quests/`).
- Инициализирован локальный Git-репозиторий (без remote/push).

### Вертикальный срез (Этап 1)
- Собран Packwiz-манифест (`pack/pack.toml`, `pack/index.toml`, `pack/mods/*.pw.toml`) на **16 модов** под `1.20.1 Forge` (включая скрытые обязательные зависимости `MezzConfig` и `Factions Proper`).
- Составлены [modlist.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/modlist.md) и чек-лист вечернего стресс-теста [stress-test-checklist.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stress-test-checklist.md).
- Завершён живой стресс-тест в мире `Kovcheg-Test-Arena` (`2026-12-17`, вердикт **GO**): `20 TPS`, 0 крашей, подтверждена гибридная политика D1 и верифицирован синтаксис команд `Sculk Horde 0.12.7`. Детали: [stress-test-report-2026-12-17.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stress-test-report-2026-12-17.md).

## [0.2.0-stage2-wip] — 2026-12-17
### Старт Этапа 2 (Индустрия, крепость, KubeJS/LootJS, FTB Quests)
- Платформа в `PLAN.md` и `pack/pack.toml` зафиксирована на **Forge `47.4.0`**.
- Packwiz-манифест расширен до **43 модов** (+27 модов Этапа 2: `Thermal Series` + `Thermal Core`, `SecurityCraft`, `Sophisticated Backpacks/Storage`, `Ender Storage`, `RSInfinityBooster`, `Construction Wand`, `In Control!`, `FTB Library/Teams/Chunks/Quests`, `Item Filters 2001.1.0-build.59`, `KubeJS/Rhino/LootJS`, `ModernFix/FerriteCore/EntityCulling/Clumps/AI-Improvements`).
- Зафиксирован **План Б по умолчанию** для `Turret Simple` (мод остаётся в паке, но сборка турелей на корабль VS2 заблокирована через `#vs_eureka:assemble_blacklist` до живого теста).
- Добавлены скрипты `pack/kubejs/`: `progression_items.js`, `tags_and_protection.js` (`#sculkhorde:not_infestable` + изоляция `SecurityCraft`), `loot_cleanup.js` (удаление `@tacz` из сундуков), `horde_director.js` (двухфазное пробуждение на реальных командах `Sculk Horde 0.12.7` + `/kovcheg_horde`), `sculk_psychosis.js`.
- Настроены `config/improvedmobs/common.toml` (`Break BlockEntities = false`, `Steal Block Blacklist`), `config/turretmod-common.toml` и шаблон `defaultconfigs/ftbchunks-world.snbt` (`disable_protection: true`).
- Созданы стартовые главы FTB Quests (`00_quarantine_protocol`, `01_quarantine_foundation`, `02_fortress_and_airship`).
- Подготовлен дизайн-бриф [stage2-balance-proposal.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-balance-proposal.md) по экономике TaCZ и балансу «заражение vs оборона» (ожидает выбора владельца).
- Проведён headless smoke-test на `Forge 47.4.0` (`20.0 TPS`, 0 ошибок KubeJS/FTB Quests, подтверждён переход `UNACTIVATED -> ACTIVE (500) -> Immature (5500)`).
- Зафиксированы утверждённые решения владельца (`2026-12-17`):
  - **Ветка А1 (жёсткий дефицит):** создан оверлей-ганпак `pack/tacz/zz_kovcheg_balance/` (70 тировых рецептов стволов T1–T4 + 25 рецептов ручных патронов: `9mm`/`12g` на ванили, средние/тяжёлые калибры со свинцом и серой Thermal) и промышленные рецепты `thermal:smelter` в `pack/kubejs/server_scripts/ammo_industry.js`; статы/урон в `data/guns/*.json` **не менялись** до обзора таблицы [stage2-balance-data.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-balance-data.md).
  - **Ветка Б1 (высокое давление `1.0×`):** КД рейдов `180` мин в `sculkhorde_config.toml`, окно тишины `3–4` дня и страховка `10` дней в `horde_director.js`, воровство *Improved Mobs* активно для обычных сундуков.
  - **Исследование пролома стен:** оформлено в [stage2-wall-breach-research.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-wall-breach-research.md); `improvedmobs/common.toml` переведён в `Breaklist as Blacklist = true` (`Ignore Harvest Check = true`, `Breaking Speed Base = 0.2`, `Add = 0.004`) — все стеновые материалы пробиваемы со временем, кроме технически неразрушимых блоков *SecurityCraft*.
  - Включено `enable_team_ownership = true` в `defaultconfigs/securitycraft-server.toml`.
  - Повторный smoke-test `Forge 47.4.0`: `2` ганпака TaCZ, `5/5` серверных скриптов KubeJS (`0` ошибок), `20.0 TPS`.
  - Собрана аналитическая матрица TTK [stage2-ttk-matrix.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-ttk-matrix.md) для всех 18 мобов *Sculk Horde*, 13 ванильных мобов и бронированных мобов *Improved Mobs* на Дни `0/10/30/60/100/250` + аудит 70 стволов TaCZ (без изменения статов).
  - Применены утверждённые хардкорные правки ТТХ в `pack/tacz/zz_kovcheg_balance/data/tacz/data/guns/` (33 ствола: перенос `taurus500`/`springfield1873`→T2, `mrad`→T4, дробовики T1 `22–24` / T2 `30–32`, штурмовые T3 `10–10.5` AP `30–35%`, `ak47` `11.5`, `.308` T3 `15–16`, LMG T4 `m249` `11` / `rpk` `13` / `minigun` `9.5`, `ai_awp` `36`/90 RPM, `.50 BMG` `45–50`/65–80 RPM); кап HP *Improved Mobs* `5.0×` оставлен осознанно. Матрица TTK и `stage2-balance-data.md` пересчитаны; smoke-test `Forge 47.4.0` пройден (`20.0 TPS`, 0 ошибок).
  - **Статус приёмки (`2026-12-18`):** живая приёмка Этапа 2 отложена владельцем (этап не закрывается до живой приёмки).

## [0.3.0-stage3-wip] — 2026-12-18
### QoL-моды, старт Этапа 3 и синхронизация Prism-инстанса
- **QoL (+3 мода):** добавлены `Jade` (`11.13.4+forge`), `Xaero's Minimap` (`26.6.0`), `Xaero's World Map` (`1.47.0`). В `defaultconfigs/ftbchunks-world.snbt` выставлено `force_disable_minimap: true` во избежание дубля миникарт.
- **Контент Этапа 3 (+19 модов, итого 65 модов в паке):**
  - Боссы и зоны: `L_Ender's Cataclysm` (`3.31`) + `Lionfish-API` (`3.0`), `Alex's Caves` (`2.0.2`) + `Citadel` (`2.6.3`), `Deeper and Darker` (`1.3.3`). Биом-моды (*Biomes O' Plenty*, *Terralith*) не добавлялись.
  - Боёвка и билды Глеба: `Better Combat` (`1.9.0`), `playerAnimator` (`1.0.2-rc1`), `Cloth Config` (`11.1.165`), `Simply Swords` (`1.70.2`) + `Fzzy Config` (`0.7.7`) + `Simply Tooltips` (`0.1.5`), `Curios API` (`5.14.1`), `Artifacts` (`9.5.20`), `Relics` (`0.8.0.13`) + `OctoLib` (`0.5.0.2`), `Apotheosis` (`7.4.8`) + `Placebo` (`8.6.3`) + `Apothic Attributes` (`1.3.7`) + `Patchouli` (`1.20.1-85`).
- **Урезанный Apotheosis (`config/apotheosis/` + `pack/config/apotheosis/`):** включён только модуль `Adventure`; отключены `Enchantment`, `Spawner`, `Potion`, `Village`, `Garden` и книга при старте; шанс поверхностных боссов в Overworld выставлен в `0.0`. В `PLAN.md` и `modlist.md` зафиксировано разделение билдов (*Apotheosis* не скейлит урон пуль *TaCZ*). Верстаки *Apotheosis* добавлены в `#sculkhorde:not_infestable`.
- **Крафтовый KubeJS-радар (`docs/stage3-radar-design.md`):** вместо *Explorer's / Nature's Compass* реализованы 4-тировые сканеры (`kubejs:radar_scanner_t1..t4`) в `radar_items.js`, `radar_recipes.js`, `radar_system.js` с тировой привязкой к `quarantine_chip_t2`, `harbinger_core_t3`, `otherside_matrix_t4`, расходом редстоуна (`1–6` шт.) и `15 с` КД.
- **Синхронизация и верификация:** пересчитан `pack/index.toml` (`217` файлов, SHA256, `0 mismatches`); безопасно обновлён `tools/sync_instance.py` (без удаления файлов) и синхронизирован инстанс `Kovcheg-Quarantine-slice` (`65/65` JAR); в [launch-instruction.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/launch-instruction.md) добавлена пометка о необходимости создания **нового мира** для приёмки Этапа 3; пройден контрольный headless smoke-test на `Forge 47.4.0`.
- **Дропы боссов, активатор *The Harbinger* и FTB Quests (Главы 3–5):**
  - Добавлен предмет `kubejs:harbinger_pulse_activator` (`progression_items.js`) с крафтом Тира 2 из ресурсов *Alex's Caves* и *Thermal*, пробуждающий спящего `cataclysm:the_harbinger` через `ItemEvents.entityInteracted` (`setIsAct(true)` + `setHomePos`).
  - В `boss_drops.js` (LootJS) настроены кооп-дропы ключевых пропусков (по 2 шт. с босса) для *Magnetron*, *The Prowler*, *Sculk Ravager*, *Luxtructosaurus*, *The Harbinger*, *Stalker*/*Shattered*, *Hullbreaker*, *Forsaken*, *Ancient Remnant*, *The Leviathan*, *Ignis*, *Angel of Reaping*; в `boss_progression.js` добавлены экономичные партии `.308`, `.50 BMG`, `40mm`, `rpg_rocket` в `thermal:smelter` и привязка `sculkhorde:heart_of_purity` к `kubejs:apex_catalyst_t5`. Дизайн-таблица: [stage3-boss-drops.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage3-boss-drops.md).
  - Добавлены главы `03_escalation_and_otherside`, `04_total_war`, `05_gravemind_finale` (итого `6 chapters, 36 quests` в `FTB Quests`); пересчитан `pack/index.toml` (`222` файла, `0 mismatches`), синхронизирован Prism-инстанс, пройден smoke-test (`9/9` скриптов KubeJS `0` ошибок, `0 failed recipes`, `20.0 TPS`).
- **Замена `L_Ender's Cataclysm` → `Aquamirae` и пересборка лестницы по силе боссов (`2026-12-18`):**
  - Удалены `L_Ender's Cataclysm 3.31` и `Lionfish-API 3.0`; добавлены `Aquamirae 7.1.14` и `Fragmentum 5.6.0` (итого `65` модов).
  - Проведён байткод-аудит боссов в [stage3-boss-difficulty.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage3-boss-difficulty.md) и пересобрана лестница строго по возрастанию сложности: `Magnetron` (T1→2) → `Forsaken` (T2→3, `containment_core_t3`) → `Stalker` / `Hullbreaker` (T3→4) → `Captain Cornelia` / `Luxtructosaurus` (T4→5) → `Sculk Gravemind` (T5).
  - Ключ `harbinger_core_t3` переименован в `containment_core_t3` во всех скриптах KubeJS, 24 рецептах TaCZ T3, рецептах радаров и квестах; удалён `harbinger_pulse_activator`; обновлены цели радаров, `boss_drops.js`, `boss_progression.js`, главы 2–4 FTB Quests, `PLAN.md` и `modpack_concept.md`.
  - **Фикс бага ID сущности (`boss_drops.js`):** `sculkhorde:angel_of_reaping_soul` исправлен на фактический `EntityType` `sculkhorde:angel_of_reaping` (исключён скрытый откат `DefaultedRegistry` на `minecraft:pig`), добавлена стартовая проверка `13/13` сущностей в `ENTITY_TYPE`.

## [0.5.0-stage5-wip] — 2026-12-18
### Механика «Медблок» (Этап 5) и формальный аудит лута (Этап 4)
- **Утверждены решения владельца:** **D6 = Вариант А** (100% на `KubeJS`), штраф за смерть `−1` сердце (`−2 HP`), нижний порог `4` сердца (`8 HP`, `MAX_TRAUMA_HP = 12`), пассивное восстановление `+1` сердце за `2` игровых дня без смертей (`48000` тиков).
- **Предметы и промышленный крафт (`medblock_items.js`, `medblock_recipes.js`):** зарегистрированы `kubejs:bio_medkit_t1` (`+1` макс. сердце, `+4 HP`, КД `4 с`) и `kubejs:military_stim_t2` (`+3` макс. сердца, `+10 HP`, Сопротивление II `10 с`, КД `5 с`), привязанные к `thermal:smelter` и биомассе *Sculk Horde* (`sculk_resin`, `sculk_matter`) + сплавам крепости (`invar`, `signalum`).
- **Серверная логика (`medblock_system.js`):** хранение `trauma_hp` и `survived_ticks` в `server.persistentData['kovcheg_medblock'][uuid]`, аддитивный `AttributeModifier` на `minecraft:generic.max_health` с фиксированным UUID (без перезаписи `baseValue` — совместимо с *Artifacts*/*Apotheosis*), переприменение на `loggedIn`/`respawned` и синхронизация каждые `100` тиков (покрывает смену измерений), команда `/kovcheg_medblock status|selftest`.
- **Формальный аудит лута (`loot_cleanup.js`, Этап 4):** расширен фильтр `LootType.CHEST` (помимо `@tacz` вырезаны готовые мечи `@simplyswords`, `aquamirae:abyssal_*`/`terrible_*`, `deeperdarker:warden_*`, алмазная/незеритовая броня и мечи; ресурсы и `kubejs:*`/`artifacts:*`/`relics:*` не затронуты). По команде `/kovcheg_loot_audit` на **24 таблицах × 5 роллов (`120` сундуков, `2206` предметов)** подтверждено `tacz=0`, `highTierGear=0`, `artifactsOrRelics=29`, `kubejsUntouched=true`.
- **Документация и верификация:** создан [stage5-medblock.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage5-medblock.md), обновлены `PLAN.md` (Этап 4 технически закрыт, Этап 5 реализован) и `changelog.md`; smoke-test `Forge 47.4.0` пройден (`3/3` startup + `11/11` server скриптов KubeJS `0` ошибок, `0 failed recipes`, `SELFTEST PASS`, `20.0 TPS`, `exit code 0`).

## [0.5.1-stage5-tuning] — 2026-12-18
### Правки по итогам автономной авто-приёмки и Раунд 2 (`Kovcheg-Playtest`)
- **Замена турелей:** удалены `Turret Simple 3.3`, `Factions Proper 3.6` (проверено отсутствие иных зависимых модов) и `turretmod-common.toml`; установлен **`TACZ Turrets 4.7.0`** (`tacz_turrets-forge-4.7.0-1.20.1.jar`, итого `64` мода). Настроен [tacz_turrets-common.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/tacz_turrets-common.toml) (`respectTeams = true`, `alliesCannotBeDamaged = true`, `ownerTakesNoDamage = true`, `consumeAmmo = true`), обновлены теги в `tags_and_protection.js`.
- **Бафф снайперок (`zz_kovcheg_balance`):** `m95_data.json` — урон `50.0 → 62.0`, перезарядка `4.93 с → 3.5 с`; `ai_awp_data.json` — урон `36.0 → 44.0`; обновлена матрица [stage2-ttk-matrix.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-ttk-matrix.md).
- **`Luxtructosaurus`:** по решению владельца оставлен без изменений (`1024 HP` + врождённый резист).
- **Fallback-узел Орды (`horde_director.js`):** при переходе в Фазу 2 или вызове `deployForwardNode`, если в мире `0` узлов (`ModSavedData.getNodeEntries().size() === 0`), автоматически ставится и активируется `sculkhorde:sculk_node` **ровно в `200` блоках** от базы (`SculkNodeBlock.PlaceNode`).
- **Бафф элиты `Angel of Reaping` (`boss_balance.js`):** добавлены постоянные модификаторы (`+85%` `MAX_HEALTH`, `+7.0` `ARMOR`, `+6.0` `ARMOR_TOUGHNESS` → `962 HP / 12 Armor / 6 Toughness` на Дне 100, TTK `M249` `14.88 с`, `M95` `23.36 с`).
- **Верификация Раунда 2 (`Kovcheg-Playtest`):** подтверждены все 5 правок, живая стрельба `tacz_turrets:turret` с расходом патронов TaCZ, `dist=200.00` узла, `0` ошибок KubeJS, `/kovcheg_medblock selftest` PASS, `/kovcheg_loot_audit` (`tacz=0, highTierGear=0`) и `20.0 TPS`. Детали: [playtest-report.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/playtest-report.md).
