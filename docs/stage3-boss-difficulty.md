# Оценка реальной силы боссов и лестница прогрессии (`docs/stage3-boss-difficulty.md`)

После замены *L_Ender's Cataclysm* на **Aquamirae (`7.1.14`)** выполнен прямой аудит характеристик всех боссов и элитных мобов из байткода установленных JAR-файлов (`alexscaves-2.0.2.jar`, `deeperdarker-forge-1.20.1-1.3.3.jar`, `sculkhorde-1.20.1-0.12.7.jar`, `aquamirae-forge-1.20.1-7.1.14.jar`) через `javap -c` и официальных конфигов/вики.

**Главная цель:** выстроить 5-тировую лестницу **строго по возрастанию сложности**, чтобы поздние боссы (*Тир 4*) не оказались слабее ранних (*Тир 2–3*).

---

## 1. Сводная таблица оценки силы боссов

| Сущность (`entity ID`) | Мод | HP (и эфф. HP) | Броня | Урон (базовый) | Механики, арена и особенности | Сложность (1–10) | Место в лестнице | Источник данных |
| :--- | :--- | :--- | :---: | :---: | :--- | :---: | :--- | :--- |
| `minecraft:evoker` | Vanilla | `24 HP` | `0` | `6` (челюсти) | Призыв *Vex*, слабая выживаемость; *Pillager Outpost* / особняк | **2.5** | Резерв **Тир 1→2** | Ваниль `1.20.1` |
| `sculkhorde:sculk_ravager` | Sculk Horde | `50 HP` | `4` | `8` | Таран в составе волн/очагов заражения | **3.5** | Альт. **Тир 1→2** | `SculkRavagerEntity` (`javap`) |
| `deeperdarker:shattered` | Deeper & Darker | `50 HP` | `3.5` | `6` | Рядовой боец Изнанки (*The Otherside*) | **3.5** | Фарм в **Тире 3** | `Shattered` (`javap`) |
| `alexscaves:nucleeper` | Alex's Caves | `40 HP` | `4` | Ядерный взрыв | Опасен взрывом в тесных *Toxic Caves*, но хрупкий | **4.0** | Элита **Тира 2** | `NucleeperEntity` (`javap`) |
| `alexscaves:magnetron` | Alex's Caves | `80 HP` *(30 ядро)* | `6` | `2` + блоки | Притягивает металл/игрока, собирает тело из блоков в *Magnetic Caves* | **4.5** | **Босс Тира 1→2** | `MagnetronEntity` (`javap`) |
| `aquamirae:maze_mother` | Aquamirae | `100 HP` | `10` | `5` / укус | Левиафан в ледяной воде *Ice Maze*, проламывает лёд | **5.0** | Мини-босс **Тира 2–3** | `MazeMother` + вики |
| `alexscaves:tremorsaurus` | Alex's Caves | `150 HP` | `8` | `14` | Крупный хищник *Primordial Caves* (не финальный босс биома) | **5.8** | Элита **Тира 3** | `TremorsaurusEntity` (`javap`) |
| `alexscaves:forsaken` | Alex's Caves | **`250 HP`** | `0` | `10` + крик | Быстрые прыжки, звуковой крик, полная тьма *Forlorn Hollows* | **7.0** | **Босс гейта Тира 2→3** | `ForsakenEntity` (`javap`) |
| `deeperdarker:stalker` | Deeper & Darker | **`200 HP`** | `4` | **`22`** | Очень высокий разовый урон (`22`), вход через *Ancient City* (*The Otherside*) | **7.5** | **Босс Тира 3→4** | `Stalker` (`javap`) |
| `alexscaves:hullbreaker` | Alex's Caves | **`400 HP`** | `0` | `16` | Подводный бой в кромешной тьме *Abyssal Chasm* | **7.8** | **Босс Тира 3→4** | `HullbreakerEntity` (`javap`) |
| `sculkhorde:angel_of_reaping` | Sculk Horde | `200 HP` база (`×29.0` в `boss_balance.js` → `5800 HP` на Д0; `1288–15080 expHP` на Д100 через `ehpRatio`) | `5` → `14` (`+6 tgh`) | `20` | Летающий рейдовый босс Орды; растёт по `difficulty_scaling.js` | **8.5** | **Тир 4** | `AngelOfReapingEntity` (`javap`) + `boss_balance.js` |
| `aquamirae:captain_cornelia` | Aquamirae | **`300 HP` база (`×1.85` → `555` + `1× rage() +400 HP` фикс.; `DEPTHS_FURY 0.2×` = `×5` EHP)** | **`16`** (`+4 tgh`) | Фазовые клинки | Призыв `Shell Horn` в *Ice Maze*; 2 фазы (1× реген `400 HP`), крутящиеся клинки, иммунитет к ванильным `AbstractArrow` *(пули TaCZ проходят!)* | **8.0** | **Тир 3 (эталон ≈120 с дуо)** | `CaptainCorneliaBoss` (`javap`) + `boss_balance.js` |
| `alexscaves:luxtructosaurus` | Alex's Caves | **`600 HP` база (`×4.4` → `2640 HP` на Д0; `reducedDamageTicks 0.35×` при частых ударах)** | **`20`** (`+6 tgh`) | `12` + AoE | Лавовые гейзеры, метеориты, `0.35×` окно на 0.5 с в *Primordial Caves* | **9.5** | **Тир 5 (финал ветки AC)** | `LuxtructosaurusEntity` (`javap`) + `boss_balance.js` |
| **Sculk Gravemind** | Sculk Horde | Осада узла | — | Волны Орды | Штурм *Sculk Tomb* + очищение *Ancient Node* через `Heart of Purity` | **9.8** | **Финал Тира 5** | `sculkhorde` (`0.12.7`) |

