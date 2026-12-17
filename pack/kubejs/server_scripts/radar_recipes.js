// priority: 10
// Этап 3: тировые рецепты крафтовых радаров (привязка к ключам прогрессии)

ServerEvents.recipes(event => {
  // Тир 1: доступен с начала игры (ванильные ресурсы)
  event.shaped('kubejs:radar_scanner_t1', [
    ' G ',
    'ICI',
    'RBR'
  ], {
    G: 'minecraft:glass_pane',
    I: 'minecraft:iron_ingot',
    C: 'minecraft:compass',
    R: 'minecraft:redstone',
    B: 'minecraft:copper_ingot'
  }).id('kovcheg:radar_scanner_t1');

  // Тир 2: требует Чип допуска [Тир 2] и сплавы Thermal
  event.shaped('kubejs:radar_scanner_t2', [
    'IRI',
    'QSQ',
    'BFB'
  ], {
    I: 'thermal:invar_ingot',
    R: 'minecraft:redstone_block',
    Q: 'kubejs:quarantine_chip_t2',
    S: 'kubejs:radar_scanner_t1',
    F: 'thermal:rf_coil',
    B: 'minecraft:copper_block'
  }).id('kovcheg:radar_scanner_t2');

  // Тир 3: требует Ядро Контейнмента [Тир 3]
  event.shaped('kubejs:radar_scanner_t3', [
    'GEG',
    'HSH',
    'GCG'
  ], {
    G: 'thermal:signalum_ingot',
    E: 'minecraft:ender_eye',
    H: 'kubejs:containment_core_t3',
    S: 'kubejs:radar_scanner_t2',
    C: 'minecraft:compass'
  }).id('kovcheg:radar_scanner_t3');

  // Тир 4: требует Матрицу Изнанки [Тир 4]
  event.shaped('kubejs:radar_scanner_t4', [
    'EOE',
    'MSM',
    'ECE'
  ], {
    E: 'thermal:enderium_ingot',
    O: 'minecraft:crying_obsidian',
    M: 'kubejs:otherside_matrix_t4',
    S: 'kubejs:radar_scanner_t3',
    C: 'minecraft:ender_eye'
  }).id('kovcheg:radar_scanner_t4');
});
