# Квестовый корабль «Громовой ястреб» (*Thunderhawk* v2 / борт «Ковчег-07»)

Аварийный тяжёлый штурмовик, который игроки находят по квесту Главы 2 FTB Quests ([02_fortress_and_airship.snbt](../pack/config/ftbquests/quests/chapters/02_fortress_and_airship.snbt)):
- **Квест 1 (`000000000000021c`):** *«Найти и зачистить обломки корабля»* — даёт координаты и наводку.
- **Квест 2 (`000000000000020e`):** *«Вместе: реставрация корабля VS2»* — штурвал `vs_eureka:oak_ship_helm`, двигатель `vs_eureka:engine`, `4× vs_eureka:white_balloon`.

---

## 1. Координаты и одноразовый спавн в мире

- **Центр корабля (Overworld):** **`X = +320, Z = +240`** (высота `baseY` определяется автоматически по медиане `MOTION_BLOCKING_NO_LEAVES`).
- **Якорь структуры (`origin`):** `X = 311, Y = baseY, Z = 229` (нос направлен на Север `-Z`, хвост на Юг `+Z`).
- **Скрипт спавна:** [thunderhawk_spawn.js](../pack/kubejs/server_scripts/thunderhawk_spawn.js) (`ServerEvents.loaded`, задержка `40` тиков):
  - Подгружает чанки, выравнивает площадку из `minecraft:coarse_dirt` (в `#vs_eureka:assemble_blacklist`, поэтому грунт не прилипнет к кораблю при сборке) и расчищает воздух.
  - Размещает `kovcheg:thunderhawk_wreck` командой `/place template`.
  - Ставит флаг `server.persistentData.kovcheg_thunderhawk_placed = true`, чтобы при последующих рестартах корабль не дублировался и не затирал постройки игроков.
- **Команды диагностики и переспавна (OP level 2):**

```text
/kovcheg_ship info
```

```text
/kovcheg_ship respawn
```

---

## 2. Габариты, детализация v2 и схема зон

- **Габариты:** **`19 × 9 × 22`** блоков (`X × Y × Z`, уменьшено ~на 30% от v1 `27×12×32`).
- **Число блоков:** **`698`** блоков (**`71`** состояние в палитре; `4405` байт).
- **Материалы (0 блоков из `#vs_eureka:assemble_blacklist` / `securitycraft:*` / `tacz_turrets:*`):**
  - Многослойная броня и панельные швы: `deepslate_tiles`, `polished_deepslate`, `deepslate_bricks`, `chiseled_deepslate`, `polished_blackstone_bricks`, `chiseled_polished_blackstone`, `polished_blackstone`.
  - Скосы, молдинги, лючки и заклёпки: `deepslate_tile_stairs/slab`, `polished_deepslate_stairs/slab`, `polished_blackstone_stairs/slab/wall/button/pressure_plate`, `heavy/light_weighted_pressure_plate`, `iron_trapdoor`, `dark_oak_trapdoor`.
  - Инженерные и оружейные детали: `copper_block`, `exposed_copper`, `oxidized_copper`, `iron_block`, `iron_bars`, `anvil`, `grindstone`, `dispenser`, `observer`, `hopper`, `blast_furnace`, `end_rod`, `lightning_rod`, `chain`, `gilded_blackstone`, `yellow_concrete`, `black_concrete`.
  - Повреждения: `cracked_deepslate_tiles`, `cracked_polished_blackstone_bricks`, `mossy_stone_bricks`, `coal_block`, `campfire[lit=true]`.

### Силуэт сверху (`Z = 0..21`, нос сверху → хвост снизу)
```text
z= 0..3   .......#####.......   Клиновидный нос, приоткрытая рампа, 2 курсовых орудия, эмблема
z= 4..7   ...#############...   Бронекабина («козырёк» со стеклом) и передние канард-крылья
z= 8..10  .....#########.....   Горб верхней башни-орудия (ствол над кабиной) и спонсоны
z=11..16  ###################   Основные крылья со скосами, 2 гондолы, антенны, пробоины и дым
z=17..21  ......#######......   Верхняя турбина, хвостовые стабилизаторы и вертикальный киль
```

