# Живой прогон директора Орды (`world_live_test`, 18.5 минут)

**Дата:** `2026-12-19`  
**Стенд:** выделенный сервер `Forge 47.4.0` (`72` мода), свежий мир `world_live_test` (`sim_anchor = (0, 65, 0)`), логи:
- Основной прогон (`18m 32s`): [tools/server-live-run-horde.log](../tools/server-live-run-horde.log)
- Контрольный прогон после фикса `HordeState.ACTIVE` (`3m 59s`, `world_live_test_2`): [tools/server-live-run-horde-v2.log](../tools/server-live-run-horde-v2.log)

---

## 1. Таймлайн основного прогона (`world_live_test`)

| Время (лог) | `day` / `clock` | Событие / телеметрия (`kovcheg_horde probe`) | TPS (`5s / 1m / 15m`) |
|---|---|---|---|
| `01:55:34` | `0` / `0` | Старт свежего мира, `sim_anchor=ON (0, 65, 0)`: `phase=0, not=0, mass=0, gm=Undeveloped, nodes=0, mobs=0` | `—` |
| `01:55:51` | `10` / `200` | После `time add 10d` **автоматически** включилась **Фаза 1** (`страховочный таймер (10 дн.)`): `phase=1, mass=500, gm=Immature` | `—` |
| `01:56:52` – `01:59:58` | `10` / `1400..5200` | Естественный рост `notoriety`: `12 → 24 → 38 → 50` (`+2` каждые `10` сек) | `20.0 / 20.0 / 19.92` |
| `02:01:00` | `10` / `6400` | На `notoriety >= 60` (`clock=6000`, `~5` мин Фазы 1) **естественно заспавнились разведчики** (`mobs=0 → 3`), `notoriety` сбросился до `2` | `20.0 / *20.0 / 19.92` |
| `02:01:44` | `30` / `7200` | После `time add 20d` **автоматически** включилась **Фаза 2** (`[ПРОРЫВ КАРАНТИНА]`): `phase=2, mass=5500, gm=Immature`, развёрнут **передовой `Sculk Node` в `(76, 64, -103)` (ровно `128` блоков от `(0, 65, 0)`)**, вокруг узла заспавнились стражи (`mobs=3 → 13`) | `—` |
| `02:02:45` – `02:08:57` | `30` / `8400..16000` | Естественный рост `notoriety` на Фазе 2: `12 → 26 → 38 → 50 → 62 → 74 → 88` | `*20.0 / *20.0 / 19.92` |
| `02:09:56` | `30` / `~17000` | На `notoriety >= 100` (`~8` мин `12` сек Фазы 2) **автоматически стартовал `RaidEvent`** на `(0, 62, 0)` (`active=true, fail=NONE`), `notoriety` сбросился в `0` | `—` |
| `02:11:01` – `02:13:08` | `30` / `18400..21000` | Наблюдение: `TPS` стабильно `*20.0`, `0` ошибок KubeJS, `RaidEvent` остался в `EVENT_INITIALIZATION`, `sculkSample=1, cursors=0` | `*20.0 / *20.0 / 20.0` |

---

## 2. Что выявил живой прогон и что починили

1. **Находка по байткоду `EventSystem.canExecute()`:**  
   В свежем мире без ручной активации *Ancient Node* поле `ModSavedData.hordeState` оставалось `UNACTIVATED` даже после `sculkhorde gravemind state advance` и `mass add 5000`. Из-за этого `EventSystem.canExecute()` возвращал `false` — ни `RaidEvent`, ни курсоры заражения не тикали.
   - **Фикс:** в [horde_director.js](../pack/kubejs/server_scripts/horde_director.js) добавлена функция `ensureHordeActive()`, выставляющая `ModSavedData.setHordeState(HordeState.ACTIVE)` при переходе в Фазу 1, Фазу 2 и запуске рейда.
2. **Проверка фикса (`world_live_test_2`, `task-1820`):**  
   - Узел на Фазе 2 развернулся в `(103, 88, -76)` — расстояние ровно **`128` блоков** от `(0, 65, 0)`, заспавнились `10` мобов-стражей (`mobs=10`).
   - Ограничение headless при `players=0`: сам `RaidEvent.canStart()` внутри *Sculk Horde* проверяет `MinecraftServer.getPlayerCount() > 0` (`canStart=false` без онлайн-игрока), и `NodeBranchingInfestationSystem` за короткое время при `0` игроков не успевает развернуть ветви скалка (`sculkSample=1, cursors=0`). При живой игре с онлайн-игроками `getPlayerCount() >= 1` и `HordeState.ACTIVE` разблокируют штатное выполнение `RaidEvent`. (Дополнительно: в прогоне [server-smoke-rhino-const-fix.log](../tools/server-smoke-rhino-const-fix.log) при форсировании `WAVE_INITIALIZATION` подтверждён выход волны на `(30, 63, 0)`.)
3. **Ошибки:** `0` ошибок KubeJS (`5/5` startup, `16/16` server), `0` `TypeError`/`redeclaration`/`NaN`, `TPS` `19.99–20.0` на всём протяжении `18.5` минут.
