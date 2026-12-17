# Packwiz-манифест «Ковчег в карантине» (`0.3.0-stage3-wip`)

- **Платформа:** Minecraft `1.20.1`, Forge `47.4.0`, Java 17 (Adoptium Temurin).
- **Состав пака:** **65 модов** (`63` серверных/общих + `2` строго клиентских: `Embeddium`, `Entity Culling`). Полный список и источники в [modlist.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/modlist.md).

## Быстрый локальный тест через Prism Launcher + Packwiz
1. Установите в Prism Launcher **Java 17** и создайте инстанс `MC 1.20.1 + Forge 47.4.0` (`-Xms4G -Xmx8G`).
2. Скачайте `packwiz-installer-bootstrap.jar` в папку `.minecraft` инстанса.
3. В корне папки `pack/` поднимите локальный HTTP-сервер: `python -m http.server 8080`
4. В настройках инстанса Prism Launcher -> **Custom Commands -> Pre-launch command** укажите:
   `java -jar packwiz-installer-bootstrap.jar http://localhost:8080/pack.toml`
   *(после публикации репозитория на GitHub замените URL на `https://raw.githubusercontent.com/<owner>/<repo>/main/pack/pack.toml`)*.
5. Запустите инстанс — `packwiz-installer` сам скачает все 65 `.jar` и синхронизирует `config/`, `defaultconfigs/`, `kubejs/` и `tacz/`.
6. Либо для локальной синхронизации без HTTP используйте `python tools/sync_instance.py`.
