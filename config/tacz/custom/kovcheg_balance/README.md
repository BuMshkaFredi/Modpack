# Оверлей-ганпак `zz_kovcheg_balance` (TaCZ `1.2.0-hotfix2`)

В TaCZ `1.2.0-hotfix2` дополнительные ганпаки загружаются из корневой папки `tacz/` инстанса (а не `config/tacz/custom/`).
Поэтому рабочий оверлей-ганпак размещён в [pack/tacz/zz_kovcheg_balance/](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/tacz/zz_kovcheg_balance/) (`zz_` гарантирует загрузку после `tacz_default_gun`):
- `data/tacz/recipes/gun/*.json` — 70 тировых рецептов стволов (T1–T4 по Варианту А1);
- `data/tacz/recipes/ammo/*.json` — 25 рецептов ручного дефицитного крафта патронов (9mm/12g на ванили, средние/тяжёлые калибры со свинцом и серой Thermal);
- `data/tacz/data/guns/*_data.json` — **пока не изменялись** (ожидают обзора владельцем таблицы [docs/stage2-balance-data.md](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/docs/stage2-balance-data.md)).
