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
  - На дефолтах Eureka `4× vs_eureka:white_balloon` (`20 000` кг) не поднимали `v6b` (`2 488 285` кг), поэтому в [pack/defaultconfigs/valkyrienskies/vs_eureka.toml](../pack/defaultconfigs/valkyrienskies/vs_eureka.toml) применён тюнинг: `massPerBalloon = 625000.0`, `speedMassScale = 1.0`, `linearBaseSpeed = 6.0`, `maxSpeedFromEngines = 24.0`, `enginePowerLinear = 80000000.0`, `linearMassScaling = 3.0E-5`, `turnSpeed = 4.0`, `turnAcceleration = 12.0` (подробности — в разделе **11**).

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

Генератор [tools/thunderhawk/build_thunderhawk_v6.py](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/thunderhawk/build_thunderhawk_v6.py) строит 2 структуры силуэта «Ночной охотник» (`21×10×25`, `884` блока, `100%` 6-соседняя BFS-связность, `0` запрещённых блоков и предметов в сундуках):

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

---

## 11. Взлёт, масса и скорость (`v6b`, VS2 2.4.11 / Eureka 1.6.4)

### 11.1. Реальная масса `Thunderhawk v6b` (`852` → `884` блока после входов и сопел)

По данным встроенного реестра `BlockStateInfo` (`VSGameConfig.SERVER.defaultBlockMass = 1000.0` кг и датапаки `vs_mass` в JAR-ах VS2/Eureka) и прямому замеру `ship.inertiaData.mass` на тестовом сервере ([tools/server-smoke-thunderhawk-physics.log](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/tools/server-smoke-thunderhawk-physics.log)):

| Компонент / блок | Кол-во | Масса 1 блока (кг) | Суммарная масса (кг) | Источник в VS2 |
|---|---:|---:|---:|---|
| `thermal:lead_block` | 156 | 11 350 | 1 770 600 | тег `forge:storage_blocks/lead` (**71.2%** массы!) |
| `alexscaves:scrap_metal_plate` | 217 | 1 000 | 217 000 | `defaultBlockMass` |
| `chisel:rivets/iron_block` | 211 | 1 000 | 211 000 | `defaultBlockMass` |
| `alexscaves:scrap_metal` | 87 | 1 000 | 87 000 | `defaultBlockMass` |
| `chisel:simple/iron_block` | 36 | 1 000 | 36 000 | `defaultBlockMass` |
| `minecraft:anvil` | 5 | 7 000 | 35 000 | тег `minecraft:anvil` |
| `refinedstorage:machine_casing` | 19 | 1 000 | 19 000 | `defaultBlockMass` |
| `chisel:plates/iron_block` | 18 | 1 000 | 18 000 | `defaultBlockMass` |
| `minecraft:iron_trapdoor` | 11 | 1 000 | 11 000 | `defaultBlockMass` |
| `alexscaves:radon_lamp_cyan` | 10 | 1 000 | 10 000 | `defaultBlockMass` |
| Прочие 25 типов блоков корпуса/интерьера | 82 | 10–3 000 | 73 685 | `vs_mass` / `defaultBlockMass` |
| **Итого корпус `v6b`** | **852** | — | **2 488 285** | подтверждено `inertia_mass = 2488285` |
| `vs_eureka:oak_ship_helm` | 1 | 1 000 | 1 000 | `BlockStateInfo` (`eureka.json` для `ship_helm` = 350, `oak_ship_helm` = 1000) |
| `vs_eureka:engine` | 1 | 3 200 | 3 200 | `data/vs_eureka/vs_mass/eureka.json` |
| `vs_eureka:white_balloon` | 1 | 500 | 500 | тег `minecraft:wool` |

**Базовая масса с 1 штурвалом и 1 двигателем (без баллонов):** `2 488 285 + 1 000 + 3 200 = 2 492 485` кг.

### 11.2. Применённый конфиг Eureka (`defaultconfigs/valkyrienskies/vs_eureka.toml`)

