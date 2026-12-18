# Отчёт массового поиска багов («Ковчег в карантине»)

**Дата:** `2026-12-19`  
**Базовый коммит:** `1ba1ffc` (`0.7.0-stage8`)  
**Метод:** **12 параллельных read-only субагентов** на модели **`gemini-helium-high`** (`agy --model gemini-helium-high`) + живой runtime-прогон выделенного сервера `Forge 47.4.0` ([server-smoke-bughunt-pre.log](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/server-smoke-bughunt-pre.log)).

## 1. Сводка по уровням критичности

| Severity | Всего найдено | Исправлено в этой сессии | Оставлено на решение владельца |
|---|---:|---:|---:|
| **P0** (краши / потеря мира) | **0** | 0 | 0 |
| **P1** (критичные поломки механик) | **9** | **8** | **1** (`git push` в `origin/main`) |
| **P2** (существенные баги / рассинхрон / доки) | **39** | **29** | **10** |
| **P3** (косметика / мелкие улучшения) | **24** | **4** | **20** |
| **Итого** | **72** | **41** | **31** |

### Результаты pre-fix runtime-прогона (`server-smoke-bughunt-pre.log`)
- `Done (7.0s)!`, `5/5` startup KubeJS (`0` ошибок), `16/16` server KubeJS (`0` ошибок), `Loaded 2 chapter groups, 7 chapters, 118 quests`.
- `/kovcheg_diff test` → **`[KovchegDiffTest] PASS 6/6`**.
- `/locate structure` для всех 6 структур `kovcheg:*` — **6/6 найдены**.
- `spark tps` → **`*20.0, *20.0, *20.0, *20.0, *20.0` TPS**.

---

## 2. Таблица находок

### P1 — Критичные баги механик

