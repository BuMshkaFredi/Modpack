# Дневное масштабирование сложности мобов (KubeJS)

**Дата:** `2026-12-19`  
**Реализация:** чистый **KubeJS** (без добавления новых модов и зависимостей):
- [difficulty_scaling.js](../pack/kubejs/server_scripts/difficulty_scaling.js) (`server_scripts`, `// priority: 5`) — расчёт глобальной сложности `d`, скейлинг атрибутов, броня/чары, живой пересчёт и команда `/kovcheg_diff`.
- [difficulty_damage_scaling.js](../pack/kubejs/startup_scripts/difficulty_damage_scaling.js) (`startup_scripts`): `LivingHurtEvent` для скейлинга урона снарядов/взрывов мобов и `LivingDamageEvent (EventPriority.LOWEST)` для точной пост-броневой компенсации `kovcheg_diff_ehp_ratio`.

---

## 1. Почему выбран KubeJS (замена *Improved Mobs*)

После замены *Improved Mobs* на *Epic Siege Mod 14.171* пропал дневной рост HP/урона мобов. KubeJS-скрипты воспроизводят математику прежнего конфига (`git show b9d07e4^:pack/config/improvedmobs/common.toml`) без установки лишнего мода и без конфликта с ИИ *Epic Siege Mod*.

---

## 2. Формула глобальной сложности `d` и учёт time-skip

В прежнем конфиге *Improved Mobs* было задано `"Difficulty Increase" = ["0.0-0.1", "250.0-0.0"]` (`+0.1` каждые `2400` тиков = **`+1.0` за игровой день** из `24000` тиков, задержка `0`, кап `250.0`).

```text
dayTime = max(0, overworld.dayTime)
d       = min(250.0, floor(dayTime / 2400) * 0.1)   // ровно +1.0 за день, кап 250 на 250-й день
```

- **Time-skip (`Punish Time Skip = true`):** так как `d` считается напрямую от `overworld.dayTime()`, любой пропуск времени сном или командой `/time add` мгновенно увеличивает сложность на величину пропущенных тиков.
- **Спавнеры (`Ignore Spawner = false`):** масштабирование действует и на мобов из спавнеров.

---

## 3. Формулы множителей и таблица по дням

| Параметр | Формула | Кап | UUID / механизм | День 0 (`d=0`) | День 30 (`d=30`) | День 60 (`d=60`) | День 100 (`d=100`) | День 125 (`d=125`) | День 250 (`d=250`) |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| **HP (`max_health`)** | `×(1 + d × 0.016)` | **`×5.0`** | `d1ff5c01-...-0001` (`MULTIPLY_TOTAL`) | `×1.00` | `×1.48` | `×1.96` | `×2.60` | `×3.00` | **`×5.00`** |
| **Урон ближнего боя (`attack_damage`)** | `×(1 + d × 0.008)` | **`×3.0`** | `d1ff5c01-...-0002` (`MULTIPLY_TOTAL`) | `×1.00` | `×1.24` | `×1.48` | `×1.80` | `×2.00` | **`×3.00`** |
| **Скорость (`movement_speed`)** | `+ d × 0.0008` | **`+0.1`** | `d1ff5c01-...-0003` (`ADDITION`) | `+0.000` | `+0.024` | `+0.048` | `+0.080` | **`+0.100`** | `+0.100` |
| **Сопротивление откидыванию (`knockback_resistance`)** | `+ d × 0.002` | **`+0.5`** | `d1ff5c01-...-0004` (`ADDITION`) | `+0.000` | `+0.060` | `+0.120` | `+0.200` | `+0.250` | **`+0.500`** |
| **Урон снарядов** | `×(1 + d × 0.008)` | **`×2.0`** | `LivingHurtEvent` (`Projectile`) | `×1.00` | `×1.24` | `×1.48` | `×1.80` | **`×2.00`** | `×2.00` |
| **Урон взрывов** | `×(1 + d × 0.003)` | **`×1.75`** | `LivingHurtEvent` (`explosion`/`PrimedTnt`) | `×1.00` | `×1.09` | `×1.18` | `×1.30` | `+0.375` (`×1.375`) | **`×1.75`** |

### Защита от повторного наложения и живой пересчёт
- В `entity.persistentData` хранится `kovcheg_diff_applied` (значение `d`). При совпадении `d` повторная обработка не выполняется.
- При наложении удаляется старый модификатор по фиксированному UUID (`d1ff5c01-2026-4000-8000-000000000001..0004`) и ставится новый — дублирование исключено.
- Раз в `200` тиков (`10` секунд) при росте `d` скрипт обновляет атрибуты всех уже загруженных враждебных сущностей, сохраняя долю их текущего HP (`health / maxHealth`).

---

## 4. Броня, чары, исключения и совместимость с боссами

