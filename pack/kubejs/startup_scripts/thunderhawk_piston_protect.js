// priority: 4
// Защита обломков «Ковчег-07» (Thunderhawk v6b) от сдвига поршнями.

ForgeEvents.onEvent('net.minecraftforge.event.level.PistonEvent$Pre', event => {
  const level = event.level;
  if (!level || level.isClientSide()) return;
  const server = level.server;
  if (!server) return;
  if (String(level.dimension().location()) !== 'minecraft:overworld') return;

  const pdata = server.persistentData;
  if (!pdata.getBoolean('kovcheg_thunderhawk_placed')) return;

  const baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  const minX = 309;
  const maxX = 331;
  const minY = baseY - 1;
  const maxY = baseY + 11;
  const minZ = 227;
  const maxZ = 253;

  const pos = event.pos;
  const dir = event.direction;
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (let step = 0; step <= 12; step++) {
    cx = pos.x + dir.stepX * step;
    cy = pos.y + dir.stepY * step;
    cz = pos.z + dir.stepZ * step;
    if (cx >= minX && cx <= maxX && cy >= minY && cy <= maxY && cz >= minZ && cz <= maxZ) {
      event.setCanceled(true);
      return;
    }
  }
});
