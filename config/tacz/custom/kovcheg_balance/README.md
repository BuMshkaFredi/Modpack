# Оверлей-ганпак `zz_kovcheg_balance` (TaCZ `1.2.0-hotfix2`)

В TaCZ `1.2.0-hotfix2` дополнительные ганпаки загружаются из корневой папки `tacz/` инстанса (а не `config/tacz/custom/`).
Поэтому рабочий оверлей-ганпак размещён в [pack/tacz/zz_kovcheg_balance/](file:///C:/Users/Viteok/Documents/Kovcheg-Quarantine/pack/tacz/zz_kovcheg_balance/) (`zz_` гарантирует загрузку после `tacz_default_gun`):
- `data/tacz/recipes/gun/*.json` — 70 тировых рецептов стволов (T1–T4 по Варианту А1);
- `data/tacz/recipes/ammo/*.json` — 25 рецептов ручного дефицитного крафта патронов (9mm/12g на ванили, средние/тяжёлые калибры со свинцом и серой Thermal);
- `data/tacz/data/guns/*_data.json` — **33** переопределения ТТХ стволов (хардкор-баланс `2026-12-18`: перенос `taurus500`/`springfield1873`→T2 и `mrad`→T4, нерф дробовиков T1/T2 и `.50 BMG`, ап штурмовых T3 и LMG T4).
