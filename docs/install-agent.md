# Инструкция по развёртыванию для агентов («Ковчег в карантине», `0.7.0-stage8`)

Самодостаточная пошаговая инструкция для настройки **ПК-хоста** и **клиентских ПК обоих игроков** (оффлайн-режим, Radmin VPN). Все команды приведены в одну строку для PowerShell.

---

## Сводная карточка параметров

| Параметр | Значение |
| :--- | :--- |
| **Платформа** | Minecraft `1.20.1`, Forge `47.4.0`, Java `17` (Adoptium Temurin) |
| **Версия пака** | `0.7.0-stage8` (`78` клиентских модов + шейдерпак, `64` серверных мода) |
| **GitHub-репозиторий** | `https://github.com/BuMshkaFredi/Modpack.git` (ветка `main`) |
| **Packwiz raw URL** | `https://raw.githubusercontent.com/BuMshkaFredi/Modpack/main/pack/pack.toml` *(работает после `git push` в `main`)* |
| **Адрес сервера (Radmin VPN)** | `26.161.151.180:25565` |
| **Режим сервера** | `online-mode=false`, `white-list=true`, `enforce-whitelist=true`, `max-players=2`, `difficulty=hard`, `allow-flight=true` |
| **Сложность *Sculk Horde*** | `difficulty_mode = "HARD"` |
| **Игроки** | `ViteokGGG` (offline UUID `b1e984b4-2883-31e1-95c1-74d7a67cb574`) и `<НИК_ГЛЕБА>` |

### Официальные ссылки для скачивания
- **Java 17 (Eclipse Adoptium Temurin):** https://adoptium.net/temurin/releases/?version=17
- **Prism Launcher:** https://prismlauncher.org/download/
- **Forge `1.20.1-47.4.0` Installer:** https://maven.minecraftforge.net/net/minecraftforge/forge/1.20.1-47.4.0/forge-1.20.1-47.4.0-installer.jar
- **`packwiz-installer-bootstrap.jar` (`v0.0.3`):** https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar *(SHA256: `a8fbb24dc604278e97f4688e82d3d91a318b98efc08d5dbfcbcbcab6443d116c`)*
- **Python 3.11+ (для сборки сервера на хосте):** https://www.python.org/downloads/
- **Radmin VPN:** https://www.radmin-vpn.com/

---

## Часть A. ПК-хост (`26.161.151.180`, 16 ГБ RAM, Ryzen 5 5600H, headless)

> [!IMPORTANT]
> На ПК-хосте клиент Minecraft **не запускается** — оба игрока подключаются с других компьютеров.

### Шаг A1. Проверка Java 17 и Radmin VPN
1. Убедитесь, что установлена **Java 17** (в текущем workspace она уже лежит в `tools/temurin-17/jdk-17.0.21.1+2/bin/java.exe`; при установке на чистый ПК поставьте Temurin 17):

```powershell
.\tools\temurin-17\jdk-17.0.21.1+2\bin\java.exe -version
```

*(Если используете системную Java 17, проверьте `java -version` — версия должна начинаться с `17.`.)*
2. Запустите **Radmin VPN** на ПК-хосте, убедитесь, что сеть активна и ваш Radmin IP равен **`26.161.151.180`**.

### Шаг A2. Получение / обновление репозитория
Если репозиторий ещё не клонирован:

```powershell
git clone https://github.com/BuMshkaFredi/Modpack.git
```

Если репозиторий уже есть — перейдите в папку и обновите ветку `main`:

```powershell
git pull origin main
```

### Шаг A3. Установка ядра Forge `1.20.1-47.4.0` (один раз на новую папку)
Если в целевой папке сервера (например `tools\stage8-server`) ещё нет `libraries\net\minecraftforge\forge\1.20.1-47.4.0\win_args.txt`:
1. Скачайте `forge-1.20.1-47.4.0-installer.jar` в целевую папку сервера.
2. Запустите установку серверного ядра через Java 17:

```powershell
java -jar forge-1.20.1-47.4.0-installer.jar --installServer
```

*(В текущем workspace библиотека уже скопирована в `tools/stage8-server/libraries`.)*

### Шаг A4. Сборка и обновление сервера из `pack/`
Сборка сервера (с кэшем модов из локального Prism-инстанса, если есть):

```powershell
python server/build_server.py --target tools/stage8-server --cache-dir tools/PrismLauncher/instances/Kovcheg-Quarantine-slice/.minecraft/mods
```

При установке на чистый ПК без локального кэша (скачает `64` серверных мода напрямую):

```powershell
python server/build_server.py --target tools/stage8-server
```

