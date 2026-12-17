# Список модов сборки «Ковчег в карантине» (`0.1.0-slice`)

**Платформа:** Minecraft `1.20.1`, Forge `47.3.0`, Java `17` (Adoptium Temurin).  
**Источник:** Modrinth API v2 (проверены `META-INF/mods.toml` всех 16 JAR). Ни один мод не потребовал замены — у всех есть актуальные официальные релизы под `1.20.1 Forge`.

## Состав вертикального среза (Этап 1, 16 JAR)

| # | Мод | Версия | Modrinth ID / slug | Сторона | Обязательные зависимости | Примечание |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Embeddium** | `0.3.31+mc1.20.1` | `sk9rgfiA` (`embeddium`) | `client` | — | Встроен `mixinextras-forge 0.3.5` |
| 2 | **spark** | `1.10.53-forge` | `l6YH9Als` (`spark`) | `both` | — | Профилирование `/spark tps` |
| 3 | **Just Enough Items (JEI)** | `15.75.0.244` | `u6dRKJwZ` (`jei`) | `both` | `MezzConfig` (`[0.6.10,1.0.0)`) | Просмотр рецептов |
| 4 | **MezzConfig** | `0.7.4` *(beta)* | `7tEfOcA7` (`mezzconfig`) | `both` | — | **Скрытая обязательная зависимость JEI** |
| 5 | **Valkyrien Skies 2** | `1.20.1-forge-2.4.11` | `V5ujR2yw` (`valkyrien-skies`) | `both` | `Kotlin for Forge` (`[47.2.0,)` Forge) | Встроены `Cloth Config 11.1.106` и `MixinExtras 0.4.1` |
| 6 | **Kotlin for Forge** | `4.13.0` | `ordsPcFz` (`kotlin-for-forge`) | `both` | — | Требуется для VS2 и Eureka! |
| 7 | **Architectury API** | `9.2.14+forge` | `lhGA9TYQ` (`architectury-api`) | `both` | — | Кросс-API (пригодится и для KubeJS на Этапе 4) |
| 8 | **Eureka! Ships!** | `1.20.1-forge-1.6.4` | `EO8aSHxh` (`eureka`) | `both` | `Valkyrien Skies` (`[2.4.10,)`), `Kotlin for Forge` | Корабли (руль, баллоны, палуба) |
| 9 | **Turret Simple** | `3.3` | `cviflnoO` (`turret-simple`) | `both` | `Factions Proper` (`[1.0.0,)`) | Блочные турели с поддержкой VS2; в 3.3 совместимы с движущимися кораблями |
| 10 | **Factions Proper** | `3.6` | `UGhe6FHC` (`factions-proper`) | `both` | — | **Скрытая обязательная зависимость Turret Simple** (прописана в `mods.toml`, но отсутствует в метаданных Modrinth) |
| 11 | **Sculk Horde** | `1.20.1-0.12.7` | `tBbdvEJc` (`sculk-horde`) | `both` | `GeckoLib` (`[4.7.1.2,)`) | Главная зараза (D1); конфиг: `config/sculkhorde_config.toml` |
| 12 | **GeckoLib 4** | `4.8.6` | `8BmcQJ2H` (`geckolib`) | `both` | — | Анимации для Sculk Horde |
| 13 | **Improved Mobs** | `1.20.1-1.13.7-forge` | `23MovWyi` (`improved-mobs`) | `both` | `TenshiLib` (`[1.20.1-1.7.2,)`) | Пролом стен и умный ИИ мобов |
| 14 | **TenshiLib** | `1.20.1-1.7.6` | `P2rffivS` (`tenshilib`) | `both` | — | Библиотека для Improved Mobs |
| 15 | **Refined Storage** | `1.12.4` | `KDvYkUg3` (`refined-storage`) | `both` | — | Склад крепости (D3) |
| 16 | **TaCZ (Timeless and Classics Zero)** | `1.2.0-hotfix2` | `SzzJttH8` (`timeless-and-classics-zero`) | `both` | — | Встроены `simplebedrockmodel`, `luaj`, `mixinextras 0.3.6` и стандартный ганпак (D5) |

---

## Выявленные зависимости, конфликты и риски

1. **Скрытая обязательная зависимость `Turret Simple` -> `Factions Proper`:** в метаданных Modrinth у `Turret Simple 3.3` зависимости пустые (`deps=[]`), однако в `META-INF/mods.toml` указан `modId="factions", mandatory=true`. Без `Factions Proper` игра падает на старте; при тесте в коопе нужно объединиться в одну фракцию, чтобы турели не стреляли по напарнику.
2. **Обязательная зависимость `JEI 15.75.0.244` -> `MezzConfig 0.7.4`:** свежие релизы JEI под 1.20.1 требуют отдельный мод `MezzConfig` (добавлен в манифест).
3. **Реальное имя конфига `Sculk Horde 0.12.7`:** в байткоде `ModConfig.class` конфиг регистрируется как `config/sculkhorde_config.toml` (а не `sculkhorde-common.toml`).
4. **Версия Java на машине разработки:** на системе установлен `JDK 25`, но для запуска Minecraft `1.20.1 Forge 47.3.0` (и *Valkyrien Skies 2* + *Mixin*) в Prism Launcher **строго требуется Java 17** (Adoptium Temurin).
5. **Риск `Turret Simple` на движущемся корабле VS2:** несмотря на поддержку VS2 начиная с версии `2.9+`, турель требует редстоун-сигнал и боеприпасы; если на тесте обнаружатся проблемы наведения в движении или несовместимость с коопом, План Б — турели только на крепости + ручные огневые точки / *VS: Tournament*.
6. **Риск `Embeddium 0.3.31` + `VS2 2.4.11`:** на некоторых конфигурациях старые/несовпадающие сборки делают блоки собранного корабля невидимыми — проверяется на первом взлёте в Блоке 1 чек-листа.
7. **Риск `Improved Mobs` + `TaCZ`:** по умолчанию мобы могут спавниться со случайными предметами; на Этапе 4 `tacz:*` вносится в `equipmentBlacklist` в `config/improvedmobs/common.toml`.
