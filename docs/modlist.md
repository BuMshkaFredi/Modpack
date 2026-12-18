# Список модов сборки «Ковчег в карантине» (`0.7.0-stage8`, 101 мод: 100 клиент, 72 сервер)

**Платформа:** Minecraft `1.20.1`, Forge `47.4.0`, Java `17` (Adoptium Temurin).  
**Источник:** Modrinth API v2, FTB/Latvian/CoFH Maven (проверены `META-INF/mods.toml` и JarJar всех **78 JAR**). Ни один мод не потребовал отката — у всех есть актуальные официальные релизы под `1.20.1 Forge`.

## Состав вертикального среза (Этап 1, 16 JAR)

| # | Мод | Версия | Modrinth ID / slug | Сторона | Обязательные зависимости | Примечание |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Embeddium** | `0.3.31+mc1.20.1` | `sk9rgfiA` (`embeddium`) | `client` | — | Встроен `mixinextras-forge 0.3.5` |
| 2 | **spark** | `1.10.53-forge` | `l6YH9Als` (`spark`) | `both` | — | Профилирование `/spark tps` |
| 3 | **Just Enough Items (JEI)** | `15.75.0.244` | `u6dRKJwZ` (`jei`) | `both` | `MezzConfig` (`[0.6.10,1.0.0)`) | Просмотр рецептов |
| 4 | **MezzConfig** | `0.7.4` *(beta)* | `7tEfOcA7` (`mezzconfig`) | `both` | — | **Скрытая обязательная зависимость JEI** |
| 5 | **Valkyrien Skies 2** | `1.20.1-forge-2.4.11` | `V5ujR2yw` (`valkyrien-skies`) | `both` | `Kotlin for Forge` (`[47.2.0,)` Forge) | Встроены `Cloth Config 11.1.106` и `MixinExtras 0.4.1` |
| 6 | **Kotlin for Forge** | `4.13.0` | `ordsPcFz` (`kotlin-for-forge`) | `both` | — | Требуется для VS2 и Eureka! |
| 7 | **Architectury API** | `9.2.14+forge` | `lhGA9TYQ` (`architectury-api`) | `both` | — | Кросс-API (пригодится и для KubeJS на Этапе 4) |
| 8 | **Eureka! Ships!** | `1.20.1-forge-1.6.4` | `EO8aSHxh` (`eureka`) | `both` | `Valkyrien Skies` (`[2.4.10,)`), `Kotlin for Forge` | Корабли (руль, баллоны, палуба) |
| 9 | **TACZ Turrets** | `4.7.0` | `8k8SjeJB` (`tacz-turrets`) | `both` | `tacz` (`1.2.0+`), `geckolib` (`4.8.5+`), встроен `SmartBrainLib` | Заменил `Turret Simple` (`2026-12-18`); турели стреляют реальным оружием/патронами *TaCZ* и интегрируются с `FTB Teams` (`respectTeams = true`). Действует **План Б по умолчанию** (только крепость до живого теста на борту VS2). Отброшены: *Turret TaCZ Addon* (нет 1.2.x), *Defense Turrets* (нет TaCZ-патронов) |
| 10 | ~~Factions Proper~~ *(удалён)* | `—` | `—` | `—` | — | Удалён вместе с *Turret Simple* (`2026-12-18`), т.к. от него не зависел ни один другой мод пака |
| 11 | **Sculk Horde** | `1.20.1-0.12.7` | `tBbdvEJc` (`sculk-horde`) | `both` | `GeckoLib` (`[4.7.1.2,)`) | Главная зараза (D1); конфиг: `config/sculkhorde_config.toml` |
| 12 | **GeckoLib 4** | `4.8.6` | `8BmcQJ2H` (`geckolib`) | `both` | — | Анимации для Sculk Horde |
| 13 | **Epic Siege Mod** | `14.171` *(alpha)* | CF `229449` (`6028079`) | `both` | — | Заменил *Improved Mobs* + *TenshiLib* (`2026-12-18`); пролом стен, постройка колонн, `breaching`-криперы; конфиг: [epicsiegemod-common.toml](../pack/config/epicsiegemod-common.toml), детали: [epic-siege.md](epic-siege.md) |
| 14 | ~~Improved Mobs / TenshiLib~~ *(удалены)* | `—` | `—` | `—` | — | Удалены `2026-12-18` при переходе на *Epic Siege Mod*; зависимых модов не осталось |
| 15 | **Refined Storage** | `1.12.4` | `KDvYkUg3` (`refined-storage`) | `both` | — | Склад крепости (D3) |
| 16 | **TaCZ (Timeless and Classics Zero)** | `1.2.0-hotfix2` | `SzzJttH8` (`timeless-and-classics-zero`) | `both` | — | Встроены `simplebedrockmodel`, `luaj`, `mixinextras 0.3.6` и стандартный ганпак (D5) |

