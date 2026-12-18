# Клиентская визуальная атмосфера («Ковчег в карантине», `side = "client"`)

**Дата:** `2026-12-18`  
**Итоговый стек клиента:** `Embeddium 0.3.31` + `Oculus 1.8.0` + `Complementary Reimagined r5.10.1` + `True Darkness Biomes 1.0.2` + `RyoamicLights 0.2.3` + `AmbientSounds 6.4.0` + `Sound Physics Remastered 1.5.1` + `Presence Footsteps 1.0.0` + **3 новых лёгких визуальных мода**.

---

## 1. Добавленные моды (`+3`, суммарно `160 КБ`, `0` зависимостей)

| Мод | Версия / Файл | Modrinth ID | Размер | Сторона | Что даёт | Миксины / совместимость |
|---|---|---|---:|:---:|---|---|
| **Falling Leaves (NeoForge/Forge)** | `1.20.1-2.1.2` (`fallingleaves-1.20.1-2.1.2.jar`) | `2JAUNCL4` | `121 КБ` | `client` | Падающие листья, хвоя и лепестки сакуры с лёгким ветром (в т.ч. поддержка модовых деревьев) | Только `LeafTickMixin` / `ParticleEngineAccessor` / `ParticleManagerMixin` — **не трогает** `LevelRenderer`/`GameRenderer` (безопасно с *Oculus* + *Embeddium*) |
| **Ambient Environment** | `11.0.0.1` (`AmbientEnvironment-forge-1.20.1-11.0.0.1.jar`) | `DyTvM1dv` | `7 КБ` | `client` | Плавный биомный шум для цвета травы, листвы и воды | Только `BiomeColorsAccessor` — нулевой конфликт с шейдерами |
| **Cave Dust** | `2.0.4` (`cavedust-2.0.4-1.20.1-forge.jar`) | `jawg7zT1` | `32 КБ` | `client` | Лёгкие пылинки/споры в глубоких пещерах (усиливает атмосферу *Alex's Caves* и *True Darkness*) | Только `ClientWorldAccessor` — минимальная нагрузка |

> [!NOTE]
> У всех 3 модов в `META-INF/mods.toml` не выставлен `clientSideOnly=true`, поэтому в `.pw.toml` явно задано **`side = "client"`**. `server/build_server.py` полностью исключает их с выделенного сервера (`72` серверных мода не затронуты).

---

## 2. Настройки и производительность

- **Falling Leaves:** настраивается клиентом в `config/fallingleaves-client.toml` (генерируется при первом запуске игры): можно регулировать частоту спавна (`leafSpawnRate`), радиус вокруг игрока, ветер и списки листвы/хвои/снега.
- **Complementary Reimagined `r5.10.1`:** колыхание листвы, травы, воды, туман и объёмные облака уже работают из шейдера [ComplementaryReimagined_r5.10.1.zip.txt](../pack/shaderpacks/ComplementaryReimagined_r5.10.1.zip.txt), поэтому тяжёлые моды на листву и облака не требуются.
- **Полёты на `Thunderhawk v6b` (`21.8–30.0` бл/с):** все 3 мода спавнят лёгкие ванильные/клиентские частицы только в малом радиусе вокруг камеры и почти не нагружают CPU/GPU при полёте.

---

## 3. Опциональные моды (НЕ ставились — на выбор владельца)

По условию, если по моду есть сомнения по риску с шейдерами/FPS, даются 2 варианта с рекомендацией без автоматической установки:

1. **Расширенные частицы мира (вода, факелы, удары, искры):**
   - *Вариант 1 (Рекомендуемый):* **Subtle Effects** (`1.15.3`, `3.6 МБ`, использует уже установленный `Fzzy Config`). Богатые настройки, можно отключить дубли листвы/пыли.
   - *Вариант 2:* **Visuality: Reforged** (`2.2.0`, `222 КБ`). Легче, но по отзывам чаще даёт конфликты рендера частиц с `Oculus + Embeddium`.
2. **Расширение шейдера *Complementary Reimagined*:**
   - *Вариант 1 (Рекомендуемый при запасе FPS):* **Euphoria Patches** (`1.11.7-r5.10.1-forge`, `4.0 МБ`) — доп. эффекты *Complementary* (полярные сияния, улучшенная атмосфера).
   - *Вариант 2:* оставить чистый **Complementary Reimagined `r5.10.1`** (выше FPS).
3. **Почему не брали:** `Particle Rain` / `Better Clouds` (тяжёлые, дублируют шейдер), `Particular Reforged` (риск с шейдерной водой).

---

## 4. Что проверено

- `pack/index.toml` (`316` файлов, `90` модов), `tools/sync_instance.py` (`89/89` клиентских JAR-ов с проверкой `sha512`), `server/build_server.py --clean-mods` (`72` серверных мода, `18` клиентских исключено).
- Серверный smoke-тест ([tools/server-smoke-visual-mods.log](../tools/server-smoke-visual-mods.log)): `Done`, `*20.0` TPS, `0` ошибок (подтверждено, что сервер не затронут).
- **Требуется живая проверка в клиенте:** визуальная картинка и FPS с *Falling Leaves + Ambient Environment + Cave Dust + Oculus + Complementary Reimagined* в игре.

---

## 5. Аудит и исправление текстур KubeJS-предметов (Часть A)

Проверены все предметы из `pack/kubejs/startup_scripts/*.js` (`10` предметов):
- `medblock_items.js`: `bio_medkit_t1`, `military_stim_t2`
- `progression_items.js`: `quarantine_chip_t2`, `containment_core_t3`, `otherside_matrix_t4`, `apex_catalyst_t5`
- `radar_items.js`: `radar_scanner_t1`, `radar_scanner_t2`, `radar_scanner_t3`, `radar_scanner_t4`

**Результаты аудита:**
- **Локально отсутствующих моделей/текстур:** `0` — все `10` JSON-моделей (`pack/kubejs/assets/kubejs/models/item/*.json`, `"parent": "minecraft:item/generated"`, `"layer0": "kubejs:item/<id>"`) и все `10` PNG изначально присутствовали с коммита `87439ba` в разрешении `16×16` и совпадали с `pack/index.toml`.
- **Корневая причина фиолетово-чёрной шахматки на клиенте:** в [.gitattributes](../.gitattributes) правило `pack/** text eol=lf` применялось и к PNG-файлам (исключение было задано только для `*.nbt binary`). При коммите в Git это обрезало `\r\n` → `\n` в 8-байтной PNG-сигнатуре каждого из `10` файлов (`\x89PNG\r\n\x1a\n` → `\x89PNG\n\x1a\n`, потеря `1` байта на файл; например, `radar_scanner_t1.png` превратился из `210` в `209` байт). В результате на GitHub (`raw.githubusercontent.com`) лежали битые PNG, не совпадающие с хешем в `pack/index.toml`.
- **Что исправлено:**
  1. В [.gitattributes](../.gitattributes) добавлены явные правила `*.png binary` (а также `*.jpg`, `*.jpeg`, `*.gif`, `*.webp`, `*.ogg`, `*.wav`, `*.zip`, `*.jar`, `*.gz`, `*.ttf`, `*.otf`).
  2. По запросу владельца все `10` PNG перегенерированы через [tools/generate_kubejs_textures.py](../tools/generate_kubejs_textures.py) в высоком разрешении **`64×64`** (4× суперсэмплинг `256×256 → 64×64` с бинарной очисткой альфа-канала без полупрозрачной каймы для `item/generated`) в индустриальном стиле пака (тёмная/светлая сталь, фаски, заклёпки, жёлто-чёрные полосы опасности, светящиеся элементы).
  3. Пересчитаны хеши `pack/index.toml` (`server/refresh_pack_index.py`), все `10` PNG переиндексированы в Git (`attr/-text`, валидная сигнатура `\x89PNG\r\n\x1a\n`) и синхронизированы в клиентский инстанс (`tools/sync_instance.py`, `323` файла манифеста, `89/89` JAR-ов).

> [!IMPORTANT]
> **Обязательно для доставки на ПК игроков:** после локального коммита необходимо выполнить `git push` в `origin/main` (агент push не выполняет). До пуша клиенты, обновляющиеся через GitHub `packwiz-installer`, всё ещё видят старые 209-байтовые PNG из `origin/main`.

---

## 6. Тёмные шейдерпаки для сравнения (Часть B)

- **Текущий шейдер по умолчанию:** `ComplementaryReimagined_r5.10.1.zip` (`enableShaders=true` в [oculus.properties](../pack/config/oculus.properties) с тёмным пресетом `ComplementaryReimagined_r5.10.1.zip.txt`). Не удалялся и оставлен дефолтом в `pack/`.
- **Дополнительные шейдеры для сравнения:** скачаны напрямую в папку `shaderpacks/` локального Prism-инстанса (`tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/shaderpacks/`) с проверкой `sha512` и структуры архива (`shaders/`, `shaders.properties`), чтобы не утяжелять обязательный клиентский манифест `pack/`.

| Шейдерпак (файл) | Версия / Размер | Темнота / атмосфера | Цена по FPS | Совместимость (`Oculus 1.8.0 + Embeddium 0.3.31 + True Darkness + RyoamicLights`) | Примечание |
|---|---|---|---|---|---|
| **Complementary Reimagined** (`ComplementaryReimagined_r5.10.1.zip`) | `r5.10.1` (`554 КБ`) | Умеренно тёмный с настроенным пресетом; чистая картинка | **Низкая–средняя** (эталон) | Отличная: цветной свет, *True Darkness*, *RyoamicLights* | **Стоит по умолчанию** в `pack/config/oculus.properties` |
| **Complementary Unbound** (`ComplementaryUnbound_r5.1.1.zip`) | `r5.1.1` (`400 КБ`) | Более реалистичная вода/облака и чуть мягче/ярче свет, чем в *Reimagined* | **Низкая–средняя** | Отличная (`iris`/`optifine`) | Перенесён из сборки `1.20.4`; запасной в `shaderpacks/` |
| **Spooklementary** (`Spooklementary_v2.0.4.zip`) | `v2.0.4` (`545 КБ`) | Хоррор-форк *Complementary*: густой туман, холодный/тревожный свет, глубокие тени | **Низкая–средняя** | Отличная (база *Complementary*, `iris`/`optifine`) | **Рекомендуется для хоррор-карантина** без потери FPS |
| **Insanity Shader** (`Insanity-Shader-Universal-v1.650.zip`) | `1.650` (`1.0 МБ`) | Очень мрачный хоррор: низкая видимость в темноте, холодная палитра, туман | **Средняя** | Хорошая (`iris`/`optifine`); в пещерах с *True Darkness* очень темно (нужен ПНВ/фонарь) | Лучший для максимального напряжения и засад |
| **Hysteria Shaders** (`Hysteria-Shaders-Universal-v1.2.1.zip`) | `1.2.1` (`1.5 МБ`) | Атмосферный мрачный/драматичный свет, объёмный туман и контрастные тени | **Средняя–высокая** | Хорошая (`iris`) | Интересная альтернатива *Insanity* с более мягким контрастом |
| **Bliss** (`Bliss_v2.1.2_(Chocapic13_Shaders_edit).zip`) | `2.1.2` (`1.7 МБ`) | Реалистичная хмурая погода, динамические облака и глубокий ночной мрак | **Средняя–высокая** | Хорошая (`iris`/`optifine`); в *Deeper and Darker* / *Alex's Caves* зависит от биомных пресетов | **Рекомендуется для реалистичной хмурой атмосферы** |

**Как переключать в игре:** Настройки → Настройки графики → `Shader Packs...` (или горячая клавиша `O` в *Oculus*) → выбрать нужный `.zip` → `Apply`.

---

## 7. Атмосферные ресурспаки (Часть C)

Скачаны в `resourcepacks/` локального Prism-инстанса (`tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/resourcepacks/`), у всех проверены `sha512` и `pack_format = 15` (Minecraft `1.20.1`).

> [!NOTE]
> В сборке используются `Embeddium + Oculus` **без** `OptiFine`. Для поддержки кастомных моделей и анимаций сущностей (включая *Fresh Animations*) установлены порты **`EMF` (`3.3.16`) + `ETF` (`7.2.10`)** (`side = "client"`).

| Ресурспак (файл) | Версия / Размер | Разрешение | Что даёт | Совместимость с шейдерами | Нагрузка при 16 ГБ RAM | Включён в `options.txt` |
|---|---|---|---|---|---|---|
| **Ashen 16x** (`Ashen_16x.zip`) | `1.17.2` (`10.1 МБ`) | `16×16` | Выцветшая постапокалиптическая палитра, состаренные текстуры, мрачная атмосфера без диссонанса с модовыми блоками | Полная (подходит ко всем 6 шейдерам) | **Минимальная** | **Да** (активен) |
| **Fresh Animations** (`FreshAnimations_v1.9.zip`) | `1.9` (`443 КБ`) | Модели/анимации | Живые анимации мобов и жителей; работает через `EMF + ETF` | Полная | **Минимальная** | **Да** (активен поверх *Ashen*) |
| **Default Dark Mode** (`Default-Dark-Mode-1.20-2023.7.0.zip`) | `2023.7.0` (`0.63 МБ`) | UI | Тёмная тема интерфейсов, инвентаря, меню и HUD — не затрагивает блоки мира | Полная | **Нулевая** | **Да** (активен) |
| **Patrix 32x Basic** (`Patrix_1.20_32x_basic.zip`) | `63` (`50.9 МБ`) | `32×32` | Детализированный полуреализм, чёткие материалы; хорошо раскрывается с *Bliss* / *Complementary* | Хорошая (для PBR-блеска можно включать `LabPBR`/`IntegratedPBR` при запасе FPS) | **Повышенная** (при `8 ГБ` на клиент из `16 ГБ` ОЗУ возможны фризы/рост VRAM) | Нет (запасной) |
| **Alacrity** (`Alacrity.zip`) | `39` (`52.1 МБ`) | `32×32` | Тёмный атмосферный RPG-стиль с детализацией блоков и предметов | Хорошая со всеми шейдерами | **Повышенная** (заметно нагружает VRAM/RAM на `16 ГБ`) | Нет (запасной) |
| **Better Leaves** (`Better-Leaves-7.2-1.19+.zip`) | `7.2` (`438 КБ`, `pack_format=13`) | Пышная листва | Пышные кусты и кроны деревьев (даёт пометку старого формата на 1.20.1, работает) | Возможна просадка FPS в лесах с шейдерами | **Низкая–средняя** | Нет (запасной) |
| **EBE (Enchanted Book Enhancements)** (`EBE_1.20.x_v1.1.zip`) | `1.1` (`60 КБ`, `pack_format=15`) | CIT книги | Уникальные иконки зачарованных книг (требует `CIT Reforged` / `OptiFine`, не установлен в паке) | Полная (без CIT-мода не применяется) | **Нулевая** | Нет (запасной) |

- **Активная конфигурация в `options.txt`:** `Ashen_16x.zip` + `FreshAnimations_v1.9.zip` + `Default-Dark-Mode-1.20-2023.7.0.zip` (после `vanilla`, `tacz_resources`, `mod_resources`, `KubeJS Resource Pack [assets]`). Полноразмерные 32× паки `Patrix 32x` и `Alacrity`, а также `Better Leaves` и `EBE` оставлены выключенными по умолчанию.
- **Как переключить в игре:** Настройки → Пакеты ресурсов → отключить *Ashen* и включить *Patrix* или *Alacrity* (рекомендуется оставлять активным только один ресурспак мира + *Fresh Animations* + *Default Dark Mode* поверх).

---

## 8. Перенос визуальных модов и паков из «1.20.4 Идеальный майнкрафт»

Проанализирован состав `1.20.4 Идеальный майнкрафт` (Fabric 1.20.4, **61 JAR**, 4 ресурспака, 1 шейдерпак; исходная папка не изменялась).

- **Добавлено в `pack/mods/` (`+11`, `side = "client"`, итого `101` мод: `100` клиент, `72` сервер):**
  `[ETF] Entity Texture Features 7.2.10`, `[EMF] Entity Model Features 3.3.16`, `Not Enough Animations 1.12.8`, `3D Skin Layers 1.12.0`, `Model Gap Fix 1.15`, `Make Bubbles Pop 0.3.0`, `Chat Heads 0.15.7`, `Chat Animation 1.3.6`, `Smooth Swapping 0.9.3.2`, `Better Ping Display 1.20.1-1.1`, `Dynamic FPS 3.11.4`.
- **Уже было в нашей сборке (`12`):** `AmbientSounds`, `AppleSkin`, `Architectury API`, `Cloth Config`, `Clumps`, `CreativeCore`, `EntityCulling`, `Falling Leaves`, `FerriteCore`, `Jade`, `ModernFix`, `Presence Footsteps`.
- **Пропущено (причины):**
  - *Риск конфликта с `Oculus 1.8.0 + Embeddium 0.3.31 + TaCZ + VS2`:* `Visuality` (конфликт рендера частиц), `Blur` (конфликт пост-обработки с шейдерами), `Wakes` (артефакты на шейдерной воде и кораблях VS2), `SmoothGui` (риск наложения в `FTB Quests`/`JEI`/`TaCZ`), `ImmediatelyFast` и `BadOptimizations` (агрессивная оптимизация рендера поверх `Embeddium+ModernFix`), `CIT Reforged` (не ставился под `EBE`, риск для 3D-моделей `TaCZ`).
  - *Лишние зависимости / дубли:* `Eating Animation` (тянет `GroovyModLoader`), `Cull Leaves` (тянет `MidnightLib` и дублирует `Embeddium`), `Just Zoom` (аналог `Zoomify`, тянет `Konkrete`).
  - *Нет Forge 1.20.1 / Fabric-only / заменены:* `Sodium`, `Sodium Extra`, `Reese's Sodium Options`, `Iris`, `LambDynamicLights`, `Nvidium`, `C2ME`, `Lithium`, `Satin`, `Seamless`, `Debugify`, `LazyDFU`, `MemoryLeakFix`, `Fabric API`, `Fabric Language Kotlin`, `Mod Menu`, `ModMenu Badges Lib`, `YACL`, `Balm`, `Collective`, `MidnightLib`, `BackTools`, `Clean F3`, `Dark Loading Screen`, `Zoomify`.
  - *Не визуальные (геймплей/QoL):* `Hardcore Revival`, `Let Me Despawn`, `Stack Refill`, `Inventory Sorter`, `ClickThrough`.
  - *Несовместимый ресурспак:* `Default-Dark-Mode-1.20.2+-2024.4.0.zip` (`pack_format = 18`, сломан GUI-атлас для 1.20.1 — оставлен наш `Default-Dark-Mode-1.20-2023.7.0.zip`).
- **Проверки:** `META-INF/mods.toml` всех 11 новых JAR (без скрытых зависимостей), `tools/sync_instance.py` (`100/100` клиентских JAR), `server/build_server.py --clean-mods` (`72` серверных мода, `29` клиентских исключены), серверный smoke-тест (`tools/server-smoke-visual-port.log`): `Done (7.088s)! For help, type "help"`, `15/15` KubeJS-скриптов (`0` ошибок), `FTB Quests` (`6 chapters, 58 quests`), `/spark tps` `20.0`.

> [!NOTE]
> **Известный upstream-нюанс (`BH-20`):** В логах клиента/сервера возможны нефатальные сообщения валидации миксинов `valkyrienskies` (`MixinVibrationSystemTicker` и `MixinEMFAnimationEntityContext` для `EMF 3.3.16`). Это upstream-особенность `Valkyrien Skies 2.4.11`, не вызывающая крашей и не влияющая на запуск.
