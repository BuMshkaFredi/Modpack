> [!NOTE]
> **Архивный документ (исторический срез этапа разработки).** Актуальное состояние сборки (`0.7.0-stage8`, `101` мод, `7/118` квестов, `Epic Siege Mod` + `difficulty_scaling.js`) описано в [README.md](../README.md), [docs/stage8-server-pack.md](stage8-server-pack.md) и [docs/changelog.md](changelog.md).

# Инструкция по запуску и проверке (`0.3.0-stage3-wip`)

> [!IMPORTANT]
> **Для приёмки Этапа 3 ОБЯЗАТЕЛЬНО создайте НОВЫЙ мир!**
> Старый тестовый мир `Kovcheg-Test-Arena` был сгенерирован на Этапе 1 (`0.1.0-slice`) и **не содержит** структур и пещерных биомов *Aquamirae*, *Alex's Caves* и *Deeper and Darker*. Старый мир сохранён для истории/сравнения, но проверку боссов, пещер, крафтового радара и лута Этапа 3 нужно проводить в новом мире!

Инстанс **«Ковчег в карантине»** (`Kovcheg-Quarantine-slice`) синхронизирован под актуальный манифест `0.3.0-stage3-wip` (**65 модов**, QoL *Jade* + *Xaero's Minimap/World Map*, урезанный *Apotheosis*, 4-тировые KubeJS-радары, *Aquamirae* + *Alex's Caves* + *Deeper and Darker*).

---

## Что уже установлено и настроено

- **Prism Launcher Portable 12.0.0:** [prismlauncher.exe](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/PrismLauncher/prismlauncher.exe) (режим `portable.txt`, конфиг [prismlauncher.cfg](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/PrismLauncher/prismlauncher.cfg)).
- **Java 17 (Eclipse Adoptium Temurin `17.0.21.1+2`):** установлена side-by-side в `tools/temurin-17/jdk-17.0.21.1+2` (системный JDK не изменялся).
- **Инстанс `Kovcheg-Quarantine-slice`:**
  - Платформа: **Minecraft `1.20.1` + Forge `47.4.0`**.
  - Память: `-Xms4G -Xmx8G` (`MinMemAlloc=4096`, `MaxMemAlloc=8192`).
  - Моды: все **65 JAR** из [pack/index.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/index.toml) в `.minecraft/mods/`.
  - Конфиги и скрипты: синхронизированы `config/` (вкл. `sculkhorde_config.toml`, `improvedmobs/common.toml`, урезанный `apotheosis/`), `defaultconfigs/` (вкл. `ftbchunks-world.snbt` с `force_disable_minimap: true`), `kubejs/` (директор Орды, крафтовые радары `radar_scanner_t1..t4`, теги ядра и изоляция VS2) и `tacz/zz_kovcheg_balance/` (хардкорный баланс TaCZ).
- **Пред-построенный мир `Kovcheg-Test-Arena`:**
  - Расположение: `.minecraft/saves/Kovcheg-Test-Arena`.
  - Режим: **Survival (`GameType = 0`)**, читы включены (`allowCommands = 1`), сложность **Normal (`Difficulty = 2`)**, `keepInventory = true`, `doMobSpawning = false` (чтобы случайные мобы не разрушили арену до начала теста).
  - Точка спавна: `(0, 65, 0)`.

---

## Как запустить

1. Запустите Prism Launcher одной командой в PowerShell:

```powershell
Start-Process "C:\Users\Viteok\Documents\Kovcheg-Quarantine\tools\PrismLauncher\prismlauncher.exe"
```

2. **При первом запуске** добавьте учётную запись Minecraft (правый верхний угол → **Учётные записи** → **Добавить Microsoft**).
3. Выберите инстанс **`Kovcheg-Quarantine-slice`** → нажмите **Запуск** (*Launch*).
4. В главном меню откройте **Одиночная игра** (*Singleplayer*) → выберите мир **`Kovcheg-Test-Arena`**.

---

## Карта зон мира `Kovcheg-Test-Arena`