---

## Выявленные зависимости, конфликты и риски

1. **Замена `Turret Simple` + `Factions Proper` → `TACZ Turrets 4.7.0` (`2026-12-18`):** `Turret Simple` имел только стрелы (`15.6 DPS`), не поддерживал `FTB Teams` и имел `targetStateless = true`. `TACZ Turrets 4.7.0` работает напрямую с `TaCZ 1.2.0-hotfix2` и `FTB Teams`, а `Factions Proper` удалён без последствий (зависимых модов больше нет).
2. **Обязательная зависимость `JEI 15.75.0.244` -> `MezzConfig 0.7.4`:** свежие релизы JEI под 1.20.1 требуют отдельный мод `MezzConfig` (добавлен в манифест).
3. **Реальное имя конфига `Sculk Horde 0.12.7`:** в байткоде `ModConfig.class` конфиг регистрируется как `config/sculkhorde_config.toml` (а не `sculkhorde-common.toml`).
4. **Версия Java на машине разработки:** на системе установлен `JDK 25`, но для запуска Minecraft `1.20.1 Forge 47.3.0` (и *Valkyrien Skies 2* + *Mixin*) в Prism Launcher **строго требуется Java 17** (Adoptium Temurin).
5. **Риск `Turret Simple` на движущемся корабле VS2:** несмотря на поддержку VS2 начиная с версии `2.9+`, турель требует редстоун-сигнал и боеприпасы; если на тесте обнаружатся проблемы наведения в движении или несовместимость с коопом, План Б — турели только на крепости + ручные огневые точки / *VS: Tournament*.
6. **Риск `Embeddium 0.3.31` + `VS2 2.4.11`:** на некоторых конфигурациях старые/несовпадающие сборки делают блоки собранного корабля невидимыми — проверяется на первом взлёте в Блоке 1 чек-листа.
7. **Замена `Improved Mobs` + `TenshiLib` → `Epic Siege Mod 14.171` (`2026-12-18`):** убран дневной скейлинг HP/урона по дням (остался только `bossKillModifier = 0.1` до `2.0×`); ядро крепости (`#sculkhorde:not_infestable`) и обшивка *Thunderhawk* внесены в `diggingBlacklist`. Подробности: [epic-siege.md](epic-siege.md).
8. **Фикс платформы Forge `47.3.0` → `47.4.0`:** `Turret Simple 2.5–3.3` использует метод `ResourceLocation.fromNamespaceAndPath`, бэкпортированный в Forge `1.20.1` начиная с `47.3.19+` (консолидирован в `47.4.0`), поэтому срез переведён на Forge `47.4.0`.

---

## Добавлено на Этапе 2 (`0.2.0-stage2-wip`, +27 JAR, итого 43 мода)