Поскольку `EurekaModForge` регистрирует серверный конфиг как `ModConfig.Type.SERVER` с путём `"valkyrienskies/vs_eureka.toml"`, Forge 1.20.1 автоматически копирует его из `defaultconfigs/valkyrienskies/vs_eureka.toml` в `world/serverconfig/valkyrienskies/vs_eureka.toml` для каждого нового мира (а `build_server.py` и `sync_instance.py` копируют подпапку `valkyrienskies/` рекурсивно).

Применённые параметры в [pack/defaultconfigs/valkyrienskies/vs_eureka.toml](../pack/defaultconfigs/valkyrienskies/vs_eureka.toml) (и [defaultconfigs/valkyrienskies/vs_eureka.toml](../defaultconfigs/valkyrienskies/vs_eureka.toml)):
- **`massPerBalloon = 625000.0`** (было `5000.0`): 4 баллона дают **`2 500 000` кг** подъёма против `2 493 485–2 494 485` кг полной массы `v6b` + штурвал + двигатель + 4 баллона (**чистый запас `+5 515..+6 515` кг**). Если игроки поставят на борт тяжёлые дополнительные блоки (>6.5 т, например 2 дополнительных двигателя), понадобится 5-й баллон (`+625 000` кг).
- **`speedMassScale = 1.0`** (возвращено с `0.02`): **критично для реального разгона** — в `EurekaShipControl.getPlayerForwardVel` итоговая приложенная сила равна `(targetVel - horizVel) * (mass * speedMassScale)`. Снижение `speedMassScale` до `0.02` резало ускорение в `50` раз (отсюда `~0.5` бл/с в тесте).
- **`linearBaseSpeed = 6.0`** (было `3.0`) и **`maxSpeedFromEngines = 24.0`** (было `12.0`): удваивают крейсерскую скорость и потолок до **`30.05` бл/с (`108.2` км/ч)**.
- **`enginePowerLinear = 80000000.0`** (было `500000.0` → `40000000.0`): даёт `~21.81` бл/с (`78.5` км/ч) с 1 прогретым двигателем (`80%` heat).
- **`linearMassScaling = 3.0E-5`** (было `2.0E-4`): плавный выход на крейсерскую скорость за `~5.2` с.
- **`turnSpeed = 4.0`** (было `3.0`) и **`turnAcceleration = 12.0`** (было `10.0`): комфортная манёвренность на `22–29` бл/с (`17.2°/с` при 1 двиг.).

*(Примечание для уже созданных миров: Forge копирует `defaultconfigs/valkyrienskies/vs_eureka.toml` только если в `world/serverconfig/valkyrienskies/vs_eureka.toml` ещё нет файла; в существующем мире старый файл нужно удалить или обновить вручную перед запуском сервера.)*

### 11.3. Топливо, прогрев двигателя, скорость и поворот

- **Топливо (`EngineBlockEntity`):** двигатель `vs_eureka:engine` принимает любое печное топливо (`FuelRegistry`, слот `FuelSlot`: уголь, древесный уголь, доски, брёвна, блок угля, стержни ифрита). Время горения умножается на `engineFuelMultiplier = 2.0` (`1` уголь = `3200` тиков = `160` с).
- **Прогрев (`heat` от `0` до `100`, `lerp(10 000, 80 000 000, heat/100)`):** на дефолтных `engineHeatGain = 0.03`, `engineHeatLoss = 0.01`, `engineHeatChangeExponent = 0.1` двигатель набирает `25%` за **`4.7` с** (`94` тика), `50%` за **`12.25` с** (`245` тиков), `75%` за **`34.6` с** (`692` тика) и выходит на равновесные **`80%`**.
- **1 двигатель без топлива (`heat = 0%`):** `6.00` бл/с (`21.6` км/ч); с 1 двигателем при `heat = 50%` (~12 с): `18.37` бл/с (`66.1` км/ч); при `heat = 80%` (рабочее равновесие): **`21.81` бл/с (`78.5` км/ч)**. Подъём/спуск `upImpulse = ±1`: `+4.28` / `-4.00` бл/с.

