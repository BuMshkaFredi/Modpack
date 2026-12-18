// priority: 4
// Защита обломков «Ковчег-07» (Thunderhawk v6b) от добычи блоков и взрывов:
// - на земле (в зоне спавна или в новом месте после Disassemble),
// - в собранном виде (корабль VS2/Eureka в shipyard, в полёте и при посадке).
// Не блокирует открытие/ломание сундуков и бочек, установку/снятие узлов vs_eureka:* и сторонних блоков.

var JavaLong = Java.loadClass('java.lang.Long');

function getShipWorld(server) {
  if (!server || !server.getShipObjectWorld) return null;
  try {
    return server.getShipObjectWorld();
  } catch (e) {
    return null;
  }
}

var THUNDERHAWK_PROTECT_CFG = {
  originX: 310,
  originZ: 228,
  sizeX: 21,
  sizeY: 10,
  sizeZ: 25,
  margin: 1
};

var PROTECTED_HULL_IDS = {
  'alexscaves:metal_rebar': true,
  'alexscaves:radon_lamp_cyan': true,
  'alexscaves:radon_lamp_light_blue': true,
  'alexscaves:radon_lamp_white': true,
  'alexscaves:scrap_metal': true,
  'alexscaves:scrap_metal_plate': true,
  'aquamirae:luminescent_lamp': true,
  'chisel:gears/iron_block': true,
  'chisel:plates/iron_block': true,
  'chisel:rivets/iron_block': true,
  'chisel:simple/iron_block': true,
  'chisel:steelframe/glass': true,
  'chisel:vents/iron_block': true,
  'minecraft:anvil': true,
  'minecraft:blast_furnace': true,
  'minecraft:chain': true,
  'minecraft:cyan_stained_glass': true,
  'minecraft:dark_oak_button': true,
  'minecraft:dark_oak_stairs': true,
  'minecraft:dark_oak_wall_sign': true,
  'minecraft:dispenser': true,
  'minecraft:end_rod': true,
  'minecraft:heavy_weighted_pressure_plate': true,
  'minecraft:hopper': true,
  'minecraft:iron_bars': true,
  'minecraft:iron_door': true,
  'minecraft:iron_trapdoor': true,
  'minecraft:lever': true,
  'minecraft:lightning_rod': true,
  'minecraft:observer': true,
  'minecraft:sea_lantern': true,
  'minecraft:soul_campfire': true,
  'minecraft:soul_lantern': true,
  'refinedstorage:machine_casing': true,
  'thermal:cured_rubber_block': true,
  'thermal:lead_block': true
};

var MARKER_HULL_IDS = {
  'alexscaves:scrap_metal': true,
  'alexscaves:scrap_metal_plate': true,
  'thermal:lead_block': true,
  'chisel:rivets/iron_block': true
};

// minecraft:ladder намеренно не включён в PROTECTED_HULL_IDS, чтобы лестницы можно было свободно ломать/переставлять.
var ALLOWED_BREAK_IDS = {
  'minecraft:chest': true,
  'minecraft:trapped_chest': true,
  'minecraft:barrel': true
};

function isProtectedHullBlock(blockId) {
  var bid = String(blockId);
  if (ALLOWED_BREAK_IDS[bid]) return false;
  if (bid.indexOf('vs_eureka:') === 0) return false;
  return Boolean(PROTECTED_HULL_IDS[bid]);
}

function expandBox(box, extra) {
  if (!box) return null;
  var e = extra || 0;
  return {
    minX: box.minX - e,
    maxX: box.maxX + e,
    minY: box.minY - e,
    maxY: box.maxY + e,
    minZ: box.minZ - e,
    maxZ: box.maxZ + e,
    baseY: box.baseY
  };
}

function isInsideProtectBox(box, x, y, z) {
  return (
    box !== null &&
    x >= box.minX &&
    x <= box.maxX &&
    y >= box.minY &&
    y <= box.maxY &&
    z >= box.minZ &&
    z <= box.maxZ
  );
}