| # | Мод | Файл | Источник | Сторона | Роль / Примечание |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 17 | **KubeJS** | `kubejs-forge-2001.6.5-build.26.jar` | Modrinth | `both` | Скрипты прогрессии, тегов и `horde_director.js` |
| 18 | **Rhino** | `rhino-forge-2001.2.3-build.10.jar` | Modrinth | `both` | JS-движок для KubeJS |
| 19 | **LootJS: KubeJS Addon** | `lootjs-forge-1.20.1-2.13.1.jar` | Modrinth | `both` | Удаление `@tacz` из сундуков мира |
| 20 | **FTB Library** | `ftb-library-forge-2001.2.13.jar` | FTB Maven | `both` | База для FTB-модов |
| 21 | **FTB Teams** | `ftb-teams-forge-2001.3.2.jar` | FTB Maven | `both` | Кооперативная команда и синхронизация квестов |
| 22 | **FTB Chunks** | `ftb-chunks-forge-2001.3.9.jar` | FTB Maven | `both` | Карта и chunk loading (приват-защита отключается для осад) |
| 23 | **FTB Quests** | `ftb-quests-forge-2001.4.22.jar` | FTB Maven | `both` | Главы 0–2 кампании |
| 24 | **Item Filters** | `item-filters-forge-2001.1.0-build.59.jar` | Latvian Maven | `both` | Требуется `2001.1.0-build.55+` для FTB Quests `2001.4.22` |
| 25 | **CoFH Core** | `cofh_core-1.20.1-11.0.2.56.jar` | Modrinth | `both` | Ядро Team CoFH |
| 26 | **Thermal Core** | `thermal_core-1.20.1-11.0.7.25.jar` | CoFH Maven | `both` | Скрытая обязательная зависимость (`thermal`) для Thermal-модулей |
| 27 | **Thermal Foundation** | `thermal_foundation-1.20.1-11.0.6.70.jar` | Modrinth | `both` | Ресурсы и сплавы (D4) |
| 28 | **Thermal Expansion** | `thermal_expansion-1.20.1-11.0.1.29.jar` | Modrinth | `both` | Станки и генерация энергии (D4) |
| 29 | **Thermal Dynamics** | `thermal_dynamics-1.20.1-11.0.1.23.jar` | Modrinth | `both` | Трубы и логистика (D4) |
| 30 | **SecurityCraft** | `[1.20.1] SecurityCraft v1.10.2.1.jar` | Modrinth | `both` | Укрепление ядра крепости (изолирован от VS2) |
| 31 | **Sophisticated Core** | `sophisticatedcore-1.20.1-1.5.47.2523.jar` | Modrinth | `both` | Библиотека рюкзаков и хранилищ |
| 32 | **Sophisticated Backpacks** | `sophisticatedbackpacks-1.20.1-3.26.27.2293.jar` | Modrinth | `both` | Полевой инвентарь |
| 33 | **Sophisticated Storage** | `sophisticatedstorage-1.20.1-1.5.29.2277.jar` | Modrinth | `both` | Хранилища базы и корабля |
| 34 | **Ender Storage** | `EnderStorage-1.20.1-2.11.0.188-universal.jar` | Modrinth | `both` | Сброс лута с корабля на склад ядра |
| 35 | **CodeChicken Lib** | `CodeChickenLib-1.20.1-4.4.0.528-universal.jar` | Modrinth | `both` | Обязательная зависимость Ender Storage |
| 36 | **RSInfinityBooster** | `rsinfinitybooster-forge-2.0.0+mc1.20.1.jar` | Modrinth | `both` | Беспроводной доступ к Refined Storage с корабля |
| 37 | **Construction Wand** | `constructionwand-1.20.1-2.11.jar` | Modrinth | `both` | Ускорение стройки крепости с нуля |
| 38 | **In Control!** | `incontrol-1.20-9.6.0.jar` | Modrinth | `both` | Контроль спавна по фазам |
| 39 | **ModernFix** | `modernfix-forge-5.28.10+mc1.20.1.jar` | Modrinth | `both` | Оптимизация запуска и памяти |
| 40 | **FerriteCore** | `ferritecore-6.0.1-forge.jar` | Modrinth | `both` | Снижение потребления RAM |
| 41 | **Entity Culling** | `entityculling-forge-1.12.3-mc1.20.1.jar` | Modrinth | `client` | Клиентская оптимизация рендера сущностей |
| 42 | **Clumps** | `Clumps-forge-1.20.1-12.0.0.4.jar` | Modrinth | `both` | Слияние сфер опыта в осадных боях |
| 43 | **AI Improvements** | `AI-Improvements-1.20-0.5.2.jar` | Modrinth | `both` | Оптимизация ИИ мобов |