#### Таблица для `1, 2, 3, 4, 6, 8` двигателей (`Thunderhawk v6b`, конфиг ×2)

- **Асимптотический потолок скорости:** `linearBaseSpeed + (π/2) × (maxSpeedFromEngines × 0.638) = 6.0 + 24.05 =` **`30.05` бл/с (`108.2` км/ч)** — выше разогнаться невозможно при любом числе двигателей из-за функции `atan`.
- **Ограничение 4 баллонов (`2 500 000` кг):** на 4 баллонах помещается максимум **2 двигателя** (`2 497 685` кг, запас `+2 315` кг); при **3+ двигателях** (`2 500 885` кг) нужен **5-й баллон** (лимит `3 125 000` кг).
- **`engineBoost` (`engineBoostOffset = 2.5`, `engineBoost = 0.2`):** включается только от `3+` двигателей при `heat = 100%` и от `4+` двигателей при `heat = 80%` (`3 × 0.8 = 2.4 < 2.5`).
- **Расход топлива:** при `engineFuelSaving = false` и `engineFuelMultiplier = 2.0` каждый двигатель расходует `1 / 3200 = 0.0003125` угля/тик (`0.375` угля/мин = `22.5` угля/час).

| Двиг. (`N`) | Мин. баллонов (запас) | `v_max` (`heat=80%`) | `v_max` (`heat=100%`) | Разгон до 90% (`80%`/`100%`) | Поворот (`80%`/`100%`, `360°`) | Расход угля (/тик · /мин · /ч) |
|---:|---|---|---|---|---|---|
| **1** | 4 (`+5 515` кг) | `21.81` бл/с (`78.5` км/ч) | `23.23` бл/с (`83.6` км/ч) | `5.2` с / `5.0` с | `17.2` / `17.9°/с` (`20.9` с) | `0.000313` · `0.38` · `22.5` |
| **2** | 4 (`+2 315` кг) | `25.61` бл/с (`92.2` км/ч) | `26.46` бл/с (`95.3` км/ч) | `4.6` с / `4.4` с | `20.1` / `21.5°/с` (`17.9` с) | `0.000625` · `0.75` · `45.0` |
| **3** | **5** (`+623 615` кг) | `27.04` бл/с (`97.3` км/ч) | `28.18` бл/с (`101.5` км/ч) | `4.2` с / `4.0` с | `22.9` / `25.1°/с` (`15.7` с) | `0.000938` · `1.13` · `67.5` |
| **4** | **5** (`+620 415` кг) | `28.56` бл/с (`102.8` км/ч) | `29.41` бл/с (`105.9` км/ч) | `3.9` с / `3.6` с | `25.8` / `28.6°/с` (`14.0` с) | `0.001250` · `1.50` · `90.0` |
| **6** | **5** (`+614 015` кг) | `29.72` бл/с (`107.0` км/ч) | `29.89` бл/с (`107.6` км/ч) | `3.5` с / `3.4` с | `31.5` / `35.8°/с` (`11.4` с) | `0.001875` · `2.25` · `135.0` |
| **8** | **5** (`+607 615` кг) | `29.92` бл/с (`107.7` км/ч) | `29.98` бл/с (`107.9` км/ч) | `3.4` с / `3.4` с | `37.2` / `43.0°/с` (`9.7` с) | `0.002500` · `3.00` · `180.0` |

**Рекомендация по числу двигателей:**
- **На 4 баллонах:** оптимум **1 двигатель** (`21.81` бл/с = `78.5` км/ч, запас `+5 515` кг) или **2 двигателя** (`25.61` бл/с = `92.2` км/ч, быстрее поворот `20.1°/с`, но запас всего `+2 315` кг — лучше добавить 5-й баллон).
- **С 5 баллонами:** оптимум **3–4 двигателя** (`27.0–28.6` бл/с = `97–103` км/ч, `90–95%` от потолка `30.05` бл/с, разворот за `14–16` с).
- **6–8 двигателей:** ставить ради скорости невыгодно (прирост с 4 до 8 всего `+1.36` бл/с при удвоении расхода угля до `180` шт/ч); имеют смысл только ради максимально быстрого разворота (`31.5–37.2°/с`).

