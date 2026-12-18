# Этап 8. Серверная сборка, упаковка и распространение («Ковчег в карантине», `0.7.0-stage8`)

> [!NOTE]
> **Решение D7 утверждено (`2026-12-18`):** выделенный Forge-сервер работает на **отдельном ПК-хосте** (`16 ГБ RAM`, `Ryzen 5 5600H`, headless — клиент на нём не запускается, Radmin VPN IP: `26.161.151.180:25565`). Оба игрока (`ViteokGGG` и Глеб) подключаются с **других устройств** в одной сети **Radmin VPN** с **оффлайн-аккаунтами** (`online-mode=false`).

## 1. Архитектура: единый источник истины (`pack/`)

Чтобы клиент и выделенный сервер **всегда** собирались из одного Git-коммита без рассинхрона скриптов `kubejs/`, квестов `config/ftbquests/`, конфигов и ганпака TaCZ:

- **`pack/`** — единственный источник всех модов (`.pw.toml` с полем `side = "client" | "both" | "server"`), конфигов (`config/`, `defaultconfigs/`), скриптов (`kubejs/`), квестов, шейдерпака (`shaderpacks/`) и оверлей-ганпака TaCZ (`tacz/zz_kovcheg_balance/`).
  - *Примечание по пути TaCZ:* в `TaCZ 1.2.0-hotfix2` дополнительные ганпаки загружаются из `tacz/zz_kovcheg_balance/` (а не `config/tacz/custom/kovcheg_balance/`, где оставлен только `README.md`).
- **`server/`** — лёгкие шаблоны и сборщик сервера (`build_server.py`, `refresh_pack_index.py`, `server.properties`, `eula.txt`, `user_jvm_args.txt`, `run.bat`, `run.sh`) **без дублирования** модов и конфигов.
- **`dist/`** — шаблоны клиентского инстанса Prism Launcher (`mmc-pack.json`, `instance.cfg.template`, `install-bootstrap.ps1`).
- **`.gitattributes`** — фиксирует `LF` для `pack/**` и `*.sh` (и `CRLF` для `*.bat`). Это критично на Windows при `core.autocrlf = true`: `raw.githubusercontent.com` отдаёт файлы в `LF`, и без фиксации `LF` в `pack/` SHA256-хеши в `pack/index.toml` не совпали бы с `packwiz-installer-bootstrap` на клиенте Глеба.

---

## 2. Разделение клиент / сервер (90 модов)

- **Всего в `pack/mods/`:** **90** модов (+ 1 шейдерпак `ComplementaryReimagined_r5.10.1.zip`, `side = "client"`).
- **Клиентский набор:** **89** модов (`71 both + 18 client`) + шейдерпак.
- **Серверный набор:** **72** мода (`71 both + 1 server`: `Simple Backups 1.20.1-3.1.24`, плюс `Chisel Reborn 2.0.0` + `Cryonic Config 1.0.0`, `Epic Siege Mod 14.171` вместо `Improved Mobs`/`TenshiLib`, и `7` модов структур Варианта A, см. [modlist.md](modlist.md) и [world-structures.md](world-structures.md)).
- **Исключены с сервера (`18` клиентских модов):**
  - **7 модов с `side = "client"` без `clientSideOnly=true` в `mods.toml`:** `oculus`, `true-darkness-biomes`, `ryoamiclights`, `presence-footsteps-forge` (крашат сервер), а также `falling-leaves-forge`, `ambient-environment`, `cave-dust` (клиентская атмосфера, см. [visual-atmosphere.md](visual-atmosphere.md)).
  - **Прочие клиентские моды и их клиентские библиотеки (`11`):** `embeddium`, `entityculling` (`clientSideOnly=true`), `sound-physics-remastered`, `ambientsounds`, `creativecore`, `obsidianui`, `appleskin`, `mouse-tweaks`, `controlling`, `searchables`, `better-advancements`.
  - **Клиентские конфиги, не копируемые на сервер:** `config/oculus.properties`, `config/darkness.properties`, а также `shaderpacks/`.