function boxesIntersect(a, b) {
  if (!a || !b) return false;
  return (
    a.minX <= b.maxX &&
    a.maxX >= b.minX &&
    a.minY <= b.maxY &&
    a.maxY >= b.minY &&
    a.minZ <= b.maxZ &&
    a.maxZ >= b.minZ
  );
}

function getActiveShipId(server) {
  var pdata = server.persistentData;
  if (!pdata.contains('kovcheg_thunderhawk_ship_id')) return '';
  return String(pdata.getString('kovcheg_thunderhawk_ship_id') || '');
}

function setActiveShipId(server, idStr) {
  server.persistentData.putString('kovcheg_thunderhawk_ship_id', String(idStr || ''));
}

function getGroundProtectBox(server, extraMargin) {
  var pdata = server.persistentData;
  if (!pdata.getBoolean('kovcheg_thunderhawk_placed')) {
    return null;
  }
  var baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  if (pdata.contains('kovcheg_thunderhawk_box_minx')) {
    var saved = {
      minX: Number(pdata.getInt('kovcheg_thunderhawk_box_minx')),
      maxX: Number(pdata.getInt('kovcheg_thunderhawk_box_maxx')),
      minY: Number(pdata.getInt('kovcheg_thunderhawk_box_miny')),
      maxY: Number(pdata.getInt('kovcheg_thunderhawk_box_maxy')),
      minZ: Number(pdata.getInt('kovcheg_thunderhawk_box_minz')),
      maxZ: Number(pdata.getInt('kovcheg_thunderhawk_box_maxz')),
      baseY: baseY
    };
    return expandBox(saved, extraMargin || 0);
  }
  var m = THUNDERHAWK_PROTECT_CFG.margin + (extraMargin || 0);
  return {
    minX: THUNDERHAWK_PROTECT_CFG.originX - m,
    maxX: THUNDERHAWK_PROTECT_CFG.originX + THUNDERHAWK_PROTECT_CFG.sizeX - 1 + m,
    minY: baseY - m,
    maxY: baseY + THUNDERHAWK_PROTECT_CFG.sizeY + m,
    minZ: THUNDERHAWK_PROTECT_CFG.originZ - m,
    maxZ: THUNDERHAWK_PROTECT_CFG.originZ + THUNDERHAWK_PROTECT_CFG.sizeZ - 1 + m,
    baseY: baseY
  };
}

function saveGroundProtectBox(server, box) {
  var pdata = server.persistentData;
  pdata.putInt('kovcheg_thunderhawk_box_minx', Math.floor(box.minX));
  pdata.putInt('kovcheg_thunderhawk_box_maxx', Math.ceil(box.maxX));
  pdata.putInt('kovcheg_thunderhawk_box_miny', Math.floor(box.minY));
  pdata.putInt('kovcheg_thunderhawk_box_maxy', Math.ceil(box.maxY));
  pdata.putInt('kovcheg_thunderhawk_box_minz', Math.floor(box.minZ));
  pdata.putInt('kovcheg_thunderhawk_box_maxz', Math.ceil(box.maxZ));
}

function getLastShipBox(server) {
  var pdata = server.persistentData;
  if (!pdata.contains('kovcheg_thunderhawk_last_minx')) return null;
  var baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  return {
    minX: Number(pdata.getInt('kovcheg_thunderhawk_last_minx')),
    maxX: Number(pdata.getInt('kovcheg_thunderhawk_last_maxx')),
    minY: Number(pdata.getInt('kovcheg_thunderhawk_last_miny')),
    maxY: Number(pdata.getInt('kovcheg_thunderhawk_last_maxy')),
    minZ: Number(pdata.getInt('kovcheg_thunderhawk_last_minz')),
    maxZ: Number(pdata.getInt('kovcheg_thunderhawk_last_maxz')),
    baseY: baseY
  };
}

function saveLastShipBox(server, box) {
  var pdata = server.persistentData;
  pdata.putInt('kovcheg_thunderhawk_last_minx', Math.floor(box.minX));
  pdata.putInt('kovcheg_thunderhawk_last_maxx', Math.ceil(box.maxX));
  pdata.putInt('kovcheg_thunderhawk_last_miny', Math.floor(box.minY));
  pdata.putInt('kovcheg_thunderhawk_last_maxy', Math.ceil(box.maxY));
  pdata.putInt('kovcheg_thunderhawk_last_minz', Math.floor(box.minZ));
  pdata.putInt('kovcheg_thunderhawk_last_maxz', Math.ceil(box.maxZ));
}