### 11.4. Проверка на сервере (`tools/server-smoke-eureka-2x.log` и `tools/server-smoke-eureka-tuned.log`)

- **Автоподхват для новых миров:** после удаления `world/serverconfig/valkyrienskies/vs_eureka.toml` Forge автоматически скопировал файл из `defaultconfigs/valkyrienskies/vs_eureka.toml`, а `EurekaConfig.SERVER` загрузил `massPerBalloon = 625000`, `speedMassScale = 1`, `linearBaseSpeed = 6`, `maxSpeedFromEngines = 24`, `enginePowerLinear = 80000000`, `linearMassScaling = 0.00003`, `turnSpeed = 4`, `turnAcceleration = 12` (`0` ошибок KubeJS).
- **Сборка `v6b` + 1 штурвал + 1 двигатель + 4 белых баллона:** `blocks = 857`, `mass = 2 493 485` кг, `balloons = 4`, `helms = 1`, чистый запас подъёма `+6 515` кг (`balloonFactor = 1.0`). Живой полёт подтверждён владельцем в игре (`Assemble` + пилотирование + взлёт работают). После добавления боковых входов (`+6` блоков, `~+2 310` кг) и `6` декоративных сопел (`+26` блоков, `-3 700` кг за счёт замены `2× thermal:lead_block` на лёгкие сопловые блоки) полная масса с базовым комплектом составляет `~2 493 095` кг и укладывается в `2 500 000` кг на `4` баллонах (запас `~+6 905` кг).

---

## 12. Входы на борт (`v6b` / `thunderhawk_wreck`)

В `tools/thunderhawk/build_thunderhawk_v6.py` (`add_side_entrances_v6b`) на левом и правом бортах на уровне десантного отсека (`Z = 9` в локальных координатах структуры) добавлены симметричные входные узлы. Габариты структуры (`21×10×25`), якорь `origin = (310, 63, 228)`, центр `(320, 63, 240)` и защитный bbox (`309..331, 62..74, 227..253`) не изменились.

| Борт | Локальные `(X, Y, Z)` | Мировые `(X, Y, Z)` при `baseY=63` | Блок и ориентация | Назначение |
|---|---|---|---|---|
| **Левый (запад)** | `(5, 0, 9)` | `(315, 63, 237)` | `minecraft:ladder[facing=west]` | Подъём с грунта (`Y=63`) на подножку |
| Левый (запад) | `(6, 0, 9)` | `(316, 63, 237)` | `chisel:plates/iron_block` | Внешняя подножка-площадка перед дверью |
| Левый (запад) | `(7, 0, 9)` | `(317, 63, 237)` | `alexscaves:scrap_metal_plate` | Металлический порог под дверью |
| Левый (запад) | `(7, 1..2, 9)` | `(317, 64..65, 237)` | `minecraft:iron_door[facing=east,half=lower/upper,hinge=right]` | Железная дверь в десантный отсек |
| Левый (запад) | `(6, 2, 8)` / `(8, 2, 8)` | `(316, 65, 236)` / `(318, 65, 236)` | `minecraft:dark_oak_button[face=wall,facing=west/east]` | Кнопки открытия снаружи и изнутри |
| **Правый (восток)** | `(15, 0, 9)` | `(325, 63, 237)` | `minecraft:ladder[facing=east]` | Подъём с грунта (`Y=63`) на подножку |
| Правый (восток) | `(14, 0, 9)` | `(324, 63, 237)` | `chisel:plates/iron_block` | Внешняя подножка-площадка перед дверью |
| Правый (восток) | `(13, 0, 9)` | `(323, 63, 237)` | `alexscaves:scrap_metal_plate` | Металлический порог под дверью |
| Правый (восток) | `(13, 1..2, 9)` | `(323, 64..65, 237)` | `minecraft:iron_door[facing=west,half=lower/upper,hinge=left]` | Железная дверь в десантный отсек |
| Правый (восток) | `(14, 2, 8)` / `(12, 2, 8)` | `(324, 65, 236)` / `(322, 65, 236)` | `minecraft:dark_oak_button[face=wall,facing=east/west]` | Кнопки открытия снаружи и изнутри |