### Полная таблица «Мод → Клиент / Сервер»

| # | Мод | Файл `.pw.toml` | `side` | `clientSideOnly` | Куда идёт | Примечание |
| :-: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | **AI Improvements: Performance Tuning** | `ai-improvements.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 2 | **Alex's Caves** | `alexs-caves.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 3 | **AmbientSounds** | `ambientsounds.pw.toml` | `client` | не задан | Только клиент | Эмбиент окружения |
| 4 | **Apotheosis** | `apotheosis.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 5 | **Apothic Attributes** | `apothic-attributes.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 6 | **AppleSkin** | `appleskin.pw.toml` | `client` | не задан | Только клиент | HUD насыщения еды |
| 7 | **Aquamirae** | `aquamirae.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 8 | **Architectury API** | `architectury-api.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 9 | **Artifacts** | `artifacts.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 10 | **Better Advancements** | `better-advancements.pw.toml` | `client` | не задан | Только клиент | UI достижений |
| 11 | **Better Combat** | `better-combat.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 12 | **Citadel** | `citadel.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 13 | **Cloth Config API** | `cloth-config.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 14 | **Clumps** | `clumps.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 15 | **CodeChicken Lib** | `codechicken-lib.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 16 | **CoFH Core** | `cofh-core.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 17 | **Construction Wand** | `construction-wand.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 18 | **Controlling** | `controlling.pw.toml` | `client` | не задан | Только клиент | Поиск по клавишам |
| 19 | **CreativeCore** | `creativecore.pw.toml` | `client` | не задан | Только клиент | Библиотека только для AmbientSounds |
| 20 | **Curios API** | `curios.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 21 | **Deeper and Darker** | `deeperdarker.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 22 | **Embeddium** | `embeddium.pw.toml` | `client` | не задан | Только клиент | Рендер-движок (клиентский) |
| 23 | **Ender Storage** | `ender-storage.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 24 | **Entity Culling** | `entityculling.pw.toml` | `client` | `true` | Только клиент | Куллинг сущностей (`clientSideOnly=true`) |
| 25 | **Eureka! Ships! for Valkyrien Skies (Forge/Fabric)** | `eureka.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 26 | **FerriteCore** | `ferrite-core.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 27 | **Fragmentum** | `fragmentum.pw.toml` | `both` | `false` | Клиент + Сервер | Общая логика / контент / библиотека |
| 28 | **FTB Chunks** | `ftb-chunks.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 29 | **FTB Library** | `ftb-library.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 30 | **FTB Quests** | `ftb-quests.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 31 | **FTB Teams** | `ftb-teams.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 32 | **Fzzy Config** | `fzzy-config.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 33 | **Geckolib** | `geckolib.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 34 | **Epic Siege Mod** | `epic-siege-mod.pw.toml` | `both` | не задан | Клиент + Сервер | Осадный ИИ мобов (заменил *Improved Mobs*, см. [epic-siege.md](epic-siege.md)) |
| 35 | **In Control!** | `in-control.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 36 | **Item Filters** | `item-filters.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 37 | **Jade 🔍** | `jade.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 38 | **Just Enough Items (JEI)** | `jei.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 39 | **Kotlin for Forge** | `kotlin-for-forge.pw.toml` | `both` | — | Клиент + Сервер | Общая логика / контент / библиотека |
| 40 | **KubeJS** | `kubejs.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 41 | **LootJS: KubeJS Addon** | `lootjs.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 42 | **MezzConfig** | `mezzconfig.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 43 | **ModernFix** | `modernfix.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 44 | **Mouse Tweaks** | `mouse-tweaks.pw.toml` | `client` | не задан | Только клиент | Управление мышью в инвентаре |
| 45 | **ObsidianUI** | `obsidianui.pw.toml` | `client` | не задан | Только клиент | Библиотека только для RyoamicLights |
| 46 | **Oculus** | `oculus.pw.toml` | `client` | не задан | Только клиент | Шейдеры под Embeddium; **нет `clientSideOnly`**, краш на сервере |
| 47 | **Patchouli** | `patchouli.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 48 | **Placebo** | `placebo.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 49 | **playerAnimator** | `playeranimator.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 50 | **Presence Footsteps [FORGE]** | `presence-footsteps-forge.pw.toml` | `client` | не задан | Только клиент | Звуки шагов; **нет `clientSideOnly`**, краш на сервере |
| 51 | **Refined Storage** | `refined-storage.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 52 | **Relics** | `relics-mod.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 53 | **Rhino** | `rhino.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 54 | **RSInfinityBooster** | `rsinfinitybooster.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 55 | **RyoamicLights** | `ryoamiclights.pw.toml` | `client` | не задан | Только клиент | Динамический свет; **нет `clientSideOnly`**, краш на сервере |
| 56 | **Sculk Horde** | `sculk-horde.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 57 | **Searchables** | `searchables.pw.toml` | `client` | не задан | Только клиент | Библиотека только для Controlling |
| 58 | **SecurityCraft** | `security-craft.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 59 | **ShatterLib | OctoLib** | `shatterbyte-lib.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 60 | **Simple Backups** | `simple-backups.pw.toml` | `server` | не задан | Только сервер | Автобэкапы мира (`displayTest=IGNORE_ALL_VERSION`) |
| 61 | **Simple Night Vision Goggles** | `simple-night-vision-goggles.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 62 | **Simply Swords** | `simply-swords.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 63 | **Simply Tooltips** | `simply-tooltips.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 64 | **Sophisticated Backpacks** | `sophisticated-backpacks.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 65 | **Sophisticated Core** | `sophisticated-core.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 66 | **Sophisticated Storage** | `sophisticated-storage.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 67 | **Sound Physics Remastered** | `sound-physics-remastered.pw.toml` | `client` | не задан | Только клиент | Акустика/эхо (`IGNORE_ALL_VERSION`) |
| 68 | **spark** | `spark.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 69 | **TACZ Turrets** | `tacz-turrets.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 70 | **Chisel Reborn** | `chisel-reborn.pw.toml` | `both` | не задан | Клиент + Сервер | Металлическая обшивка и декор (вместо удалённого `TenshiLib`) |
| 71 | **Thermal Core** | `thermal-core.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 72 | **Thermal Dynamics** | `thermal-dynamics.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 73 | **Thermal Expansion** | `thermal-expansion.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 74 | **Thermal Foundation** | `thermal-foundation.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 75 | **[TaCZ] Timeless and Classics Zero** | `timeless-and-classics-zero.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 76 | **True Darkness Biomes** | `true-darkness-biomes.pw.toml` | `client` | не задан | Только клиент | Тёмные ночи/пещеры; **нет `clientSideOnly`**, краш на сервере |
| 77 | **Valkyrien Skies** | `valkyrien-skies.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 78 | **Xaero's Minimap** | `xaeros-minimap.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
| 79 | **Xaero's World Map** | `xaeros-world-map.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |

---

## 3. Серверные конфиги, JVM и бэкапы

### `server/server.properties`
Ключевые параметры для коопа (`Forge 47.4.0`, `Valkyrien Skies 2`, `Alex's Caves`, `Sculk Horde`):
- `difficulty=hard`
- `allow-flight=true` *(обязательно для полётов на кораблях VS2 + Eureka!)*
- `view-distance=10`
- `simulation-distance=8`
- `max-tick-time=120000` *(запас при генерации пещер Alex's Caves)*
- `online-mode=false` *(оффлайн-аккаунты без лицензий; доступ ограничен `white-list=true` и сетью Radmin VPN)*, `gamemode=survival`, `enable-command-block=true`, `max-players=2`, `white-list=true`, `enforce-whitelist=true`, `spawn-protection=0`, `motd=Kovcheg v Karantine (0.7.0-stage8)`.

### Offline-режим, `server/whitelist.json` и добавление Глеба
- **Важно по безопасности (`online-mode=false`):** в оффлайн-режиме сервер не проверяет подлинность Mojang-сессий, поэтому **не пробрасывайте порт `25565` на роутере в публичный интернет** — держите сервер доступным только внутри **Radmin VPN** (`26.161.151.180:25565`) / LAN и с включённым `white-list=true` + `enforce-whitelist=true`.
- В оффлайн-режиме Minecraft вычисляет UUID игрока детерминированно как Java v3 UUID (MD5) от строки `"OfflinePlayer:<ник>"` (online Mojang UUID для `online-mode=false` не подходит).
- В [server/whitelist.json](../server/whitelist.json) уже внесён владелец **`ViteokGGG`** (offline UUID: `b1e984b4-2883-31e1-95c1-74d7a67cb574`). Пример с плейсхолдером `<НИК_ГЛЕБА>` лежит в [server/whitelist.json.example](../server/whitelist.json.example).
- Чтобы добавить Глеба на запущенном сервере (предпочтительно — сервер сам вычислит offline UUID), выполните в консоли сервера:

```text
whitelist add <НИК_ГЛЕБА>
```

- Если нужно вычислить offline UUID заранее на Python (для ручной правки `whitelist.json`), используйте одну строку:

```powershell
python -c "import hashlib, uuid; b=bytearray(hashlib.md5(b'OfflinePlayer:<НИК_ГЛЕБА>').digest()); b[6]=(b[6]&0x0f)|0x30; b[8]=(b[8]&0x3f)|0x80; print(uuid.UUID(bytes=bytes(b)))"
```

- Полезные команды whitelist и админки (в консоль сервера): `whitelist list`, `whitelist reload`, `whitelist on` / `whitelist off`, `op ViteokGGG`.
- При последующих обновлениях сборки через `build_server.py` без `--overwrite-config` файл `whitelist.json` на сервере **не перезаписывается**.

### `server/eula.txt`
Содержит `eula=true`.

### `server/user_jvm_args.txt` (Java 17, 8–9 ГБ, G1GC / флаги Aikar)
Под headless ПК-хост (`16 ГБ RAM`, `Ryzen 5 5600H`, клиент на нём не запускается) по умолчанию настроено `-Xms8G -Xmx8G` (безопасный запас под Windows и off-heap память JVM/VS2). Если на хосте закрыты все лишние фоновые программы, можно поднять до `-Xms9G -Xmx9G`. Используется полный набор флагов Aikar для G1GC (`-XX:+UseG1GC`, `-XX:MaxGCPauseMillis=200`, `-XX:G1NewSizePercent=30`, `-XX:G1MaxNewSizePercent=40`, `-XX:G1HeapRegionSize=8M`, `-XX:InitiatingHeapOccupancyPercent=15` и др.).

### Сложность *Sculk Horde*: `difficulty_mode = "HARD"` (решение `2026-12-18`)
В [sculkhorde_config.toml](../pack/config/sculkhorde_config.toml) и [defaultconfigs/sculkhorde_config.toml](../pack/defaultconfigs/sculkhorde_config.toml) задано `difficulty_mode = "HARD"` *(это внутренняя настройка мода *Sculk Horde*, отдельная от ванильной `difficulty=hard` в `server.properties`)*. По байткоду `sculkhorde-1.20.1-0.12.7` режим `HARD` включает/усиливает:
- **Нативные события при `Gravemind = Mature`:**
  - `HitSquadEvent` (*Angel of Reaping* при `MIN_NODES_DESTROYED = 2` и дистанции `>= 100` от узла);
  - `GhastDeploymentEvent` (воздушный десант *Sculk Ghast*, КД снижен с `30` до `20` минут).
- **Рейды (`RaidEvent`):** коэффициент участников волны повышен с `2` (`NORMAL`) до `3` (`HARD`), базовый размер группы — `15`.
- **Эффекты и таймеры:** `DISEASED_CYSTS` (`30 с` от *Sculk Spore Spewer* и *Sculk Phantom Corpse*), `CorrodingEffect` (`3 → 5 с` от кислотных снарядов), таймер заражения *Mite/Stinger* (`40 → 30 с`), КД *Sculk Summoner* (`30 → 15 с`), КД *Sculk Lure* (`2 → 1 мин`), поджог *FireBall* (`15 → 20 с`).
- **Способности мобов:** взрыв *Sculk Creeper* (`3.0 → 4.0` и принудительный поджиг при шипении `>= 0.2`), прыжок *Sculk Mite* / *Mite Aggressor* (`MiteLeapAtTargetGoal`, только на `HARD`), вдвое меньший разброс *Sculk Spitter* (`1.0 → 0.5`), усиленные зелья *Sculk Witch*.

### Бэкапы: `Simple Backups 1.20.1-3.1.24` (`server`-only)
- Манифест: [simple-backups.pw.toml](../pack/mods/simple-backups.pw.toml) (`side = "server"`, Modrinth `fzSKSXVK` / `27zw3anx`, `displayTest="IGNORE_ALL_VERSION"`, обязательных зависимостей нет).
- Конфиг: [simplebackups-common.toml](../pack/config/simplebackups-common.toml):
  - `enabled = true`
  - `backupType = "FULL_BACKUPS"`
  - `saveAll = true`
  - `timer = 45` *(автобэкап каждые **45 минут**)*
  - `backupsToKeep = 8` *(хранить последние **8 копий**)*
  - `noPlayerBackups = false` *(не перезаписывать рабочие бэкапы на пустом сервере)*
  - `outputPath = "simplebackups"`, `maxDiskSize = "25 GB"`.

---

## 4. Сборка, установка и запуск сервера

### Вариант А. Сборка через `server/build_server.py` (рекомендуется)

1. На целевой папке установите серверное ядро **Forge `1.20.1-47.4.0`** (один раз; требуется Java 17):

```powershell
java -jar forge-1.20.1-47.4.0-installer.jar --installServer
```

2. Соберите или обновите сервер из текущего Git-коммита (`pack/` + `server/`):

```powershell
python server/build_server.py --target tools/stage8-server --cache-dir tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/mods
```

При последующих обновлениях (после `git pull`) добавляйте `--clean-mods`, чтобы удалить устаревшие `.jar`; без `--overwrite-config` ваши `server.properties` и `user_jvm_args.txt` сохранятся:

```powershell
python server/build_server.py --target tools/stage8-server --clean-mods
```

3. Запуск на **Windows** ([run.bat](../server/run.bat) автоматически подхватывает `tools/temurin-17` или `%JAVA_HOME%`):

```powershell
.\run.bat
```

4. Запуск на **Linux / VPS** ([run.sh](../server/run.sh), при необходимости задайте `JAVA_BIN=/path/to/java17/bin/java`):

```sh
chmod +x run.sh
```

```sh
./run.sh
```

### Вариант Б. Прямой запуск через `packwiz-installer-bootstrap` (альтернатива без Python)
На чистом сервере с Forge `47.4.0` можно подтянуть серверную часть напрямую из `pack.toml` (подставьте реальный URL):

```sh
java -jar packwiz-installer-bootstrap.jar -g -s server https://raw.githubusercontent.com/BuMshkaFredi/Modpack/main/pack/pack.toml
```

---

## 4.1. Сеть: «хост отдельно — клиенты на других ПК» (D7)

### 1. Подключение владельца по LAN (в одной локальной сети с хостом)
1. На ПК-хосте узнайте локальный IPv4-адрес (строка `IPv4-адрес` / `IPv4 Address` нужного Wi-Fi или Ethernet-адаптера):

```powershell
ipconfig
```

2. На **игровом ПК владельца** (в той же сети/роутере) в Minecraft откройте **Сетевая игра** → **Добавить сервер** и введите `<IPv4_хоста>:25565` (например, `192.168.1.50:25565`).
3. *Совет:* в настройках роутера закрепите статический DHCP-адрес за ПК-хостом, чтобы локальный IP не менялся после перезагрузки.

### 2. Подключение игроков в сети Radmin VPN (основной сценарий)
Все игроки находятся в одной сети **Radmin VPN**:
- **Адрес сервера:** **`26.161.151.180:25565`** (Radmin VPN IP ПК-хоста).
- На ПК-хосте должна быть запущена сеть Radmin VPN, а на обоих игровых ПК выполнено подключение к этой сети.
- При необходимости (если по какой-то причине используется другой туннель) возможны **Tailscale** или **ZeroTier** по той же схеме `<IP_туннеля>:25565`.

### 3. Windows Firewall на ПК-хосте (настраивается вручную)
> [!NOTE]
> В рамках настройки репозитория правила Windows Firewall **не изменялись** — разрешите порт вручную на ПК-хосте перед первой сессией.

1. При **первом запуске** `run.bat` Windows обычно сама покажет окно *«Брандмауэр Защитника Windows заблокировал некоторые функции этого приложения»* для `OpenJDK Platform binary` (`java.exe`). Отметьте **Частные сети** (и **Общедоступные**, если VPN-адаптер определяется как public) и нажмите **Разрешить доступ**.
2. Если окно не появилось или клиент не может подключиться по LAN/VPN, откройте PowerShell **от имени администратора** на ПК-хосте и выполните одну команду (откроет входящий TCP-порт `25565`):

```powershell
New-NetFirewallRule -DisplayName "Minecraft Forge 25565" -Direction Inbound -Protocol TCP -LocalPort 25565 -Action Allow
```

3. На ПК-хосте также отключите переход в спящий режим / гибернацию от сети в **Параметры Windows → Питание и спящий режим**, чтобы сервер не засыпал во время игры.

### Крайний запасной вариант (без хост-ПК)
Если ПК-хост временно недоступен, мир можно открыть с мощного игрового клиента через **e4mc** / **Radmin VPN**, но для стабильного TPS с *VS2* и *Sculk Horde* основным остаётся выделенный ПК-хост.

---

## 5. Результаты верификации (Этап 8)

### 5.1. Smoke-test выделенного сервера (`tools/stage8-server`, лог: `tools/server-smoke.log`)
- **Окружение:** Windows 10, Java `17.0.21.1` (Temurin), Forge `1.20.1-47.4.0`, `-Xms8G -Xmx8G` с флагами Aikar, `64` серверных мода (все `15` клиентских исключены).
- **Старт:** `Done (6.929s)! For help, type "help"`, `0` крашей, `0` `NoClassDefFoundError`.
- **KubeJS:** `startup.log` — `0` ошибок (`9` строк); `server.log` — `0` ошибок (`60` строк); рецепты: `Added 25 recipes, removed 1 recipes, modified 1 recipes, with 0 failed recipes in 43.33 ms`.
- **FTB Quests:** `Loaded 2 chapter groups, 7 chapters, 118 quests, 0 reward tables`.
- **TaCZ:** загружен оверлей-ганпак из `tacz/zz_kovcheg_balance/` (`Prepared gun pack sync: 206532 bytes -> 27405 compressed bytes`).
- **Simple Backups:** команда `simplebackups backup start` выполнилась за `1.066s (8,0 MB | 8,0 MB)`, создан архив `tools/stage8-server/simplebackups/world_2026-12-18_16-23-13.zip` (`8 386 423` байт).
- **Производительность (`/spark tps`):** `20.0, *20.0, *20.0, *20.0, *20.0` TPS; корректное завершение `stop` с `exit code 0`.
- **Дополнительная проверка D7 (`tools/server-smoke-d7.log`):** после пересборки с `--overwrite-config` подтверждены `whitelist list` (`There are 1 whitelisted player(s): ViteokGGG`), `list` (`There are 0 of a max of 2 players online:`), `spark tps` (`*20.0`), `exit code 0`.

### 5.2. Тест клиентской установки Packwiz (`Kovcheg-Test-Packwiz`)
- **Проверка:** в тестовом инстансе `tools/PrismLauncher/instances/Kovcheg-Test-Packwiz` запущен `packwiz-installer-bootstrap.jar` (`v0.0.3` → `packwiz-installer v0.5.14`, флаг `-g -s client`) против локального HTTP/1.1-сервера из `pack/`.
- **Итог (`exit code 0`):** `(245/245) Downloaded ... Finished successfully!`.
  - Установлено **78** `.jar` в `.minecraft/mods/` (`oculus` на месте, `SimpleBackups` корректно пропущен).
  - Установлены `ComplementaryReimagined_r5.10.1.zip` и `ComplementaryReimagined_r5.10.1.zip.txt` в `.minecraft/shaderpacks/`.
  - Синхронизированы `config/`, `defaultconfigs/`, `kubejs/`, `tacz/zz_kovcheg_balance/`.
- **Примечание:** тестовый прогон выполнялся локально через `http://127.0.0.1:18081/pack.toml`; в [docs/gleb-install.md](gleb-install.md), [docs/install-agent.md](install-agent.md) и [dist/instance.cfg.template](../dist/instance.cfg.template) прописан реальный URL `https://raw.githubusercontent.com/BuMshkaFredi/Modpack/main/pack/pack.toml` (заработает сразу после `git push` в ветку `main`).
- **Дополнительная проверка offline-mode (`tools/server-smoke-offline.log`):** подтверждены `SERVER IS RUNNING IN OFFLINE/INSECURE MODE!`, `1 whitelisted player(s): ViteokGGG` (offline UUID `b1e984b4-2883-31e1-95c1-74d7a67cb574`), `0 of a max of 2 players online`, `0` ошибок KubeJS, `6/58` FTB Quests, `exit code 0`.

---

## 6. Риски и чек-лист перед игровой сессией

### Основные риски
1. **Рассинхрон коммитов:** клиент и сервер должны быть обновлены из **одного и того же Git-коммита** (`pack/pack.toml` version `0.7.0-stage8`).
2. **Публикация в GitHub (`BuMshkaFredi/Modpack`):** пока коммиты не запушены в ветку `main`, `raw.githubusercontent.com` вернёт 404 (запасной план — экспорт `.mrpack` из Prism Launcher).
3. **Сложность `hard` + `Improved Mobs` + `Sculk Horde` (`difficulty_mode = "HARD"`):** ванильная сложность и сложность *Sculk Horde* выставлены на `hard` / `HARD`; на первом часе игры при желании можно временно снизить ванильную `difficulty=normal` в `server.properties` без перезапуска экономики.
4. **Сон ПК-хоста / смена LAN IP:** отключайте спящий режим на хосте и используйте статический LAN IP или Radmin VPN / Tailscale / ZeroTier.

### Чек-лист перед сессией вдвоём
- [ ] Клиент и сервер собраны из одного коммита (`git log --oneline -1`), `python server/refresh_pack_index.py` актуален.
- [ ] На ПК-хосте стоит Forge `47.4.0` + Java 17, в `server.properties` заданы `allow-flight=true`, `difficulty=hard`, `max-tick-time=120000`, `max-players=2`, `white-list=true`, `online-mode=false`.
- [ ] В `whitelist.json` добавлены оба игрока (`ViteokGGG` и `<НИК_ГЛЕБА>`), порт `25565` разрешён в Windows Firewall на хосте, сон ПК-хоста отключён.
- [ ] Если Глеб играет не из локальной сети — запущен **Radmin VPN / Tailscale / ZeroTier** на хосте и у Глеба.
- [ ] В `simplebackups/` появляются `.zip` архивы при активных игроках.
- [ ] Оба игрока зашли на сервер с одинаковым ганпаком TaCZ и квестами (`6 chapters, 58 quests`).
- [ ] Создана общая команда **FTB Teams** (`/ftbteams party create ...` + инвайт второго игрока) для синхронизации квестов и игнорирования союзника турелями *TACZ Turrets*.
- [ ] Сделан контрольный вылет на корабле VS2 + проверено, что сервер не кикает за полёт.
- [ ] Перед стартом основной кампании сгенерирован чистый боевой мир (`level-name=world`).
