# Отчёт о стресс-тесте вертикального среза `0.1.0-slice` (`2026-12-17`)

- **Дата проведения:** `2026-12-17`
- **Тестовый мир:** `Kovcheg-Test-Arena` (`Survival` + читы)
- **Сборка:** `0.1.0-slice` (`Minecraft 1.20.1`, `Forge 47.4.0`, `Java 17` Adoptium Temurin, 16 модов)
- **Участники:** владелец (Инженер) и Глеб (Боец)
- **Итоговый вердикт:** **GO** — переход к **Этапу 2** по [PLAN.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/PLAN.md)

---

## 1. Полная сводка ответов на 23 вопроса ([post-test-questions.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/post-test-questions.md))

| № | Вопрос | Статус | Зафиксированный ответ и вывод |
| :-: | :--- | :---: | :--- |
| 1 | Запуск игры и загрузка мира без крашей | **OK** | Игра и мир `Kovcheg-Test-Arena` загрузились без крашей |
| 2 | `/sculkhorde status` на старте | **OK** | Показывает `Horde State: UNACTIVATED` |
| 3 | Читаемость табличек и книги (кириллица) | **OK** | Таблички и книга «Инструкция» читаются, кириллица без кракозябр |
| 4 | Видимость блоков корабля (`VS2 + Eureka + Embeddium`) | **OK** | Все блоки корабля видны, конфликта рендера нет |
| 5 | Взлёт, разворот 360°, зависание, посадка | **OK** | Все манёвры работают корректно |
| 6 | Ходьба обоих игроков по палубе в движении | **OK** | Оба игрока ходят по палубе в движении и зависании, провалов нет |
| 7 | Ощущение полёта и управление | **OK** | Управление полётом адекватное |
| 8 | Стрельба TaCZ (прицел, отдача, звук, модель, перезарядка) | **OK** | Всё работает штатно |
| 9 | Регистрация урона по мобам (с земли и палубы) | **OK** | Урон по мобам засчитывается |
| 10 | Мобы Improved Mobs со стволами TaCZ | **OK** | Мобы **НЕ** спавнились со стволами TaCZ → `equipmentBlacklist` для Этапа 4 **не требуется** |
| 11 | Создание фракции Factions Proper до турелей | **Не тест.** | Не тестировалось (зафиксировано как непроверенный риск) |
| 12 | Дружественный огонь турелей по Глебу | **Не тест.** | Не тестировалось |
| 13 | Работа бортовых турелей в зависании и движении | **Не тест.** | Не тестировалось |
| 14 | Вердикт по турелям на корабле | **План Б** | Для Этапа 2 по умолчанию активирован **План Б**: турели только на крепости до живого теста на корабле; `Turret Simple` остаётся в паке |
| 15 | Пролом/заражение внешней стены крепости | **OK (см. §2)** | Скалк заразил внешнюю стену, но конструкция осталась целой (подтверждено инспекцией мира) |
| 16 | Активация очага Sculk Horde, распространение, рейд | **OK** | Очаг активирован, скалк расползся, рейд прошёл |
| 17 | Синтаксис команд `/sculkhorde 0.12.7` | **OK** | Синтаксис зафиксирован владельцем и сверен по байткоду `0.12.7` для `horde_director.js` (см. §3) |
| 18 | `/spark tps` в пиковой сцене | **OK** | **20 TPS**, фризов нет |
| 19 | Мобы-воры Improved Mobs у открытых сундуков | **OK** | Крали предметы из открытых сундуков — работает как задумано |
| 20 | Общее впечатление и фидбек по балансу | **Бриф** | (а) Оружие TaCZ нужно балансировать вместе со стоимостью крафта патронов; (б) нужен отдельный подбор баланса «заражение vs оборона» → вынесено в [stage2-balance-proposal.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-balance-proposal.md) |
| 21 | Вердикт Go / No-Go | **GO** | Переход к Этапу 2 |
| 22 | Краши за сессию | **OK** | Крашей за сессию не было |
| 23 | Производительность (FPS на корабле и в рейде) | **OK** | Производительность терпимая |

---

## 2. Фактический разбор заражения стены и крепости (Вопрос 15)

Для точной фиксации последствий заражения проверены сохранённые чанки мира `Kovcheg-Test-Arena` (`region/r.0.0.mca`, `region/r.-1.0.mca`) и данные Гравеминда (`data/sculkhorde_gravemind_memory.dat`) после завершения теста:

