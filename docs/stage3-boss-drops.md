# Дизайн дропов боссов по возрастанию сложности (`docs/stage3-boss-drops.md`)

После замены *L_Ender's Cataclysm* на **Aquamirae (`7.1.14`)** таблица дропов пересобрана строго по кривой сложности из [stage3-boss-difficulty.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage3-boss-difficulty.md). Реализация: `pack/kubejs/server_scripts/boss_drops.js` и `boss_progression.js`.

---

## 1. Итоговая лестница: Тир → Босс → Трофей → Что открывает

| Тир | Сущность (`entity ID`) | Радар / арена | Дроп KubeJS + модовый трофей | Что открывает |
| :-: | :--- | :--- | :--- | :--- |
| **1 → 2** | **`alexscaves:magnetron`** *(4.5/10)* | Радар **T1** (*Магнитные пещеры*) | `2× kubejs:quarantine_chip_t2` | Радар **T2**, цеха Thermal, корабль VS2, стволы **TaCZ T2**, **Фаза 1 Орды** |
| **1 → 2** | `sculkhorde:sculk_ravager` *(3.5/10)* | Очаг *Sculk Horde* | `1× kubejs:quarantine_chip_t2` | Альтернативный вход в **Тир 2** |
| **1 → 2** | `minecraft:evoker` *(2.5/10)* | *Pillager Outpost* / особняк | `1× kubejs:quarantine_chip_t2` *(шанс `50%`)* | Резервный поверхностный путь в **Тир 2** |
| **2** | `alexscaves:nucleeper` *(4.0/10)* | Радар **T2** (*Токсичные пещеры*) | `1× alexscaves:fissile_core` | Партия `12× tacz:40mm` в `thermal:smelter` |
| **2 → 3** | **`alexscaves:forsaken`** *(7.0/10)* | Радар **T2** (*Forlorn Hollows*) | `2× kubejs:containment_core_t3` + `alexscaves:pure_darkness` | **Радар T3**, 24 ствола **TaCZ T3**, партия `48× .308`, **Фаза 2 Орды** |
| **2 → 3** | `aquamirae:maze_mother` *(5.0/10)* | Радар **T3** (*Ice Maze*) | `1× kubejs:containment_core_t3` + `aquamirae:abyssal_amethyst` | Добор ядра Тира 3 + партия `32× .338` |
| **3 → 4** | **`deeperdarker:stalker`** *(7.5/10)* | Радар **T3** (*The Otherside*) | `2× kubejs:otherside_matrix_t4` + `heart_of_the_deep` *(50%)* | **Радар T4**, стволы **TaCZ T4** (пулемёты, `.338`, `.50 BMG`, `40mm`) |
| **3 → 4** | **`alexscaves:hullbreaker`** *(7.8/10)* | Радар **T3** (*Abyssal Chasm*) | `2× kubejs:otherside_matrix_t4` + `enigmatic_engine` | Равноценный подводный путь в **Тир 4** |
| **3 → 4** | `deeperdarker:shattered` *(3.5/10)* | *The Otherside* (рядовые) | `1× kubejs:otherside_matrix_t4` *(шанс `15%`)* | Резервный фарм **Тира 4** |
| **4 → 5** | **`aquamirae:captain_cornelia`** *(8.5/10)* | Радар **T4** (*Ice Maze*, `Shell Horn`) | `2× kubejs:apex_catalyst_t5` + броня/клинки *Aquamirae* | Синтез `sculkhorde:heart_of_purity` (**Финал**) |
| **4 → 5** | **`alexscaves:luxtructosaurus`** *(9.2/10)* | Радар **T4** (*Primordial Caves*) | `2× kubejs:apex_catalyst_t5` + `alexscaves:tectonic_shard` | Синтез `sculkhorde:heart_of_purity` + партия `10× rpg_rocket` |
| **4 → 5** | `sculkhorde:angel_of_reaping_soul` *(7.5–8.5/10)* | Рейды/очаги *Sculk Horde* | `1× kubejs:apex_catalyst_t5` | Альтернативный добор ключа финала |
| **5 (Финал)** | **Sculk Gravemind / Ancient Node** *(9.8/10)* | Радар **T4** (`sculkhorde:sculk_tomb_main`) | Победа кампании | Очищение *Ancient Node* через `Heart of Purity` |

---

## 2. Промышленные партии тяжёлых калибров (`thermal:smelter`)

- `kovcheg:smelter_t3_308_darkness`: `1× alexscaves:pure_darkness` + `6× lead` + `4× sulfur_dust` → **`48× tacz:308`**
- `kovcheg:smelter_t3_338_abyssal`: `1× aquamirae:abyssal_amethyst` + `8× lead` + `5× sulfur_dust` → **`32× tacz:338`**
- `kovcheg:smelter_t4_50bmg_uranium`: `2× alexscaves:uranium` + `8× lead` + `6× sulfur_dust` → **`32× tacz:50bmg`**
- `kovcheg:smelter_t4_40mm_fissile`: `1× alexscaves:fissile_core` + `6× iron` + `6× sulfur_dust` → **`12× tacz:40mm`**
- `kovcheg:smelter_t4_rpg_tectonic`: `1× alexscaves:tectonic_shard` + `6× iron` + `8× sulfur_dust` → **`10× tacz:rpg_rocket`**