### Экстерьер и интерьер v2
1. **Экстерьер:** посадочные опоры-стойки (`anvil` + `deepslate_tile_wall`), носовые орудия (`dispenser` + `end_rod`), эмблема `gilded_blackstone`, остеклённая кабина в раме из перевёрнутых ступеней, передние канард-крылья, верхняя башня со стволом (`polished_blackstone_wall` + `dispenser` + `end_rod` + `lightning_rod`) и медными катушками, бортовые спонсоны, крылья с заклёпками, антеннами и цепями-кабелями, 3 двигателя (`hopper`/`iron_bars` воздухозаборники + медные кольца + `magma_block`/`shroomlight` сопла), высокий киль с полосой и следы боя (пробоина в левом борту, вырванная панель правого крыла, 2 дымящихся костра, сколы/копоть/мох).
2. **Интерьер:** кабина с креслом пилота, приборной панелью (`observer`, `redstone_lamp`, `lever`) и табличкой `dark_oak_wall_sign`; десантный отсек (проход `3×2..3` блока, скамьи `dark_oak_stairs`, шкафчики `barrel`, светильники `soul_lantern`/`lantern`, цепи); машинное отделение (реактор из `copper_block` + `blast_furnace` + `shroomlight`, табличка и место под `vs_eureka:engine`).

---

## 3. Сундуки внутри корабля

1. **Сундук 1 — «Комплект реставрации» (`origin + (7, 1, 8)`):**
   - `1× vs_eureka:oak_ship_helm`
   - `1× vs_eureka:engine`
   - `4× vs_eureka:white_balloon`
   - `16× minecraft:coal`, `8× minecraft:iron_ingot`, `16× minecraft:deepslate_tiles`.
2. **Сундук 2 — «Аварийный БК и медпаёк» (`origin + (11, 1, 11)`):**
   - `32× tacz:ammo` (`tacz:9mm`), `24× tacz:ammo` (`tacz:45acp`), `16× tacz:ammo` (`tacz:12g`)
   - `2× kubejs:bio_medkit_t1`
   - `12× minecraft:cooked_beef`, `8× minecraft:torch`
   - `1× minecraft:written_book` (*«Аварийный журнал «Ковчег-07»»*).

---

## 4. Лимиты Eureka! / Valkyrien Skies 2

Проверено по `EurekaConfig$Server` (`eureka-1201-1.6.4.jar`):
- **`maxShipBlocks = 32768`** — корабль состоит из **`698` блоков** (укладывается с >46-кратным запасом).
- **`massPerBalloon = 5000.0`**, **`linearMaxMass = 10000.0`**, **`maxSizeForTurnSpeedPenalty = 16.0`**.
  - `4× vs_eureka:white_balloon` из сундука/квеста поднимают до `20 000` условной массы; компактный корпус v2 (`698` блоков вместо `1792`) заметно легче v1, но тяжёлые блоки дипслейта всё равно могут потребовать либо добавления нескольких баллонов, либо облегчения части обшивки (при желании владелец может поднять `massPerBalloon` в `world/serverconfig/eureka-server.toml`).

---

## 5. Пересборка структуры из исходников

Генератор: [tools/thunderhawk/build_thunderhawk.py](../tools/thunderhawk/build_thunderhawk.py) → выходной файл [thunderhawk_wreck.nbt](../pack/kubejs/data/kovcheg/structures/thunderhawk_wreck.nbt).

1. Перегенерировать `.nbt` (со встроенной проверкой `#vs_eureka:assemble_blacklist`):

```powershell
python tools/thunderhawk/build_thunderhawk.py
```

2. Обновить хеши Packwiz:

```powershell
python server/refresh_pack_index.py
```

3. Пересобрать сервер:

```powershell
python server/build_server.py --target tools/stage8-server --cache-dir tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/mods
```
