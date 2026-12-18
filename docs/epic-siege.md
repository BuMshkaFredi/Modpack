# Epic Siege Mod (`14.171`) — замена Improved Mobs

**Дата:** `2026-12-19` (обновлено под «дикие» настройки ближе к дефолтам ESM)  
**Статус:** установлен и проверен на сервере `Forge 47.4.0` (headless-тест пройден с обновлёнными настройками).

---

## 1. Замена и источник пакета

- **Удалены:**
  - `Improved Mobs` (`improvedmobs-1.20.1-1.13.7-forge.jar`, `pack/mods/improved-mobs.pw.toml`)
  - `TenshiLib` (`tenshilib-1.20.1-1.7.6-forge.jar`, `pack/mods/tenshilib.pw.toml`) — проверено по `mods.toml` всех JAR и grep по `kubejs/`/`config/`: ни один другой мод пака от `TenshiLib` не зависит.
  - Конфиг `config/improvedmobs/common.toml` (`pack/config/` и `config/`).
  - *Примечание:* в устаревшем генераторе [tools/build_test_world.py](../tools/build_test_world.py) остались упоминания `/improvedmobs` на табличках тестовой арены (на живой сервер не влияет).
- **Установлен:**
  - **Epic Siege Mod** (`EpicSiegeMod-14.171.jar`, *alpha*, CurseForge Project ID `229449`, File ID `6028079`, авторы: *Funwayguy, Mrbysco*, лицензия `All Rights Reserved`).
  - Манифест: [pack/mods/epic-siege-mod.pw.toml](../pack/mods/epic-siege-mod.pw.toml) (`side = "both"`, прямая ссылка CF CDN `mediafilez.forgecdn.net` с `sha512`, работает в `packwiz-installer-bootstrap`, `server/build_server.py` и `tools/sync_instance.py` без CF API-ключа).
  - Внешние зависимости: не требуются (`minecraft [1.20,1.21)`, `javafml [46,)`).

---

## 2. Настройка (`pack/config/epicsiegemod-common.toml`)

Конфиг настроен в [pack/config/epicsiegemod-common.toml](../pack/config/epicsiegemod-common.toml) (и зеркале [config/epicsiegemod-common.toml](../config/epicsiegemod-common.toml)) под баланс «Ковчега в карантине»:

| Раздел / Ключ | Значение | Дефолт ESM | Зачем |
|---|---|---:|---|
| `[General].AI_Blacklist` | `["minecraft:iron_golem", "minecraft:villager", "valkyrienskies:vs_physics_entity"]` | `["minecraft:iron_golem"]` | Не ломать ИИ жителей, големов и физическую сущность VS2 |
| `[General].allowSleep` | `false` | `false` | Запрет пропуска ночи сном (как задумано в ESM) |
| `[General].awarenessRadius` / `xrayDistance` | `64` / `64` | `64` / `64` | Полный дефолтный радиус обнаружения и «рентгена» целей |
| `[General].hardcoreDayCycle` | `8` | `8` | Каждые 8 дней «хардовый день» (усиленный спавн и игнор света) |
| `[General].pathingCap` | `16` | `16` | Дефолтный максимум атакующих на одну цель |
| `[Attack].animalsAttack` | `true` | `true` | Животные дают сдачи при провокации |
| `[Attack].attackPets` | `true` | `true` | Мобы атакуют питомцев/жителей (прим.: в alpha `14.171` описание опции про жителей тоже привязано к ключу `attackPets`) |
| `[Advanced].diggerMobs` | `["minecraft:zombie", "minecraft:husk"]` | `["minecraft:zombie"]` | Пролом стен зомби и кадавры |
| `[Advanced].diggingBlacklist` | `["#sculkhorde:not_infestable", "minecraft:bedrock", "minecraft:barrier", "minecraft:end_portal_frame", "minecraft:reinforced_deepslate", "#minecraft:beds", "alexscaves:scrap_metal", "alexscaves:scrap_metal_plate", "chisel:plates/iron_block", "chisel:rivets/iron_block", "chisel:vents/iron_block", "chisel:simple/iron_block"]` | `[]` | Запрет ломать ядро крепости/механизмы/кровати и обшивку Thunderhawk; внешние стены (булыжник, камень, доски, бетон) ломаемы |
| `[Advanced].diggingRequiresTools` | `false` | `true` | Зомби копают внешние стены и без кирки в руке (как в старом `Ignore Harvest Check = true`) |
| `[Advanced].demolitionChance` | `0.1` | `0.1` | `10%` зомби-подрывников с динамитом (дефолт ESM) |
| `[Advanced].buildingMobs` / `pillarBlocks` | `["minecraft:zombie", "minecraft:husk"]` / `["minecraft:cobblestone"]` | `["minecraft:zombie"]` / `["minecraft:cobblestone"]` | Постройка колонн/лестниц к возвышенностям |
| `[Advanced].griefing` / `griefLightSources` / `blockTargeting` / `targetBlocksImportance` | `true` / `true` / `true` / `true` | `false` / `true` / `true` / `true` | Полное разрушение блоков, факелов и свечей при простое и приоритет таргетинга блоков |
| `[Other].bossKillModifier` / `bossModifierCap` | `0.1` / `3.0` | `0.1` / `3.0` | Рост HP/урона мобов на `+10%` за убийство боссов (максимум `3.0×`) |
| `[Other].enderPlayerTeleport` / `webbingChance` / `infectiousZombies` | `true` / `0.25` / `true` | `true` / `0.25` / `true` | Эндермены телепортируют игрока к себе; `25%` паутины от пауков; заражение трупов |
| `[Creepers]` | `breaching = true`, `cenaChance = 0.01`, `napalm = true`, `creeperJockeyChance = 0.1`, `poweredRarity = 0.1`, `allCreeperJockeys = true` | `0.01` / `true` / `0.1` | Пролом стен, `10%` наездников на любых мобах, `10%` заряженных криперов, огненные кратеры (`napalm`), `1%` Cena |
| `[Skeletons].arrowError` / `fireDistance` | `0` / `64` | `0` / `64` | Меткие скелеты с дальностью стрельбы до `64` блоков |
| `[Attributes].speedModifier` | `1.2` | `1.0` | `+20%` базовой скорости мобов поверх дневного скейлинга (`healthModifier`/`damageModifier` = `1.0`, их даёт `difficulty_scaling.js`) |