function getShipById(server, idStr) {
  if (!idStr) return null;
  var sw = getShipWorld(server);
  if (!sw) return null;
  try {
    return sw.getAllShips().getById(JavaLong.parseLong(String(idStr)));
  } catch (e) {
    return null;
  }
}

function worldAABBToBox(wa, baseY) {
  if (!wa) return null;
  return {
    minX: Math.floor(Number(wa.minX())),
    maxX: Math.ceil(Number(wa.maxX())),
    minY: Math.floor(Number(wa.minY())),
    maxY: Math.ceil(Number(wa.maxY())),
    minZ: Math.floor(Number(wa.minZ())),
    maxZ: Math.ceil(Number(wa.maxZ())),
    baseY: baseY
  };
}

function shipContainsMarkerBlock(overworld, ship) {
  if (!overworld || !ship) return false;
  var aabb = ship.getShipAABB();
  if (!aabb) return false;
  var minX = Math.floor(Number(aabb.minX()));
  var maxX = Math.floor(Number(aabb.maxX()));
  var minY = Math.floor(Number(aabb.minY()));
  var maxY = Math.floor(Number(aabb.maxY()));
  var minZ = Math.floor(Number(aabb.minZ()));
  var maxZ = Math.floor(Number(aabb.maxZ()));
  var x = 0;
  var y = 0;
  var z = 0;
  var bid = '';
  var checks = 0;
  for (x = minX; x <= maxX; x++) {
    for (y = minY; y <= maxY; y++) {
      for (z = minZ; z <= maxZ; z++) {
        checks++;
        if (checks > 100000) {
          console.warn('[Kovcheg/Thunderhawk] shipContainsMarkerBlock reached 100000 checks limit for ship ' + ship.getId());
          return false;
        }
        bid = String(overworld.getBlock(x, y, z).id);
        if (MARKER_HULL_IDS[bid]) return true;
      }
    }
  }
  return false;
}

function syncThunderhawkShipTracking(server, overworld) {
  if (!overworld) return;
  var pdata = server.persistentData;
  if (!pdata.getBoolean('kovcheg_thunderhawk_placed')) return;

  var baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  var activeId = getActiveShipId(server);
  if (activeId !== '') {
    var ship = getShipById(server, activeId);
    if (ship) {
      var curBox = worldAABBToBox(ship.getWorldAABB(), baseY);
      if (curBox) {
        saveLastShipBox(server, expandBox(curBox, 2));
      }
      return;
    }
    // Корабль разобрали (Disassemble) — переносим наземный bbox на место последней посадки
    var last = getLastShipBox(server);
    if (last) {
      saveGroundProtectBox(server, last);
    }
    setActiveShipId(server, '');
    console.info('[Kovcheg/Thunderhawk] Ship id=' + activeId + ' disassembled; moved ground protection box.');
    return;
  }

  var gbox = getGroundProtectBox(server, 0);
  if (!gbox) return;
  var sw = getShipWorld(server);
  if (!sw) return;
  var it = sw.getAllShips().iterator();
  var s = null;
  var sbox = null;
  var newId = '';
  while (it.hasNext()) {
    s = it.next();
    if (!s) continue;
    if (String(s.getChunkClaimDimension()).indexOf('minecraft:overworld') === -1) continue;
    sbox = worldAABBToBox(s.getWorldAABB(), baseY);
    if (sbox && boxesIntersect(gbox, sbox) && shipContainsMarkerBlock(overworld, s)) {
      newId = String(s.getId());
      setActiveShipId(server, newId);
      saveLastShipBox(server, expandBox(sbox, 2));
      console.info('[Kovcheg/Thunderhawk] Bound protection to assembled ship id=' + newId);
      return;
    }
  }
}