---

## Добавлено на Этапе 3 + QoL (`0.3.0-stage3-wip`, +22 JAR, итого 65 модов)

| # | Мод | Версия / Файл | Источник (Modrinth slug) | Сторона | Обязательные зависимости / Примечание |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 44 | **Jade** | `11.13.4+forge` (`Jade-1.20.1-Forge-11.13.4.jar`) | `jade` | `both` | QoL: инфо-оверлей блока/моба + интеграция с JEI |
| 45 | **Xaero's Minimap** | `forge-1.20.1-26.6.0` (`xaerominimap-forge-1.20.1-26.6.0.jar`) | `xaeros-minimap` | `both` | QoL: миникарта (встроен `xaerolib 1.7.3` через JarJar) |
| 46 | **Xaero's World Map** | `forge-1.20.1-1.47.0` (`xaeroworldmap-forge-1.20.1-1.47.0.jar`) | `xaeros-world-map` | `both` | QoL: карта мира (встроен `xaerolib 1.7.3` через JarJar) |
| 47 | **Aquamirae** | `7.1.14` (`aquamirae-forge-1.20.1-7.1.14.jar`) | `aquamirae` | `both` | Боссы и зоны: *Ice Maze*, *Captain Cornelia*, *Maze Mother* (заменил *Cataclysm* `2026-12-18`); требует `fragmentum`, `geckolib` |
| 48 | **Fragmentum** | `5.6.0` (`fragmentum-5.6.0+1.20.1-forge.jar`) | `fragmentum` | `both` | Обязательная библиотека *Aquamirae* |
| 49 | **Alex's Caves** | `2.0.2` (`alexscaves-2.0.2.jar`) | `alexs-caves` | `both` | Подземные пещерные биомы; требует `citadel` |
| 50 | **Citadel** | `2.6.3` (`citadel-2.6.3-1.20.1.jar`) | `citadel` | `both` | Обязательная библиотека *Alex's Caves* |
| 51 | **Deeper and Darker** | `1.3.3-forge+1.20.1` (`deeperdarker-forge-1.20.1-1.3.3.jar`) | `deeperdarker` | `both` | Измерение *The Otherside*, *Stalker* / *Shattered* |
| 52 | **Better Combat** | `1.9.0+1.20.1-forge` (`bettercombat-forge-1.9.0+1.20.1.jar`) | `better-combat` | `both` | Боёвка ближнего боя; требует `playeranimator`, `cloth-config` |
| 53 | **playerAnimator** | `1.0.2-rc1+1.20-forge` (`player-animation-lib-forge-1.0.2-rc1+1.20.jar`) | `playeranimator` | `both` | Анимации *Better Combat* |
| 54 | **Cloth Config API** | `11.1.165+forge` (`cloth-config-11.1.165-forge.jar`) | `cloth-config` | `both` | Зависимость *Better Combat* / *Artifacts* (перекрывает JarJar VS2 `11.1.106`) |
| 55 | **Simply Swords** | `1.70.2-1.20.1` (`simplyswords-forge-neoforge-1.70.2-1.20.1.jar`) | `simply-swords` | `both` | Оружие ближнего боя; требует `fzzy-config`, `architectury-api`, `simply-tooltips` |
| 56 | **Fzzy Config** | `0.7.7+1.20.1+forge` (`fzzy_config-0.7.7+1.20.1+forge.jar`) | `fzzy-config` | `both` | Зависимость *Simply Swords* (`kotlinforforge`) |
| 57 | **Simply Tooltips** | `0.1.5-1.20.1` (`SimplyTooltips-forge-0.1.5-1.20.1.jar`) | `simply-tooltips` | `both` | Зависимость *Simply Swords* |
| 58 | **Curios API** | `5.14.1+1.20.1` (`curios-forge-5.14.1+1.20.1.jar`) | `curios` | `both` | Слоты экипировки для *Artifacts*, *Relics*, *Cataclysm* |
| 59 | **Artifacts** | `9.5.20` (`artifacts-forge-9.5.20.jar`) | `artifacts` | `both` | Билды Глеба (встроен `expandability-forge 9.0.4` через JarJar) |
| 60 | **Relics** | `0.8.0.13` (`relics-1.20.1-0.8.0.13.jar`) | `relics-mod` | `both` | Билды Глеба; требует `shatterbyte-lib`, `curios` |
| 61 | **ShatterLib \| OctoLib** | `0.5.0.2` (`OctoLib-FORGE-0.5.0.2+1.20.1.jar`) | `shatterbyte-lib` | `both` | Обязательная библиотека *Relics* |
| 62 | **Apotheosis** | `7.4.8` (`Apotheosis-1.20.1-7.4.8.jar`) | `apotheosis` | `both` | Урезанный конфиг: активен только `Adventure` (аффиксы/гемы) |
| 63 | **Placebo** | `8.6.3` (`Placebo-1.20.1-8.6.3.jar`) | `placebo` | `both` | Обязательная библиотека *Apotheosis* |
| 64 | **Apothic Attributes** | `1.3.7` (`ApothicAttributes-1.20.1-1.3.7.jar`) | `apothic-attributes` | `both` | Атрибуты *Apotheosis* |
| 65 | **Patchouli** | `1.20.1-85-forge` (`Patchouli-1.20.1-85-FORGE.jar`) | `patchouli` | `both` | Зависимость *Apotheosis* |