*(Примечание: `alexscaves:tremorzilla` — `500 HP / 10 Armor / 30 ATK` — является приручаемым/искусственно призываемым гигантом, поэтому в обязательную сюжетную лестницу не включается.)*

---

## 2. Почему лестница пересобрана именно так (ключевые выводы)

1. **Исправление перекоса с `Luxtructosaurus`:** ранее он рассматривался как цель раннего/среднего Тира 2, однако по байткоду у него **`600 HP` и `20` брони** — он прочнее *Stalker* (`200 HP`), *Hullbreaker* (`400 HP / 0 брони`) и даже разового пула *Captain Cornelia* (`300 HP / 16 брони`). Поэтому `Luxtructosaurus` перенесён в **Тир 4** наравне с `Captain Cornelia`.
2. **Идеальный босс-замена на гейте Тира 2 → 3:** **`alexscaves:forsaken`** (`250 HP`, `0` брони, `10` урона). Он ощутимо сложнее *Magnetron* (`80 HP`) и *Nucleeper* (`40 HP`), требует тактики в тёмных *Forlorn Hollows*, но уверенно пробивается оружием **TaCZ Тира 2** (ПП, дробовики T2, начальные винтовки).
3. **Мотивация для `TaCZ` против `Captain Cornelia` (`Aquamirae`):** в байткоде `CaptainCorneliaBoss.m_6469_` проверено, что её иммунитет к дальнему бою проверяет `instanceof AbstractArrow` (ванильные луки/арбалеты). Пули *TaCZ* (`EntityKineticBullet`) **не наследуют** `AbstractArrow`, поэтому огнестрел работает, а `3 × 300 HP` + `16` брони делают её настоящим тестом для пулемётов/снайперских винтовок **Тира 4** (с хорошим пробитием брони AP `40–80%`).

---

## 3. Актуальный скейлинг (`difficulty_scaling.js` + `boss_balance.js`)

После замены *Improved Mobs* на связку [difficulty_scaling.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/difficulty_scaling.js) + [difficulty_damage_scaling.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/startup_scripts/difficulty_damage_scaling.js) + [boss_balance.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/server_scripts/boss_balance.js) все 8 сюжетных боссов (`magnetron`, `maze_mother`, `forsaken`, `stalker`, `hullbreaker`, `captain_cornelia`, `angel_of_reaping`, `luxtructosaurus`) откалиброваны под **строго монотонную лестницу реального EHP `T1 < T2 < T3 < T4 < T5`**, а потолок `MAX_HEALTH = 1024.0` точно компенсируется через `kovcheg_diff_ehp_ratio` на `LivingDamageEvent (EventPriority.LOWEST)` строго после брони `ALCombatRules`.

