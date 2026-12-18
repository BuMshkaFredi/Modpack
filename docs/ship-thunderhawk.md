# Квестовый корабль «Громовой ястреб» (*Thunderhawk* `v6b` / борт «Ковчег-07»)

Аварийный тяжёлый штурмовик, который игроки находят по квесту Главы 2 FTB Quests ([02_fortress_and_airship.snbt](../pack/config/ftbquests/quests/chapters/02_fortress_and_airship.snbt)):
- **Квест 1 (`000000000000021c`):** *«Найти и зачистить обломки корабля»* — даёт координаты и наводку.
- **Квест 2 (`000000000000020e`):** *«Вместе: реставрация корабля VS2»* — штурвал `vs_eureka:oak_ship_helm`, двигатель `vs_eureka:engine`, `4× vs_eureka:white_balloon`.

---

## 1. Координаты и одноразовый спавн в мире

- **Центр корабля (Overworld):** **`X = +320, Z = +240`** (высота `baseY` определяется автоматически по медиане `MOTION_BLOCKING_NO_LEAVES`).
- **Якорь структуры (`origin`):** `X = 310, Y = baseY, Z = 228` (нос направлен на Север `-Z`, хвост на Юг `+Z`).
- **Скрипт спавна:** [thunderhawk_spawn.js](../pack/kubejs/server_scripts/thunderhawk_spawn.js) (`ServerEvents.loaded`, задержка `40` тиков):
  - Подгружает чанки, выравнивает площадку `21×10×25` из `minecraft:coarse_dirt` (в `#vs_eureka:assemble_blacklist`, поэтому грунт не прилипнет к кораблю при сборке) и расчищает воздух.
  - Размещает `kovcheg:thunderhawk_wreck` (промотированный `v6b` «Сталь тёмная», без незерита) командой `/place template`.
  - Ставит флаг `server.persistentData.kovcheg_thunderhawk_placed = true`, чтобы при последующих рестартах корабль не дублировался и не затирал постройки игроков.
- **Команды диагностики и переспавна (OP level 2):**

```text
/kovcheg_ship info
```

```text
/kovcheg_ship respawn
```

---

## 2. Габариты и схема зон (утверждённый `v6b`, ранее `v2` — архив)

- **Активные габариты (`v6b`):** **`21 × 10 × 25`** блоков (`X × Y × Z`).
- **Число блоков:** **`852`** блока (**`45`** состояний в палитре; `4669` байт).
- **Ниже приведена историческая схема зон (v2, `19×9×22`, архив) — общая компоновка в `v6b` сохранена:**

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

1. **Сундук 1 — «Комплект реставрации» (`origin + (8, 1, 10)`):**
   - `1× vs_eureka:oak_ship_helm`
   - `1× vs_eureka:engine`
   - `4× vs_eureka:white_balloon`
   - `16× minecraft:coal`, `8× minecraft:iron_ingot`, `16× minecraft:iron_bars`.
2. **Сундук 2 — «Аварийный БК и медпаёк» (`origin + (12, 1, 13)`):**
   - `32× tacz:ammo` (`tacz:9mm`), `24× tacz:ammo` (`tacz:45acp`), `16× tacz:ammo` (`tacz:12g`)
   - `2× kubejs:bio_medkit_t1`
   - `12× minecraft:cooked_beef`, `8× minecraft:torch`
   - `1× minecraft:written_book` (*«Аварийный журнал «Ковчег-07»»*).

---

## 4. Лимиты Eureka! / Valkyrien Skies 2

Проверено по `EurekaConfig$Server` (`eureka-1201-1.6.4.jar`):
- **`maxShipBlocks = 32768`** — корабль `v6b` состоит из **`852` блоков** (укладывается с >38-кратным запасом).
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

---

## 6. Архивные варианты экстерьера (`v2`, `v3a`, `v3b`, `v4b1–b3`, `v5b1–b3`, `v6a`)

> **Статус:** утверждён вариант **`v6b` («Сталь тёмная», без незерита)** — он скопирован в `thunderhawk_wreck.nbt` и используется в автоспавне. Все предыдущие итерации (`v2`, `v3a`, `v3b`, `v4b1–b3`, `v5b1–b3`, `v6a`) оставлены в `pack/kubejs/data/kovcheg/structures/` как **архив** и не спавнятся автоматически.

Рядом с активной структурой (`kovcheg:thunderhawk_wreck` = `v6b`) в архиве лежат предыдущие варианты с тем же интерьером (генератор v3: [tools/thunderhawk/build_thunderhawk_v3.py](../tools/thunderhawk/build_thunderhawk_v3.py)):