function isPosOnTrackedShip(server, x, y, z) {
  var activeId = getActiveShipId(server);
  if (!activeId) return false;
  var ship = getShipById(server, activeId);
  if (!ship) return false;
  return Boolean(ship.getChunkClaim().contains(x >> 4, z >> 4));
}

function shouldCancelBreak(server, dimensionId, isCreative, blockId, x, y, z) {
  if (String(dimensionId) !== 'minecraft:overworld') return false;
  if (isCreative) return false;
  if (!isProtectedHullBlock(blockId)) return false;
  if (!server.persistentData.getBoolean('kovcheg_thunderhawk_placed')) return false;
  var activeId = getActiveShipId(server);
  if (activeId !== '') {
    if (!getShipById(server, activeId)) {
      syncThunderhawkShipTracking(server, server.overworld());
      activeId = getActiveShipId(server);
    }
    if (activeId !== '') {
      return isPosOnTrackedShip(server, x, y, z);
    }
  }
  return isInsideProtectBox(getGroundProtectBox(server, 0), x, y, z);
}

function shouldCancelExplosion(server, dimensionId, size, x, y, z) {
  if (String(dimensionId) !== 'minecraft:overworld') return false;
  if (!server.persistentData.getBoolean('kovcheg_thunderhawk_placed')) return false;
  var radius = Math.ceil(Number(size || 4)) + 2;
  var activeId = getActiveShipId(server);
  if (activeId !== '') {
    if (!getShipById(server, activeId)) {
      syncThunderhawkShipTracking(server, server.overworld());
      activeId = getActiveShipId(server);
    }
    if (activeId !== '') {
      if (isPosOnTrackedShip(server, Math.floor(x), Math.floor(y), Math.floor(z))) {
        return true;
      }
      var ship = getShipById(server, activeId);
      if (ship) {
        var baseY = server.persistentData.contains('kovcheg_thunderhawk_y')
          ? Number(server.persistentData.getInt('kovcheg_thunderhawk_y'))
          : 63;
        var sbox = expandBox(worldAABBToBox(ship.getWorldAABB(), baseY), radius);
        return isInsideProtectBox(sbox, x, y, z);
      }
      return false;
    }
  }
  return isInsideProtectBox(getGroundProtectBox(server, radius), x, y, z);
}

ServerEvents.tick(event => {
  var srv = event.server;
  if (srv.tickCount % 20 === 0) {
    syncThunderhawkShipTracking(srv, srv.overworld());
  }
});

BlockEvents.broken(event => {
  var srv = event.server || event.level.server;
  if (!srv) return;
  var player = event.player;
  var isCreative = Boolean(player && player.isCreative());
  var pos = event.block.pos;
  if (!isCreative && String(event.level.dimension) === 'minecraft:overworld' && isProtectedHullBlock(event.block.id)) {
    if (Math.abs(pos.x) > 100000 || Math.abs(pos.z) > 100000 || isInsideProtectBox(getGroundProtectBox(srv, 0), pos.x, pos.y, pos.z)) {
      syncThunderhawkShipTracking(srv, event.level);
    }
  }
  if (shouldCancelBreak(srv, event.level.dimension, isCreative, event.block.id, pos.x, pos.y, pos.z)) {
    event.cancel();
    if (player) {
      player.setStatusMessage(Text.of('Борт «Ковчег-07» не поддаётся — восстановите его через штурвал Eureka!').red());
    }
  }
});

LevelEvents.beforeExplosion(event => {
  var srv = event.server || event.level.server;
  if (!srv) return;
  if (shouldCancelExplosion(srv, event.level.dimension, event.size, event.x, event.y, event.z)) {
    console.info(
      '[Kovcheg/Thunderhawk] Cancelled explosion at (' + event.x.toFixed(1) + ', ' + event.y.toFixed(1) + ', ' + event.z.toFixed(1) + '), size=' + event.size
    );
    event.cancel();
  }
});

