# Этап 8. Серверная сборка, упаковка и распространение («Ковчег в карантине», `0.7.0-stage8`)

## 1. Архитектура: единый источник истины (`pack/`)

Чтобы клиент и выделенный сервер **всегда** собирались из одного Git-коммита без рассинхрона скриптов `kubejs/`, квестов `config/ftbquests/`, конфигов и ганпака TaCZ:

- **`pack/`** — единственный источник всех модов (`.pw.toml` с полем `side = "client" | "both" | "server"`), конфигов (`config/`, `defaultconfigs/`), скриптов (`kubejs/`), квестов, шейдерпака (`shaderpacks/`) и оверлей-ганпака TaCZ (`tacz/zz_kovcheg_balance/`).
  - *Примечание по пути TaCZ:* в `TaCZ 1.2.0-hotfix2` дополнительные ганпаки загружаются из `tacz/zz_kovcheg_balance/` (а не `config/tacz/custom/kovcheg_balance/`, где оставлен только `README.md`).
- **`server/`** — лёгкие шаблоны и сборщик сервера (`build_server.py`, `refresh_pack_index.py`, `server.properties`, `eula.txt`, `user_jvm_args.txt`, `run.bat`, `run.sh`) **без дублирования** модов и конфигов.
- **`dist/`** — шаблоны клиентского инстанса Prism Launcher (`mmc-pack.json`, `instance.cfg.template`, `install-bootstrap.ps1`).
- **`.gitattributes`** — фиксирует `LF` для `pack/**` и `*.sh` (и `CRLF` для `*.bat`). Это критично на Windows при `core.autocrlf = true`: `raw.githubusercontent.com` отдаёт файлы в `LF`, и без фиксации `LF` в `pack/` SHA256-хеши в `pack/index.toml` не совпали бы с `packwiz-installer-bootstrap` на клиенте Глеба.

---

## 2. Разделение клиент / сервер (79 модов)

- **Всего в `pack/mods/`:** **79** модов (+ 1 шейдерпак `ComplementaryReimagined_r5.10.1.zip`, `side = "client"`).
- **Клиентский набор:** **78** модов (`63 both + 15 client`) + шейдерпак.
- **Серверный набор:** **64** мода (`63 both + 1 server`: добавлен `Simple Backups 1.20.1-3.1.24`).
- **Исключены с сервера (`15` клиентских модов):**
  - **4 мода с `side = "client"` без `clientSideOnly=true` в `mods.toml`** (мгновенно крашат выделенный сервер на загрузке `Screen`/`Toast`): `oculus`, `true-darkness-biomes`, `ryoamiclights`, `presence-footsteps-forge`.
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
| 34 | **Improved Mobs** | `improved-mobs.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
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
| 70 | **TenshiLib** | `tenshilib.pw.toml` | `both` | не задан | Клиент + Сервер | Общая логика / контент / библиотека |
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
- `online-mode=true`, `gamemode=survival`, `enable-command-block=true`, `max-players=4`, `spawn-protection=0`, `motd=Kovcheg v Karantine (0.7.0-stage8)`.

### `server/eula.txt`
Содержит `eula=true`.

### `server/user_jvm_args.txt` (Java 17, 8–9 ГБ, G1GC / флаги Aikar)
По умолчанию настроено `-Xms8G -Xmx8G` (для **9 ГБ** замените на `-Xms9G -Xmx9G`; если сервер и клиент работают на одном ПК — используйте `-Xms4G -Xmx8G`) и полный набор флагов Aikar для G1GC (`-XX:+UseG1GC`, `-XX:MaxGCPauseMillis=200`, `-XX:G1NewSizePercent=30`, `-XX:G1MaxNewSizePercent=40`, `-XX:G1HeapRegionSize=8M`, `-XX:InitiatingHeapOccupancyPercent=15` и др.).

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
chmod +x run.sh && ./run.sh
```

### Вариант Б. Прямой запуск через `packwiz-installer-bootstrap` (альтернатива без Python)
На чистом сервере с Forge `47.4.0` можно подтянуть серверную часть напрямую из `pack.toml` (подставьте реальный URL):

```sh
java -jar packwiz-installer-bootstrap.jar -g -s server https://raw.githubusercontent.com/<GITHUB_OWNER>/<GITHUB_REPO>/main/pack/pack.toml
```

### Запасной LAN-вариант (пока решение D7 обсуждается)
Если выделенный хостинг/VPS временно не используется, мир можно открыть с мощного клиента владельца через **Radmin VPN** (встроенная локальная сеть Minecraft по виртуальному IP) или мод **e4mc** (публичный временный прокси-домен на сессию). При этом в поздней игре (корабль VS2 + активный рейд *Sculk Horde*) возможны просадки TPS/FPS на хост-клиенте, поэтому выделенный сервер остаётся основным сценарием.