| Вариант | ID структуры | Габариты (`X×Y×Z`) | Блоков | Состояний | Модовые блоки | Характер дизайна |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **v2 (архив)** | `—` (ранее `thunderhawk_wreck`) | `19 × 9 × 22` | `698` | `71` | только ваниль | Компактный, сбалансированный |
| **v3a («Имперский штурмовик»)** | `kovcheg:thunderhawk_v3a` | `21 × 10 × 25` | `855` | `67` | `thermal:*`, `refinedstorage:*`, `alexscaves:*` (`19` ID) | Контрастная броня (шлак/инвар/бронза/RS), жёлтые полосы, крупный горб с 3 стволами, оранжевые сопла `radon_lamp_orange` |
| **v3b («Ночной охотник»)** | `kovcheg:thunderhawk_v3b` | `21 × 10 × 25` | `853` | `65` | `deeperdarker:*`, `alexscaves:*`, `aquamirae:*`, `thermal:*` (`27` ID) | Тёмный обтекаемый корпус (`gloomslate`/`abyssmarine`/`galena`), вытянутый хищный нос, бирюзовое свечение (`radon_lamp_cyan`, `sculk_gleam`, `luminescent_lamp`), минимум «коробочности» |

### Гарантии качества v3
- **Связность 100%:** в `build_thunderhawk_v3.py` встроен 6-соседний BFS flood-fill от пола + проверка опор для всех декоративных блоков (`*_wall_sign`, `*_button`, `*_pressure_plate`, `lever`, `campfire`, `anvil`, `lantern`, `end_rod`, `lightning_rod`, `chain`, `*_trapdoor`) — **0 парящих блоков**.
- **Безопасность VS2/Eureka:** оба варианта проверены на существование модовых ID в JAR-ах и отсутствие блоков из `#vs_eureka:assemble_blacklist`, `securitycraft:*`, `tacz_turrets:*`.
- **Примечание по балансу (`v3a`):** блоки `thermal:signalum_block` (1 шт.) и `thermal:enderium_block` (1 шт.) использованы как единичные акценты (при желании для строгого баланса Главы 2 их можно заменить на `bronze_block`/`invar_block`).

### Как посмотреть v3a и v3b в игре
1. Перегенерировать `.nbt` (при необходимости):

```powershell
python tools/thunderhawk/build_thunderhawk_v3.py
```

2. Разместить в мире для осмотра (в чат / консоль сервера с правами OP):

```text
/place template kovcheg:thunderhawk_v3a ~ ~ ~
```

```text
/place template kovcheg:thunderhawk_v3b ~ ~ ~
```

---

## 7. Тёмные не-коричневые версии варианта B (`v4b1`, `v4b2`, `v4b3`)

По фидбеку владельца к `v3b` (`deeperdarker:gloomslate_*` давал коричневый оттенок `#2b2120`, похожий на песок душ) созданы **3 тёмные не-коричневые версии** с тем же силуэтом `21 × 10 × 25` (`853` блока), тем же интерьером v2 и проверкой связности (генератор: [tools/thunderhawk/build_thunderhawk_v4.py](../tools/thunderhawk/build_thunderhawk_v4.py)):

| Вариант | ID структуры | Габариты | Блоков | Состояний | Ключевая обшивка (тёмная, без коричневого) | Подсветка и акценты |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **B1 «Обсидиановый»** | `kovcheg:thunderhawk_v4b1` | `21×10×25` | `853` | `59` | `polished_blackstone*`, `deepslate_tiles`, `polished_deepslate`, `chiseled_deepslate`, `thermal:coal_coke_block`, `cured_rubber_block` | `radon_lamp_cyan/light_blue`, `sculk_gleam`, `enderium_glass`/`obsidian_glass` |
| **B2 «Скалк/Бездна»** | `kovcheg:thunderhawk_v4b2` | `21×10×25` | `853` | `61` | `deeperdarker:sculk_stone_tiles`, `polished_sculk_stone`, `smooth_sculk_stone` (тёмный тил `#0a2d37`–`#16383d`), `alexscaves:abyssmarine_tiles/bricks` (`#161921`) | `radon_lamp_cyan/light_blue`, `energized_galena_azure`, `sculk_gleam`, `luminescent_lamp` |
| **B3 «Сталь/Индустрия»** | `kovcheg:thunderhawk_v4b3` | `21×10×25` | `853` | `59` | `polished_deepslate`, `deepslate_tiles`, `thermal:lead_block` (`#3c4161`), `coal_coke_block`, `alexscaves:scrap_metal_plate`, `galena_brick_wall` | `radon_lamp_light_blue/white`, `sea_lantern`, `luminescent_lamp`, `iron_block` |

