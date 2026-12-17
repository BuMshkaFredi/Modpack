// priority: 10
// Этап 3: крафт активатора The Harbinger, механика пробуждения,
// тировые промышленные партии тяжёлых калибров и привязка Heart of Purity к Тиру 5.

ServerEvents.recipes(event => {
  // 1. Крафтовый «Импульсный активатор Предвестника» (заменяет Незер-звезду на Этапе 2)
  event.shaped('kubejs:harbinger_pulse_activator', [
    'SUA',
    'IQI',
    'RFR'
  ], {
    S: 'alexscaves:scarlet_neodymium_ingot',
    U: 'alexscaves:uranium',
    A: 'alexscaves:azure_neodymium_ingot',
    I: 'thermal:invar_ingot',
    Q: 'kubejs:quarantine_chip_t2',
    R: 'minecraft:redstone_block',
    F: 'thermal:rf_coil'
  }).id('kovcheg:harbinger_pulse_activator');

  // 2. Тировые промышленные партии тяжёлых калибров (синергия трофеев боссов с Thermal Smelter)
  function smelterBossAmmo(idSuffix, ammoId, count, ingredients, energy) {
    event.custom({
      type: 'thermal:smelter',
      ingredients: ingredients,
      result: [
        {
          item: 'tacz:ammo',
          count: count,
          nbt: { AmmoId: ammoId }
        }
      ],
      energy: energy
    }).id(`kovcheg:smelter_${idSuffix}`);
  }

  // Тир 3: Витерит (трофей The Harbinger) удешевляет .308
  smelterBossAmmo('t3_308_witherite', 'tacz:308', 48, [
    { item: 'cataclysm:witherite_ingot', count: 1 },
    { tag: 'forge:ingots/lead', count: 6 },
    { item: 'thermal:sulfur_dust', count: 4 }
  ], 7200);

  // Тир 4: Уран Alex's Caves даёт x2 выход .50 BMG
  smelterBossAmmo('t4_50bmg_uranium', 'tacz:50bmg', 32, [
    { item: 'alexscaves:uranium', count: 2 },
    { tag: 'forge:ingots/lead', count: 8 },
    { item: 'thermal:sulfur_dust', count: 6 }
  ], 9600);

  // Тир 4: Ядро Nucleeper даёт x3 выход гранат 40mm
  smelterBossAmmo('t4_40mm_fissile', 'tacz:40mm', 12, [
    { item: 'alexscaves:fissile_core', count: 1 },
    { tag: 'forge:ingots/iron', count: 6 },
    { item: 'thermal:sulfur_dust', count: 6 }
  ], 10000);

  // Тир 4: Тектонический осколок Luxtructosaurus даёт партию ракет RPG
  smelterBossAmmo('t4_rpg_tectonic', 'tacz:rpg_rocket', 10, [
    { item: 'alexscaves:tectonic_shard', count: 1 },
    { tag: 'forge:ingots/iron', count: 6 },
    { item: 'thermal:sulfur_dust', count: 8 }
  ], 12000);

  // 3. Финал Этапа 5: привязка Heart of Purity к Катализатору Апекса [Тир 5]
  event.remove({ output: 'sculkhorde:heart_of_purity' });
  event.shaped('sculkhorde:heart_of_purity', [
    'ESE',
    'AHA',
    'ESE'
  ], {
    E: 'sculkhorde:essence_of_purity',
    S: 'sculkhorde:pure_souls',
    A: 'kubejs:apex_catalyst_t5',
    H: 'sculkhorde:heart_of_the_horde'
  }).id('kovcheg:heart_of_purity_apex');
});

// 4. Пробуждение спящего The Harbinger импульсным активатором (аналог ПКМ Незер-звездой)
ItemEvents.entityInteracted(event => {
  if (event.level.isClientSide()) return;
  const item = event.item;
  const target = event.target;
  const player = event.player;
  if (!item || !target || !player) return;

  if (String(item.id) !== 'kubejs:harbinger_pulse_activator') return;
  if (String(target.type) !== 'cataclysm:the_harbinger') return;

  var isAct = false;
  try {
    if (typeof target.getIsAct === 'function') {
      isAct = Boolean(target.getIsAct());
    }
  } catch (e) {
    isAct = false;
  }

  if (isAct) {
    player.tell(Text.yellow('[Активатор] The Harbinger уже пробуждён!'));
    return;
  }

  if (!player.isCreative()) {
    item.shrink(1);
  }

  try {
    if (typeof target.setIsAct === 'function') {
      target.setIsAct(true);
    }
    var GlobalPos = Java.loadClass('net.minecraft.core.GlobalPos');
    if (typeof target.setHomePos === 'function') {
      target.setHomePos(GlobalPos.of(target.level.dimension, target.blockPosition()));
    }
  } catch (err) {
    console.error('[KovchegHarbinger] activation error: ' + err);
  }

  var server = event.server;
  if (server) {
    var pos = target.blockPosition();
    server.runCommandSilent(`playsound minecraft:entity.wither.spawn hostile @a ${pos.x} ${pos.y} ${pos.z} 1.5 0.9`);
    server.tell(Text.darkRed('[Активация] Импульсный активатор пробудил The Harbinger!'));
  }
  event.cancel();
});
