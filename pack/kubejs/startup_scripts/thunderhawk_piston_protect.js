// priority: 4
// Защита обломков «Ковчег-07» (Thunderhawk v6b) от сдвига поршнями (на земле и на собранном корабле VS2).

var PistonJavaLong = Java.loadClass('java.lang.Long');

ForgeEvents.onEvent('net.minecraftforge.event.level.PistonEvent$Pre', event => {
  var level = event.level;
  if (!level || level.isClientSide()) return;
  var srv = level.server;
  if (!srv) return;
  if (String(level.dimension().location()) !== 'minecraft:overworld') return;

  var pdata = srv.persistentData;
  if (!pdata.getBoolean('kovcheg_thunderhawk_placed')) return;

  var pos = event.pos;
  var dir = event.direction;
  var step = 0;
  var cx = 0;
  var cy = 0;
  var cz = 0;

  var activeId = pdata.contains('kovcheg_thunderhawk_ship_id') ? String(pdata.getString('kovcheg_thunderhawk_ship_id') || '') : '';
  if (activeId !== '' && srv.getShipObjectWorld) {
    var sw = srv.getShipObjectWorld();
    var ship = null;
    if (sw) {
      try {
        ship = sw.getAllShips().getById(PistonJavaLong.parseLong(activeId));
      } catch (e2) {
        ship = null;
      }
    }
    if (ship) {
      var claim = ship.getChunkClaim();
      for (step = 0; step <= 12; step++) {
        cx = pos.x + dir.stepX * step;
        cz = pos.z + dir.stepZ * step;
        if (claim.contains(cx >> 4, cz >> 4)) {
          event.setCanceled(true);
          return;
        }
      }
      return;
    }
  }

  var baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;
  var minX = pdata.contains('kovcheg_thunderhawk_box_minx') ? Number(pdata.getInt('kovcheg_thunderhawk_box_minx')) : 309;
  var maxX = pdata.contains('kovcheg_thunderhawk_box_maxx') ? Number(pdata.getInt('kovcheg_thunderhawk_box_maxx')) : 331;
  var minY = pdata.contains('kovcheg_thunderhawk_box_miny') ? Number(pdata.getInt('kovcheg_thunderhawk_box_miny')) : baseY - 1;
  var maxY = pdata.contains('kovcheg_thunderhawk_box_maxy') ? Number(pdata.getInt('kovcheg_thunderhawk_box_maxy')) : baseY + 11;
  var minZ = pdata.contains('kovcheg_thunderhawk_box_minz') ? Number(pdata.getInt('kovcheg_thunderhawk_box_minz')) : 227;
  var maxZ = pdata.contains('kovcheg_thunderhawk_box_maxz') ? Number(pdata.getInt('kovcheg_thunderhawk_box_maxz')) : 253;

  for (step = 0; step <= 12; step++) {
    cx = pos.x + dir.stepX * step;
    cy = pos.y + dir.stepY * step;
    cz = pos.z + dir.stepZ * step;
    if (cx >= minX && cx <= maxX && cy >= minY && cy <= maxY && cz >= minZ && cz <= maxZ) {
      event.setCanceled(true);
      return;
    }
  }
});