| ID | Область | Описание | Файл:строка | Как воспроизвести / доказательство | Предлагаемый фикс | Статус |
|---|---|---|---|---|---|---|
| **BH-01** | FTB Chunks | `ftbchunks-world.snbt` лежал в корне `defaultconfigs/`, а мод читает `defaultconfigs/ftbchunks/ftbchunks-world.snbt` | [pack/defaultconfigs/ftbchunks/ftbchunks-world.snbt](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/defaultconfigs/ftbchunks/ftbchunks-world.snbt) | По байткоду `FTBChunks.serverBeforeStart` путь резолвится в `defaultconfigs/ftbchunks/ftbchunks-world.snbt`; в мирах применились дефолты (`disable_protection: false`, `force_disable_minimap: false`) | Переместить в `pack/defaultconfigs/ftbchunks/ftbchunks-world.snbt` и `defaultconfigs/ftbchunks/ftbchunks-world.snbt`, обновить `world/serverconfig/ftbchunks-world.snbt` | **Исправлено** |
| **BH-02** | ESM + Scaling | `speedModifier = 1.2` в ESM передаётся в `Operation.MULTIPLY_BASE` как `+120%` (вместо `+20%`), давая зомби скорость `0.507` на Дне 0 и `0.726` на Дне 250 | [epicsiegemod-common.toml:150](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/epicsiegemod-common.toml#L150) | `GeneralEntityHandler` передаёт `speedMod` напрямую в `AttributeModifier(..., speedMod, MULTIPLY_BASE)` | Вернуть `speedModifier = 1.0` в ESM; перенести `+20%` скорости (`0.2`, `MULTIPLY_TOTAL`) в `difficulty_scaling.js` | **Исправлено** |
| **BH-03** | Loot / Progression | Regex `/^deeperdarker:warden_.*/` удаляет `warden_upgrade_smithing_template` и `warden_carapace`, блокируя крафт/дублирование шаблона | [loot_cleanup.js:25](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/loot_cleanup.js#L25) | Шаблон падает только из `ancient_temple_secret.json` | Сузить regex до `/^deeperdarker:warden_(helmet\|chestplate\|leggings\|boots\|sword\|axe\|pickaxe\|shovel\|hoe)$/` | **Исправлено** |
| **BH-04** | Reload / HP | `EntityEvents.spawned` безусловно вызывает `setHealth(maxHealth)`, полностью вылечивая раненых мобов и боссов при перезагрузке чанка | [difficulty_scaling.js:241](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/difficulty_scaling.js#L241), [boss_balance.js:28](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/boss_balance.js#L28) | Architectury `EntityEvent.ADD` не проверяет `loadedFromDisk()` | Хилить до `maxHealth` только при первом наложении модификатора (`applied` / `hadKey === false`) | **Исправлено** |
| **BH-05** | Thunderhawk | После `Disassemble` за пределами спавна защита от ломания и взрывов отключается на `1–19` тиков (до `tickCount % 20`) | [thunderhawk_protect.js:315](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/thunderhawk_protect.js#L315) | При `activeId !== '' && !getShipById()` `shouldCancelBreak`/`beforeExplosion`/`afterExplosion` возвращают `false` | Вызывать `syncThunderhawkShipTracking(srv, level)` сразу в обработчиках при `activeId !== '' && !ship` | **Исправлено** |
| **BH-06** | Horde Director | `DIRECTOR_TRACKED_RAIDS` в памяти теряется при рестарте; `shd node activate_all` — no-op для неактивных узлов; `activatePhaseOne` оставляет `Immature`; `deployForwardNode` не двигает единственный активный узел | [horde_director.js:22,143,171,345](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/horde_director.js#L22) | Проверено по байткоду `SculkNodesSystem.ActivateAllNodes`, `NodeUtil.getNextNodeToMove`, `Gravemind.calulateCurrentState` | Сохранять `kovcheg_tracked_raids` в `persistentData`; активировать узлы напрямую; убрать `advanceState`/`deadvanceState`; деактивировать/переносить узел через `heightmap` | **Исправлено** |
| **BH-07** | Turrets / Sculk | Турели *TaCZ Turrets* не атакуют `sculk_ghast`, `sculk_phantom`, `sculk_stinger` и 5 водных мобов Sculk Horde | [tacz_turrets-common.toml:22](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/tacz_turrets-common.toml#L22) | Эти 8 мобов не реализуют `Enemy` и имеют категорию `SCULK_HORDE_CATEGORY` вместо `MONSTER` | Добавить все 8 ID `sculkhorde:*` в `targetWhitelist` | **Исправлено** |
| **BH-08** | Packwiz / GitHub | Удалённый `pack.toml` на `raw.githubusercontent.com` отстаёт от локального `HEAD` (клиенты получат старый пак) | [pack.toml:9](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/pack.toml#L9) | Локальные коммиты не запушены по правилу «без `git push`» | Выполнить `git push` после проверки владельцем | **На решение владельца** |

---

### P2 — Существенные баги, рассинхроны и документация

| ID | Область | Описание | Файл:строка | Предлагаемый фикс | Статус |
|---|---|---|---|---|---|
| **BH-09** | FTB Quests | Несуществующий ID иконки `vs_eureka:ship_helm` в квесте `000000000001005e` | [02_fortress_and_airship.snbt:652](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/ftbquests/quests/chapters/02_fortress_and_airship.snbt#L652) | Заменить на `vs_eureka:oak_ship_helm` | **Исправлено** |
| **BH-10** | FTB Quests | В описаниях/заголовках квестов упоминается удалённый `Improved Mobs` и сдвинуты тиры медблоков `[T1]`/`[T2]` vs `[Тир 2]`/`[Тир 3]` | `00`, `01`, `03`, `04` `.snbt` | Обновить текст на `Epic Siege Mod` и фактические названия `[Тир 2]`/`[Тир 3]` | **Исправлено** |
| **BH-11** | FTB Quests | Неверные описания радаров T1/T2/T4 («поиск узлов Sculk Horde») и «скрафтить» для босс-дропов T2–T5 | `01..05` `.snbt` | Уточнить формулировки в описаниях квестов | **Исправлено** |
| **BH-12** | FTB Quests | Не-расходные награды (слитки, алмазы, баллоны, `infestation_purifier`, `chunk_o_brain`, `eye_of_purity`) в исходных 58 квестах | `02..04` `.snbt` | Заменить на расходники (`tacz:ammo`, стимуляторы, колбы, `xp`) или оставить как есть | **На решение владельца** |
| **BH-13** | ESM Config | Неверный ID `minecraft:harming` в `witchPotions` и устаревший `minecraft:melon_block` в `griefableBlocks` | [epicsiegemod-common.toml:63,93](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/epicsiegemod-common.toml#L63) | Заменить на `minecraft:instant_damage:1:0` и `minecraft:melon` | **Исправлено** |
| **BH-14** | Config Mirrors | Рассинхрон комментариев `config/apotheosis/adventure.cfg` vs `pack/config/apotheosis/adventure.cfg`; устаревший `config/README.md` | [config/README.md:5](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/config/README.md#L5) | Синхронизировать `adventure.cfg` и обновить `config/README.md` | **Исправлено** |
| **BH-15** | SecurityCraft | Безлимитный `frame_feed_forceloading_limit = -1` для камер (риск для TPS) | [securitycraft-server.toml:87](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/defaultconfigs/securitycraft-server.toml#L87) | Задать `frame_feed_forceloading_limit = 8` | **Исправлено** |
| **BH-16** | Config Leftover | Осиротевший конфиг `config/turretmod-common.toml` от неустановленного мода | [config/turretmod-common.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/config/turretmod-common.toml) | Удалить или перенести в архив | **На решение владельца** |
| **BH-17** | ESM + Sculk | `sculkhorde:sculk_creeper` и `sculk_witch` не в `AI_Blacklist` ESM (получают усиления криперов/ведьм ESM) | [epicsiegemod-common.toml:5](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/epicsiegemod-common.toml#L5) | Добавить в `AI_Blacklist` или оставить для хардкора | **На решение владельца** |
| **BH-18** | Modlist / Side | `Simply Tooltips` имеет `side = "both"` и попадает на сервер, хотя это клиентский мод | [simply-tooltips.pw.toml:3](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/mods/simply-tooltips.pw.toml#L3) | Сменить `side = "client"` (`71` серверный мод вместо `72`) | **Исправлено** |
| **BH-19** | Scripts / Packwiz | `pack/README.md` устарел (`0.3.0`, 65 модов); `tools/sync_instance.py` не предупреждает о лишних JAR, копирует `simplebackups-common.toml` и хардкодит `ROOT` | [tools/sync_instance.py:8](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/sync_instance.py#L8) | Обновить `pack/README.md` и исправить `tools/sync_instance.py` | **Исправлено** |
| **BH-20** | Mixin / Upstream | Ошибка валидации миксина `valkyrienskies` (`MixinVibrationSystemTicker`) и неприменившийся compat-миксин к EMF | `logs/latest.log` | Upstream-баг VS2 `2.4.11` | **На решение владельца** |
| **BH-21** | Worldgen | Отсутствует `exclusion_zone` между `quarantine_common.json` и `quarantine_major.json`; `/kovcheg_loot_audit` не проверяет `kovcheg:chests/quarantine_*` | [quarantine_common.json](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/data/kovcheg/worldgen/structure_set/quarantine_common.json), [loot_cleanup.js:32](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/loot_cleanup.js#L32) | Добавить `exclusion_zone` (`chunk_count: 6`) и включить 4 таблицы в аудит | **Исправлено** |
| **BH-22** | Structures Archive | 10 архивных `thunderhawk_v*.nbt` (с `netherite_block`/`gold_block`) лежат в датапаке `pack/kubejs/data/kovcheg/structures/` | `pack/kubejs/data/kovcheg/structures/thunderhawk_v*.nbt` | Вынести в `tools/thunderhawk/archive/` или оставить | **На решение владельца** |
| **BH-23** | Horde / Radar / Psychosis | `sculk_lure` при пропуске рейда; нет проверки `isHordeDefeated()` и потолка `notoriety`; голодание узлов в `else if`; `clock` тикает при `players=0`; радар тратит редстоун при `res.error` и падает на `<0` индексе; психоз срабатывает на защитные блоки `sculkhorde:*` | `horde_director.js`, `radar_system.js`, `sculk_psychosis.js` | Исправить все 6 пунктов в скриптах | **Исправлено** |
| **BH-24** | Horde Coop Anchor | Средняя точка 2 игроков в `updateBaseAnchor` уводит рейды/узлы в пустоту при разъезде на тысячи блоков | [horde_director.js:97](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/horde_director.js#L97) | Фиксировать якорь базы или выбирать активного игрока | **На решение владельца** |
| **BH-25** | Protection / Ammo | `tacz:workbench_a/b/c` не в `#sculkhorde:not_infestable` (и `workbench_b` в `#vs_eureka:assemble_blacklist`); `diamond_axe`/`netherite_axe` не в `HIGH_TIER_COMBAT_GEAR`; `thermal:sulfur_dust` захардкожен вместо `#forge:dusts/sulfur` | `tags_and_protection.js`, `loot_cleanup.js`, `ammo_industry.js`, `boss_progression.js` | Добавить в теги/список и заменить на `{ tag: 'forge:dusts/sulfur' }` | **Исправлено** |
| **BH-26** | Bosses / Scaling | `alexscaves:tremorsaurus` и `hullbreaker` не `Enemy` (не скейлятся); кап `1024 HP` при `boss_balance × difficulty_scaling` | `difficulty_scaling.js`, `boss_balance.js` | Добавить в белый список скейлинга / сбалансировать | **На решение владельца** |
| **BH-27** | TaCZ / Ammo Balance | `aa12` без нерфа (`175 DPS` > T3 винтовок); 10 калибров без `thermal:smelter`; `762x39` даёт `4.8×` вместо `4.0×` | `pack/tacz/zz_kovcheg_balance/`, `ammo_industry.js` | Добавить нерф `aa12_data.json` и выровнять рецепты | **На решение владельца** |
| **BH-28** | Thunderhawk | `thunderhawk_piston_protect.js` при устаревшем `activeId` смотрит bbox спавна, а `step=0..12` обходится слизью/мёдом; нет `if (!testShip)` guard и `try/finally` в тестах; `thruster_fx` горит при вертикальном/заднем ходе и не пересканирует `[]`; мёртвый `dict` check в `build_thunderhawk_v6.py` | `thunderhawk_protect.js`, `thunderhawk_piston_protect.js`, `thunderhawk_thruster_fx.js`, `build_thunderhawk_v6.py` | Исправить все указанные пункты (тесты/FX/пистоны/генератор) | **Исправлено** |
| **BH-29** | Eureka Balance | Запас подъёма `Thunderhawk v6b` на 4 баллонах всего `+7 055` кг (`2 492 945` vs `2 500 000` кг) из-за `154× lead_block` и глобальных множителей `125×/160×` | [vs_eureka.toml:28](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/defaultconfigs/valkyrienskies/vs_eureka.toml#L28) | Снизить вес `lead_block` datapack-ом или оставить как есть | **На решение владельца** |
| **BH-30** | SimpleBackups / Scripts | `collectErrors = true` сохраняет битый бэкап поверх старого; `server/run.bat` и `run.sh` не делают `cd` в свою папку | [simplebackups-common.toml:49](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/config/simplebackups-common.toml#L49), `server/run.bat`, `server/run.sh` | Поставить `collectErrors = false` и добавить `cd` в скрипты запуска | **Исправлено** |
| **BH-31** | Client Assets / Packs | Нет `lang/ru_ru.json` и `en_us.json` для 10 KubeJS-предметов; старый `Better-Leaves-7.2-1.19+.zip` (`pack_format=13`) в `resourcepacks/` | `pack/kubejs/assets/kubejs/lang/` | Добавить `ru_ru.json` + `en_us.json` для 10 KubeJS-предметов | **Исправлено** |
| **BH-32** | Docs | Устаревшие счётчики модов/квестов, `150–300` бл вместо `128`, `bossModifierCap=2.0`, `Improved Mobs`, `angel_of_reaping_soul`, `852` бл. корабля в `PLAN.md`, `gleb-install.md`, `install-agent.md`, `stage8-server-pack.md`, `modlist.md`, `difficulty-scaling.md`, `ship-thunderhawk.md`, `stage3-boss-difficulty.md` | `PLAN.md`, `docs/*.md` | Актуализировать числа и ссылки во всех перечисленных документах | **Исправлено** |

### P3 — Мелкие / косметические (основное исправленное и оставленное)
- **Исправлены P3:** запятая после `Y=` и вывод градусов `(${bearing.deg}°)` в `radar_system.js`; удаление 3 неиспользуемых `Java.loadClass` в `radar_system.js`; `mc2discord = false` в `simplebackups-common.toml`; поправлена опечатка `+0.375 (×1.375)` в `docs/difficulty-scaling.md`.
- **Оставлены на решение (P3):** лимит итераций `20000/30000` в `thunderhawk_protect.js`/`thruster_fx.js`, переработка `kovcheg_ship_protect_test` на свободную точку без перезаписи надстроек, `force_load_mode: "default"` при отсутствии `FTB Ranks`, `enforce-secure-profile=true` при `online-mode=false`, удаление `defaultconfigs/server.properties.template`, неиспользуемые ресурс-паки в локальном Prism-инстансе, архивные пометки в старых docs (`launch-instruction.md`, `modpack_concept.md`).

---

## 3. Что выносится на решение владельца
1. **`git push` в `origin/main`:** сейчас удалённый `pack/pack.toml` отстаёт от локального `HEAD` — требуется пуш после приёмки фиксов.
2. **Баланс наград в старых 58 квестах FTB Quests (BH-12):** заменять ли слитки/алмазы/баллоны/`infestation_purifier`/`chunk_o_brain` в главах 02–04 на расходники.
3. **Баланс TaCZ & боссов (BH-26, BH-27):** нерф `aa12`, крафт 10 редких калибров в `thermal:smelter`, включение `alexscaves:tremorsaurus`/`hullbreaker` в скейлинг и обход капа `1024 HP`.
4. **Баланс Eureka / Thunderhawk `v6b` (BH-29):** снижать ли массу `thermal:lead_block` datapack-ом для большего запаса грузоподъёмности.
5. **Якорь коопа (BH-24) и `sculk_creeper`/`sculk_witch` в ESM (BH-17):** оставлять ли середину между игроками при разъезде и нужно ли исключать скалк-криперов/ведьм из усилений ESM.
6. **Архив `thunderhawk_v*.nbt` (BH-22) и `config/turretmod-common.toml` (BH-16):** выносить ли из датапака / удалять.
