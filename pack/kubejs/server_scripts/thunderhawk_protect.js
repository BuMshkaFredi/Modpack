// priority: 4
// Защита обломков «Ковчег-07» (Thunderhawk v6b) от добычи блоков и взрывов в зоне спавна.
// Не блокирует открытие/ломание сундуков и бочек, установку блоков (штурвал/двигатель/баллоны)
// и не затрагивает собранный корабль VS2/Eureka после перелёта со старых координат.

const THUNDERHAWK_PROTECT_CFG = {
  originX: 310,
  originZ: 228,
  sizeX: 21,
  sizeY: 10,
  sizeZ: 25,
  margin: 1
};

const ALLOWED_BREAK_IDS = {
  'minecraft:chest': true,
  'minecraft:trapped_chest': true,
  'minecraft:barrel': true
};

function getThunderhawkProtectBox(server, extraMargin) {
  const pdata = server.persistentData;
  if (!pdata.getBoolean('kovcheg_thunderhawk_placed')) {
    return null;
  }
  const baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  const m = THUNDERHAWK_PROTECT_CFG.margin + (extraMargin || 0);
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

function shouldCancelBreak(server, dimensionId, isCreative, blockId, x, y, z) {
  if (String(dimensionId) !== 'minecraft:overworld') return false;
  if (isCreative) return false;
  if (ALLOWED_BREAK_IDS[String(blockId)]) return false;
  const box = getThunderhawkProtectBox(server, 0);
  return isInsideProtectBox(box, x, y, z);
}

function shouldCancelExplosion(server, dimensionId, size, x, y, z) {
  if (String(dimensionId) !== 'minecraft:overworld') return false;
  const radius = Math.ceil(Number(size || 4)) + 2;
  const box = getThunderhawkProtectBox(server, radius);
  return isInsideProtectBox(box, x, y, z);
}

BlockEvents.broken(event => {
  const server = event.server || event.level.server;
  if (!server) return;
  const player = event.player;
  const isCreative = Boolean(player && player.isCreative());
  const pos = event.block.pos;
  if (shouldCancelBreak(server, event.level.dimension, isCreative, event.block.id, pos.x, pos.y, pos.z)) {
    event.cancel();
    if (player) {
      player.setStatusMessage(Text.of('Борт «Ковчег-07» не поддаётся — восстановите его через штурвал Eureka!').red());
    }
  }
});

LevelEvents.beforeExplosion(event => {
  const server = event.server || event.level.server;
  if (!server) return;
  if (shouldCancelExplosion(server, event.level.dimension, event.size, event.x, event.y, event.z)) {
    console.info(
      `[Kovcheg/Thunderhawk] Cancelled explosion at (${event.x.toFixed(1)}, ${event.y.toFixed(1)}, ${event.z.toFixed(1)}), size=${event.size}`
    );
    event.cancel();
  }
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  event.register(
    Commands.literal('kovcheg_ship_protect_test')
      .requires(src => src.hasPermission(2))
      .executes(ctx => {
        const srv = ctx.source.server;
        const box = getThunderhawkProtectBox(srv, 0);
        if (!box) {
          ctx.source.sendFailure(Text.of('[Kovcheg/Thunderhawk] test_protect: FAIL (ship not placed yet)'));
          return 0;
        }
        const checks = [
          ['hull_inside_protected', shouldCancelBreak(srv, 'minecraft:overworld', false, 'thermal:lead_block', 320, box.baseY + 2, 240) === true],
          ['chest_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:chest', 318, box.baseY + 1, 238) === false],
          ['barrel_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:barrel', 318, box.baseY + 1, 236) === false],
          ['outside_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'minecraft:stone', 200, 70, 200) === false],
          ['shipyard_allowed', shouldCancelBreak(srv, 'minecraft:overworld', false, 'thermal:lead_block', 10000320, 70, 10000240) === false],
          ['explosion_inside_blocked', shouldCancelExplosion(srv, 'minecraft:overworld', 4, 320, box.baseY + 2, 240) === true],
          ['explosion_outside_allowed', shouldCancelExplosion(srv, 'minecraft:overworld', 4, 200, 70, 200) === false]
        ];
        const failed = checks.filter(c => !c[1]).map(c => c[0]);

        const overworld = srv.overworld();
        let netheriteCount = 0;
        let ironBlockCount = 0;
        if (overworld) {
          let bid = '';
          for (let x = box.minX; x <= box.maxX; x++) {
            for (let y = box.minY; y <= box.maxY; y++) {
              for (let z = box.minZ; z <= box.maxZ; z++) {
                bid = String(overworld.getBlock(x, y, z).id);
                if (bid === 'minecraft:netherite_block') netheriteCount++;
                if (bid === 'minecraft:iron_block') ironBlockCount++;
              }
            }
          }
        }
        if (netheriteCount > 0 || ironBlockCount > 0) {
          failed.push(`valuable_blocks_found(netherite=${netheriteCount},iron_block=${ironBlockCount})`);
        }

        if (failed.length > 0) {
          ctx.source.sendFailure(Text.of(`[Kovcheg/Thunderhawk] test_protect: FAIL [${failed.join(', ')}]`));
          return 0;
        }
        ctx.source.sendSuccess(
          Text.of(`[Kovcheg/Thunderhawk] test_protect: PASS checks=${checks.length}/${checks.length} netherite=${netheriteCount} iron_block=${ironBlockCount} box=[${box.minX}..${box.maxX},${box.minY}..${box.maxY},${box.minZ}..${box.maxZ}]`),
          false
        );
        return 1;
      })
  );
});