При обновлении существующего сервера после `git pull` добавьте `--clean-mods` (удалит устаревшие `.jar`, не перезаписывая `server.properties`, `user_jvm_args.txt` и `whitelist.json`):

```powershell
python server/build_server.py --target tools/stage8-server --clean-mods
```

### Шаг A5. Windows Firewall и питание (выполняется вручную)
> [!WARNING]
> **Безопасность `online-mode=false`:** НЕ пробрасывайте порт `25565` на роутере в публичный интернет. Доступ к серверу должен быть только через **Radmin VPN** (и LAN) со включённым `white-list=true`.

1. Откройте PowerShell **от имени администратора** на ПК-хосте и разрешите входящий TCP-порт `25565` в Windows Firewall:

```powershell
New-NetFirewallRule -DisplayName "Minecraft Forge 25565" -Direction Inbound -Protocol TCP -LocalPort 25565 -Action Allow
```

2. В **Параметры Windows → Питание и спящий режим** отключите переход ПК-хоста в сон и гибернацию при работе от сети.

### Шаг A6. Запуск сервера и добавление игроков в Whitelist
1. Перейдите в папку сервера (`tools\stage8-server`) и запустите [server/run.bat](../server/run.bat):

```powershell
.\run.bat
```

2. В [server/whitelist.json](../server/whitelist.json) уже прописан владелец `ViteokGGG` (offline UUID `b1e984b4-2883-31e1-95c1-74d7a67cb574`). Добавьте ник Глеба прямо в консоль запущенного сервера:

```text
whitelist add <НИК_ГЛЕБА>
```

3. При необходимости выдайте права администратора владельцу и проверьте список:

```text
op ViteokGGG
```

```text
whitelist list
```

*(Если нужно вычислить offline v3 UUID заранее для ручной правки `whitelist.json`, используйте: `python -c "import hashlib, uuid; b=bytearray(hashlib.md5(b'OfflinePlayer:<НИК_ГЛЕБА>').digest()); b[6]=(b[6]&0x0f)|0x30; b[8]=(b[8]&0x3f)|0x80; print(uuid.UUID(bytes=bytes(b)))"`.)*

### Шаг A7. Критерии успешного старта сервера
В консоли / `logs/latest.log` должны присутствовать:
- `SERVER IS RUNNING IN OFFLINE/INSECURE MODE!` (подтверждение `online-mode=false`).
- `Done (...)! For help, type "help"` без крашей и без `NoClassDefFoundError`.
- KubeJS: `0` ошибок в `logs/kubejs/startup.log` и `logs/kubejs/server.log`, `0 failed recipes`.
- FTB Quests: `Loaded 2 chapter groups, 7 chapters, 118 quests, 0 reward tables`.
- `whitelist list` выводит `ViteokGGG` и `<НИК_ГЛЕБА>`; `list` показывает `max of 2 players`.
- `/spark tps` держится на `20.0`.

---

## Часть B. ПК игроков (два ПК: `ViteokGGG` и Глеб)

Подробная пользовательская версия также есть в [docs/gleb-install.md](gleb-install.md), а шаблоны инстанса — в [dist/](../dist/README.md).

