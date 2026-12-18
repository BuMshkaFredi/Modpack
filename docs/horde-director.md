# Директор Орды (`horde_director.js`): диагностика и исправление рейдов

**Дата:** `2026-12-19`  
**Затронутые файлы:**
- [horde_director.js](../pack/kubejs/server_scripts/horde_director.js)
- [radar_system.js](../pack/kubejs/server_scripts/radar_system.js)

---

## 1. Почему рейд пропускался и в чате появлялось `NaN`

По жалобе владельца (`phase=2, notoriety=114, worldDays=0` после отмотки времени, сообщение `Передовой Sculk Node обнаружен примерно в NaN блоках от крепости!` без старта рейда) выявлены **3 корневые причины**:

1. **Зависание кулдаунов после рестарта сервера:**  
   `kovcheg_last_scout_tick`, `kovcheg_last_raid_tick`, `kovcheg_last_node_tick` сравнивались со счётчиком `server.tickCount`, который сбрасывается в `0` при каждом перезапуске мира/сервера. После перезапуска разность `nowTick - lastRaid` становилась отрицательной, надолго блокируя запуск рейдов даже при `notoriety >= 100`.
2. **Обнуление `notoriety` и блокировка на 3 дня при пропуске рейда:**  
   В `processDirectorTick` до проверки результата `triggerHordeRaid(server, anchor)` сразу выставлялись `kovcheg_last_raid_tick = nowTick` и `kovcheg_base_notoriety = 0`. Если рейд по какой-то причине пропускался (например, из-за уже активного `RaidEvent`), игрок всё равно получал 3-дневный кулдаун (`72 000` тиков) без сообщения о причине.
3. **`Math.hypot` в Rhino / KubeJS даёт `NaN`:**  
   В `horde_director.js` (`deployForwardNode`) и `radar_system.js` (`use`) использовался ES6-метод `Math.hypot(dx, dz)`, который в движке Rhino возвращал `NaN`. Полный аудит `Math.*` по всем файлам `pack/kubejs/` показал, что других неподдерживаемых методов `Math` нет.

---

## 2. Что исправлено

1. **Замена `Math.hypot` на `Math.sqrt(dx * dx + dz * dz)`:**  
   Исправлено в [horde_director.js](../pack/kubejs/server_scripts/horde_director.js) и [radar_system.js](../pack/kubejs/server_scripts/radar_system.js); в `pickOffsetPos` и `deployForwardNode` добавлено явное приведение координат к `Number` и `var`-объявления для корректной работы в Rhino.
2. **Персистентный счётчик тиков `kovcheg_director_clock`:**  
   - В `server.persistentData` хранится `kovcheg_director_clock`, который увеличивается на `directorTickInterval` (`200` тиков) на каждом тике директора и не зависит от перезапусков сервера.
   - При загрузке старого мира срабатывает **автомиграция**: если сохранённые `kovcheg_last_*_tick` больше текущего `kovcheg_director_clock` (наследие `server.tickCount`), они сбрасываются в `-1000000`, мгновенно разблокируя застрявшие кулдауны.
   - В `activatePhaseTwo` после развёртывания fallback-узла обновляется `kovcheg_last_node_tick`.
3. **Защита `notoriety` и кулдауна при отказе рейда:**  
   `kovcheg_last_raid_tick` и `kovcheg_base_notoriety = 0` записываются только тогда, когда `triggerHordeRaid` вернул `true`.
4. **Диагностика причин пропуска рейда (`reportRaidSkip`):**  
   Если рейд отложен, причина всегда пишется в лог сервера (`[KovchegDirector] Рейд отложен: ...`) и в чат (с троттлингом раз в `60` сек при автотике, и без троттлинга при `/kovcheg_horde test_raid`):
   - `рейды отключены в конфиге (sculk_raid_enabled=false)`
   - `saveData Sculk Horde недоступны`
   - `Орда уже повержена (isHordeDefeated=true)`
   - `уже активен рейд Орды (state=...)`
   - `нет области интереса (addAreaOfInterestToMemory вернул empty в ...)`
5. **Улучшения `triggerHordeRaid` и `/kovcheg_horde`:**  
   - Приземление `targetPos` увеличено с `4` до `64` шагов с резервным падением на heightmap; на Фазе 2 принудительно обновляется `Gravemind.calulateCurrentState()`.
   - Команда `/kovcheg_horde status` теперь выводит `phase`, `notoriety`, `worldDays`, `clock`, `raidCdLeft`, `nodeCdLeft`, `nodes`, `activeRaids`, `defeated`, `aoi`.
   - `/kovcheg_horde reset` дополнительно сбрасывает `kovcheg_director_clock`, все кулдауны и очищает зависшие `RaidEvent` из `eventSystem`.

---

## 3. Результаты проверки (headless)

Лог: [tools/server-smoke-horde-director.log](../tools/server-smoke-horde-director.log)
- `Done (7.067s)! For help, type "help"`
- KubeJS: `5/5` startup + `16/16` server (`0` ошибок), `0 failed recipes`.
- После `kovcheg_horde reset` → `kovcheg_horde phase2` → `kovcheg_horde test_node`:
  - `[Внимание] Передовой Sculk Node обнаружен примерно в 228 блоках от крепости!` (`0` вхождений `NaN` во всём логе).