---

## 5. Результаты верификации (Этап 8)

### 5.1. Smoke-test выделенного сервера (`tools/stage8-server`, лог: `tools/server-smoke.log`)
- **Окружение:** Windows 10, Java `17.0.21.1` (Temurin), Forge `1.20.1-47.4.0`, `-Xms8G -Xmx8G` с флагами Aikar, `64` серверных мода (все `15` клиентских исключены).
- **Старт:** `Done (6.929s)! For help, type "help"`, `0` крашей, `0` `NoClassDefFoundError`.
- **KubeJS:** `startup.log` — `0` ошибок (`9` строк); `server.log` — `0` ошибок (`60` строк); рецепты: `Added 25 recipes, removed 1 recipes, modified 1 recipes, with 0 failed recipes in 43.33 ms`.
- **FTB Quests:** `Loaded 2 chapter groups, 6 chapters, 58 quests, 0 reward tables`.
- **TaCZ:** загружен оверлей-ганпак из `tacz/zz_kovcheg_balance/` (`Prepared gun pack sync: 206532 bytes -> 27405 compressed bytes`).
- **Simple Backups:** команда `simplebackups backup start` выполнилась за `1.066s (8,0 MB | 8,0 MB)`, создан архив `tools/stage8-server/simplebackups/world_2026-12-18_16-23-13.zip` (`8 386 423` байт).
- **Производительность (`/spark tps`):** `20.0, *20.0, *20.0, *20.0, *20.0` TPS; корректное завершение `stop` с `exit code 0`.

### 5.2. Тест клиентской установки Packwiz (`Kovcheg-Test-Packwiz`)
- **Проверка:** в тестовом инстансе `tools/PrismLauncher/instances/Kovcheg-Test-Packwiz` запущен `packwiz-installer-bootstrap.jar` (`v0.0.3` → `packwiz-installer v0.5.14`, флаг `-g -s client`) против локального HTTP/1.1-сервера из `pack/`.
- **Итог (`exit code 0`):** `(245/245) Downloaded ... Finished successfully!`.
  - Установлено **78** `.jar` в `.minecraft/mods/` (`oculus` на месте, `SimpleBackups` корректно пропущен).
  - Установлены `ComplementaryReimagined_r5.10.1.zip` и `ComplementaryReimagined_r5.10.1.zip.txt` в `.minecraft/shaderpacks/`.
  - Синхронизированы `config/`, `defaultconfigs/`, `kubejs/`, `tacz/zz_kovcheg_balance/`.
- **Примечание:** тестовый прогон выполнялся локально через `http://127.0.0.1:18081/pack.toml`; для Глеба в [docs/gleb-install.md](gleb-install.md) и [dist/instance.cfg.template](../dist/instance.cfg.template) стоит заглушка `https://raw.githubusercontent.com/<GITHUB_OWNER>/<GITHUB_REPO>/main/pack/pack.toml` до публикации репозитория на GitHub.

---

## 6. Риски и чек-лист перед игровой сессией

### Основные риски
1. **Рассинхрон коммитов:** клиент и сервер должны быть обновлены из **одного и того же Git-коммита** (`pack/pack.toml` version `0.7.0-stage8`).
2. **Плейсхолдер GitHub URL:** пока репозиторий не запушен на GitHub, автообновление у Глеба по `raw.githubusercontent.com` не заработает (запасной план — экспорт `.mrpack` из Prism Launcher).
3. **Сложность `hard` + `Improved Mobs` + `Sculk Horde`:** на первом часе игры при желании можно временно снизить `difficulty=normal` без перезапуска экономики.
4. **Открытое решение D7:** выбор между локальным выделенным сервером и арендованным VPS (8–9 ГБ RAM, 2–4 быстрых vCPU).

### Чек-лист перед сессией вдвоём
- [ ] Клиент и сервер собраны из одного коммита (`git log --oneline -1`), `python server/refresh_pack_index.py` актуален.
- [ ] На сервере стоит Forge `47.4.0` + Java 17, в `server.properties` заданы `allow-flight=true`, `difficulty=hard`, `max-tick-time=120000`.
- [ ] В `simplebackups/` появляются `.zip` архивы при активных игроках.
- [ ] Оба игрока зашли на сервер с одинаковым ганпаком TaCZ и квестами (`6 chapters, 58 quests`).
- [ ] Создана общая команда **FTB Teams** (`/ftbteams party create ...` + инвайт второго игрока) для синхронизации квестов и игнорирования союзника турелями *TACZ Turrets*.
- [ ] Сделан контрольный вылет на корабле VS2 + проверено, что сервер не кикает за полёт.
- [ ] Перед стартом основной кампании сгенерирован чистый боевой мир (`level-name=world`).
