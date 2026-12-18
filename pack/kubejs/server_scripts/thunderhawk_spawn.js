// priority: 5
// Одноразовое размещение квестового корабля «Громовой ястреб» (Thunderhawk / «Ковчег-07»)
// в оверворлде по фиксированным координатам X=+320, Z=+240.

const THUNDERHAWK_CFG = {
  centerX: 320,
  centerZ: 240,
  sizeX: 27,
  sizeY: 12,
  sizeZ: 32,
  originX: 307,
  originZ: 224,
  templateId: 'kovcheg:thunderhawk_wreck',
  flagKey: 'kovcheg_thunderhawk_placed',
  xKey: 'kovcheg_thunderhawk_x',
  yKey: 'kovcheg_thunderhawk_y',
  zKey: 'kovcheg_thunderhawk_z'
};

const HeightmapTypes = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types');

function preloadThunderhawkChunks(overworld) {
  const minCx = Math.floor((THUNDERHAWK_CFG.originX - 4) / 16);
  const maxCx = Math.floor((THUNDERHAWK_CFG.originX + THUNDERHAWK_CFG.sizeX + 4) / 16);
  const minCz = Math.floor((THUNDERHAWK_CFG.originZ - 4) / 16);
  const maxCz = Math.floor((THUNDERHAWK_CFG.originZ + THUNDERHAWK_CFG.sizeZ + 10) / 16);
  for (let cx = minCx; cx <= maxCx; cx++) {
    for (let cz = minCz; cz <= maxCz; cz++) {
      overworld.getChunk(cx, cz);
    }
  }
}

function computeThunderhawkBaseY(overworld) {
  const samples = [
    [THUNDERHAWK_CFG.centerX, THUNDERHAWK_CFG.centerZ],
    [THUNDERHAWK_CFG.originX + 4, THUNDERHAWK_CFG.originZ + 4],
    [THUNDERHAWK_CFG.originX + THUNDERHAWK_CFG.sizeX - 4, THUNDERHAWK_CFG.originZ + 4],
    [THUNDERHAWK_CFG.originX + 4, THUNDERHAWK_CFG.originZ + THUNDERHAWK_CFG.sizeZ - 4],
    [THUNDERHAWK_CFG.originX + THUNDERHAWK_CFG.sizeX - 4, THUNDERHAWK_CFG.originZ + THUNDERHAWK_CFG.sizeZ - 4]
  ];
  const heights = samples
    .map(pt => Number(overworld.getHeight(HeightmapTypes.MOTION_BLOCKING_NO_LEAVES, pt[0], pt[1])))
    .sort((a, b) => a - b);
  const medianY = heights[Math.floor(heights.length / 2)];
  return Math.max(63, Math.min(200, medianY));
}

