// priority: 3
// Реактивные эффекты пламени и дыма для собранного корабля «Ковчег-07» (Thunderhawk v6b).
// Спавнит направленные частицы за 6 соплами (alexscaves:radon_lamp_light_blue + воздух на z+1)
// только для отслеживаемого корабля VS2 (kovcheg_thunderhawk_ship_id).

var FxJavaLong = Java.loadClass('java.lang.Long');
var FxVector3d = Java.loadClass('org.joml.Vector3d');

var fxCache = {
  shipId: '',
  nozzles: []
};

var fxStats = {
  emittedTotal: 0,
  lastSpeed: 0,
  lastEmitTick: -1,
  lastNozzleCount: 0
};

var fxErrorLogged = false;

function getFxShipWorld(server) {
  if (!server || !server.getShipObjectWorld) return null;
  try {
    return server.getShipObjectWorld();
  } catch (e) {
    return null;
  }
}

function getTrackedFxShip(server) {
  var pdata = server.persistentData;
  if (!pdata.contains('kovcheg_thunderhawk_ship_id')) return null;
  var idStr = String(pdata.getString('kovcheg_thunderhawk_ship_id') || '');
  if (!idStr) return null;
  var sw = getFxShipWorld(server);
  if (!sw) return null;
  try {
    var numId = FxJavaLong.parseLong(idStr);
    var ship = sw.getLoadedShips().getById(numId);
    return ship;
  } catch (e) {
    return null;
  }
}

function scanShipNozzles(overworld, ship) {
  var found = [];
  if (!overworld || !ship) return found;
  var aabb = ship.getShipAABB();
  if (!aabb) return found;
  var minX = Math.floor(Number(aabb.minX()));
  var maxX = Math.floor(Number(aabb.maxX()));
  var minY = Math.floor(Number(aabb.minY()));
  var maxY = Math.floor(Number(aabb.maxY()));
  var minZ = Math.floor(Number(aabb.minZ()));
  var maxZ = Math.floor(Number(aabb.maxZ()));
  var x = 0;
  var y = 0;
  var z = 0;
  var checks = 0;
  var bid = '';
  var backId = '';
  var sideId = '';
  for (x = minX; x <= maxX; x++) {
    for (y = minY; y <= maxY; y++) {
      for (z = minZ; z <= maxZ; z++) {
        checks++;
        if (checks > 100000) {
          console.warn('[Kovcheg/ThrusterFX] scanShipNozzles reached 100000 checks limit for ship ' + ship.getId());
          return found;
        }
        bid = String(overworld.getBlock(x, y, z).id);
        if (bid !== 'alexscaves:radon_lamp_light_blue') continue;
        backId = String(overworld.getBlock(x, y, z + 1).id);
        if (backId !== 'minecraft:air') continue;
        sideId = String(overworld.getBlock(x - 1, y, z + 1).id);
        found.push({
          x: x + 0.5,
          y: y + 0.5,
          z: z + 1.08,
          isMain: sideId === 'chisel:vents/iron_block'
        });
      }
    }
  }
  return found;
}

function emitThrusterParticle(overworld, particleId, x, y, z, vx, vy, vz, speed, forceEmit) {
  if (!forceEmit && overworld.players.size() === 0) return 0;
  overworld.spawnParticles(particleId, true, x, y, z, vx, vy, vz, 0, speed);
  fxStats.emittedTotal++;
  return 1;
}