- После `kovcheg_horde test_raid`:
  - `[KovchegDirector] Started RaidEvent at (0, 62, 0) ... raidCdOver=true`
  - `[Орда знает вас] Зафиксирован целевой рейд Sculk Horde к координатам крепости (0, 62, 0)!`
  - `RaidEventState: WAVE_INITIALIZATION`, `Forced raid breach spawn at (30, 63, 0) (maxWaves=10)`, `test_raid -> started`.
- Повторный `kovcheg_horde test_raid`:
  - `[KovchegDirector] Рейд отложен: уже активен рейд Орды (state=WAVE_INITIALIZATION)` → `test_raid -> skipped`.
- `kovcheg_horde status`:
  - `phase=2, notoriety=0, worldDays=0, clock=200, raidCdLeft=0, nodeCdLeft=0, nodes=1, activeRaids=1, defeated=false, aoi=1`.
- `/spark tps`: `*20.0, 20.0, *20.0, *20.0, *20.0`.

---

## 4. Фикс Rhino `TypeError: redeclaration of var` (все скрипты KubeJS)

После деплоя у владельца всплыл стектрейс:
`TypeError: redeclaration of var target at script.triggerHordeRaid(server_scripts:horde_director.js:178)`.
- **Причина:** в движке Rhino 1.7 (KubeJS `2001.6.5-build.26`) `const`/`let` внутри вложенных блоков (`if`/`try`/`for`) и при повторном вызове функций с одинаковыми локальными именами (`const target` в `spawnScoutPatrol` и `triggerHordeRaid`) вызывают `TypeError: redeclaration of var ...` в общем скриптовом скоупе. В headless-прогоне без онлайн-игроков (`anchor.players.length === 0`) ветка `if (anchor.players.length > 0)` не выполнялась, поэтому ошибка проявилась только в живой игре.
- **Что сделано:**
  - Во всех `10` скриптах `pack/kubejs/` (`difficulty_damage_scaling.js`, `boss_balance.js`, `boss_drops.js`, `difficulty_scaling.js`, `horde_director.js`, `loot_cleanup.js`, `medblock_system.js`, `radar_system.js`, `sculk_psychosis.js`, `thunderhawk_spawn.js`) все вложенные `const`/`let` переведены на `var`; повторный аудит подтвердил `0` вложенных `const`/`let` и `0` межфайловых коллизий верхнего уровня.
  - В `horde_director.js` переменные `target` переименованы в `scoutTarget` и `raidTarget`, добавлена команда `/kovcheg_horde selftest` для проверки веток с игроком без онлайн-клиента.
- **Проверка** ([tools/server-smoke-rhino-const-fix.log](../tools/server-smoke-rhino-const-fix.log)): `Done (7.228s)!`, `5/5` startup + `16/16` server KubeJS (`0` ошибок), `kovcheg_horde reset → phase2 → selftest → test_scout → test_raid (skipped) → status`: `selftest -> scout_ok, raid=started`, `0` ошибок `TypeError`/`redeclaration`/`NaN`, `*20.0` TPS.

---

## 5. Разбор `StructureDebuggerModule | StructurePlacer | Failure, blockInfoList is Empty`

По байткоду `sculkhorde-1.20.1-0.12.7.jar` (`StructureUtil$StructurePlacer` и её вызывающие классы):
- `StructurePlacer` вызывается **только** из `StructureCoreBlockEntity` (и dev-инструментов `DevWand` / `DevStructureTesterBlockEntity`), **не из `RaidEvent`**.
- Сообщение появляется, когда `StructureTemplate$Palette.blocks()` возвращает пустой список при попытке разместить внутреннюю структуру *Sculk Horde* — после этого `StructurePlacer` переходит в `FINISHED`.
- **На рейды это не влияет**; отдельной настройки для отключения в конфиге *Sculk Horde* нет (особенность самой версии `0.12.7`).

---

## 6. Перенос очага на 128 блоков, `HordeState.ACTIVE` и живой прогон

- Радиус развёртывания передового *Sculk Node* уменьшен с `200` (`150–300`) до **`128` блоков** (`EXACT_128_OFFSETS`, переброска **`112–144`** блоков).
- В `activatePhaseOne`, `activatePhaseTwo` и `triggerHordeRaid` добавлена функция `ensureHordeActive()`, выставляющая `ModSavedData.setHordeState(HordeState.ACTIVE)` (иначе `EventSystem.canExecute()` в свежем мире без найденного Ancient Node оставался `false`).
- В `triggerHordeRaid` и `forceDirectorRaidBreach` гарантируется `raid.setEventActive(true)`.
- Добавлены диагностические команды `/kovcheg_horde sim_anchor on|off` и `/kovcheg_horde probe`.
- Подробный таймлайн 18.5-минутного живого прогона свежего мира: [horde-director-live-run.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/horde-director-live-run.md).
