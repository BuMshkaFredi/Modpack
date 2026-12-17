# Чек-лист вечернего стресс-теста (Этап 1 — вертикальный срез `0.1.0-slice`)

**Участники:** владелец (Инженер) + Глеб (Боец).  
**Цель (30–45 мин):** проверить на живом запуске самые рискованные связки сборки (`VS2 + Eureka + Embeddium`, `Turret Simple + Factions Proper + VS2`, `TaCZ`, `Sculk Horde + Improved Mobs`) до добавления контента и квестов.  
**Инструкция по запуску:** [launch-instruction.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/launch-instruction.md) (инстанс `Kovcheg-Quarantine-slice` уже преднастроен в `tools/PrismLauncher/`).

---

## Блок 0. Подготовка и чистый запуск
- [x] В Prism Launcher выбран профиль **Java 17** (Adoptium Temurin `17.0.21.1+2`, НЕ JDK 25), память **8 ГБ RAM** (`-Xms4G -Xmx8G`).
- [x] Создан инстанс **Minecraft `1.20.1` + Forge `47.4.0`** (`Kovcheg-Quarantine-slice`), скачаны все **16 модов** из `pack/` с проверкой SHA512/SHA256 и проверен headless-старт Forge.
- [x] В `.minecraft/config/` и `.minecraft/defaultconfigs/` уложен [sculkhorde_config.toml](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/config/sculkhorde_config.toml) (проверено на старте: `Horde State: UNACTIVATED`, `trigger_ancient_node_automatically = false`).
- [x] Пред-построен тестовый мир **`Kovcheg-Test-Arena`** (Survival + читы, `.minecraft/saves/Kovcheg-Test-Arena`) и проверен на чистом headless-сервере Forge (20.0 TPS, корабль собран, сундуки заполнены, крепость возведена).
- [ ] Войти в Microsoft-аккаунт в Prism Launcher, запустить `Kovcheg-Quarantine-slice`, открыть одиночную игру и загрузить мир **`Kovcheg-Test-Arena`** без крашей.
- [ ] В клиентском `logs/latest.log` нет критических ошибок миксинов (`Mixin` / `ValkyrienSkies` / `Embeddium`).

## Блок 1. Полёт корабля VS2 + Eureka! + Embeddium
- [ ] Подойти к причалу `(-16, 67, 0)` — готовый собранный 18-блочный корабль *Eureka!* (палуба, `vs_eureka:oak_ship_helm`, 4× `vs_eureka:white_balloon`, 2× `vs_eureka:floater`, `vs_eureka:engine`) уже на месте, все блоки видимы (нет конфликта *Embeddium 0.3.31* с чанк-рендерером *VS2*).
- [ ] Взять уголь из Сундука 2 `(18, 65, 0)` (при необходимости), сесть за штурвал (ПКМ), взлететь, набрать высоту, сделать разворот на 360°, зависнуть и сесть.
- [ ] Оба игрока могут ходить по палубе в движении и при зависании, не проваливаясь сквозь пол.
- [ ] Если тест на сервере: сервер не кикает за полёт (`allow-flight=true`).

## Блок 2. Стрельба из TaCZ
- [ ] На складе `(18, 65, -4)` уже стоит *Gun Smith Table* (`tacz:gun_smith_table`), а в Сундуке 1 `(18, 65, -2)` лежат `tacz:glock_17`, `tacz:hk_mp5a5`, `tacz:ak47`, патроны `tacz:9mm` / `tacz:762x39` и обвесы `tacz:attachment`.
- [ ] Проверить прицеливание (ПКМ), отдачу, перезарядку, звук выстрелов и отображение модели в руках у обоих игроков.
- [ ] Проверить регистрацию урона по ванильным мобам и мобам *Sculk Horde* (яйца призыва в Сундуке 6 `(14, 65, 0)`) с земли и с палубы корабля.
- [ ] Отметить, попадаются ли мобы *Improved Mobs* со стволами *TaCZ* (для фиксации в `equipmentBlacklist` на Этапе 4).

## Блок 3. Работа бортовых турелей Turret Simple (+ Factions Proper)
- [ ] **ДО установки турелей** создать общую фракцию через *Factions Proper* (`/f create Kovcheg`, `/f invite <ник_Глеба>`, `/f join Kovcheg`, `/f who`).
- [ ] Взять из Сундука 2 `(18, 65, 0)` 2 турели `turretmod:turret`, стрелы `minecraft:arrow` и рычаги/редстоун-блоки; поставить 2 турели на палубу корабля, подать редстоун-сигнал и загрузить стрелы.
- [ ] Убедиться, что турели **не стреляют по союзникам** во фракции.
- [ ] Заспавнить враждебных мобов на земле (из Сундука 6), зависнуть над ними, затем пролететь мимо на малой скорости: турели корректно поворачиваются, отслеживают цели и наносят урон **в зависании и в движении** без краша/десинка.
- [ ] **Критерий Плана Б:** если турели не стреляют в движении или вызывают краш/лаги на VS2 — фиксируем отказ от бортовых турелей *Turret Simple* (оставляем их только для крепости или переходим на *VS: Tournament* / ручную стрельбу с палубы).

## Блок 4. Штурм тестовой крепости заражёнными + диагностика TPS
- [ ] Проверить готовую крепость `(0, 65, 42)`: внешние стены (камень/булыжник + дерево) и защищённое ядро со складом *Refined Storage* (`creative_controller`, `crafting_grid`, `disk_drive` + диски `64k_storage_disk` в сундуке `(2, 65, 42)`).
- [ ] Заспавнить у южной слабой стены `(-3..3, 65..67, 50)` волну мобов *Improved Mobs* (ванильные яйца из Сундука 6 или `/improvedmobs difficulty set 50`): проверить, что мобы находят игроков и проламывают слабую деревянную стену.
- [ ] Проверить команды `/sculkhorde` (`status`, `gravemind state`, `mass add`, `nodestatus`, `config`) — зафиксировать точный синтаксис команд `0.12.7` для скрипта [horde_director.js](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/scripts/horde_director.js).
- [ ] Активировать тестовый очаг *Sculk Horde* на точке `(0, 65, 56)` (`sculkhorde:dev_node_spawner` или `/sculkhorde gravemind state advance` + `/sculkhorde mass add 5000`): проверить распространение скалка по внешним стенам, штурм волн и поведение тега `#sculkhorde:not_infestable`.
- [ ] В пиковой сцене (полёт корабля + стрельба TaCZ + турели + рейд заражённых) выполнить `/spark tps`: целевой показатель **19–20 TPS** без резких фризов.

## Блок 5. Итог Go / No-Go (заполнить после теста)

| Проверка | Статус (OK / Проблема) | Комментарий / Решение |
| :--- | :--- | :--- |
| Чистый запуск MC 1.20.1 + Forge 47.4.0 | | |
| Полёт VS2 + Eureka! + Embeddium | | |
| Стрельба TaCZ | | |
| Турели Turret Simple на корабле | | |
| Штурм крепости + команды `/sculkhorde` + `/spark tps` | | |
| Вердикт: переходим к Этапу 2? | | |