function runThrusterFxStep(server, overworld, ship, overrideSpeed, forceEmit, tickCount) {
  if (!overworld || !ship) return 0;
  var idStr = String(ship.getId());
  if (fxCache.shipId !== idStr || (fxCache.nozzles.length === 0 && tickCount % 100 === 0)) {
    fxCache.shipId = idStr;
    fxCache.nozzles = scanShipNozzles(overworld, ship);
  }
  var nozzles = fxCache.nozzles;
  if (!nozzles || nozzles.length === 0) return 0;

  var tf = ship.getTransform();
  var mat = tf.getShipToWorld();
  var speed = 0;
  if (overrideSpeed !== null && overrideSpeed !== undefined) {
    speed = Number(overrideSpeed);
  } else {
    var vel = ship.getVelocity();
    var fwd = new FxVector3d(0, 0, -1);
    tf.transformDirectionNoScalingFromShipToWorld(new FxVector3d(0, 0, -1), fwd);
    var flen = fwd.length();
    if (flen > 1e-6) fwd.div(flen);
    var fwdSpeed = vel.x() * fwd.x() + vel.y() * fwd.y() + vel.z() * fwd.z();
    speed = fwdSpeed > 0 ? fwdSpeed : 0;
  }

  var emitted = 0;
  var i = 0;
  var n = null;
  var wp = new FxVector3d();

  if (speed > 1.0) {
    if (tickCount % 2 !== 0) return 0;
    var dir = new FxVector3d(0, 0, 1);
    tf.transformDirectionNoScalingFromShipToWorld(new FxVector3d(0, 0, 1), dir);
    var dlen = dir.length();
    if (dlen > 1e-6) {
      dir.div(dlen);
    }
    var jetSpeed = Math.min(1.6, 0.45 + speed * 0.045);
    var spread = 0.09;
    var jx = 0;
    var jy = 0;
    var jz = 0;

    for (i = 0; i < nozzles.length; i++) {
      n = nozzles[i];
      wp.set(n.x, n.y, n.z);
      mat.transformPosition(wp);
      spread = n.isMain ? 0.16 : 0.09;
      jx = (Math.random() - 0.5) * 2.0 * spread;
      jy = (Math.random() - 0.5) * 2.0 * spread;
      jz = (Math.random() - 0.5) * 2.0 * spread;

      if (n.isMain) {
        emitted += emitThrusterParticle(overworld, 'minecraft:soul_fire_flame', wp.x + jx, wp.y + jy, wp.z + jz, dir.x, dir.y, dir.z, jetSpeed * 1.15, forceEmit);
        emitted += emitThrusterParticle(overworld, 'minecraft:soul_fire_flame', wp.x - jx * 0.5, wp.y - jy * 0.5, wp.z - jz * 0.5, dir.x, dir.y, dir.z, jetSpeed * 1.0, forceEmit);
        emitted += emitThrusterParticle(overworld, 'minecraft:flame', wp.x + jx * 0.7, wp.y + jy * 0.7, wp.z + jz * 0.7, dir.x, dir.y, dir.z, jetSpeed * 0.85, forceEmit);
        emitted += emitThrusterParticle(overworld, 'minecraft:large_smoke', wp.x, wp.y, wp.z, dir.x, dir.y, dir.z, jetSpeed * 0.4, forceEmit);
      } else {
        emitted += emitThrusterParticle(overworld, 'minecraft:soul_fire_flame', wp.x + jx, wp.y + jy, wp.z + jz, dir.x, dir.y, dir.z, jetSpeed, forceEmit);
        emitted += emitThrusterParticle(overworld, 'minecraft:flame', wp.x - jx * 0.5, wp.y - jy * 0.5, wp.z - jz * 0.5, dir.x, dir.y, dir.z, jetSpeed * 0.7, forceEmit);
        if (tickCount % 4 === 0) {
          emitted += emitThrusterParticle(overworld, 'minecraft:campfire_cosy_smoke', wp.x, wp.y, wp.z, dir.x, dir.y, dir.z, jetSpeed * 0.35, forceEmit);
        }
      }
    }
    fxStats.lastSpeed = speed;
    fxStats.lastEmitTick = tickCount;
    fxStats.lastNozzleCount = nozzles.length;
    return emitted;
  }

  // На стоянке в собранном виде (если корабль не статичен) — лёгкий дымок раз в 10 тиков из главных сопел
  if (!ship.isStatic() && tickCount % 10 === 0) {
    for (i = 0; i < nozzles.length; i++) {
      n = nozzles[i];
      if (!n.isMain) continue;
      wp.set(n.x, n.y, n.z);
      mat.transformPosition(wp);
      emitted += emitThrusterParticle(overworld, 'minecraft:campfire_cosy_smoke', wp.x, wp.y, wp.z, 0.0, 1.0, 0.0, 0.025, forceEmit);
    }
  }
  fxStats.lastSpeed = speed;
  fxStats.lastNozzleCount = nozzles.length;
  return emitted;
}

ServerEvents.tick(event => {
  var srv = event.server;
  if (srv.tickCount % 2 !== 0) return;
  var ship = getTrackedFxShip(srv);
  if (!ship) {
    if (fxCache.shipId !== '') {
      fxCache.shipId = '';
      fxCache.nozzles = [];
    }
    return;
  }
  try {
    runThrusterFxStep(srv, srv.overworld(), ship, null, false, srv.tickCount);
  } catch (err) {
    if (!fxErrorLogged) {
      fxErrorLogged = true;
      console.error('[Kovcheg/ThrusterFX] Tick error: ' + err);
    }
  }
});