- **Интеграция с `horde_director.js`:** не требуется и не добавлялась — ESM модифицирует ванильных мобов и криперов независимо от нативных рейдов *Sculk Horde*.

---

## 3. Последствия для баланса (ВАЖНО)

1. **Дневной скейлинг HP, урона и скорости:**
   - Дневной рост сложности `d` (`0 → 250`, `+1.0/день`, HP до `5.0×`, урон до `3.0×`) реализован в [difficulty_scaling.js](../pack/kubejs/server_scripts/difficulty_scaling.js) взамен *Improved Mobs*.
   - Поэтому в ESM оставлены `healthModifier = 1.0` и `damageModifier = 1.0`, а `speedModifier = 1.2` добавлен поверх для высокой мобильности мобов. Дополнительно работает `bossKillModifier = 0.1` (до `3.0×`).
2. **Включён полный вандализм и агрессивный ИИ:** `griefing = true`, `griefLightSources = true`, `blockTargeting = true`, `targetBlocksImportance = true`, `allowSleep = false`, `hardcoreDayCycle = 8`.
3. **Зато усилилась осадная механика:** криперы целенаправленно взрывают стены (`breaching = true`), зомби строят колонны к возвышенностям (`buildingMobs`) и при убийстве игрока превращают труп в зомби (`infectiousZombies = true`).

---

## 4. Headless-тест на сервере (`tools/server-smoke-esm-test.log`)

Проведено испытание на выделенном сервере `Forge 47.4.0` (временная изолированная арена на `X=500..506, Y=199..205, Z=500..512`, после теста очищена):

- **Копание стены (`ESM_DIGGER` vs стена `minecraft:cobblestone` толщиной 1 блок и `ESM_TARGET` за ней):**
  - Через ~15 с оба нижних блока булыжника `(503, 200, 501)` и `(503, 201, 501)` превратились в `minecraft:air` (`Test passed`), зомби прошёл в пролом (`[503.14, 200.0, 501.56]`) и убил цель `ESM_TARGET` (`No entity was found`).
- **Постройка колонны (`ESM_BUILDER` vs цель `ESM_HIGH_TARGET` на бедроковом столбе высотой 3 блока):**
  - Зомби установил 2 блока `minecraft:cobblestone` в `(501, 200, 510)` и `(501, 201, 510)` (`Test passed`), поднялся на высоту цели и убил `ESM_HIGH_TARGET` (`No entity was found`).
- **Стабильность и производительность:**
  - `spark tps` (3 замера во время теста): **`20.0, 20.0, *20.0, *20.0, *20.0` TPS**.
  - Ошибки `epicsiegemod`: **`0`**.
  - KubeJS (`tools/stage8-server/logs/kubejs/server.log`): **`15/15` серверных скриптов загружены с `0` ошибок**.

---

## 5. Повторный headless-тест «диких» настроек (`2026-12-19`, `tools/server-smoke-esm-wild.log`)

Проверен на выделенном сервере `Forge 47.4.0` после обновления конфига (`speedModifier = 1.2`, `awarenessRadius = 64`, `griefing = true`, `hardcoreDayCycle = 8`):

- **Скорость мобов:** `attribute @e[tag=esm_digger,limit=1] minecraft:generic.movement_speed get` → **`0.5072320091791154`** (применено ускорение `1.2×` поверх дневной шкалы).
- **Копание стены:** зомби `ESM_DIGGER` пробил блок `minecraft:cobblestone` в `(503, 200, 504)` (`Test passed`) и убил цель `ESM_TARGET` (`Test passed`).
- **Постройка колонны:** зомби `ESM_BUILDER` установил **2 блока `minecraft:cobblestone`** к бедроковому столбу высотой 3 блока (при очистке зоны удалено `5` блоков: `3` бедрока + `2` булыжника) и убил цель `ESM_HIGH_TARGET` на вершине (`Test passed`).
- **Стабильность:** `Done (7.153s)!`, `spark tps` = **`20.0, 20.0, *20.0, *20.0, *20.0` TPS**, `0` ошибок `epicsiegemod` и `KubeJS`.