| Зона | Точные координаты (`X, Y, Z`) | Что внутри |
| :--- | :--- | :--- |
| **Спавн и доска** | `(0, 65, 0)`, доска `(-3..3, 66..67, -4)`, кафедра `(0, 65, -3)` | 8 табличек с командами и координатами + книга «Инструкция: Стресс-тест» на кафедре (2 копии также в Сундуке 1) |
| **Причал и корабль VS2/Eureka!** | Платформа `(-22..-10, 65, -6..6)`, корабль над `(-16, 67, 0)` | Собранный и активированный корабль (палуба, `vs_eureka:oak_ship_helm`, 4× `vs_eureka:white_balloon`, 2× `vs_eureka:floater`, `vs_eureka:engine`) |
| **Склад тестов** | Павильон `(10..20, 64..69, -6..6)`, вход с запада | Верстак `tacz:gun_smith_table` на `(18, 65, -4)` и 6 подписанных сундуков с оружием, турелями, RS, материалами, экипировкой и яйцами мобов |
| **Крепость (внешний контур)** | `(-10..10, 65..70, 34..50)`, северный вход `(0, 65, 34)` | Внешние стены из камня/булыжника и дерева, боевой ход с лестницами |
| **Слабая деревянная стена** | `(-3..3, 65..67, 50)` | Участок из `oak_planks`, `oak_door`, `oak_fence_gate`, `glass_pane` для проверки пролома мобами *Improved Mobs* |
| **Защищённое ядро крепости (RS)** | `(-4..4, 65..69, 39..45)`, вход `(0, 65, 39)` | Железная дверь с кнопками, `refinedstorage:creative_controller` `(0, 65, 42)`, `crafting_grid` `(-1, 65, 42)`, `disk_drive` `(1, 65, 42)`, сундук ядра `(2, 65, 42)` (в т.ч. 2× `refinedstorage:64k_storage_disk`) |
| **Точка очага Sculk Horde** | `(0, 65, 56)` (6 блоков к югу от слабой стены) | Маркерная площадка (`polished_blackstone` + `red_wool`) для спавна очага Орды и волн |

### Сундуки склада тестов (точные координаты и содержимое)

- **Сундук 1 `(18, 65, -2)` — `TaCZ`:**
  - 2× `tacz:modern_kinetic_gun` (`GunId:"tacz:glock_17"`, `SEMI`, 17 патр.), 2× `tacz:hk_mp5a5` (`AUTO`, 30 патр.), 2× `tacz:ak47` (`AUTO`, 30 патр.);
  - 240× `tacz:ammo` (`tacz:9mm`, 4×60), 240× `tacz:ammo` (`tacz:762x39`, 4×60);
  - обвесы `tacz:attachment` (по 2 шт.): `tacz:sight_rmr_dot`, `tacz:muzzle_silencer_mirage`, `tacz:light_extended_mag_2`, `tacz:sight_552`, `tacz:muzzle_brake_cyclone_d2`, `tacz:extended_mag_2`, `tacz:grip_magpul_afg_2`, `tacz:stock_tactical_ar`;
  - 1× запасной `tacz:gun_smith_table` (`BlockId:"tacz:gun_smith_table"`), 2× `minecraft:written_book` («Инструкция: Стресс-тест»).
- **Сундук 2 `(18, 65, 0)` — `Turret Simple` + редстоун + запчасти `Eureka!`:**
  - 4× `turretmod:turret`, 512× `minecraft:arrow` (8×64 — единственный валидный тип боеприпасов для `turretmod:turret`);
  - 16× `minecraft:lever`, 16× `minecraft:repeater`, 16× `minecraft:redstone_block`, 64× `minecraft:redstone`, 16× `minecraft:redstone_torch`;
  - 1× `vs_eureka:oak_ship_helm`, 8× `vs_eureka:white_balloon`, 4× `vs_eureka:floater`, 1× `vs_eureka:engine`, 1× `vs_eureka:anchor`, 64× `minecraft:coal`.
- **Сундук 3 `(18, 65, 2)` — `Refined Storage` + ресурсы:**
  - 1× `refinedstorage:creative_controller`, 1× `refinedstorage:controller`, 1× `refinedstorage:grid`, 1× `refinedstorage:crafting_grid`, 1× `refinedstorage:disk_drive`, 4× `refinedstorage:64k_storage_disk`, 2× `refinedstorage:16k_storage_disk`, 32× `refinedstorage:cable`;
  - 64× `iron_ingot`, 32× `gold_ingot`, 16× `diamond`, 64× `quartz`, 64× `redstone`, 64× `coal`, 64× `oak_log`, 64× `glass`.