*(Примечание: `gloomslate_*` исключён полностью; `minecraft:blackstone` и `minecraft:tuff` не использованы, так как входят в `#vs_eureka:assemble_blacklist` — заменены на `polished_blackstone*` и `polished_deepslate*`.)*

### Команды для просмотра B1 / B2 / B3 и пересборки

```powershell
python tools/thunderhawk/build_thunderhawk_v4.py
```

```text
/place template kovcheg:thunderhawk_v4b1 ~ ~ ~
```

```text
/place template kovcheg:thunderhawk_v4b2 ~ ~ ~
```

```text
/place template kovcheg:thunderhawk_v4b3 ~ ~ ~
```

---

## 8. Металлические версии с *Chisel Reborn* (`v5b1`, `v5b2`, `v5b3`)

По фидбеку владельца (убрать камень/кирпич/сланец из экстерьера, сделать корпус **полностью металлическим** с блоками **Chisel Reborn `2.0.0`**) созданы **3 металлические версии** на базе силуэта «Ночного охотника» (`21 × 10 × 25`, **`852`** блока, интерьер v2, 100% BFS-связность и проверка опор, **0 каменных блоков в обшивке**; генератор: [tools/thunderhawk/build_thunderhawk_v5.py](../tools/thunderhawk/build_thunderhawk_v5.py)):

| Вариант | ID структуры | Габариты | Блоков | Состояний | Обшивка (только металл) | Подсветка и стёкла |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **v5b1 «Сталь светлая»** | `kovcheg:thunderhawk_v5b1` | `21×10×25` | `852` | `53` | `chisel:plates/iron_block`, `simple/iron_block`, `rivets/iron_block`, `vents/iron_block`, `gears/iron_block`, `largeingot/iron_block`, `space/iron_block`, `minecraft:iron_block`, `thermal:invar_block`, `silver_block`, `refinedstorage:quartz_enriched_iron_block`, `alexscaves:scrap_metal_plate` | `chisel:steelframe/glass`, `thermal:lumium_glass`, `radon_lamp_light_blue/white`, `sea_lantern` |
| **v5b2 «Тёмный металл»** | `kovcheg:thunderhawk_v5b2` | `21×10×25` | `852` | `54` | `chisel:spaceblack/iron_block`, `space/iron_block`, `rivets/iron_block`, `vents/iron_block`, `gears/iron_block`, `minecraft:netherite_block`, `thermal:lead_block`, `enderium_block`, `alexscaves:scrap_metal_plate`, `rusty_scrap_metal_plate`, `waxed_oxidized_copper` + `cut_copper_slab` | `thermal:enderium_glass`, `obsidian_glass`, `radon_lamp_cyan/light_blue`, `aquamirae:luminescent_lamp` |
| **v5b3 «Бронза/латунь»** | `kovcheg:thunderhawk_v5b3` | `21×10×25` | `852` | `52` | `thermal:bronze_block`, `constantan_block`, `electrum_block`, `chisel:plates/gold_block`, `rivets/gold_block`, `spaceblack/gold_block`, `waxed_copper_block`, `waxed_exposed/weathered/oxidized_copper`, `waxed_exposed_cut_copper_slab`, `alexscaves:rusty_scrap_metal_plate` | `thermal:lumium_glass`, `obsidian_glass`, `radon_lamp_orange`, `shroomlight` |

### Команды для просмотра v5b1 / v5b2 / v5b3 и пересборки

```powershell
python tools/thunderhawk/build_thunderhawk_v5.py
```

```text
/place template kovcheg:thunderhawk_v5b1 ~ ~ ~
```

```text
/place template kovcheg:thunderhawk_v5b2 ~ ~ ~
```

```text
/place template kovcheg:thunderhawk_v5b3 ~ ~ ~
```

## 9. Чистые стальные версии (`v6a` и `v6b`, полностью металлический интерьер)

По фидбеку владельца после осмотра `v5` устранены три замечания:
1. Внутри больше **нет глубинного сланца / чёрного камня / меди** — пол, переборки, приборная панель, кресло пилота (`minecraft:anvil`), светильники и ремонтные блоки в сундуке переведены на сталь и холодный свет.
2. Исключены узорчатые варианты *Chisel* (`space/*`, `spaceblack/*`) и `gold_block`.
3. Полностью убраны медь, бронза, латунь и оранжевое освещение (`shroomlight`, `redstone_lamp`, `campfire`, `lantern` → заменены на `aquamirae:luminescent_lamp`, `minecraft:sea_lantern`, `minecraft:soul_lantern`, `minecraft:soul_campfire`).