ServerEvents.commandRegistry(event => {
  var Commands = event.commands;
  event.register(
    Commands.literal('kovcheg_ship_thruster_test')
      .requires(src => src.hasPermission(2))
      .executes(ctx => {
        var srv = ctx.source.server;
        var overworld = srv.overworld();
        var pdata = srv.persistentData;
        var baseY = pdata.contains('kovcheg_thunderhawk_y') ? Number(pdata.getInt('kovcheg_thunderhawk_y')) : 63;

        var checks = [];
        var expectedNozzles = [
          ['nozzle_left_main', 315, baseY + 3, 247],
          ['nozzle_right_main', 325, baseY + 3, 247],
          ['nozzle_left_lower', 318, baseY + 2, 248],
          ['nozzle_right_lower', 322, baseY + 2, 248],
          ['nozzle_left_dorsal', 319, baseY + 6, 247],
          ['nozzle_right_dorsal', 321, baseY + 6, 247]
        ];
        var ni = 0;
        var en = null;
        var coreBlk = null;
        var airBlk = null;
        if (overworld) {
          for (ni = 0; ni < expectedNozzles.length; ni++) {
            en = expectedNozzles[ni];
            coreBlk = overworld.getBlock(en[1], en[2], en[3]);
            airBlk = overworld.getBlock(en[1], en[2], en[3] + 1);
            checks.push([
              en[0],
              Boolean(coreBlk && String(coreBlk.id) === 'alexscaves:radon_lamp_light_blue' && airBlk && String(airBlk.id) === 'minecraft:air')
            ]);
          }
        }

        var emittedIdle = -1;
        var emittedFlight2 = -1;
        var emittedFlight4 = -1;
        var prevShipId = pdata.contains('kovcheg_thunderhawk_ship_id') ? String(pdata.getString('kovcheg_thunderhawk_ship_id') || '') : '';
        if (overworld && getFxShipWorld(srv)) {
          var VSAssembler = Java.loadClass('org.valkyrienskies.mod.common.assembly.ShipAssembler');
          var HashSet = Java.loadClass('java.util.HashSet');
          var BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
          var testY = baseY + 25;
          srv.runCommandSilent('execute in minecraft:overworld run setblock 315 ' + testY + ' 240 alexscaves:scrap_metal');
          srv.runCommandSilent('execute in minecraft:overworld run setblock 316 ' + testY + ' 240 alexscaves:radon_lamp_light_blue');
          srv.runCommandSilent('execute in minecraft:overworld run setblock 316 ' + testY + ' 241 minecraft:air');
          var blockSet = new HashSet();
          blockSet.add(new BlockPos(315, testY, 240));
          blockSet.add(new BlockPos(316, testY, 240));
          var testShip = VSAssembler.assembleToShip(overworld, blockSet, 1.0);
          if (!testShip) {
            checks.push(['fx_ship_assembled', false]);
          } else {
            try {
              pdata.putString('kovcheg_thunderhawk_ship_id', String(testShip.getId()));
              fxCache.shipId = '';
              fxCache.nozzles = [];

              var tracked = getTrackedFxShip(srv) || getFxShipWorld(srv).getAllShips().getById(testShip.getId());
              checks.push(['fx_ship_tracked', Boolean(tracked && String(tracked.getId()) === String(testShip.getId()))]);

              var vel = testShip.getVelocity();
              checks.push(['fx_velocity_readable', Boolean(vel && isFinite(Number(vel.x())) && isFinite(Number(vel.y())) && isFinite(Number(vel.z())))]);

              var scanned = scanShipNozzles(overworld, testShip);
              checks.push(['fx_nozzle_scanned', scanned.length === 1]);

              if (scanned.length > 0) {
                var wpTest = new FxVector3d(scanned[0].x, scanned[0].y, scanned[0].z);
                testShip.getTransform().getShipToWorld().transformPosition(wpTest);
                checks.push(['fx_world_transform_finite', isFinite(wpTest.x) && isFinite(wpTest.y) && isFinite(wpTest.z)]);
              }

              emittedIdle = runThrusterFxStep(srv, overworld, testShip, 0.0, true, 2);
              emittedFlight2 = runThrusterFxStep(srv, overworld, testShip, 15.0, true, 2);
              emittedFlight4 = runThrusterFxStep(srv, overworld, testShip, 15.0, true, 4);
              checks.push(['fx_idle_suppressed', emittedIdle === 0]);
              checks.push(['fx_flight_emits_flame', emittedFlight2 >= 2]);
              checks.push(['fx_flight_emits_smoke', emittedFlight4 >= 3]);
            } finally {
              VSAssembler.INSTANCE.deleteShip(overworld, testShip, true, true);
              pdata.putString('kovcheg_thunderhawk_ship_id', prevShipId);
              fxCache.shipId = '';
              fxCache.nozzles = [];
            }
          }
        }

        var failed = checks.filter(c => !c[1]).map(c => c[0]);
        if (failed.length > 0) {
          ctx.source.sendFailure(Text.of('[Kovcheg/ThrusterFX] test: FAIL [' + failed.join(', ') + ']'));
          return 0;
        }
        ctx.source.sendSuccess(
          Text.of('[Kovcheg/ThrusterFX] test: PASS checks=' + checks.length + '/' + checks.length + ' emitted_idle=' + emittedIdle + ' emitted_flight2=' + emittedFlight2 + ' emitted_flight4=' + emittedFlight4),
          false
        );
        return 1;
      })
  );
});