- **Сундук 4 `(18, 65, 4)` — Стройматериалы:**
  - 192× `oak_planks`, 192× `stone`, 192× `cobblestone`, 128× `stone_bricks`, 128× `deepslate_bricks`, 8× `oak_door`, 8× `oak_fence_gate`, 32× `glass_pane`, 32× `ladder`, 64× `torch`, 16× `lantern`.
- **Сундук 5 `(14, 65, 4)` — Экипировка (2 комплекта):**
  - 2× полный комплект железной брони (`iron_helmet`, `iron_chestplate`, `iron_leggings`, `iron_boots`), 2× `shield`, 2× алмазные меч/кирка/топор/лопата, 128× `cooked_beef`, 16× `golden_apple`.
- **Сундук 6 `(14, 65, 0)` — Мобы (`Improved Mobs` + `Sculk Horde`):**
  - Ванильные яйца (получают AI/экипировку/пролом стен *Improved Mobs*, т.к. у мода нет отдельных spawn eggs): 32× `minecraft:zombie_spawn_egg`, 32× `minecraft:skeleton_spawn_egg`, 16× `minecraft:creeper_spawn_egg`, 16× `minecraft:vindicator_spawn_egg`, 16× `minecraft:pillager_spawn_egg`;
  - Яйца *Sculk Horde*: 32× `sculkhorde:sculk_zombie_spawn_egg`, 32× `sculkhorde:sculk_mite_spawn_egg`, 16× `sculkhorde:sculk_mite_aggressor_spawn_egg`, 16× `sculkhorde:sculk_creeper_spawn_egg`, 16× `sculkhorde:sculk_spitter_spawn_egg`, 16× `sculkhorde:sculk_vindicator_spawn_egg`, 4× `sculkhorde:sculk_ravager_spawn_egg`, 8× `sculkhorde:sculk_phantom_spawn_egg`;
  - 4× `sculkhorde:dev_node_spawner` (ПКМ на точке `(0, 65, 56)` для спавна очага Орды).

---

## Порядок стресс-теста в мире

Подробная таблица отметок — в [stress-test-checklist.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stress-test-checklist.md).

1. **Старт и сон Орды:** выполните `/sculkhorde status` — должно быть `Horde State: UNACTIVATED`.
2. **Общая фракция (ОБЯЗАТЕЛЬНО ДО установки турелей!):**
   - `/f create Kovcheg` → `/f invite <ник_Глеба>` → Глеб вводит `/f join Kovcheg` → проверить `/f who`.
   - Без общей фракции турели *Turret Simple* будут атаковать союзника!
3. **Готовый корабль `VS2 + Eureka! + Embeddium` на причале `(-16, 67, 0)`:**
   - Убедитесь, что блоки собранного корабля не пропадают; при необходимости положите уголь из Сундука 2 в двигатель, сядьте за штурвал (ПКМ) — взлёт, разворот на 360°, ходьба обоих игроков по палубе.
4. **Стрельба `TaCZ`:** возьмите стволы, патроны и обвесы из Сундука 1 (`18, 65, -2`), проверьте прицеливание (ПКМ), отдачу, перезарядку и урон по мобам из Сундука 6.
5. **Турели `Turret Simple` на корабле:** поставьте 2 турели (`turretmod:turret`) из Сундука 2 на палубу, подайте редстоун-сигнал (рычаг/редстоун-блок), загрузите стрелы (`minecraft:arrow`), проверьте игнорирование Глеба и стрельбу в зависании/движении.
6. **Штурм крепости `(0, 65, 42)` + `/spark tps`:**
   - Переложите `64k_storage_disk` из сундука ядра `(2, 65, 42)` в `disk_drive` `(1, 65, 42)` и проверьте работу RS.
   - На точке `(0, 65, 56)` заспавните мобов из Сундука 6 (при желании повысьте сложность `/improvedmobs difficulty set 50` или включите естественный спавн `/gamerule doMobSpawning true`) — проверьте пролом слабой стены `(-3..3, 65..67, 50)`.
   - Активируйте очаг *Sculk Horde* на `(0, 65, 56)` предметом `sculkhorde:dev_node_spawner` или командами:
     - `/sculkhorde gravemind state advance`
     - `/sculkhorde mass add 5000`
   - В пиковой сцене выполните `/spark tps` — цель **19–20 TPS**.