function placeThunderhawkWreck(server) {
  const pdata = server.persistentData;
  if (pdata.getBoolean(THUNDERHAWK_CFG.flagKey)) {
    return;
  }

  const overworld = server.overworld();
  if (!overworld) {
    console.error('[Kovcheg/Thunderhawk] Overworld is not ready yet.');
    return;
  }

  preloadThunderhawkChunks(overworld);
  const baseY = computeThunderhawkBaseY(overworld);
  const ox = THUNDERHAWK_CFG.originX;
  const oz = THUNDERHAWK_CFG.originZ;
  const maxX = ox + THUNDERHAWK_CFG.sizeX - 1;
  const maxY = baseY + THUNDERHAWK_CFG.sizeY + 2;
  const maxZ = oz + THUNDERHAWK_CFG.sizeZ - 1;

  // 1. Расчищаем коробку над площадкой и укрепляем грунт под ней (coarse_dirt входит в assemble_blacklist Eureka)
  server.runCommandSilent(`execute in minecraft:overworld run fill ${ox - 1} ${baseY} ${oz - 1} ${maxX + 1} ${maxY} ${maxZ + 1} minecraft:air`);
  server.runCommandSilent(`execute in minecraft:overworld run fill ${ox - 2} ${baseY - 6} ${oz - 2} ${maxX + 2} ${baseY - 1} ${maxZ + 2} minecraft:coarse_dirt replace minecraft:air`);
  server.runCommandSilent(`execute in minecraft:overworld run fill ${ox - 2} ${baseY - 6} ${oz - 2} ${maxX + 2} ${baseY - 1} ${maxZ + 2} minecraft:coarse_dirt replace minecraft:water`);
  server.runCommandSilent(`execute in minecraft:overworld run fill ${ox} ${baseY - 1} ${oz} ${maxX} ${baseY - 1} ${maxZ} minecraft:coarse_dirt`);
  // Борозда аварийной посадки за хвостом
  server.runCommandSilent(`execute in minecraft:overworld run fill ${ox + 9} ${baseY - 1} ${maxZ + 1} ${ox + 17} ${baseY - 1} ${maxZ + 7} minecraft:coarse_dirt`);

  // 2. Размещаем структуру Thunderhawk
  server.runCommandSilent(`execute in minecraft:overworld run place template ${THUNDERHAWK_CFG.templateId} ${ox} ${baseY} ${oz}`);

  // 3. Проверяем наличие ключевого сундука внутри (x+10, y+1, z+11)
  const chest1 = overworld.getBlock(ox + 10, baseY + 1, oz + 11);
  if (!chest1 || chest1.id !== 'minecraft:chest') {
    console.error(`[Kovcheg/Thunderhawk] Placement check failed at (${ox + 10}, ${baseY + 1}, ${oz + 11}), got ${chest1 ? chest1.id : 'null'}`);
    return;
  }

  pdata.putBoolean(THUNDERHAWK_CFG.flagKey, true);
  pdata.putInt(THUNDERHAWK_CFG.xKey, THUNDERHAWK_CFG.centerX);
  pdata.putInt(THUNDERHAWK_CFG.yKey, baseY);
  pdata.putInt(THUNDERHAWK_CFG.zKey, THUNDERHAWK_CFG.centerZ);

  console.info(`[Kovcheg/Thunderhawk] Placed ${THUNDERHAWK_CFG.templateId} at origin=(${ox}, ${baseY}, ${oz}), center=(${THUNDERHAWK_CFG.centerX}, ${baseY}, ${THUNDERHAWK_CFG.centerZ})`);
}

ServerEvents.loaded(event => {
  const server = event.server;
  server.scheduleInTicks(40, () => {
    placeThunderhawkWreck(server);
  });
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  event.register(
    Commands.literal('kovcheg_ship')
      .requires(src => src.hasPermission(2))
      .then(
        Commands.literal('info').executes(ctx => {
          const server = ctx.source.server;
          const pdata = server.persistentData;
          const placed = pdata.getBoolean(THUNDERHAWK_CFG.flagKey);
          const baseY = pdata.contains(THUNDERHAWK_CFG.yKey) ? pdata.getInt(THUNDERHAWK_CFG.yKey) : -1;
          const overworld = server.overworld();
          let c1Info = 'none';
          let c2Info = 'none';
          if (placed && baseY >= 0 && overworld) {
            const c1 = overworld.getBlock(THUNDERHAWK_CFG.originX + 10, baseY + 1, THUNDERHAWK_CFG.originZ + 11);
            const c2 = overworld.getBlock(THUNDERHAWK_CFG.originX + 16, baseY + 1, THUNDERHAWK_CFG.originZ + 16);
            c1Info = c1 ? `${c1.id}(items=${c1.inventory ? c1.inventory.allItems.size() : '?'})` : 'null';
            c2Info = c2 ? `${c2.id}(items=${c2.inventory ? c2.inventory.allItems.size() : '?'})` : 'null';
          }
          ctx.source.sendSuccess(
            Text.of(`[Kovcheg/Thunderhawk] placed=${placed} center=(${THUNDERHAWK_CFG.centerX}, ${baseY}, ${THUNDERHAWK_CFG.centerZ}) origin=(${THUNDERHAWK_CFG.originX}, ${baseY}, ${THUNDERHAWK_CFG.originZ}) chest1=${c1Info} chest2=${c2Info}`),
            false
          );
          return 1;
        })
      )
  );
});