Генератор [tools/thunderhawk/build_thunderhawk_v6.py](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/thunderhawk/build_thunderhawk_v6.py) строит 2 структуры силуэта «Ночной охотник» (`21×10×25`, `852` блока, `100%` 6-соседняя BFS-связность, `0` запрещённых блоков и предметов в сундуках):

| Структура | Название | Обшивка (основа / отделка / детали) | Интерьер и свет | Стёкла и подсветка |
|---|---|---|---|---|
| `kovcheg:thunderhawk_v6a` | **Сталь светлая** | `chisel:plates/iron_block`, `minecraft:iron_block`, `thermal:invar_block`, `chisel:simple/iron_block`, `chisel:rivets/iron_block`, `chisel:largeingot/iron_block`, `thermal:silver_block`, `refinedstorage:quartz_enriched_iron_block`, `chisel:vents/iron_block`, `chisel:gears/iron_block`, `alexscaves:scrap_metal_plate` | Пол/стены: `thermal:invar_block`, `chisel:rivets/iron_block`, `chisel:largeingot/iron_block`, `refinedstorage:quartz_enriched_iron_block`; кресло: `minecraft:anvil`; свет: `aquamirae:luminescent_lamp`, `minecraft:sea_lantern`, `minecraft:soul_lantern`, `minecraft:soul_campfire` | `chisel:steelframe/glass`, `minecraft:light_blue_stained_glass`, `alexscaves:radon_lamp_light_blue` |
| `kovcheg:thunderhawk_v6b` | **Сталь тёмная** | `thermal:lead_block`, `minecraft:netherite_block`, `chisel:rivets/iron_block`, `chisel:plates/iron_block`, `chisel:simple/iron_block`, `chisel:vents/iron_block`, `chisel:gears/iron_block`, `thermal:cured_rubber_block`, `refinedstorage:machine_casing`, `alexscaves:scrap_metal_plate` | Пол/стены: `minecraft:netherite_block`, `chisel:plates/iron_block`, `alexscaves:scrap_metal_plate`, `refinedstorage:machine_casing`; кресло: `minecraft:anvil`; свет: `aquamirae:luminescent_lamp`, `minecraft:sea_lantern`, `minecraft:soul_lantern`, `minecraft:soul_campfire` | `thermal:enderium_glass`, `chisel:steelframe/glass`, `alexscaves:radon_lamp_cyan`, `alexscaves:radon_lamp_white` |

В сундуке №1 (`(8, 1, 10)`) комплект реставрации сохранён полностью (`vs_eureka:oak_ship_helm`, `vs_eureka:engine`, `4× vs_eureka:white_balloon`, `16× minecraft:coal`, `8× minecraft:iron_ingot`), а стройблок `deepslate_tiles` заменён на `16× minecraft:iron_bars`.

Проверка на тестовом сервере ([tools/server-smoke-thunderhawk-v6.log](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/server-smoke-thunderhawk-v6.log)):

```text
/place template kovcheg:thunderhawk_v6a 650 120 220
/place template kovcheg:thunderhawk_v6b 680 120 220
```

---

## 10. Утверждение `v6b` без незерита и защита обломков

Решением владельца **`kovcheg:thunderhawk_v6b` («Сталь тёмная»)** выбран основным кораблём (`thunderhawk_wreck.nbt` = копия `thunderhawk_v6b.nbt`, `v6a` и более ранние варианты оставлены в архиве).

### Замена ценных блоков в `v6b` (было → стало)

Чтобы исключить фарм незерита и ценных металлов до сборки корабля:

| Было | Стало | Где использовалось |
|---|---|---|
| `minecraft:netherite_block` | `alexscaves:scrap_metal` / `alexscaves:scrap_metal_plate` | Отделка корпуса, тёмная броня, днище, пол и переборки |
| `minecraft:iron_block` (3 шт.) | `chisel:plates/iron_block` | Консоль/опоры внутри кабины |
| `thermal:enderium_glass` | `chisel:steelframe/glass` | Лобовое остекление кабины |
| `chisel:steelframe/glass` (`glass_side`) | `minecraft:cyan_stained_glass` | Боковые стёкла и детализация |

В [build_thunderhawk_v6.py](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/thunderhawk/build_thunderhawk_v6.py) добавлена автоматическая проверка `check_no_valuable_blocks_v6b`: гарантировано `0` блоков с `netherite`, `iron_block`, `gold`, `diamond`, `emerald`, `enderium`, `signalum`, `lumium`, `invar`, `silver`, `electrum`, `bronze`, `brass`.

