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
