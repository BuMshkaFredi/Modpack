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