### Зафиксированные риски Этапа 3
- **Apotheosis + TaCZ:** аффиксы *Apotheosis* не скейлят урон пуль *TaCZ*. Билды разделены: *Apotheosis* усиливает броню, выживаемость и ближний бой (*Simply Swords*), *TaCZ* усиливается обвесами, калибрами и тирами.
- **FTB Chunks vs Xaero's Minimap:** в `defaultconfigs/ftbchunks-world.snbt` включён `force_disable_minimap: true`, чтобы не накладывались две миникарты; карта *FTB Chunks* и chunk-loading сохранены.
- **Генерация и TPS:** биом-моды (*Biomes O' Plenty*, *Terralith*) не добавляются; сканеры радара имеют `15 с` КД во избежание просадки TPS при поиске структур.
- **Экономика боссов и квестов:** дропы боссов, оценка сложности ([stage3-boss-difficulty.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage3-boss-difficulty.md)), бонусные партии тяжёлых калибров и привязка `sculkhorde:heart_of_purity` к `kubejs:apex_catalyst_t5` описаны в [stage3-boss-drops.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage3-boss-drops.md); кампания расширена до 6 глав (36 квестов) *FTB Quests*.
- **Aquamirae (`7.1.14`):** патчит *Deep Frozen Ocean* в *Ice Maze* без добавления биом-модов; иммунитет *Captain Cornelia* действует только на ванильные `AbstractArrow` (пули *TaCZ* наносят урон).

---

## Добавлено на Этапе 7 (+14 JAR, итого 78 модов + 1 шейдерпак)

| # | Мод | Версия / Файл | Источник (Modrinth slug) | Сторона | Обязательные зависимости / Примечание |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 65 | **Oculus** | `1.20.1-1.8.0` (`oculus-mc1.20.1-1.8.0.jar`) | `oculus` | `client` | Загрузчик шейдеров под *Embeddium*; исключать на выделенном сервере |
| 66 | **True Darkness Biomes** | `1.0.2` (`darkness-1.20.1-1.0.2.jar`) | `true-darkness-biomes` | `client` | Тёмные ночи/пещеры (`config/darkness.properties`); исключать на сервере |
| 67 | **RyoamicLights** | `0.2.3+mc1.20.1-forge` (`RyoamicLights-forge-0.2.3+mc1.20.1.jar`) | `ryoamiclights` | `client` | Динамический свет от факелов/предметов; требует `obsidianui`; исключать на сервере |
| 68 | **ObsidianUI** | `0.2.3+mc1.20.1-forge` (`ObsidianUI-forge-0.2.3+mc1.20.1.jar`) | `obsidianui` | `client` | Библиотека *RyoamicLights* |
| 69 | **Sound Physics Remastered** | `forge-1.20.1-1.5.1` (`sound-physics-remastered-forge-1.20.1-1.5.1.jar`) | `sound-physics-remastered` | `client` | Эхо в пещерах и затухание звука за стенами крепости |
| 70 | **Presence Footsteps [FORGE]** | `1.0.0` (`Presence Footsteps [FORGE] 1.0.0.jar`) | `presence-footsteps-forge` | `client` | Детализированные звуки шагов; исключать на сервере |
| 71 | **AmbientSounds** | `6.4.0` (`AmbientSounds_FORGE_v6.4.0_mc1.20.1.jar`) | `ambientsounds` | `client` | Эмбиент окружения; требует `creativecore` |
| 72 | **CreativeCore** | `2.12.43` (`CreativeCore_FORGE_v2.12.43_mc1.20.1.jar`) | `creativecore` | `client` | Библиотека *AmbientSounds* |
| 73 | **AppleSkin** | `2.5.1+mc1.20.1` (`appleskin-forge-mc1.20.1-2.5.1.jar`) | `appleskin` | `client` | QoL: отображение насыщения еды |
| 74 | **Mouse Tweaks** | `1.20.1-2.25.1-forge` (`MouseTweaks-forge-mc1.20.1-2.25.1.jar`) | `mouse-tweaks` | `client` | QoL: удобное перетаскивание в инвентаре |
| 75 | **Controlling** | `12.0.2` (`Controlling-forge-1.20.1-12.0.2.jar`) | `controlling` | `client` | QoL: поиск по клавишам; требует `searchables` |
| 76 | **Searchables** | `1.0.3` (`Searchables-forge-1.20.1-1.0.3.jar`) | `searchables` | `client` | Библиотека *Controlling* |
| 77 | **Better Advancements** | `0.6.0.73` (`BetterAdvancements-Forge-1.20.1-0.6.0.73.jar`) | `better-advancements` | `client` | QoL: улучшенное окно достижений |
| 78 | **Simple Night Vision Goggles** | `2.0.0` (`Night Vision V2-1.20.1.jar`) | `simple-night-vision-goggles` | `both` | Тактические очки ПНВ в слот *Curios* |

**Шейдерпак по умолчанию (`pack/shaderpacks/`):** **Complementary Shaders - Reimagined `r5.10.1`** (`ComplementaryReimagined_r5.10.1.zip`, Modrinth `complementary-reimagined`) + мрачный пресет [ComplementaryReimagined_r5.10.1.zip.txt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/shaderpacks/ComplementaryReimagined_r5.10.1.zip.txt) и автовыбор в [oculus.properties](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/oculus.properties).

### Зафиксированные заметки Этапа 7
- **Выделенный сервер (для Этапа 8):** 4 строго клиентских JAR (`oculus`, `darkness`, `ryoamiclights`, `presencefootsteps`) не содержат `clientSideOnly=true` в `mods.toml` и падают на `DEDICATED_SERVER` при загрузке `Screen`/`Toast` — на выделенном сервере их необходимо исключать (в манифестах `pack/mods/` у всех стоит `side = "client"`).
- **Живая клиентская приёмка (не проверяется headless):** FPS с шейдерами, совместимость `Oculus 1.8.0` + `Embeddium 0.3.31` + `VS2 2.4.11` (корабли), PiP-прицелы `TaCZ`, небо *Alex's Caves* и динамический свет *RyoamicLights* требуют запуска живого клиента.

---

## Добавлено на Этапе 8 (+1 JAR, итого 79 модов: 78 клиент, 64 сервер)

| # | Мод | Версия / Файл | Источник (Modrinth slug) | Сторона | Обязательные зависимости / Примечание |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 79 | **Simple Backups** | `1.20.1-3.1.24` (`SimpleBackups-1.20.1-3.1.24.jar`) | `simple-backups` (`fzSKSXVK`) | `server` | Автобэкапы мира на сервере (раз в 45 мин, хранить 8 копий, `noPlayerBackups = false`); на клиент не ставится |
| 80 | **Chisel Reborn** | `forge-1.20.1-2.0.0` (`chisel-forge-2.0.0+mc1.20.1.jar`) | `chisel-reborn` (`4KWv7wbN`) | `both` | Декоративные металлические и индустриальные блоки (`plates/rivets/vents/gears/space/spaceblack`); требует `cryonicconfig`, `architectury-api` |
| 81 | **Cryonic Config** | `forge-1.20.1-1.0.0` (`cryonicconfig-forge-1.0.0+mc1.20.1.jar`) | `cryonicconfig` (`oEhQIkOs`) | `both` | Обязательная библиотека *Chisel Reborn* (`MIT`) |
| 82 | **Structory** | `1.3.5` (`Structory_1.20.x_v1.3.5.jar`) | `structory` (`aKCwCJlY`) | `both` | Руины, лагеря, кладбища, развалины (Вариант A, см. [world-structures.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/world-structures.md)) |
| 83 | **Structory: Towers** | `1.0.7` (`Structory_Towers_1.20.x_v1.0.7.jar`) | `structory-towers` (`j3FONRYr`) | `both` | Сторожевые и заброшенные башни по биомам |
| 84 | **Explorify** | `v1.6.6` (`Explorify v1.6.6.mod.jar`) | `explorify` (`HSfsxuTo`) | `both` | Небольшие придорожные руины и данжи |
| 85 | **YUNG's API** | `1.20-Forge-4.0.6` (`YungsApi-1.20-Forge-4.0.6.jar`) | `yungs-api` (`Ua7DFN59`) | `both` | Обязательная библиотека серии *YUNG's* |
| 86 | **YUNG's Better Mineshafts** | `1.20-Forge-4.0.4` (`YungsBetterMineshafts-1.20-Forge-4.0.4.jar`) | `yungs-better-mineshafts` (`HjmxVlSr`) | `both` | Переработанные подземные шахты |
| 87 | **YUNG's Bridges** | `1.20-Forge-4.0.3` (`YungsBridges-1.20-Forge-4.0.3.jar`) | `yungs-bridges` (`Ht4BfYp6`) | `both` | Мосты через реки и ущелья |
| 88 | **YUNG's Better Dungeons** | `1.20-Forge-4.0.4` (`YungsBetterDungeons-1.20-Forge-4.0.4.jar`) | `yungs-better-dungeons` (`o1C1Dkj5`) | `both` | Переработанные подземные данжи |
| 89 | **Falling Leaves (NeoForge/Forge)** | `1.20.1-2.1.2` (`fallingleaves-1.20.1-2.1.2.jar`) | `fallingleavesforge` (`2JAUNCL4`) | `client` | Падающая листва/хвоя/лепестки с деревьев (см. [visual-atmosphere.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/visual-atmosphere.md)) |
| 90 | **Ambient Environment** | `11.0.0.1` (`AmbientEnvironment-forge-1.20.1-11.0.0.1.jar`) | `ambient-environment` (`DyTvM1dv`) | `client` | Биомный шум цвета травы, листвы и воды |
| 91 | **Cave Dust** | `2.0.4` (`cavedust-2.0.4-1.20.1-forge.jar`) | `cave-dust` (`jawg7zT1`) | `client` | Пылинки/споры в глубоких пещерах |
| 92 | **[ETF] Entity Texture Features** | `7.2.10-forge-1.20.1` (`entity_texture_features-7.2.10-1.20.1-forge.jar`) | `entitytexturefeatures` (`BVzZfTc1`) | `client` | Поддержка OptiFine-текстур/эмиссии мобов (обязателен для `EMF` и *Fresh Animations*) |
| 93 | **[EMF] Entity Model Features** | `3.3.16-forge-1.20.1` (`entity_model_features-3.3.16-1.20.1-forge.jar`) | `entity-model-features` (`4I1XuqiY`) | `client` | Анимации моделей сущностей *Fresh Animations*; требует `ETF` |
| 94 | **Not Enough Animations** | `1.12.8` (`notenoughanimations-forge-1.12.8-mc1.20.1.jar`) | `not-enough-animations` (`MPCX6s5C`) | `client` | Анимации от 3-го лица (еда, карта, щит, лестницы); `clientSideOnly=true` |
| 95 | **3D Skin Layers** | `1.12.0` (`skinlayers3d-forge-1.12.0-mc1.20.1.jar`) | `3dskinlayers` (`zV5r3pPn`) | `client` | Объёмный второй слой скина; `clientSideOnly=true` |
| 96 | **Model Gap Fix** | `1.15` (`modelfix-1.15.jar`) | `modelfix` (`QdG47OkI`) | `client` | Убирает микрощели между пикселями в 3D-моделях предметов |
| 97 | **Make Bubbles Pop** | `0.3.0-forge` (`make_bubbles_pop-0.3.0-forge-mc1.19.4-1.20.4.jar`) | `make_bubbles_pop` (`gPCdW0Wr`) | `client` | Реалистичное лопание водных пузырьков |
| 98 | **Chat Heads** | `0.15.7` (`chat_heads-0.15.7-forge-1.20.jar`) | `chat-heads` (`Wb5oqrBJ`) | `client` | Мини-головы игроков рядом с сообщениями чата |
| 99 | **Chat Animation [Smooth Chat]** | `1.3.6+forge-1.20.1` (`chatanimation-forge-1.3.6+mc1.20.1.jar`) | `chatanimation` (`DnNYdJsx`) | `client` | Плавное появление сообщений в чате |
| 100 | **Smooth Swapping** | `0.9.3.2-1.20.1` (`smoothswapping-0.9.3.2-1.20.1-forge.jar`) | `smooth-swapping` (`ydZic5r4`) | `client` | Плавная анимация перемещения предметов в инвентаре |
| 101 | **Better Ping Display [Forge/NeoForge]** | `1.20.1-1.1` (`BetterPingDisplay-1.20.1-1.1.jar`) | `better-ping-display` (`ZvaHbwoZ`) | `client` | Числовой пинг в мс в списке игроков (`Tab`) |
| 102 | **Dynamic FPS** | `3.11.4` (`dynamic-fps-3.11.4+minecraft-1.20.0-forge.jar`) | `dynamic-fps` (`LQ3K71Q1`) | `client` | Снижение FPS и нагрузки на GPU/CPU при свёрнутом или неактивном окне |

### Сводка разделения клиент / сервер (`0.7.0-stage8`)
- **Всего в `pack/mods/`:** `101` мод (`71 both`, `29 client`, `1 server`; `Improved Mobs` + `TenshiLib` заменены на `Epic Siege Mod`, добавлено `11` клиентских визуальных модов из сборки-источника) + `1` шейдерпак (`side = "client"`).
- **Клиент (`Kovcheg-Quarantine-slice` / `packwiz-installer-bootstrap -s client`):** `100` модов + шейдерпак *Complementary Reimagined `r5.10.1`*.
- **Выделенный сервер (`server/build_server.py`):** `72` мода (`71 both` + `Simple Backups`). Полная таблица «мод → клиент/сервер» и правила исключения: [stage8-server-pack.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage8-server-pack.md).

> [!NOTE]
> **Известный upstream-нюанс (`BH-20`):** В `Valkyrien Skies 2.4.11` присутствуют нефатальные upstream-ошибки валидации миксинов `MixinVibrationSystemTicker` и `MixinEMFAnimationEntityContext` (не влияют на стабильность клиента и сервера).
