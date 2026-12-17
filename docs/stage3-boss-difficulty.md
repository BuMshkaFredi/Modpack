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
| `sculkhorde:angel_of_reaping_soul` | Sculk Horde | `200 HP` *(500–800+ со скейлингом IM)* | `5` | `20` | Летающий рейдовый босс Орды; растёт вместе с днём *Improved Mobs* | **7.5–8.5** | Альт. **Тир 4→5** | `AngelOfReapingEntity` (`javap`) |
| `aquamirae:captain_cornelia` | Aquamirae | **`300 HP × 3 фазы` (~`900` эфф. HP)** | **`16`** | Фазовые клинки | Призыв `Shell Horn` в *Ice Maze*; 2 полных регена, крутящиеся клинки, иммунитет к ванильным `AbstractArrow` *(пули TaCZ проходят!)* | **8.5** | **Босс Тира 4→5** | `CaptainCorneliaBoss` (`javap`) + вики |
| `alexscaves:luxtructosaurus` | Alex's Caves | **`600 HP`** | **`20`** | `12` + AoE | Лавовые гейзеры, метеориты, огромная броня `20` в *Primordial Caves* | **9.2** | **Босс Тира 4→5** | `LuxtructosaurusEntity` (`javap`) |
| **Sculk Gravemind** | Sculk Horde | Осада узла | — | Волны Орды | Штурм *Sculk Tomb* + очищение *Ancient Node* через `Heart of Purity` | **9.8** | **Финал Тира 5** | `sculkhorde` (`0.12.7`) |

*(Примечание: `alexscaves:tremorzilla` — `500 HP / 10 Armor / 30 ATK` — является приручаемым/искусственно призываемым гигантом, поэтому в обязательную сюжетную лестницу не включается.)*

---

## 2. Почему лестница пересобрана именно так (ключевые выводы)

1. **Исправление перекоса с `Luxtructosaurus`:** ранее он рассматривался как цель раннего/среднего Тира 2, однако по байткоду у него **`600 HP` и `20` брони** — он прочнее *Stalker* (`200 HP`), *Hullbreaker* (`400 HP / 0 брони`) и даже разового пула *Captain Cornelia* (`300 HP / 16 брони`). Поэтому `Luxtructosaurus` перенесён в **Тир 4** наравне с `Captain Cornelia`.
2. **Идеальный босс-замена на гейте Тира 2 → 3:** **`alexscaves:forsaken`** (`250 HP`, `0` брони, `10` урона). Он ощутимо сложнее *Magnetron* (`80 HP`) и *Nucleeper* (`40 HP`), требует тактики в тёмных *Forlorn Hollows*, но уверенно пробивается оружием **TaCZ Тира 2** (ПП, дробовики T2, начальные винтовки).
3. **Мотивация для `TaCZ` против `Captain Cornelia` (`Aquamirae`):** в байткоде `CaptainCorneliaBoss.m_6469_` проверено, что её иммунитет к дальнему бою проверяет `instanceof AbstractArrow` (ванильные луки/арбалеты). Пули *TaCZ* (`EntityKineticBullet`) **не наследуют** `AbstractArrow`, поэтому огнестрел работает, а `3 × 300 HP` + `16` брони делают её настоящим тестом для пулемётов/снайперских винтовок **Тира 4** (с хорошим пробитием брони AP `40–80%`).