### Особенности конструкции и защиты

- **Свободный проход:** спонсонные `end_rod` в `(6, 2, 9)` / `(14, 2, 9)` и передняя пара скамеек `dark_oak_stairs` в `(8, 1, 9)` / `(12, 1, 9)` убраны — коридор высотой `2` блока (`y = 1..2`) от обеих дверей в десантный отсек полностью свободен; сундуки (`Z=10`, `Z=13`), бочки (`Z=8`) и табличка (`Z=7`) не затронуты.
- **Почему `iron_door` + `dark_oak_button`:** сохраняется чистый стальной стиль без деревянных полотен и без `securitycraft:*` (который находится в `#vs_eureka:assemble_blacklist`). Кнопки стоят на токопроводящем блоке стены `alexscaves:scrap_metal` (`Z=8`, подтверждено `isRedstoneConductor = true`), открывают дверь ПКМ и автоматически закрывают её, не пуская мобов внутрь.
- **Защита обломков ([thunderhawk_protect.js](../pack/kubejs/server_scripts/thunderhawk_protect.js)):** `minecraft:iron_door` и `minecraft:dark_oak_button` добавлены в `PROTECTED_HULL_IDS` (их нельзя сломать киркой, но `BlockEvents.rightClicked` не блокируется — двери свободно открываются кнопками). `minecraft:ladder` намеренно **не** добавлен в `PROTECTED_HULL_IDS`, поэтому лестницы можно свободно ломать и переставлять.
- **Проверка (`tools/server-smoke-thunderhawk-doors.log`):** `100%` BFS-связность и валидация опор в `build_thunderhawk_v6.py` (`858` блоков), `kovcheg_ship respawn` (`respawn=true`), `kovcheg_ship info` (`chest1=6`, `chest2=7`), `kovcheg_ship_protect_test` **`PASS checks=42/42`** (включая наличие всех `18` блоков левого/правого входов, проводимость опоры под кнопкой, защиту дверей/кнопок и разрешение ломать лестницы на земле и на собранном корабле VS2), `0` ошибок KubeJS.

---

## 13. Сопла и пламя в полёте (`v6b` + `thunderhawk_thruster_fx.js`)

В `tools/thunderhawk/build_thunderhawk_v6.py` (`add_thruster_nozzles_v6b`) на крыльевых гондолах и в хвостовой части оформлены **6 декоративных тёмно-стальных реактивных сопел-раструбов** (габариты `21×10×25` и защитный bbox `309..331, 62..74, 227..253` не изменились, общее число блоков — `884`).

| Сопло | Ядро (локальные `X, Y, Z`) | Ядро в мире (`baseY=63`) | Оформление раструба |
|---|---|---|---|
| **Левое главное (гондола)** | `(5, 3, 19)` | `(315, 66, 247)` | Ядро `alexscaves:radon_lamp_light_blue`, воздух `(5, 3, 20)`, кольцо `chisel:vents/iron_block` + `alexscaves:scrap_metal`, козырьки `iron_trapdoor` и рёбра `iron_bars` на `Z=20` |
| **Правое главное (гондола)** | `(15, 3, 19)` | `(325, 66, 247)` | Симметрично левому |
| **Левое нижнее (под килем)** | `(8, 2, 20)` | `(318, 65, 248)` | Ядро `alexscaves:radon_lamp_light_blue`, воздух `(8, 2, 21)`, створки `iron_trapdoor` и ребро `iron_bars` на `Z=21` |
| **Правое нижнее (под килем)** | `(12, 2, 20)` | `(322, 65, 248)` | Симметрично левому |
| **Левое верхнее (разгонное у киля)** | `(9, 6, 19)` | `(319, 69, 247)` | Ядро `alexscaves:radon_lamp_light_blue`, воздух `(9, 6, 20)`, кожух `chisel:vents/iron_block`, козырёк `iron_trapdoor`, ребро `iron_bars` |
| **Правое верхнее (разгонное у киля)** | `(11, 6, 19)` | `(321, 69, 247)` | Симметрично левому |