- **Южная слабая стена `(-3..3, 65..68, z=50)`:** зафиксировано `23× sculkhorde:infested_wood_mass`, `1× sculkhorde:infested_wood_fence_gate` и `4× minecraft:air`. Деревянные блоки конвертированы скалком на месте, конструкция стены в целом устояла (минимальная брешь 4 блока).
- **Внешние стены и периметр крепости `(-8..8, 65..69, 34..50)` и `(-12..12, 64..70, 32..60)`:**
  - Каменные кирпичи конвертированы в `72× sculkhorde:infested_stone_bricks` (`90` в расширенной зоне);
  - Булыжник — в `323× sculkhorde:infested_cobblestone`;
  - Дерево — в `84× sculkhorde:infested_wood_mass` (`160` в расширенной зоне);
  - По периметру также выросли `353× minecraft:sculk`, `229× sculkhorde:sculk_dura_matter`, `198× sculkhorde:sculk_arachnoid`, `12× minecraft:sculk_sensor`, `1× sculkhorde:sculk_node`.
- **Ядро крепости `(-4..4, 65..68, 38..46)`:** функциональные блоки (`refinedstorage:creative_controller`, `refinedstorage:crafting_grid`, `refinedstorage:disk_drive`, `minecraft:chest`, `minecraft:lantern`, `minecraft:stone_button`) **не были уничтожены**, но строительные блоки стен ядра (`deepslate_bricks`) конвертировались в `110× sculkhorde:infested_sturdy_mass`, поскольку датапак/тег `#sculkhorde:not_infestable` ещё не был подключён в `0.1.0-slice`.
- **Состояние памяти Гравеминда (`sculkhorde_gravemind_memory.dat`):** `hordeState = 1 (ACTIVE)`, `sculkAccumulatedMass = 85144`, `totalBlocksInfested = 77235`, `totalVictimsInfested = 1876`, `totalUnitDeaths = 942`, активны `2` узла (`node_entry0`, `node_entry1`).

**Вывод по политике D1:** *Sculk Horde* замещает твёрдые блоки заражёнными вариантами **без разрушения геометрии стены**. Это полностью подтверждает принятую гибридную политику: внешние стены намеренно остаются открытыми заражению для формирования «скалк-оползня», а блоки ядра крепости, ангара и корабля на Этапе 2 закрываются тегом `#sculkhorde:not_infestable`.

---

## 3. Верифицированный синтаксис команд `Sculk Horde 0.12.7` (Вопрос 17)

Проверено по тесту и сверено с классами команд `sculkhorde-1.20.1-0.12.7.jar` (`ModCommands.class`):

- **Основная ветка `/sculkhorde`:**
  - `/sculkhorde status` / `/sculkhorde statusall` / `/sculkhorde statistics` / `/sculkhorde playerstatus` / `/sculkhorde nodestatus`
  - `/sculkhorde mass <add|subtract|set> <amount>` и `/sculkhorde mass get`
  - `/sculkhorde gravemind state <advance|deadvance|get>`
  - `/sculkhorde config ...`
- **Админ/скриптовая ветка `/shd` (perm level 2, для `horde_director.js`):**
  - `/shd raid` и `/shd raid end`
  - `/shd node <list|deactivate_all|activate_most_idle_node|activate_all|move_most_inactive_node_to_me>` *(перенос узла к заданным координатам: `execute in minecraft:overworld positioned <x> <y> <z> run shd node move_most_inactive_node_to_me`)*
  - `/shd hitsquad attempt_hitsquad_event <targets>` *(работает при `Mature` и наличии ≥1 узла)*
  - `/shd summon_reinforcements`, `/shd infest_chunk <pos>`, `/shd infest_chunks ...`, `/shd clear_cursors`, `/shd reset`
- **Эффект приманки:** `sculkhorde:sculk_lure`.
- **Механика двухфазного пробуждения:** `Gravemind.calulateCurrentState()` переводит `HordeState` из `UNACTIVATED` в `ACTIVE` при достижении `gravemind_mass_goal_for_immature_stage` (`/sculkhorde gravemind state advance`), после чего `/sculkhorde gravemind state deadvance` и `/sculkhorde mass set 500` оставляют Орду активной на низкой стартовой массе (`Undeveloped`) для Фазы 1.

---

## 4. Решения и риски, переданные в Этап 2

1. **`equipmentBlacklist` для `tacz:*` не нужен** (Вопрос 10).
2. **Непроверенный риск — бортовые турели `Turret Simple` + `Factions Proper` (Вопросы 11–14):** мод `Turret Simple` остаётся в паке, но до отдельного живого теста на борту действует **План Б по умолчанию** — турели разрешены только на стационарной крепости (исключены из сборки корабля через `#vs_eureka:assemble_blacklist`).
3. **Открытые вопросы баланса (Вопрос 20):** экономика стволов/патронов TaCZ и баланс «заражение vs оборона» не финализируются без выбора владельца и вынесены в [stage2-balance-proposal.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-balance-proposal.md).
