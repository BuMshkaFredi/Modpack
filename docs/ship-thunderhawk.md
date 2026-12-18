# Квестовый корабль «Громовой ястреб» (*Thunderhawk* / борт «Ковчег-07»)

Аварийный тяжёлый штурмовик, который игроки находят по квесту Главы 2 FTB Quests ([02_fortress_and_airship.snbt](../pack/config/ftbquests/quests/chapters/02_fortress_and_airship.snbt)):
- **Квест 1 (`000000000000021c`):** *«Найти и зачистить обломки корабля»* — даёт координаты и наводку.
- **Квест 2 (`000000000000020e`):** *«Вместе: реставрация корабля VS2»* — штурвал `vs_eureka:oak_ship_helm`, двигатель `vs_eureka:engine`, `4× vs_eureka:white_balloon`.

---

## 1. Координаты и одноразовый спавн в мире

- **Центр корабля (Overworld):** **`X = +320, Z = +240`** (высота `baseY` определяется автоматически по медиане `MOTION_BLOCKING_NO_LEAVES`).
- **Якорь структуры (`origin`):** `X = 307, Y = baseY, Z = 224` (нос направлен на Север `-Z`, хвост на Юг `+Z`).
- **Скрипт спавна:** [thunderhawk_spawn.js](../pack/kubejs/server_scripts/thunderhawk_spawn.js) (`ServerEvents.loaded`, задержка `40` тиков):
  - Подгружает чанки, выравнивает площадку из `minecraft:coarse_dirt` (в `#vs_eureka:assemble_blacklist`, поэтому грунт не прилипнет к кораблю при сборке) и расчищает воздух.
  - Размещает `kovcheg:thunderhawk_wreck` командой `/place template`.
  - Ставит флаг `server.persistentData.kovcheg_thunderhawk_placed = true`, чтобы при последующих рестартах корабль не дублировался и не затирал постройки игроков.
- **Диагностика в консоли / игре (OP level 2):**

```text
/kovcheg_ship info
```

---

## 2. Габариты, внешний вид и схема зон

- **Габариты:** `27 × 12 × 32` блоков (`X × Y × Z`, длина `32` бл, размах крыльев `27` бл, высота `12` бл).
- **Число блоков:** `1792` блока (`35` состояний в палитре).
- **Материалы:** `deepslate_tiles`, `polished_deepslate`, `polished_blackstone_bricks`, `polished_blackstone`, `yellow_concrete`, `iron_block`, `copper_block`, `cyan/light_blue_stained_glass`, `iron_bars`, `anvil`, `grindstone`, `dispenser`, `blast_furnace`, `campfire`. **Ноль** блоков из `#vs_eureka:assemble_blacklist`, `securitycraft:*` и `tacz_turrets:*`.

### Силуэт сверху (`Z = 0..31`, нос сверху → хвост снизу)
```text
z= 0..1   ...........#####...........   Приоткрытая носовая рампа (вход пешком)
z= 2..7   .........#########.........   Клиновидный бронированный нос + курсовые стволы
z= 8..10  .....#################.....   Передние канард-крылья + бронекабина («козырёк»)
z=11..14  ......###############......   Бортовые спонсоны + горб верхней башни-орудия
z=15..22  ###########################   Основные крылья, 2 гондолы двигателей, пробоины и дым
z=23..26  ......###############......   Верхняя центральная турбина + машинное отделение
z=27..31  ........###########........   Хвостовые стабилизаторы и высокий вертикальный киль
```

### Интерьер и повреждения
1. **Носовая рампа и вход (`z = 0..7`):** пологий заход с земли в корпус.
2. **Кабина / мостик (`z = 7..10`, `y = 4..6`):** остеклённый козырёк, кресло пилота (`polished_blackstone_stairs`), приборы (`observer`, `redstone_lamp`, `lever`, `stone_button`).
3. **Верхняя башня-орудие (`z = 4..19`, `y = 7..10`):** «горб» над десантным отсеком со стволом над кабиной.
4. **Десантный отсек (`z = 8..19`, `x = 10..16`, `y = 1..4`):** проход высотой `4` блока, скамьи вдоль бортов, аварийные фонари.
5. **Машинное отделение (`z = 21..25`, `x = 10..16`, `y = 1..4`):** проём `3×3` из десантного отсека, реакторный блок (`copper_block`, `blast_furnace`, `shroomlight`, `chain`) и свободное место для установки `vs_eureka:engine`.
6. **Следы аварии:** рваная пробоина в левом борту (`z = 14..15`), вырванная панель на правом крыле (`x = 20..22, z = 17..19`), надломанная законцовка левого крыла, скол киля и **2 дымящихся костра** (`minecraft:campfire[lit=true]`).

---

## 3. Сундуки внутри корабля

1. **Сундук 1 — «Комплект реставрации» (`origin + (10, 1, 11)`):**
   - `1× vs_eureka:oak_ship_helm`
   - `1× vs_eureka:engine`
   - `4× vs_eureka:white_balloon`
   - `16× minecraft:coal`, `8× minecraft:iron_ingot`, `16× minecraft:deepslate_tiles`.
2. **Сундук 2 — «Аварийный БК и медпаёк» (`origin + (16, 1, 16)`):**
   - `32× tacz:ammo` (`tacz:9mm`), `24× tacz:ammo` (`tacz:45acp`), `16× tacz:ammo` (`tacz:12g`)
   - `2× kubejs:bio_medkit_t1`
   - `12× minecraft:cooked_beef`, `8× minecraft:torch`
   - `1× minecraft:written_book` (*«Аварийный журнал «Ковчег-07»»*).

---

## 4. Лимиты Eureka! / Valkyrien Skies 2

Проверено по `EurekaConfig$Server` (`eureka-1201-1.6.4.jar`):
- **`maxShipBlocks = 32768`** — корабль состоит из **`1792` блоков** (укладывается с 18-кратным запасом).
- **`massPerBalloon = 5000.0`**, **`linearMaxMass = 10000.0`**, **`maxSizeForTurnSpeedPenalty = 16.0`**.
  - Важно: `4× vs_eureka:white_balloon` из сундука/квеста поднимают до `20 000` условной массы, тогда как тяжёлый корпус из `1792` блоков дипслейта и чёрного камня значительно тяжелее. Чтобы взлететь на полном корпусе Thunderhawk, игроки либо **облегчают/разбирают часть тяжёлой брони** (и/или используют `oak_planks`/`wool`), либо **добавляют больше баллонов** (и при желании владелец может увеличить `massPerBalloon` или `maxShipBlocks` в `world/serverconfig/eureka-server.toml` или `defaultconfigs/eureka-server.toml`).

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