LevelEvents.afterExplosion(event => {
  var srv = event.server || event.level.server;
  if (!srv) return;
  if (String(event.level.dimension) !== 'minecraft:overworld') return;
  if (!srv.persistentData.getBoolean('kovcheg_thunderhawk_placed')) return;

  var activeId = getActiveShipId(srv);
  if (activeId !== '' && !getShipById(srv, activeId)) {
    syncThunderhawkShipTracking(srv, event.level);
    activeId = getActiveShipId(srv);
  }
  var gbox = activeId === '' ? getGroundProtectBox(srv, 0) : null;
  var list = event.affectedBlocks.toArray();
  var i = 0;
  var blk = null;
  var p = null;
  for (i = 0; i < list.length; i++) {
    blk = list[i];
    if (!blk || !isProtectedHullBlock(blk.id)) continue;
    p = blk.pos;
    if (activeId !== '') {
      if (isPosOnTrackedShip(srv, p.x, p.y, p.z)) {
        event.removeAffectedBlock(blk);
      }
    } else if (isInsideProtectBox(gbox, p.x, p.y, p.z)) {
      event.removeAffectedBlock(blk);
    }
  }
});

ServerEvents.commandRegistry(event => {
  var Commands = event.commands;
  event.register(
    Commands.literal('kovcheg_ship_protect_test')
      .requires(src => src.hasPermission(2))
      .executes(ctx => {
        var srv = ctx.source.server;
        var overworld = srv.overworld();
        var box = getGroundProtectBox(srv, 0);
        if (!box) {
          ctx.source.sendFailure(Text.of('[Kovcheg/Thunderhawk] test_protect: FAIL (ship not placed yet)'));
          return 0;
        }
        // Проверяем только отсутствие постороннего активного корабля; ничего чужого не удаляем
        setActiveShipId(srv, '');
        saveGroundProtectBox(srv, {
          minX: THUNDERHAWK_PROTECT_CFG.originX - THUNDERHAWK_PROTECT_CFG.margin,
          maxX: THUNDERHAWK_PROTECT_CFG.originX + THUNDERHAWK_PROTECT_CFG.sizeX - 1 + THUNDERHAWK_PROTECT_CFG.margin,
          minY: box.baseY - THUNDERHAWK_PROTECT_CFG.margin,
          maxY: box.baseY + THUNDERHAWK_PROTECT_CFG.sizeY + THUNDERHAWK_PROTECT_CFG.margin,
          minZ: THUNDERHAWK_PROTECT_CFG.originZ - THUNDERHAWK_PROTECT_CFG.margin,
          maxZ: THUNDERHAWK_PROTECT_CFG.originZ + THUNDERHAWK_PROTECT_CFG.sizeZ - 1 + THUNDERHAWK_PROTECT_CFG.margin,
          baseY: box.baseY
        });
        box = getGroundProtectBox(srv, 0);

        var checks = [
          ['hull_inside_protected', shouldCancelBreak(srv, 'minecraft:overworld', false, 'thermal:lead_block', 320, box.baseY + 2, 240) === true],
          ['door_inside_protected', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:iron_door', 317, box.baseY + 1, 237) === true],
          ['button_inside_protected', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:dark_oak_button', 316, box.baseY + 2, 236) === true],
          ['ladder_inside_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:ladder', 315, box.baseY, 237) === false],
          ['helm_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'vs_eureka:oak_ship_helm', 320, box.baseY + 2, 240) === false],
          ['balloon_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'vs_eureka:white_balloon', 320, box.baseY + 2, 240) === false],
          ['chest_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:chest', 318, box.baseY + 1, 238) === false],
          ['barrel_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:barrel', 318, box.baseY + 1, 236) === false],
          ['custom_block_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:oak_planks', 320, box.baseY + 2, 240) === false],
          ['outside_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:stone', 200, 70, 200) === false],
          ['explosion_inside_blocked', shouldCancelExplosion(srv, 'minecraft:overworld', 4, 320, box.baseY + 2, 240) === true],
          ['explosion_outside_allowed', shouldCancelExplosion(srv, 'minecraft:overworld', 4, 200, 70, 200) === false]
        ];

        var BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
        var netheriteCount = 0;
        var ironBlockCount = 0;
        var x = 0;
        var y = 0;
        var z = 0;
        var bid = '';
        if (overworld) {
          var mountPos = new BlockPos(317, box.baseY + 2, 236);
          checks.push([
            'door_mount_conducts_redstone',
            Boolean(overworld.getBlock(317, box.baseY + 2, 236).blockState.isRedstoneConductor(overworld, mountPos))
          ]);
          var entranceBlocks = [
            ['left_ladder', 315, box.baseY, 237, 'minecraft:ladder', 'facing=west'],
            ['left_landing', 316, box.baseY, 237, 'chisel:plates/iron_block', ''],
            ['left_threshold', 317, box.baseY, 237, 'alexscaves:scrap_metal_plate', ''],
            ['left_door_lower', 317, box.baseY + 1, 237, 'minecraft:iron_door', 'half=lower'],
            ['left_door_upper', 317, box.baseY + 2, 237, 'minecraft:iron_door', 'half=upper'],
            ['left_btn_out', 316, box.baseY + 2, 236, 'minecraft:dark_oak_button', 'facing=west'],
            ['left_btn_in', 318, box.baseY + 2, 236, 'minecraft:dark_oak_button', 'facing=east'],
            ['left_pass_lower', 318, box.baseY + 1, 237, 'minecraft:air', ''],
            ['left_pass_upper', 318, box.baseY + 2, 237, 'minecraft:air', ''],
            ['right_ladder', 325, box.baseY, 237, 'minecraft:ladder', 'facing=east'],
            ['right_landing', 324, box.baseY, 237, 'chisel:plates/iron_block', ''],
            ['right_threshold', 323, box.baseY, 237, 'alexscaves:scrap_metal_plate', ''],
            ['right_door_lower', 323, box.baseY + 1, 237, 'minecraft:iron_door', 'half=lower'],
            ['right_door_upper', 323, box.baseY + 2, 237, 'minecraft:iron_door', 'half=upper'],
            ['right_btn_out', 324, box.baseY + 2, 236, 'minecraft:dark_oak_button', 'facing=east'],
            ['right_btn_in', 322, box.baseY + 2, 236, 'minecraft:dark_oak_button', 'facing=west'],
            ['right_pass_lower', 322, box.baseY + 1, 237, 'minecraft:air', ''],
            ['right_pass_upper', 322, box.baseY + 2, 237, 'minecraft:air', '']
          ];
          var ei = 0;
          var eb = null;
          var bObj = null;
          var bStateStr = '';
          for (ei = 0; ei < entranceBlocks.length; ei++) {
            eb = entranceBlocks[ei];
            bObj = overworld.getBlock(eb[1], eb[2], eb[3]);
            bStateStr = bObj ? String(bObj.blockState) : '';
            checks.push([
              eb[0],
              Boolean(bObj && String(bObj.id) === eb[4] && (eb[5] === '' || bStateStr.indexOf(eb[5]) !== -1))
            ]);
          }
          for (x = box.minX; x <= box.maxX; x++) {
            for (y = box.minY; y <= box.maxY; y++) {
              for (z = box.minZ; z <= box.maxZ; z++) {
                bid = String(overworld.getBlock(x, y, z).id);
                if (bid === 'minecraft:netherite_block') netheriteCount++;
                if (bid === 'minecraft:iron_block') ironBlockCount++;
              }
            }
          }
        }

        // Реальный headless-тест сборки корабля VS2 на свободной высоте baseY+25
        var shipTestInfo = 'skipped';
        if (overworld && getShipWorld(srv)) {
          var VSAssembler = Java.loadClass('org.valkyrienskies.mod.common.assembly.ShipAssembler');
          var HashSet = Java.loadClass('java.util.HashSet');
          var testY = box.baseY + 25;
          saveGroundProtectBox(srv, {
            minX: box.minX,
            maxX: box.maxX,
            minY: box.minY,
            maxY: testY + 2,
            minZ: box.minZ,
            maxZ: box.maxZ,
            baseY: box.baseY
          });
          srv.runCommandSilent('execute in minecraft:overworld run setblock 315 ' + testY + ' 240 alexscaves:scrap_metal');
          srv.runCommandSilent('execute in minecraft:overworld run setblock 316 ' + testY + ' 240 alexscaves:scrap_metal');
          var blockSet = new HashSet();
          blockSet.add(new BlockPos(315, testY, 240));
          blockSet.add(new BlockPos(316, testY, 240));
          var testShip = VSAssembler.assembleToShip(overworld, blockSet, 1.0);
          if (!testShip) {
            checks.push(['ship_assembled', false]);
          } else {
            try {
              syncThunderhawkShipTracking(srv, overworld);
              var boundId = getActiveShipId(srv);
              var sa = testShip.getShipAABB();
              var sx = sa ? Math.floor(Number(sa.minX())) : 0;
              var sy = sa ? Math.floor(Number(sa.minY())) : 0;
              var sz = sa ? Math.floor(Number(sa.minZ())) : 0;
              var swa = testShip.getWorldAABB();

              checks.push(['ship_bound', boundId === String(testShip.getId())]);
              checks.push(['ship_hull_protected', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'alexscaves:scrap_metal', sx, sy, sz) === true]);
              checks.push(['ship_door_protected', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:iron_door', sx, sy, sz) === true]);
              checks.push(['ship_button_protected', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:dark_oak_button', sx, sy, sz) === true]);
              checks.push(['ship_ladder_allowed', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:ladder', sx, sy, sz) === false]);
              checks.push(['ship_helm_allowed', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'vs_eureka:oak_ship_helm', sx, sy, sz) === false]);
              checks.push(['ship_chest_allowed', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:chest', sx, sy, sz) === false]);
              checks.push(['ship_custom_block_allowed', sa !== null && shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:oak_planks', sx, sy, sz) === false]);
              checks.push(['old_ground_released', shouldCancelBreak(srv, 'minecraft:overworld', false, 'thermal:lead_block', 320, box.baseY + 2, 240) === false]);
              checks.push(['ship_explosion_blocked', shouldCancelExplosion(srv, 'minecraft:overworld', 4, Number(swa.minX()), Number(swa.minY()), Number(swa.minZ())) === true]);
              shipTestInfo = 'ship_id=' + testShip.getId() + ' shipyard=(' + sx + ',' + sy + ',' + sz + ')';
            } finally {
              VSAssembler.INSTANCE.deleteShip(overworld, testShip, true, true);
              syncThunderhawkShipTracking(srv, overworld);
              checks.push(['ship_disassemble_detected', getActiveShipId(srv) === '']);
              setActiveShipId(srv, '');
              saveGroundProtectBox(srv, {
                minX: THUNDERHAWK_PROTECT_CFG.originX - THUNDERHAWK_PROTECT_CFG.margin,
                maxX: THUNDERHAWK_PROTECT_CFG.originX + THUNDERHAWK_PROTECT_CFG.sizeX - 1 + THUNDERHAWK_PROTECT_CFG.margin,
                minY: box.baseY - THUNDERHAWK_PROTECT_CFG.margin,
                maxY: box.baseY + THUNDERHAWK_PROTECT_CFG.sizeY + THUNDERHAWK_PROTECT_CFG.margin,
                minZ: THUNDERHAWK_PROTECT_CFG.originZ - THUNDERHAWK_PROTECT_CFG.margin,
                maxZ: THUNDERHAWK_PROTECT_CFG.originZ + THUNDERHAWK_PROTECT_CFG.sizeZ - 1 + THUNDERHAWK_PROTECT_CFG.margin,
                baseY: box.baseY
              });
            }
          }
        }

        var failed = checks.filter(c => !c[1]).map(c => c[0]);
        if (netheriteCount > 0 || ironBlockCount > 0) {
          failed.push('valuable_blocks_found(netherite=' + netheriteCount + ',iron_block=' + ironBlockCount + ')');
        }
        if (failed.length > 0) {
          ctx.source.sendFailure(Text.of('[Kovcheg/Thunderhawk] test_protect: FAIL [' + failed.join(', ') + ']'));
          return 0;
        }
        ctx.source.sendSuccess(
          Text.of('[Kovcheg/Thunderhawk] test_protect: PASS checks=' + checks.length + '/' + checks.length + ' netherite=' + netheriteCount + ' iron_block=' + ironBlockCount + ' ' + shipTestInfo),
          false
        );
        return 1;
      })
  );
});