Актуальные числа `EHP (D0 / D100 / D250)` и TTK дуо «До → После» см. в [balance-stage-matrix.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/balance-stage-matrix.md#10-внедрённые-правки-до--после).

По запросу владельца проведён прямой байткод-аудит `improvedmobs-1.20.1-1.13.7-forge.jar` (`EventHandler`, `EventCalls`, `Utils`, `EntityModifyFlagConfig`) и [config/improvedmobs/common.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/config/improvedmobs/common.toml).

### Как работает скейлинг в коде `Improved Mobs 1.13.7`
1. **Точка входа:** `EventHandler.onEntityLoad(EntityJoinLevelEvent)` вызывает `EventCalls.onEntityLoad(Mob)` для **любого** `Mob` при входе в мир (проверки `instanceof Enemy` во время спавна нет).
2. **Механика blacklist (`Entity Configs`):** при первой генерации конфига (на Этапе 1) `EntityModifyFlagConfig.initDefault()` внёс туда только не-`Enemy` мобы, существовавшие в паке на тот момент (вкл. `sculkhorde:sculk_phantom`, `sculkhorde:sculk_ghast`, `sculkhorde:sculk_leech`). После генерации список больше не дополняется автоматически, поэтому **ни один босс из `alexscaves`, `deeperdarker`, `aquamirae` и `sculkhorde:angel_of_reaping` в чёрном списке НЕ состоит** (флаг `ATTRIBUTES` не заблокирован).
3. **Формулы модификаторов (`Utils.modifyAttr`):** вешается постоянный `AttributeModifier` (`Operation.ADDITION`), рассчитанный от `getBaseValue()` при спавне:
   - **`MAX_HEALTH`:** `× min(1 + 0.016 × D, 5.0)` → День 10: `1.16×` | День 30: `1.48×` | День 60: `1.96×` | День 100: `2.60×` | День 250+: **`5.00×`** (округление `Round HP = 0.5`).
   - **`ATTACK_DAMAGE`:** `× min(1 + 0.008 × D, 3.0)` → День 10: `1.08×` | День 30: `1.24×` | День 60: `1.48×` | День 100: `1.80×` | День 250+: **`3.00×`**.
   - **Взрывы (`explosionMult`):** `× min(1 + 0.003 × D, 1.75)` (применяется в `LivingHurtEvent`).
   - **Броня (`ARMOR`):** сам атрибут `generic.armor` **НЕ умножается**! «85% брони» — это шанс надеть случайную зачарованную броню через `Utils.equipArmor` в пустые слоты (`10% + 0.3% × D` → `85%` к Дню 250). Так как флаг `ARMOR` боссам не отключён, они могут получать скрытую броню поверх врождённой.

### Таблица скейлинга сущностей лестницы по дням

| Сущность (`entity ID`) | Скейлится ли? | День 0 (база) | День 10 (`1.16×`/`1.08×`) | День 30 (`1.48×`/`1.24×`) | День 60 (`1.96×`/`1.48×`) | День 100 (`2.60×`/`1.80×`) | День 250 (`5.00×`/`3.00×`) | Особенности кода / байткода |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `alexscaves:magnetron` | **Да (частично)** | `80 HP` / `2.0` урон | `85 HP` / `2.2` *(старт `80`)* | `94.5 HP` / `2.5` *(старт `80`)* | `109 HP` / `3.0` *(старт `80`)* | `128 HP` / `3.6` *(старт `80`)* | `200 HP` / `6.0` *(старт `80`)* | При спавне `base=30`, `ADDITION` считается от `30` (до `+120`), а при сборке тела ставит `base=80` + `setHealth(80.0f)` |
| `alexscaves:nucleeper` | **Да (HP + взрыв)** | `40 HP` / `1.00×` взрыв | `46.5 HP` / `1.03×` | `59 HP` / `1.09×` | `78.5 HP` / `1.18×` | `104 HP` / `1.30×` | `200 HP` / `1.75×` | Нет `attack_damage`; растёт HP и множитель взрыва `explosionMult` |
| `alexscaves:forsaken` | **Да** | `250 HP` / `10.0` | `290 HP` / `10.8` | `370 HP` / `12.4` | `490 HP` / `14.8` | `650 HP` / `18.0` | `1250 HP` / `30.0` | Полный скейлинг HP, урона и шанса `ARMOR` |
| `alexscaves:hullbreaker` | **Да** | `400 HP` / `16.0` | `464 HP` / `17.3` | `592 HP` / `19.8` | `784 HP` / `23.7` | `1040 HP` / `28.8` | `2000 HP` / `48.0` | Наследует `WaterAnimal` (не `Enemy`), но в `"Entity Configs"` отсутствует → скейлится |
| `alexscaves:luxtructosaurus` | **Да** | `600 HP` / `12.0` | `696 HP` / `13.0` | `888 HP` / `14.9` | `1176 HP` / `17.8` | `1560 HP` / `21.6` | `3000 HP` / `36.0` | Полный скейлинг HP и ближнего урона (`20` брони база); AoE лавы частично фиксированный |
| `deeperdarker:shattered` | **Да** | `50 HP` / `6.0` | `58 HP` / `6.5` | `74 HP` / `7.4` | `98 HP` / `8.9` | `130 HP` / `10.8` | `250 HP` / `18.0` | Полный скейлинг атрибутов |
| `deeperdarker:stalker` | **Да** | `200 HP` / `22.0` | `232 HP` / `23.8` | `296 HP` / `27.3` | `392 HP` / `32.6` | `520 HP` / `39.6` | `1000 HP` / `66.0` | Полный скейлинг; к Дню 250 урон достигает `66` |
| `sculkhorde:angel_of_reaping` *(файл лута `angel_of_reaping_soul`)* | **Да** | `200 HP` / `20.0` | `232 HP` / `21.6` | `296 HP` / `24.8` | `392 HP` / `29.6` | `520 HP` / `36.0` | `1000 HP` / `60.0` | Полный скейлинг; в `ModEntities` ID = `sculkhorde:angel_of_reaping` |
| `sculkhorde:gravemind` и *Sculk Node* | **Нет** | Событие/блок | Без изменений | Без изменений | Без изменений | Без изменений | Без изменений | Не являются `Mob`; но защитники-`Monster` в *Sculk Tomb* скейлятся полностью |
| `aquamirae:maze_mother` | **Да** | `100 HP` / `5.0` | `116 HP` / `5.4` | `148 HP` / `6.2` | `196 HP` / `7.4` | `260 HP` / `9.0` | `500 HP` / `15.0` | `ConfiguredAttribute` задаёт базу до `EntityJoinLevelEvent` → скейлинг срабатывает |
| `aquamirae:captain_cornelia` | **Да (HP да, урон слабо)** | `300 HP` *(×3 ф.)* / `1.0` | `348 HP` *(~1044 эфф.)* / `1.1` | `444 HP` *(~1332 эфф.)* / `1.2` | `588 HP` *(~1764 эфф.)* / `1.5` | `780 HP` *(~2340 эфф.)* / `1.8` | `1500 HP` *(~4500 эфф.)* / `3.0` | Порог `rage()` (`< 25% getMaxHealth()`) скейлится пропорционально; `heal(0.1f)` при `HP <= 20` фиксирован; базовый `attack_damage = 1.0`, основной урон от оружия и `depths_fury` |

### Вердикт по кривой сложности
- **Пересборка лестницы НЕ требуется.** Все основные боссы Тиров 2–4 (*Forsaken*, *Stalker*, *Hullbreaker*, *Captain Cornelia*, *Luxtructosaurus*) скейлятся синхронно (`1.0× → 5.0×` HP), а *Magnetron* из-за сброса на `80 HP` при сборке тела скейлится слабее остальных (`80 → 200 HP`), что ещё лучше удерживает его в роли стартового босса Тира 1→2. Строгое возрастание сложности (`T1 < T2 < T3 < T4 < T5`) сохраняется на любом дне.
- **Замечание на будущее (вне текущей правки):** при желании убрать случайную зачарованную броню у крупных боссов (особенно у `Luxtructosaurus` с 20 базовой брони) можно добавить им `|ARMOR|HELDITEMS` в `config/improvedmobs/common.toml`. *(ID `sculkhorde:angel_of_reaping` в `boss_drops.js` уже исправлен и верифицирован.)*
