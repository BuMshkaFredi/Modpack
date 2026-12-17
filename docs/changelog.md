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
