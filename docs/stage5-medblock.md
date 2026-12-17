# Этап 5 — Механика «Цена смерти» («Медблок») и формальный аудит лута (Этап 4)

**Статус:** Реализовано в KubeJS (`0.5.0-stage5-wip`), пройдена headless-верификация (`2026-12-18`). Живая приёмка с игроками запланирована пакетом вместе с Этапами 2–4.

---

## 1. Утверждённые параметры владельца
- **D6 = Вариант А:** полностью на **KubeJS** (`0` новых модов и зависимостей).
- **Штраф за смерть:** **−1 сердце (`−2 HP`)** за каждую смерть (в режимах выживания/приключения).
- **Нижний порог базового здоровья:** **4 сердца (`8 HP`)** → максимальная накопленная травма **`MAX_TRAUMA_HP = 12`** (`20 − 12 = 8 HP` на ванильной базе).
- **Пассивное восстановление:** **+1 сердце (`−2 HP` травмы)** за каждые **2 прожитых игровых дня без смертей** (`48000` тиков онлайн-игры без смертей).

---

## 2. Предметы и промышленные рецепты
Файлы:
- [medblock_items.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/startup_scripts/medblock_items.js)
- [medblock_recipes.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/medblock_recipes.js)

| Предмет | Этап | Станок | Ингредиенты | Энергия | Эффект при ПКМ | Кулдаун |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `kubejs:bio_medkit_t1` *(Био-аптечка [Тир 2])* | Этап 2 | `thermal:smelter` *(Индукционная плавильня)* | `2× sculkhorde:sculk_resin`, `1× #forge:ingots/invar`, `1× minecraft:glistering_melon_slice` | `6000 FE` | `−2 HP` травмы (`+1` макс. сердце), `+4 HP` лечения | `4 с` (`80` тиков) |
| `kubejs:military_stim_t2` *(Военный стимулятор [Тир 3])* | Этап 3 | `thermal:smelter` *(Индукционная плавильня)* | `1× kubejs:bio_medkit_t1`, `4× sculkhorde:sculk_matter`, `2× #forge:ingots/signalum` | `10000 FE` | `−6 HP` травмы (до `+3` макс. сердец), `+10 HP` лечения, **Сопротивление II** на `10 с` | `5 с` (`100` тиков) |

- Оба медикамента при `trauma_hp == 0` **не расходуются** (выводят сообщение в чат, чтобы не тратить дорогие расходники случайным кликом).

---

## 3. Архитектура и защита от багов Forge 1.20.1
Файл: [medblock_system.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/medblock_system.js)

1. **Хранение состояния в `server.persistentData['kovcheg_medblock'][uuid]`:**
   - В Forge 1.20.1 `player.persistentData` теряется при смерти/клонировании сущности (респавн и выход из Энда). Хранение в `server.persistentData` по UUID игрока гарантирует сохранность `trauma_hp` и `survived_ticks` при смерти, перезаходе и рестарте сервера.
2. **Аддитивный `AttributeModifier` вместо изменения `baseValue`:**
   - Используется постоянный UUID `c8a4f2d1-7b3e-4e9a-9f12-5d6e8a1b4c30` и операция `AttributeModifier.Operation.ADDITION` со значением `-trauma_hp` на `minecraft:generic.max_health`.
   - Это **не перезаписывает `baseValue`** и не конфликтует с бонусами сердец от *Artifacts*, *Relics* и аффиксов *Apotheosis*.
3. **Защита от сброса при смене измерений и респавне:**
   - Модификатор переприменяется на `PlayerEvents.loggedIn` и `PlayerEvents.respawned` (немедленно + повтор через `5` тиков).
   - Раз в `100` тиков (`5` с) тик-обработчик сверяет фактический модификатор на игроке с `trauma_hp`, что автоматически восстанавливает штраф при переходах в *Nether*, *The End*, *The Otherside* (`deeperdarker:otherside`) и *The Maelstrom* (`aquamirae:the_maelstrom`).

---

## 4. Формальный аудит чистого лута (Этап 4 + Этап 5)
Файл: [loot_cleanup.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/loot_cleanup.js)

Добавлена команда `/kovcheg_loot_audit`, сэмплирующая **24 таблицы сундуков × 5 роллов = 120 сгенерированных сундуков** через живой конвейер `LootJS` (18 ванильных: данжи, шахты, пирамиды, аванпост, крепость Энда, бастион, город Энда, древний город, особняк, кузницы/бронники деревень; 6 модовых: *Alex's Caves*, *Deeper and Darker*, *Aquamirae*):

- **Первый прогон:** `tacz=0`, но в `bastion_treasure` встретились готовая алмазная броня и `simplyswords:diamond_katana`.
- **Усиление фильтра `loot_cleanup.js`:** к `@tacz` добавлено удаление из `LootType.CHEST` готового оружия `@simplyswords`, брони/оружия `aquamirae:abyssal_*` / `aquamirae:terrible_*`, `deeperdarker:warden_*`, а также готовой алмазной и незеритовой брони/мечей (`minecraft:diamond_*`, `minecraft:netherite_*` — ресурсы `diamond`, `netherite_scrap`, `netherite_ingot`, `netherite_upgrade_smithing_template`, `kubejs:*`, `artifacts:*` и `relics:*` **сохранены**).
- **Повторный контрольный прогон (`stage5_smoke_2.log`):**
  - Таблиц / сундуков / предметов: **`24` / `120` / `2206`**
  - Огнестрел/патроны/обвесы `tacz:*`: **`0`**
  - Высокотировая готовая броня/оружие: **`0`** (`findings=[none]`)
  - Сохранённые артефакты/реликвии (`artifacts:*` / `relics:*`): **`29`**
  - Фильтры на `kubejs:*`: **отсутствуют (`kubejsUntouched=true`)**

---

## 5. Результаты headless-верификации (`2026-12-18`)
- `KubeJS`: **`3/3`** startup-скриптов и **`11/11`** серверных скриптов, **`0` ошибок и предупреждений**.
- Рецепты: **`25` добавлено, `0 failed recipes`**.
- `/kovcheg_medblock selftest`: **PASS** (`items=2/2, recipes=2/2, cap=12(floor=8HP), passive=48000->-2, medkits=-2/-6, additiveUUID=OK`).
- Производительность: `spark tps` **`19.98, 20.0, 19.34, 19.86, 19.95`**, сервер завершился с кодом `0`.

---

## 6. Чеклист живой приёмки (остаётся на тест с игроками)
1. [ ] Умереть в выживании `3+` раза подряд (и довести до `6+` смертей): убедиться, что за каждую смерть снимается `−1` сердце, а базовое здоровье останавливается ровно на `4` сердцах (`8 HP`) и не падает ниже.
2. [ ] Сделать рестарт сервера, перезаход клиента и переход в *Nether* / *The Otherside*: штраф сердец сохраняется и не дублируется.
3. [ ] Надеть артефакт/аффикс с бонусом `+HP` (*Artifacts* / *Apotheosis*) и проверить, что штраф Медблока складывается корректно, а не перезаписывает `baseValue`.
4. [ ] Прожить `2` игровых дня без смертей: убедиться, что возвращается `+1` сердце и появляется зелёное actionbar-уведомление.
5. [ ] Скрафтить в `thermal:smelter` и применить `kubejs:bio_medkit_t1` (`+1` сердце) и `kubejs:military_stim_t2` (`+3` сердца + Сопротивление II).