### Защита обломков и собранного корабля VS2 (`thunderhawk_protect.js` + `thunderhawk_piston_protect.js`)

По анализу байткода **Valkyrien Skies 2.4.11** и **Eureka 1.6.4**:
1. **`BlockEvents.broken` (`Forge BlockEvent.BreakEvent`):** для собранного корабля `BlockPos` приходит в **shipyard (ship-space)** координатах (область `ChunkClaim`, например `(-28661761, 128, 12290047)` в том же `ServerLevel`), а не в мировых координатах.
2. **`LevelEvents.beforeExplosion` (`ExplosionEvent.Start`) и `LevelEvents.afterExplosion` (`ExplosionEvent.Detonate`):** первоначальный взрыв приходит в **мировых координатах**, а `MixinExplosion#afterExplode` дополнительно проецирует его в **ship-space** без повторного `beforeExplosion`, передавая в `afterExplosion` `affectedBlocks` уже в ship-space.
3. **Поршни (`PistonEvent$Pre`):** приходят в **ship-space**, если поршень стоит на корабле, и в **world-space**, если на земле.
4. **Сборка/разборка Eureka (`ShipAssembler.collectBlocks` / `unfillShip`):** копируют блоки напрямую и не вызывают `BlockEvent.BreakEvent`, поэтому защита не мешает сборке и расщеплению.

Как устроена двухуровневая защита ([thunderhawk_protect.js](../pack/kubejs/server_scripts/thunderhawk_protect.js), [thunderhawk_piston_protect.js](../pack/kubejs/startup_scripts/thunderhawk_piston_protect.js)):
- **Режим обломков на земле (`ground`):** защищены блоки корпуса `v6b` (`PROTECTED_HULL_IDS`) внутри актуального мирового bbox (`X=309..331`, `Y=baseY-1..baseY+11`, `Z=227..253`).
- **Режим собранного корабля (`ship(id)`):** `ServerEvents.tick` (раз в 20 тиков) и `BlockEvents.broken` отслеживают появление корабля VS2 (`server.getShipObjectWorld().getAllShips()`), пересекающего наземный bbox и содержащего маркерные блоки корпуса (`scrap_metal`, `scrap_metal_plate`, `lead_block`, `rivets/iron_block`), и привязывают защиту к его `ship.id`. Пока корабль собран (в полёте или при посадке в другом месте), защищаются блоки `PROTECTED_HULL_IDS` внутри `ship.getChunkClaim()` (shipyard) и взрывы в `ship.getWorldAABB()` / `shipyard` (`beforeExplosion` + `afterExplosion`), а старая земля освобождается.
- **При разборке (`Disassemble`):** когда `ship.id` исчезает из `getAllShips()`, наземный bbox автоматически переносится на последний кэшированный `worldAABB` корабля (`kovcheg_thunderhawk_last_*`), чтобы обломки оставались защищёнными и на новом месте.
- **Что не блокируется:** открытие и ломание `minecraft:chest`, `trapped_chest`, `barrel`; установка и снятие любых блоков `vs_eureka:*` (штурвал, двигатель, баллоны) и любых *сторонних* блоков игроков (кровати, верстаки, факелы и т.п.); режим креатива.

### Проверка (`tools/server-smoke-thunderhawk-vs2-protect.log`)

- `kovcheg_ship info`: `template=kovcheg:thunderhawk_wreck(v6b) placed=true protect_mode=ground center=(320, 63, 240) origin=(310, 63, 228) chest1=minecraft:chest(items=6) chest2=minecraft:chest(items=7)`.
- `kovcheg_ship_protect_test`: **`PASS checks=17/17 netherite=0 iron_block=0 ship_id=87 shipyard=(-28661761,128,12290047)`** — в headless-тесте реально собран тестовый корабль через `ShipAssembler.assembleToShip`, подтверждена привязка `ship_id`, защита корпуса в shipyard, разрешение `vs_eureka:*`, сундуков и сторонних блоков, освобождение старой земли, блокировка взрыва по `worldAABB` и возврат в `ground`-режим после удаления/разборки корабля.
- Реальный тест взрыва (`summon minecraft:tnt 320 66 240 {Fuse:5}` с `forceload`): `Cancelled explosion at (320.5, 65.5, 240.5), size=4`.
- Логи KubeJS (`client.log`, `server.log`, `startup.log`): `0` ошибок.
- *Не проверялось headless:* живой клик игрока в GUI штурвала Eureka в клиенте и длительный полёт на 1000+ блоков с последующей посадкой и `Disassemble` (поведение при `Disassemble` проверено через `deleteShip` и смену режима трекинга).
