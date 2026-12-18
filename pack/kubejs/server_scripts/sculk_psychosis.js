// priority: 10
// Модуль KubeJS 1.20.1: «Скалковый психоз» поверх Sculk Horde
// Предварительные пороги; при необходимости корректируются после выбора Ветки Б (docs/stage2-balance-proposal.md).

const PSYCHOSIS_CONFIG = {
  checkIntervalTicks: 100, // каждые 5 секунд
  maxLevel: 100,
  warnThreshold: 40,
  hallucinationThreshold: 75,
  gainInOtherside: 3,
  gainNearSculk: 2,
  decayInSafeZone: 1
};

function getPsychosisMap(server) {
  var root = server.persistentData;
  if (!root.contains('kovcheg_psychosis')) {
    root.put('kovcheg_psychosis', {});
  }
  return root.getCompound('kovcheg_psychosis');
}

function getPlayerPsychosis(server, uuid) {
  var map = getPsychosisMap(server);
  return map.contains(uuid) ? map.getInt(uuid) : 0;
}

function setPlayerPsychosis(server, uuid, value) {
  var clamped = Math.max(0, Math.min(PSYCHOSIS_CONFIG.maxLevel, value));
  getPsychosisMap(server).putInt(uuid, clamped);
  return clamped;
}

function isNearSculkBlocks(player) {
  var level = player.level;
  var bx = Math.floor(player.x);
  var by = Math.floor(player.y);
  var bz = Math.floor(player.z);
  var offsets = [
    [0, -1, 0], [2, -1, 0], [-2, -1, 0], [0, -1, 2], [0, -1, -2],
    [3, 0, 3], [-3, 0, -3], [3, 0, -3], [-3, 0, 3]
  ];
  for (var i = 0; i < offsets.length; i++) {
    var o = offsets[i];
    var blockId = String(level.getBlock(bx + o[0], by + o[1], bz + o[2]).id);
    if (blockId.indexOf('sculk') !== -1) {
      if (
        blockId.indexOf('infestation_ward') !== -1 ||
        blockId.indexOf('perimeter_infestation_ward') !== -1 ||
        blockId.indexOf('soulite') !== -1 ||
        blockId.indexOf('golem_of_wrath') !== -1 ||
        blockId.indexOf('purifier') !== -1
      ) {
        continue;
      }
      return true;
    }
  }
  return false;
}

function getInfectionExposure(player) {
  if (String(player.level.dimension) === 'deeperdarker:otherside') {
    return PSYCHOSIS_CONFIG.gainInOtherside;
  }
  if (isNearSculkBlocks(player)) {
    return PSYCHOSIS_CONFIG.gainNearSculk;
  }
  return 0;
}

ServerEvents.tick(event => {
  var server = event.server;
  if (server.tickCount % PSYCHOSIS_CONFIG.checkIntervalTicks !== 0) return;

  server.players.forEach(player => {
    if (player.isCreative() || player.isSpectator()) return;
    var uuid = String(player.uuid);
    var level = getPlayerPsychosis(server, uuid);
    var exposure = getInfectionExposure(player);

    if (exposure > 0) {
      level = setPlayerPsychosis(server, uuid, level + exposure);
    } else if (level > 0) {
      level = setPlayerPsychosis(server, uuid, level - PSYCHOSIS_CONFIG.decayInSafeZone);
    }

    if (level >= PSYCHOSIS_CONFIG.hallucinationThreshold) {
      player.displayClientMessage(Text.darkPurple('Шёпот скалка заглушает мысли...'), true);
      if (server.tickCount % 300 === 0) {
        server.runCommandSilent(`effect give ${player.username} minecraft:darkness 3 0 true`);
        server.runCommandSilent(`execute at ${player.username} run playsound minecraft:block.sculk_shrieker.shriek ambient ${player.username} ~ ~ ~ 0.35 0.6`);
      }
    } else if (level >= PSYCHOSIS_CONFIG.warnThreshold) {
      player.displayClientMessage(Text.gray('Воздух тяжёлый — рассудок на грани.'), true);
    }
  });
});
