# Конфигурация сборки «Ковчег в карантине»

- Полный эталон packwiz-конфигов для клиента и сервера находится в `pack/config/` и `pack/defaultconfigs/` (собирается автоматически через `server/build_server.py` и `tools/sync_instance.py`).
- Корневые `config/` и `defaultconfigs/` хранят зеркала ключевых серверных конфигов:
  - `config/sculkhorde_config.toml` — настройки Sculk Horde (`difficulty_mode = "HARD"`).
  - `config/epicsiegemod-common.toml` — настройки Epic Siege Mod (заменил удалённый *Improved Mobs*).
  - `config/apotheosis/` — `apotheosis.cfg` и `adventure.cfg`.
  - `defaultconfigs/ftbchunks/ftbchunks-world.snbt`, `defaultconfigs/securitycraft-server.toml`, `defaultconfigs/valkyrienskies/vs_eureka.toml`, `defaultconfigs/sculkhorde_config.toml`.
