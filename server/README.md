# Серверная сборка «Ковчег в карантине»

Единый источник модов, конфигов, скриптов KubeJS, квестов и ганпака TaCZ — каталог [pack/](../pack/).

## Сборка / обновление сервера

```powershell
python server/build_server.py --target tools/stage8-server --cache-dir tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/mods
```

При повторном обновлении существующего сервера добавьте `--clean-mods` (удалит устаревшие `.jar`), не используя `--overwrite-config`, чтобы сохранить `server.properties` и `user_jvm_args.txt`.

Подробная инструкция: [docs/stage8-server-pack.md](../docs/stage8-server-pack.md).