- **Броня и чары:** начиная с `d >= 10` гуманоидная нежить (`zombie`, `husk`, `drowned`, `skeleton`, `stray`, `wither_skeleton`, `zombified_piglin`) при первом спавне может получить в пустые слоты броню (`leather` → `golden`/`chainmail` → `iron` → частично `diamond` при `d >= 160`) с `minecraft:protection` (`I–III` по шкале `d`). Для всех слотов выставляется `dropChance = 0.0` (`Should drop equipment = false`).
- **Исключения (`DIFF_BLACKLIST`):** перенесён полный список из `53` сущностей старого `Entity Configs` (все пассивные/нейтральные ванильные мобы, `valkyrienskies:vs_physics_entity`, а также `10` мобов *Sculk Horde*: `sculk_stinger`, `golem_of_wrath`, `sculk_salmon`, `sculk_squid`, `sculk_pufferfish`, `sculk_ghast`, `sculk_phantom`, `sculk_leech`, `infestation_purifier`, `sculk_guardian`). Приручённые `TamableAnimal` также исключены.
- **Совместимость с [boss_balance.js](../pack/kubejs/server_scripts/boss_balance.js) и *Epic Siege Mod*:**
  - *Bosses / Angel of Reaping:* `boss_balance.js` использует свои UUID (`a1b2c3d4-...`), поэтому модификаторы перемножаются корректно, лестница прогрессии `T1 < T2 < T3 < T4 < T5` сохраняется (для `max_health` действует ванильный кап Forge/MC `1024.0`).
  - *Epic Siege Mod:* в [epicsiegemod-common.toml](../pack/config/epicsiegemod-common.toml) параллельно продолжает работать `bossKillModifier = 0.1` (`bossModifierCap = 3.0`) за убийство боссов.

---

## 5. Команды и результаты проверки

- `/kovcheg_diff info` — показывает текущий день, `dayTime`, `d` и все `6` множителей.
- `/kovcheg_diff sync` *(OP 2)* — принудительно пересчитывает `d` и обновляет загруженных мобов.
- `/kovcheg_diff test` *(OP 2)* — автоматический тест (проверяет день 0, день 250, отсутствие дублей, живой апгрейд, исключения и совместимость с боссом, затем очищает тестовых мобов и возвращает `dayTime`).

**Результаты серверного smoke-теста** ([tools/server-smoke-difficulty-scaling.log](../tools/server-smoke-difficulty-scaling.log)):
- `Done (7.192s)! For help, type "help"`
- KubeJS: `5/5` startup (`0` ошибок), `16/16` server (`0` ошибок), `0 failed recipes`.
- `FTB Quests`: `Loaded 2 chapter groups, 6 chapters, 58 quests`.
- `/kovcheg_diff test`: **`[KovchegDiffTest] PASS 6/6`**:
  1. День `0` (`d=0`): зомби `HP=20`, `DMG=3`.
  2. День `250` (`d=250`, `dayTime=6000000`): зомби `HP=100` (`×5`), `DMG=9` (`×3`), `SPD +0.1`, `KB +0.5`.
  3. Повторное применение (`3×`): `HP=100`, `DMG=9` (множитель не дублируется).
  4. Живой апгрейд зомби дня `0` → день `250`: `HP=100`.
  5. Исключения (`minecraft:cow`, `sculkhorde:sculk_guardian`): не затронуты.
  6. Совместимость с `sculkhorde:angel_of_reaping`: присутствуют оба модификатора (`bossMod=true`, `diffMod=true`).
- `/spark tps`: `*20.0, *20.0, *20.0, *20.0, *20.0`.

> [!NOTE]
> **Обновление боссов (`BH-26`, `2026-12-19`):** `alexscaves:tremorsaurus` и `alexscaves:hullbreaker` включены в `FORCE_SCALE_HOSTILES`. Для боссов, чей расчётный HP превышает ванильный потолок атрибута `1024.0`, в [difficulty_scaling.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/difficulty_scaling.js) и [difficulty_damage_scaling.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/startup_scripts/difficulty_damage_scaling.js) введена EHP-компенсация (`kovcheg_diff_ehp_ratio`), масштабирующая входящий урон пропорционально.

> [!NOTE]
> **Обновление (`2026-12-19`):** по итогам аудита баланса [balance-stage-matrix.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/balance-stage-matrix.md):
> 1. Деление урона на `kovcheg_diff_ehp_ratio` перенесено из `LivingHurtEvent` в `LivingDamageEvent` (`EventPriority.LOWEST`) строго **после** расчёта брони `ALCombatRules` и `lifeStealOverheal`.
> 2. `sculkhorde:golem_of_wrath` (союзник) и `sculkhorde:infestation_purifier` (устройство игрока) убраны из `FORCE_SCALE_HOSTILES` и возвращены в `DIFF_BLACKLIST` (`45` записей). Остальные **8** сущностей *Sculk Horde* (`sculk_stinger`, `sculk_salmon`, `sculk_squid`, `sculk_pufferfish`, `sculk_ghast`, `sculk_phantom`, `sculk_leech`, `sculk_guardian`) остаются в `FORCE_SCALE_HOSTILES`.
> 3. Проверка приручённых `TamableAnimal` перенесена выше `FORCE_SCALE_HOSTILES` (приручённый `tremorsaurus` не скейлится), а `/kovcheg_diff test` расширен до 10 проверок (включая точность EHP после брони).
