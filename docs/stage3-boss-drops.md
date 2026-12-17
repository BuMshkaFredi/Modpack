# Дизайн дропов боссов и призыва *The Harbinger* (`docs/stage3-boss-drops.md`)

Документ фиксирует привязку ключевых боссов и элитных мобов *L_Ender's Cataclysm*, *Alex's Caves*, *Deeper and Darker* и *Sculk Horde* к системе тировых пропусков (`kubejs:quarantine_chip_t2` .. `kubejs:apex_catalyst_t5`) и промышленной экономике патронов **А1** (`pack/kubejs/server_scripts/boss_drops.js`, `boss_progression.js`).

> [!NOTE]
> Значения настроены по разумным кооп-дефолтам (по **2 шт.** ключевого трофея с босса, чтобы хватало обоим игрокам). Финальные шансы и количества владелец может скорректировать после обзора этой таблицы.

---

## 1. Таблица: Босс → Трофей → Что открывает

| Этап | Сущность (`entity ID`) | Как найти (Радар / зона) | Гарантированный дроп KubeJS + модовый трофей | Что открывает |
| :-: | :--- | :--- | :--- | :--- |
| **1 → 2** | `alexscaves:magnetron` | Радар **T1** → *Магнитные пещеры* | `2× kubejs:quarantine_chip_t2` | Радар **T2**, стволы **TaCZ T2**, активатор *Harbinger*, **Фаза 1 Орды** |
| **1 → 2** | `cataclysm:the_prowler` | *Древняя фабрика* (охрана) | `1× kubejs:quarantine_chip_t2` | Альтернативный ранний доступ к **Тиру 2** |
| **1 → 2** | `sculkhorde:sculk_ravager` | Очаг/патрули *Sculk Horde* | `1× kubejs:quarantine_chip_t2` | Зачистка очага Орды даёт вход в **Тир 2** |
| **1 → 2** | `minecraft:evoker` | *Pillager Outpost* / особняк | `1× kubejs:quarantine_chip_t2` *(шанс `50%`)* | Резервный поверхностный путь к **Тиру 2** |
| **2** | `alexscaves:nucleeper` | Радар **T2** → *Токсичные пещеры* | `1× alexscaves:fissile_core` *(плюс к пороху)* | Партия `12× 40mm` гранат в `thermal:smelter` |
| **2** | `alexscaves:luxtructosaurus` | Радар **T2** → *Первобытные пещеры* | `2× kubejs:quarantine_chip_t2` + `4× thermal:invar_ingot` + `tectonic_shard` | Партия `10× rpg_rocket` + инвар для цехов |
| **2 → 3** | **`cataclysm:the_harbinger`** | Радар **T2** → `cataclysm:ancient_factory` | `2× kubejs:harbinger_core_t3` + `witherite_block` | **Радар T3**, стволы **TaCZ T3**, удешевлённая партия `48× .308`, **Фаза 2 Орды** |
| **3 → 4** | **`deeperdarker:stalker`** | Радар **T3** → `deeperdarker:otherside` | `2× kubejs:otherside_matrix_t4` + `heart_of_the_deep` *(шанс `50%`)* | **Радар T4**, стволы **TaCZ T4** (пулемёты, `.338`, `.50 BMG`, `40mm`) |
| **3 → 4** | `deeperdarker:shattered` | *The Otherside* (рядовые) | `1× kubejs:otherside_matrix_t4` *(шанс `15%`)* | Резервный добор Матрицы Изнанки |
| **3 → 4** | `alexscaves:hullbreaker` | Радар **T3** → *Abyssal Chasm* | `1× kubejs:otherside_matrix_t4` + `enigmatic_engine` | Альтернативный пещерный добор **Тира 4** |
| **3 → 4** | `alexscaves:forsaken` | *Forlorn Hollows* (*Alex's Caves*) | `1× kubejs:otherside_matrix_t4` + `pure_darkness` | Альтернативный пещерный добор **Тира 4** |
| **4 → 5** | **`cataclysm:ancient_remnant`** | Радар **T4** → `cataclysm:cursed_pyramid` | `2× kubejs:apex_catalyst_t5` + `ancient_metal_block` | Синтез `sculkhorde:heart_of_purity` (**Финал**) |
| **4 → 5** | **`cataclysm:the_leviathan`** | Радар **T4** → `cataclysm:sunken_city` | `2× kubejs:apex_catalyst_t5` + `tidal_claws` / `abyssal_egg` | Синтез `sculkhorde:heart_of_purity` (**Финал**) |
| **4 → 5** | **`cataclysm:ignis`** | Радар **T4** → `cataclysm:burning_arena` | `2× kubejs:apex_catalyst_t5` | Синтез `sculkhorde:heart_of_purity` (**Финал**) |
| **4 → 5** | `sculkhorde:angel_of_reaping_soul` | Элита *Sculk Horde* | `1× kubejs:apex_catalyst_t5` | Синтез `sculkhorde:heart_of_purity` (**Финал**) |

---

## 2. Механика пробуждения *The Harbinger* без Незер-звезды

По байткоду `The_Harbinger_Entity.m_6071_` (*Cataclysm 3.31*) спящий *The Harbinger* в `ancient_factory` имеет `getIsAct() == false` и в ванильном моде пробуждается через ПКМ предметом `minecraft:nether_star` (`setIsAct(true)` + `setHomePos(...)`).

Чтобы игроки не уходили в Незер за Иссушителем на Этапе 2, добавлен предмет **`kubejs:harbinger_pulse_activator`** (*Импульсный активатор Предвестника [Тир 2]*):
- **Рецепт (`kovcheg:harbinger_pulse_activator`):**
  - Верх: `alexscaves:scarlet_neodymium_ingot` | `alexscaves:uranium` | `alexscaves:azure_neodymium_ingot`
  - Центр: `thermal:invar_ingot` | `kubejs:quarantine_chip_t2` | `thermal:invar_ingot`
  - Низ: `minecraft:redstone_block` | `thermal:rf_coil` | `minecraft:redstone_block`
- **Поведение:** ПКМ по спящему `cataclysm:the_harbinger` списывает активатор, вызывает `setIsAct(true)` + `setHomePos(...)`, проигрывает звук пробуждения и запускает бой (при этом Незер-звезда также остаётся рабочей).

---

## 3. Промышленные партии тяжёлых калибров (`thermal:smelter`)

После победы над боссами Инженер открывает экономичные партии БК в `Induction Smelter`:
- `kovcheg:smelter_t3_308_witherite`: `1× cataclysm:witherite_ingot` + `6× lead` + `4× sulfur_dust` → **`48× tacz:308`**
- `kovcheg:smelter_t4_50bmg_uranium`: `2× alexscaves:uranium` + `8× lead` + `6× sulfur_dust` → **`32× tacz:50bmg`** *(в 2× выгоднее базового)*
- `kovcheg:smelter_t4_40mm_fissile`: `1× alexscaves:fissile_core` + `6× iron` + `6× sulfur_dust` → **`12× tacz:40mm`** *(в 3× выгоднее базового)*
- `kovcheg:smelter_t4_rpg_tectonic`: `1× alexscaves:tectonic_shard` + `6× iron` + `8× sulfur_dust` → **`10× tacz:rpg_rocket`**

---

## 4. Что ждёт обзора владельцем (опционально)

1. Достаточно ли `2 шт.` `harbinger_core_t3` / `otherside_matrix_t4` / `apex_catalyst_t5` с одного босса или нужно добавить альтернативный крафт дублирования в крепости?
2. Устраивает ли шанс `50%` на `quarantine_chip_t2` с `minecraft:evoker` и `15%` на `otherside_matrix_t4` с `deeperdarker:shattered`?
