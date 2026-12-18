# Конфигурация «Ковчег в карантине»

- `sculkhorde_config.toml` — основной конфиг Sculk Horde `0.12.7+` (в этой версии мод читает именно `config/sculkhorde_config.toml`, а не `sculkhorde-common.toml`). Зафиксированы `trigger_ancient_node_automatically = false`, `sculk_node_chunkload_radius = 4`, `difficulty_mode = "HARD"` *(обновлено с `NORMAL` `2026-12-18`)*, `sculk_raid_enabled = true`.
- `tacz/custom/kovcheg_balance/` — заготовка для оверлей-ганпака TaCZ (Этап 4: привязка рецептов стволов и патронов к тировым пропускам).
- На Этапе 2–4 сюда добавятся `improvedmobs/common.toml` (чёрный список `tacz:*` в `equipmentBlacklist` и настройка `breakerWhitelist`/`breakerBlacklist`) и конфиги `Thermal Series`, `SecurityCraft`, `Apotheosis`.