### Шаг B1. Сеть Radmin VPN
1. Установите **Radmin VPN** (https://www.radmin-vpn.com/).
2. Нажмите **Присоединиться к сети** и подключитесь к сети, созданной владельцем на ПК-хосте (`26.161.151.180`).

### Шаг B2. Java 17 и лаунчер с оффлайн-аккаунтом
1. Установите **Java 17 (Temurin 64-bit)**.
2. Установите **Prism Launcher** (https://prismlauncher.org/download/).
3. Создайте **оффлайн-аккаунт** без пароля с точным ником (`ViteokGGG` на ПК владельца, `<НИК_ГЛЕБА>` на ПК Глеба).
   - *Важно:* официальный Prism Launcher блокирует кнопку *Add Offline*, если в списке нет хотя бы одного Microsoft-аккаунта. Если лицензионного аккаунта нет вообще, используйте совместимый форк/сборку Prism/MultiMC с разблокированным оффлайн-входом — структура инстанса и `Pre-launch command` полностью совпадают.

### Шаг B3. Создание инстанса `1.20.1 + Forge 47.4.0`
1. **Добавить инстанс** → **Свой** (*Custom*) → Название: `Kovcheg v Karantine`, Minecraft: **`1.20.1`**, Мод-лоадер: **Forge `47.4.0`** (профиль также есть в [dist/mmc-pack.json](../dist/mmc-pack.json)).
2. Откройте **Редактировать → Настройки**:
   - **Java:** выберите установленную **Java 17**.
   - **Память:** включите **Переопределить**, Минимум `4096 MiB`, Максимум `8192 MiB` (минимум `6144 MiB` при 16 ГБ RAM).

### Шаг B4. Настройка Packwiz-автообновления
1. Откройте папку `.minecraft` инстанса (**Открыть папку .minecraft**) и скачайте туда `packwiz-installer-bootstrap.jar` `v0.0.3` (либо используйте [dist/install-bootstrap.ps1](../dist/install-bootstrap.ps1)):

```powershell
Invoke-WebRequest -Uri "https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar" -OutFile ".\packwiz-installer-bootstrap.jar"
```

2. В **Редактировать → Настройки → Пользовательские команды** включите **Переопределить** и вставьте в **Команда перед запуском** (*Pre-launch command*) одну строку (эталон — [dist/instance.cfg.template](../dist/instance.cfg.template)):

```text
"$INST_JAVA" -jar "$INST_MC_DIR/packwiz-installer-bootstrap.jar" https://raw.githubusercontent.com/BuMshkaFredi/Modpack/main/pack/pack.toml
```

### Шаг B5. Первый запуск и подключение к серверу
1. Нажмите **Играть** (*Launch*). Packwiz автоматически скачает **78** клиентских модов, шейдерпак `ComplementaryReimagined_r5.10.1.zip` + пресет `.zip.txt`, `config/`, `defaultconfigs/`, `kubejs/` и `tacz/zz_kovcheg_balance/` (`SimpleBackups` на клиент не ставится).
2. После запуска игры проверьте: в `.minecraft/mods/` ровно **78** `.jar`, в меню модов загружен Forge `47.4.0`.
3. Нажмите **Сетевая игра → Добавить сервер**:
   - **Адрес сервера:** **`26.161.151.180:25565`**
4. После входа обоих игроков создайте общую команду **FTB Teams** (`/ftbteams party create Kovcheg` → `/ftbteams party invite <НИК_ГЛЕБА>`), чтобы синхронизировать квесты и турели *TACZ Turrets*.

---

## Часть C. Запасной вариант (`.mrpack`)

Если `raw.githubusercontent.com` заблокирован у провайдера или репозиторий ещё не запушен в `main`:
1. На синхронизированном инстансе в Prism Launcher: ПКМ по инстансу → **Экспорт** → **Modrinth (`.mrpack`)** (включить `config/`, `defaultconfigs/`, `kubejs/`, `tacz/`, `shaderpacks/`; исключить `saves/`, `logs/`, `screenshots/`).
2. Передайте файл `.mrpack` на клиентские ПК → **Добавить инстанс → Импорт** → выберите `.mrpack` → **Играть**.

---

## Часть D. Типичные ошибки и их лечение

| Ошибка / Симптом | Причина | Решение |
| :--- | :--- | :--- |
| `You are not white-listed on this server` | Ник не добавлен в `whitelist.json` или неверный регистр | В консоли сервера выполнить `whitelist add <НИК>` и `whitelist reload` |
| `Connection timed out` / `getsockopt` | Закрыт порт `25565` в Firewall, не запущен Radmin VPN или сервер выключен | На хосте выполнить `New-NetFirewallRule` (Шаг A5), проверить Radmin VPN (`26.161.151.180`) и статус сервера |
| `Failed to verify username` / `Invalid session` | На сервере остался `online-mode=true` | Проверить `online-mode=false` в `server.properties` сервера и перезапустить его |
| Несовпадение модов / рецептов / ганпака TaCZ | Клиент и сервер собраны из разных коммитов | Перезапустить клиент (Packwiz обновится из `main`), на сервере сделать `git pull` и `build_server.py --clean-mods` |
| `Flying is not enabled on this server` | В `server.properties` стоит `allow-flight=false` | Убедиться, что в `server.properties` задано `allow-flight=true` (обязательно для *VS2*) |
| Краш сервера `NoClassDefFoundError: net/minecraft/client/...` | В серверной папке `mods/` оказался клиентский мод | Запустить `python server/build_server.py --target <папка_сервера> --clean-mods` |
| `404 Not Found` в окне Packwiz при запуске | Коммиты ещё не отправлены в `BuMshkaFredi/Modpack` (`main`) | Выполнить `git push -u origin main` (владелец) или использовать запасной `.mrpack` |
| Низкий FPS у игрока | Включён шейдерпак `Complementary Reimagined` | В игре: `Настройки → Настройки графики → Наборы шейдеров → Отключить` |

Дополнительно: [docs/stage8-server-pack.md](stage8-server-pack.md), [docs/gleb-install.md](gleb-install.md).
