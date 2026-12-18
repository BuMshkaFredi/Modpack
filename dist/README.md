# Клиентский пакет «Ковчег в карантине» (Packwiz + Prism Launcher)

Каталог содержит шаблоны для клиентского инстанса Prism Launcher:

- [mmc-pack.json](mmc-pack.json) — профиль компонентов (`Minecraft 1.20.1`, `Forge 47.4.0`, `LWJGL 3.3.1`).
- [instance.cfg.template](instance.cfg.template) — шаблон настроек памяти (`4–8 ГБ`) и `PreLaunchCommand` для автообновления через `packwiz-installer-bootstrap.jar`.
- [install-bootstrap.ps1](install-bootstrap.ps1) — одношаговый загрузчик `packwiz-installer-bootstrap.jar` (`v0.0.3`) с проверкой SHA256.

> [!IMPORTANT]
> Перед публикацией на GitHub замените плейсхолдер `https://raw.githubusercontent.com/<GITHUB_OWNER>/<GITHUB_REPO>/main/pack/pack.toml` в `instance.cfg.template` и [docs/gleb-install.md](../docs/gleb-install.md) на реальный URL вашего репозитория.

Подробная инструкция для игрока: [docs/gleb-install.md](../docs/gleb-install.md).