Блок `alexscaves:radon_lamp_light_blue` добавлен в `PROTECTED_HULL_IDS` ([thunderhawk_protect.js](../pack/kubejs/server_scripts/thunderhawk_protect.js)).

### Как работают частицы пламени ([thunderhawk_thruster_fx.js](../pack/kubejs/server_scripts/thunderhawk_thruster_fx.js))

1. **Только наш корабль:** на `ServerEvents.tick` (раз в `2` тика) скрипт берёт `kovcheg_thunderhawk_ship_id` из `server.persistentData` и ищет только этот корабль через `server.getShipObjectWorld().getLoadedShips().getById(...)`.
2. **Кэш сопел в ship-space:** при первой привязке `shipId` сканирует `ship.getShipAABB()`, находит все ядра `alexscaves:radon_lamp_light_blue` с `minecraft:air` на `z + 1` (выходной срез `z + 1.08`) и кэширует их локальные координаты (отличая главные гондолы по боковому `chisel:vents/iron_block`).
3. **Порог скорости и преобразование VS2:** читает `ship.getVelocity()`. При скорости **`> 1.0` бл/с** переводит позиции сопел в мировые координаты через `ship.getTransform().getShipToWorld().transformPosition(...)`, а локальный вектор тяги назад `(0, 0, +1)` — через `transformDirectionNoScalingFromShipToWorld(...)`.
4. **Пакет частиц без спама:**
   - В полёте (`> 1.0` бл/с): раз в `2` тика спавнит суммарно `16–20` частиц (`minecraft:soul_fire_flame`, `minecraft:flame`, `minecraft:large_smoke`, и на каждом 4-м тике `minecraft:campfire_cosy_smoke`) с небольшим разбросом и скоростью выброса, пропорциональной скорости корабля.
   - На стоянке (`<= 1.0` бл/с, не статичный корабль): раз в `10` тиков по `1` лёгкому дымку `campfire_cosy_smoke` вверх из двух главных сопел; при `0` игроков онлайн частицы не отправляются.

### Проверка (`tools/server-smoke-thunderhawk-thrusters.log`)

- `build_thunderhawk_v6.py`: `884` блока, `100%` BFS-связность и опоры декора, `Pure steel check PASSED`, `No valuable resource blocks check PASSED`.
- Серверный smoke-тест (`Forge 47.4.0`, `15/15` KubeJS server scripts loaded with `0` errors):
  - `kovcheg_ship respawn` → `respawn=true`, `kovcheg_ship info` → `chest1=6`, `chest2=7`.
  - `kovcheg_ship_protect_test` → **`PASS checks=42/42`**.
  - `kovcheg_ship_thruster_test` → **`PASS checks=13/13 emitted_idle=0 emitted_flight2=2 emitted_flight4=3`** (проверены все `6` сопел в мире, сборка тестового корабля через `ShipAssembler`, чтение `ship.getVelocity()`, `shipToWorld.transformPosition`, подавление на `speed=0` и спавн пламени/дыма при симулированной скорости `15.0` бл/с). Живая визуальная проверка шлейфа в клиенте во время пилотирования выполняется в игре.

> [!NOTE]
> **Облегчение `thermal:lead_block` (`BH-29`, `2026-12-19`):** в [kovcheg_lead.json](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/kubejs/data/kovcheg/vs_mass/kovcheg_lead.json) масса `thermal:lead_block` снижена с `11 350` до `1 500` кг (подтверждено в VS2: `mass = 1500.0`). Общая масса Thunderhawk `v6b` с узлами снизилась с `2 492 945` до **`~976 045` кг**, а запас подъёма на `4` баллонах вырос до **`+1 523 955` кг**.
