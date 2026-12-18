# Epic Siege Mod (`14.171`) — замена Improved Mobs

**Дата:** `2026-12-18`  
**Статус:** установлен и проверен на сервере `Forge 47.4.0` (headless-тест пройден, требует живой клиентской оценки сложности в игре).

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
| `[General].AI_Blacklist` | `["minecraft:iron_golem", "minecraft:villager", "valkyrienskies:vs_physics_entity"]` | `["minecraft:iron_golem"]` | Не ломать ИИ жителей и физическую сущность VS2 |
| `[General].allowSleep` | `true` | `false` | Не блокировать сон игроков на базе |
| `[General].awarenessRadius` / `xrayDistance` | `48` / `32` | `64` / `64` | Умеренный радиус обнаружения без лишнего лага |
| `[General].hardcoreDayCycle` | `0` | `8` | Отключён собственный «хардовый день» ESM во избежание конфликта с `horde_director.js`, `Sculk Horde` и `In Control!` |
| `[General].pathingCap` | `12` | `16` | Ограничение атакующих на одну цель для TPS |
| `[Attack].animalsAttack` | `false` | `true` | Мирные животные не мстят |
| `[Attack].attackPets` | `true` | `true` | Мобы атакуют питомцев/жителей (прим.: в alpha `14.171` описание опции про жителей тоже привязано к ключу `attackPets`) |
| `[Advanced].diggerMobs` | `["minecraft:zombie", "minecraft:husk"]` | `["minecraft:zombie"]` | Пролом стен зомби и кадавры |
| `[Advanced].diggingBlacklist` | `["#sculkhorde:not_infestable", "minecraft:bedrock", "minecraft:barrier", "minecraft:end_portal_frame", "minecraft:reinforced_deepslate", "#minecraft:beds", "alexscaves:scrap_metal", "alexscaves:scrap_metal_plate", "chisel:plates/iron_block", "chisel:rivets/iron_block", "chisel:vents/iron_block", "chisel:simple/iron_block"]` | `[]` | Запрет ломать ядро крепости/механизмы/кровати и обшивку Thunderhawk; внешние стены (булыжник, камень, доски, бетон) ломаемы |
| `[Advanced].diggingRequiresTools` | `false` | `true` | Зомби копают внешние стены и без кирки в руке (как в старом `Ignore Harvest Check = true`) |
| `[Advanced].demolitionChance` | `0.03` | `0.1` | `3%` зомби с динамитом вместо `10%` |
| `[Advanced].buildingMobs` / `pillarBlocks` | `["minecraft:zombie", "minecraft:husk"]` / `["minecraft:cobblestone"]` | `["minecraft:zombie"]` / `["minecraft:cobblestone"]` | Постройка колонн/лестниц к возвышенностям |
| `[Advanced].griefing` / `griefLightSources` / `blockTargeting` | `false` / `false` / `false` | `false` / `true` / `true` | Без лишнего вандализма факелов/сундуков в простое |
| `[Other].bossKillModifier` / `bossModifierCap` | `0.1` / `2.0` | `0.1` / `3.0` | Плавный рост HP/урона мобов на `+10%` за убийство боссов (максимум `2.0×`) |
| `[Other].enderPlayerTeleport` / `webbingChance` / `infectiousZombies` | `false` / `0.15` / `true` | `true` / `0.25` / `true` | Без телепортации игрока эндерменом; `15%` паутины |
| `[Creepers]` | `breaching = true`, `cenaChance = 0.0`, `napalm = false`, `creeperJockeyChance = 0.03`, `poweredRarity = 0.03`, `allCreeperJockeys = false` | `0.01` / `true` / `0.1` | Пролом стен криперами без мемного `Cena`, без огненных кратеров (`napalm`) |
| `[Skeletons].arrowError` / `fireDistance` | `4` / `32` | `0` / `64` | Скелеты не стреляют как аимботы через 64 блока |

- **Интеграция с `horde_director.js`:** не требуется и не добавлялась — ESM модифицирует ванильных мобов и криперов независимо от нативных рейдов *Sculk Horde*.

---

## 3. Последствия для баланса (ВАЖНО)

1. **Пропал дневной скейлинг HP и урона мобов из Improved Mobs:**
   - Раньше *Improved Mobs* линейно повышал глобальную сложность по игровым дням (`Difficulty 0 → 250`, `+0.1/день`, к Дню 100 давал `Difficulty 100.2`), увеличивая мобам HP (до `5.0×`), урон (до `3.0×`), скорость, броню/чары и выдавая оружие.
   - У **Epic Siege Mod** **нет** скейлинга по дням мира — все базовые модификаторы (`healthModifier`, `damageModifier`, `speedModifier`) равны `1.0`. Единственный встроенный рост характеристик — `bossKillModifier = 0.1` (до `2.0×` при убийстве боссов).
2. **Пропало воровство из сундуков (`Stealer Chance`) и выдача случайной брони/оружия:** ванильные мобы больше не вытаскивают лут из обычных сундуков в простое (если не включён `griefing`).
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
