# Клиентская визуальная атмосфера («Ковчег в карантине», `side = "client"`)

**Дата:** `2026-12-18`  
**Итоговый стек клиента:** `Embeddium 0.3.31` + `Oculus 1.8.0` + `Complementary Reimagined r5.10.1` + `True Darkness Biomes 1.0.2` + `RyoamicLights 0.2.3` + `AmbientSounds 6.4.0` + `Sound Physics Remastered 1.5.1` + `Presence Footsteps 1.0.0` + **3 новых лёгких визуальных мода**.

---

## 1. Добавленные моды (`+3`, суммарно `160 КБ`, `0` зависимостей)

| Мод | Версия / Файл | Modrinth ID | Размер | Сторона | Что даёт | Миксины / совместимость |
|---|---|---|---:|:---:|---|---|
| **Falling Leaves (NeoForge/Forge)** | `1.20.1-2.1.2` (`fallingleaves-1.20.1-2.1.2.jar`) | `2JAUNCL4` | `121 КБ` | `client` | Падающие листья, хвоя и лепестки сакуры с лёгким ветром (в т.ч. поддержка модовых деревьев) | Только `LeafTickMixin` / `ParticleEngineAccessor` / `ParticleManagerMixin` — **не трогает** `LevelRenderer`/`GameRenderer` (безопасно с *Oculus* + *Embeddium*) |
| **Ambient Environment** | `11.0.0.1` (`AmbientEnvironment-forge-1.20.1-11.0.0.1.jar`) | `DyTvM1dv` | `7 КБ` | `client` | Плавный биомный шум для цвета травы, листвы и воды | Только `BiomeColorsAccessor` — нулевой конфликт с шейдерами |
| **Cave Dust** | `2.0.4` (`cavedust-2.0.4-1.20.1-forge.jar`) | `jawg7zT1` | `32 КБ` | `client` | Лёгкие пылинки/споры в глубоких пещерах (усиливает атмосферу *Alex's Caves* и *True Darkness*) | Только `ClientWorldAccessor` — минимальная нагрузка |

> [!NOTE]
> У всех 3 модов в `META-INF/mods.toml` не выставлен `clientSideOnly=true`, поэтому в `.pw.toml` явно задано **`side = "client"`**. `server/build_server.py` полностью исключает их с выделенного сервера (`72` серверных мода не затронуты).

---

## 2. Настройки и производительность

- **Falling Leaves:** настраивается клиентом в `config/fallingleaves-client.toml` (генерируется при первом запуске игры): можно регулировать частоту спавна (`leafSpawnRate`), радиус вокруг игрока, ветер и списки листвы/хвои/снега.
- **Complementary Reimagined `r5.10.1`:** колыхание листвы, травы, воды, туман и объёмные облака уже работают из шейдера [ComplementaryReimagined_r5.10.1.zip.txt](../pack/shaderpacks/ComplementaryReimagined_r5.10.1.zip.txt), поэтому тяжёлые моды на листву и облака не требуются.
- **Полёты на `Thunderhawk v6b` (`21.8–30.0` бл/с):** все 3 мода спавнят лёгкие ванильные/клиентские частицы только в малом радиусе вокруг камеры и почти не нагружают CPU/GPU при полёте.

---

## 3. Опциональные моды (НЕ ставились — на выбор владельца)

По условию, если по моду есть сомнения по риску с шейдерами/FPS, даются 2 варианта с рекомендацией без автоматической установки:

1. **Расширенные частицы мира (вода, факелы, удары, искры):**
   - *Вариант 1 (Рекомендуемый):* **Subtle Effects** (`1.15.3`, `3.6 МБ`, использует уже установленный `Fzzy Config`). Богатые настройки, можно отключить дубли листвы/пыли.
   - *Вариант 2:* **Visuality: Reforged** (`2.2.0`, `222 КБ`). Легче, но по отзывам чаще даёт конфликты рендера частиц с `Oculus + Embeddium`.
2. **Расширение шейдера *Complementary Reimagined*:**
   - *Вариант 1 (Рекомендуемый при запасе FPS):* **Euphoria Patches** (`1.11.7-r5.10.1-forge`, `4.0 МБ`) — доп. эффекты *Complementary* (полярные сияния, улучшенная атмосфера).
   - *Вариант 2:* оставить чистый **Complementary Reimagined `r5.10.1`** (выше FPS).
3. **Почему не брали:** `Particle Rain` / `Better Clouds` (тяжёлые, дублируют шейдер), `Particular Reforged` (риск с шейдерной водой).

---

## 4. Что проверено

- `pack/index.toml` (`316` файлов, `90` модов), `tools/sync_instance.py` (`89/89` клиентских JAR-ов с проверкой `sha512`), `server/build_server.py --clean-mods` (`72` серверных мода, `18` клиентских исключено).
- Серверный smoke-тест ([tools/server-smoke-visual-mods.log](../tools/server-smoke-visual-mods.log)): `Done`, `*20.0` TPS, `0` ошибок (подтверждено, что сервер не затронут).
- **Требуется живая проверка в клиенте:** визуальная картинка и FPS с *Falling Leaves + Ambient Environment + Cave Dust + Oculus + Complementary Reimagined* в игре.
