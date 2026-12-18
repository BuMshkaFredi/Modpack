// priority: 10
// Директор преследования и двухфазного пробуждения Sculk Horde (0.12.7) для KubeJS 1.20.1
// Использует верифицированный синтаксис команд /sculkhorde и /shd.

const PHASE_SLEEPING = 0; // Этап 1: Орда спит (UNACTIVATED)
const PHASE_SCOUTING = 1; // Этап 1 -> 2: Фаза 1 (ACTIVE, Undeveloped, разведка)
const PHASE_BREACH = 2;   // Этап 2 -> 3+: Фаза 2 (Immature -> Mature, Прорыв карантина)

// Утверждённые параметры (2026-12-17): Вариант Б1 + окно тишины 3-4 игровых дня
const HD_ModSavedData = Java.loadClass('com.github.sculkhorde.core.ModSavedData');
const HD_HordeState = Java.loadClass('com.github.sculkhorde.core.ModSavedData$HordeState');
const HD_SculkNodeBlock = Java.loadClass('com.github.sculkhorde.common.block.SculkNodeBlock');
const HD_BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
const HD_HeightmapTypes = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap$Types');
const HD_Level = Java.loadClass('net.minecraft.world.level.Level');
const HD_SculkHorde = Java.loadClass('com.github.sculkhorde.core.SculkHorde');
const HD_ModConfig = Java.loadClass('com.github.sculkhorde.core.ModConfig');
const HD_TickUnits = Java.loadClass('com.github.sculkhorde.util.TickUnits');
const HD_RaidEvent = Java.loadClass('com.github.sculkhorde.systems.event_system.events.RaidEvent.RaidEvent');
const HD_RaidState = Java.loadClass('com.github.sculkhorde.systems.event_system.events.RaidEvent.RaidEvent$State');
const HD_RaidFailure = Java.loadClass('com.github.sculkhorde.systems.event_system.events.RaidEvent.RaidEvent$failureType');
const DIRECTOR_TRACKED_RAIDS = [];
const EXACT_128_OFFSETS = [
  [128, 0], [-128, 0], [0, 128], [0, -128],
  [76, 103], [-76, 103], [76, -103], [-76, -103],
  [103, 76], [-103, 76], [103, -76], [-103, -76]
];
const FORCED_BREACH_OFFSETS = [
  [30, 0], [-30, 0], [0, 30], [0, -30],
  [22, 22], [-22, 22], [22, -22], [-22, -22],
  [36, 0], [-36, 0], [0, 36], [0, -36],
  [26, 26], [-26, 26], [26, -26], [-26, -26],
  [24, 0], [-24, 0], [0, 24], [0, -24]
];

const BALANCE_DEFAULTS = {
  stage1FailsafeDays: 10,
  stage2FailsafeDays: 20,
  directorTickInterval: 200, // каждые 10 секунд
  notorietyPerTickNearBase: 2,
  phase1NotorietyThreshold: 60,
  phase2NotorietyThreshold: 100,
  scoutCooldownTicks: 24000 * 3, // 3 игровых дня
  raidCooldownTicks: 24000 * 3,  // 3 игровых дня
  nodeCooldownTicks: 24000 * 4,  // 4 игровых дня
  forwardNodeMinDist: 112,
  forwardNodeMaxDist: 144,
  scoutMinDist: 80,
  scoutMaxDist: 120,
  phase1StartMass: 500,
  phase2PulseMass: 5000
};

function getDirectorState(server) {
  var data = server.persistentData;
  if (!data.contains('kovcheg_horde_phase')) data.putInt('kovcheg_horde_phase', PHASE_SLEEPING);
  if (!data.contains('kovcheg_base_notoriety')) data.putInt('kovcheg_base_notoriety', 0);
  if (!data.contains('kovcheg_phase1_day')) data.putInt('kovcheg_phase1_day', -1);
  if (!data.contains('kovcheg_director_clock')) data.putLong('kovcheg_director_clock', 0);
  if (!data.contains('kovcheg_last_scout_tick')) data.putLong('kovcheg_last_scout_tick', -1000000);
  if (!data.contains('kovcheg_last_raid_tick')) data.putLong('kovcheg_last_raid_tick', -1000000);
  if (!data.contains('kovcheg_last_node_tick')) data.putLong('kovcheg_last_node_tick', -1000000);
  if (!data.contains('kovcheg_last_raid_warn_clock')) data.putLong('kovcheg_last_raid_warn_clock', -1000000);

  // Автомиграция старых миров, где кулдауны сохранялись от сбрасываемого server.tickCount
  var clock = Number(data.getLong('kovcheg_director_clock'));
  if (Number(data.getLong('kovcheg_last_scout_tick')) > clock) data.putLong('kovcheg_last_scout_tick', -1000000);
  if (Number(data.getLong('kovcheg_last_raid_tick')) > clock) data.putLong('kovcheg_last_raid_tick', -1000000);
  if (Number(data.getLong('kovcheg_last_node_tick')) > clock) data.putLong('kovcheg_last_node_tick', -1000000);
  return data;
}

function getWorldDays(server) {
  var ow = server.overworld();
  var raw = (typeof ow.dayTime === 'function') ? ow.dayTime() : Number(ow.dayTime);
  return Math.floor(Number(raw) / 24000) || 0;
}

function isBaseFeatureId(idStr) {
  if (!idStr) return false;
  if (
    idStr.indexOf('chest') >= 0 ||
    idStr.indexOf('barrel') >= 0 ||
    idStr.indexOf('shulker_box') >= 0 ||
    idStr.indexOf('furnace') >= 0 ||
    idStr.indexOf('smoker') >= 0 ||
    idStr.indexOf('_bed') >= 0
  ) return true;
  if (
    idStr.indexOf('thermal:') === 0 ||
    idStr.indexOf('refinedstorage:') === 0 ||
    idStr.indexOf('sophisticatedstorage:') === 0 ||
    idStr.indexOf('securitycraft:') === 0 ||
    idStr.indexOf('apotheosis:') === 0 ||
    idStr.indexOf('tacz:gun_smith_table') === 0 ||
    idStr.indexOf('tacz:workbench_') === 0
  ) return true;
  return false;
}

function detectBaseClusterNear(overworld, px, py, pz) {
  if (!overworld) return null;
  var cx = Math.floor(px) >> 4;
  var cz = Math.floor(pz) >> 4;
  var sx = 0;
  var sy = 0;
  var sz = 0;
  var score = 0;

  try {
    var chunkSource = overworld.getChunkSource();
    for (var dcx = -1; dcx <= 1; dcx++) {
      for (var dcz = -1; dcz <= 1; dcz++) {
        var ch = chunkSource.getChunkNow(cx + dcx, cz + dcz);
        if (!ch) continue;
        var beMap = ch.getBlockEntities();
        if (!beMap || beMap.isEmpty()) continue;
        var vals = beMap.values().toArray();
        for (var i = 0; i < vals.length; i++) {
          var be = vals[i];
          if (!be) continue;
          var bp = be.getBlockPos();
          var bx = Number(bp.getX());
          var by = Number(bp.getY());
          var bz = Number(bp.getZ());
          if (Math.abs(bx - px) > 24 || Math.abs(bz - pz) > 24 || Math.abs(by - py) > 16) continue;
          var state = be.getBlockState();
          var bid = String(state.getBlock().getDescriptionId ? state.getBlock().getDescriptionId() : '');
          // getDescriptionId gives block.namespace.path -> normalize to namespace:path for prefix checks
          var parts = bid.split('.');
          var normId = parts.length >= 3 ? (parts[1] + ':' + parts.slice(2).join('.')) : bid;
          if (isBaseFeatureId(normId)) {
            sx += bx;
            sy += by;
            sz += bz;
            score++;
          }
        }
      }
    }
  } catch (err) {
    console.warn('[KovchegDirector] detectBaseClusterNear error: ' + err);
  }

  if (score < 4) return null;
  return {
    x: Math.round(sx / score),
    y: Math.max(64, Math.round(sy / score)),
    z: Math.round(sz / score),
    score: score
  };
}

function updateBaseAnchor(server, state) {
  var overworldPlayers = [];
  server.players.forEach(p => {
    if (!p.isSpectator() && String(p.level.dimension) === 'minecraft:overworld') {
      overworldPlayers.push(p);
    }
  });
  if (overworldPlayers.length === 0) {
    if (state.getBoolean('kovcheg_sim_anchor_enabled')) {
      var simAnchor = getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0 };
      state.putInt('kovcheg_base_x', simAnchor.x);
      state.putInt('kovcheg_base_y', simAnchor.y);
      state.putInt('kovcheg_base_z', simAnchor.z);
      return { x: simAnchor.x, y: simAnchor.y, z: simAnchor.z, players: [] };
    }
    return null;
  }

  var ow = server.overworld();
  var bestCluster = null;
  for (var i = 0; i < overworldPlayers.length; i++) {
    var pl = overworldPlayers[i];
    var cl = detectBaseClusterNear(ow, pl.x, pl.y, pl.z);
    if (cl && (!bestCluster || cl.score > bestCluster.score)) {
      bestCluster = cl;
    }
    try {
      if (typeof pl.getRespawnPosition === 'function') {
        var rp = pl.getRespawnPosition();
        var rdim = typeof pl.getRespawnDimension === 'function' ? String(pl.getRespawnDimension().location()) : 'minecraft:overworld';
        if (rp && rdim === 'minecraft:overworld') {
          var rcl = detectBaseClusterNear(ow, Number(rp.getX()), Number(rp.getY()), Number(rp.getZ()));
          if (rcl && (!bestCluster || rcl.score > bestCluster.score)) {
            bestCluster = rcl;
          }
        }
      }
    } catch (eRp) {}
  }

  var locked = state.getBoolean('kovcheg_base_locked');
  var oldAnchor = getStoredBaseAnchor(state);
  var oldScore = state.getInt('kovcheg_base_score');

  if (bestCluster) {
    var oldStillValid = false;
    if (locked && oldAnchor) {
      var oldCheck = detectBaseClusterNear(ow, oldAnchor.x, oldAnchor.y, oldAnchor.z);
      oldStillValid = oldCheck !== null && oldCheck.score >= 2;
    }
    if (!locked || !oldStillValid || bestCluster.score >= Math.floor(oldScore * 0.75)) {
      state.putInt('kovcheg_base_x', bestCluster.x);
      state.putInt('kovcheg_base_y', bestCluster.y);
      state.putInt('kovcheg_base_z', bestCluster.z);
      state.putInt('kovcheg_base_score', bestCluster.score);
      state.putBoolean('kovcheg_base_locked', true);
      return { x: bestCluster.x, y: bestCluster.y, z: bestCluster.z, players: overworldPlayers };
    }
    return { x: oldAnchor.x, y: oldAnchor.y, z: oldAnchor.z, players: overworldPlayers };
  }

  if (locked && oldAnchor) {
    return { x: oldAnchor.x, y: oldAnchor.y, z: oldAnchor.z, players: overworldPlayers };
  }

  // Fallback если база ещё не построена: центр если игроки рядом (< 128 бл), иначе первый игрок
  var ax = Math.floor(overworldPlayers[0].x);
  var ay = Math.max(64, Math.floor(overworldPlayers[0].y));
  var az = Math.floor(overworldPlayers[0].z);
  if (overworldPlayers.length > 1) {
    var dxp = overworldPlayers[1].x - overworldPlayers[0].x;
    var dzp = overworldPlayers[1].z - overworldPlayers[0].z;
    if (Math.sqrt(dxp * dxp + dzp * dzp) <= 128) {
      var sx2 = 0;
      var sy2 = 0;
      var sz2 = 0;
      for (var k = 0; k < overworldPlayers.length; k++) {
        sx2 += overworldPlayers[k].x;
        sy2 += overworldPlayers[k].y;
        sz2 += overworldPlayers[k].z;
      }
      ax = Math.floor(sx2 / overworldPlayers.length);
      ay = Math.max(64, Math.floor(sy2 / overworldPlayers.length));
      az = Math.floor(sz2 / overworldPlayers.length);
    }
  }

  state.putInt('kovcheg_base_x', ax);
  state.putInt('kovcheg_base_y', ay);
  state.putInt('kovcheg_base_z', az);
  return { x: ax, y: ay, z: az, players: overworldPlayers };
}

function getStoredBaseAnchor(state) {
  if (!state.contains('kovcheg_base_x')) return null;
  return {
    x: state.getInt('kovcheg_base_x'),
    y: state.getInt('kovcheg_base_y'),
    z: state.getInt('kovcheg_base_z')
  };
}

function ensureHordeActive() {
  try {
    var sd = HD_ModSavedData.getSaveData();
    if (sd && !sd.isHordeDefeated() && !sd.isHordeActive()) {
      sd.setHordeState(HD_HordeState.ACTIVE);
    }
  } catch (err) {}
}

function activatePhaseOne(server, reason) {
  var state = getDirectorState(server);
  if (state.getInt('kovcheg_horde_phase') >= PHASE_SCOUTING) return false;

  state.putInt('kovcheg_horde_phase', PHASE_SCOUTING);
  state.putInt('kovcheg_phase1_day', getWorldDays(server));
  state.putInt('kovcheg_base_notoriety', 0);

  // Перевод Sculk Horde 0.12.7 из UNACTIVATED в ACTIVE с низкой стартовой массой (Undeveloped)
  ensureHordeActive();
  server.runCommandSilent(`sculkhorde mass set ${BALANCE_DEFAULTS.phase1StartMass}`);

  server.tell(Text.red(`[Карантин] Фаза 1 пробуждения Орды (${reason || 'триггер'}): фиксируются скалк-разведчики...`));
  return true;
}

function activatePhaseTwo(server, reason) {
  var state = getDirectorState(server);
  if (state.getInt('kovcheg_horde_phase') >= PHASE_BREACH) return false;
  if (state.getInt('kovcheg_horde_phase') < PHASE_SCOUTING) {
    activatePhaseOne(server, 'предварительный переход');
  }

  state.putInt('kovcheg_horde_phase', PHASE_BREACH);
  state.putInt('kovcheg_base_notoriety', 0);

  // Прорыв карантина: импульс массы -> Immature (5000+) + активация узлов
  // Примечание: при mass >= 5000 (gravemind_mass_goal_for_immature_stage)
  // calulateCurrentState() само переводит Gravemind в Immature и HordeState в ACTIVE.
  ensureHordeActive();
  server.runCommandSilent(`sculkhorde mass add ${BALANCE_DEFAULTS.phase2PulseMass}`);
  try {
    if (HD_SculkHorde.gravemind && typeof HD_SculkHorde.gravemind.calulateCurrentState === 'function') {
      HD_SculkHorde.gravemind.calulateCurrentState();
    }
  } catch (err) {}
  activateSculkNodesDirect();

  // Fallback (2026-12-18): если в мире ещё 0 узлов, сразу разворачиваем узел ровно в 128 блоках от базы
  try {
    var sd = HD_ModSavedData.getSaveData();
    if (sd && sd.getNodeEntries().size() === 0) {
      var fallbackAnchor = updateBaseAnchor(server, state) || getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0 };
      deployForwardNode(server, fallbackAnchor);
      state.putLong('kovcheg_last_node_tick', Number(state.getLong('kovcheg_director_clock')));
    }
  } catch (err) {
    console.error('[KovchegDirector] phase2 node fallback error: ' + err);
  }

  server.tell(Text.darkRed(`[ПРОРЫВ КАРАНТИНА] Фаза 2 (${reason || 'триггер'}): Гравеминд перешёл в режим активного преследования!`));
  return true;
}

function pickOffsetPos(basePos, minDist, maxDist) {
  var dMin = Number(minDist) || 150;
  var dMax = Number(maxDist) || 300;
  var angle = Math.random() * 3.141592653589793 * 2.0;
  var dist = dMin + Math.random() * (dMax - dMin);
  var bx = (basePos && basePos.x !== undefined) ? (Number(basePos.x) || 0) : 0;
  var by = (basePos && basePos.y !== undefined) ? (Number(basePos.y) || 64) : 64;
  var bz = (basePos && basePos.z !== undefined) ? (Number(basePos.z) || 0) : 0;
  var tx = Math.floor(bx + Math.cos(angle) * dist);
  var tz = Math.floor(bz + Math.sin(angle) * dist);
  var ty = Math.max(64, by + 4);
  return { x: tx, y: ty, z: tz };
}

function spawnScoutPatrol(server, anchor) {
  var pos = pickOffsetPos(anchor, BALANCE_DEFAULTS.scoutMinDist, BALANCE_DEFAULTS.scoutMaxDist);
  server.runCommandSilent(`execute in minecraft:overworld positioned ${pos.x} ${pos.y} ${pos.z} run summon sculkhorde:sculk_phantom ~ ~12 ~`);
  server.runCommandSilent(`execute in minecraft:overworld positioned ${pos.x} ${pos.y} ${pos.z} run summon sculkhorde:sculk_zombie ~ ~1 ~`);
  server.runCommandSilent(`execute in minecraft:overworld positioned ${pos.x} ${pos.y} ${pos.z} run summon sculkhorde:sculk_mite ~2 ~1 ~`);

  if (anchor.players && anchor.players.length > 0) {
    var scoutTarget = anchor.players[0];
    server.runCommandSilent(`effect give ${scoutTarget.username} sculkhorde:sculk_lure 60 0 true`);
  }
  server.tell(Text.gold('[Орда знает вас] Скалк-разведчики вышли на след вашей базы...'));
}

function reportRaidSkip(server, reason, forceNotify) {
  console.warn('[KovchegDirector] Рейд отложен: ' + reason);
  var state = getDirectorState(server);
  var clock = Number(state.getLong('kovcheg_director_clock'));
  var lastWarn = Number(state.getLong('kovcheg_last_raid_warn_clock'));
  if (forceNotify || (clock - lastWarn) >= 1200) {
    state.putLong('kovcheg_last_raid_warn_clock', clock);
    server.tell(Text.yellow('[KovchegDirector] Рейд отложен: ' + reason));
  }
}

function activateSculkNodesDirect() {
  try {
    var sd = HD_ModSavedData.getSaveData();
    if (!sd) return;
    var entries = sd.getNodeEntries();
    if (!entries || entries.size() === 0) return;
    var activated = 0;
    for (var i = 0; i < entries.size(); i++) {
      var entry = entries.get(i);
      if (entry && !entry.isActive()) {
        entry.setActive(true);
        activated++;
        break;
      }
    }
    if (activated === 0 && entries.size() > 0) {
      entries.get(0).setActive(true);
    }
  } catch (err) {
    console.warn('[KovchegDirector] activateSculkNodesDirect error: ' + err);
  }
}

function saveTrackedRaids(server) {
  try {
    var arr = [];
    for (var i = 0; i < DIRECTOR_TRACKED_RAIDS.length; i++) {
      var e = DIRECTOR_TRACKED_RAIDS[i];
      if (!e || !e.raid) continue;
      arr.push({
        uuid: String(e.raid.getEventUUID()),
        anchorX: Number(e.anchorX),
        anchorY: Number(e.anchorY),
        anchorZ: Number(e.anchorZ),
        skippedScout: Boolean(e.skippedScout),
        forcedBreach: Boolean(e.forcedBreach)
      });
    }
    server.persistentData.putString('kovcheg_tracked_raids', JSON.stringify(arr));
  } catch (err) {
    console.warn('[KovchegDirector] saveTrackedRaids error: ' + err);
  }
}

var TRACKED_RAIDS_RESTORED = false;
function restoreTrackedRaids(server) {
  if (TRACKED_RAIDS_RESTORED) return;
  TRACKED_RAIDS_RESTORED = true;
  try {
    var pdata = server.persistentData;
    if (!pdata.contains('kovcheg_tracked_raids')) return;
    var raw = String(pdata.getString('kovcheg_tracked_raids') || '[]');
    var arr = JSON.parse(raw);
    if (!arr || !arr.length) return;
    var evMap = HD_SculkHorde.eventSystem.getEvents();
    if (!evMap) return;
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item || !item.uuid) continue;
      var foundRaid = null;
      var vals = evMap.values().toArray();
      for (var j = 0; j < vals.length; j++) {
        if (String(vals[j].getEventUUID()) === String(item.uuid)) {
          foundRaid = vals[j];
          break;
        }
      }
      if (foundRaid && foundRaid.canContinue()) {
        DIRECTOR_TRACKED_RAIDS.push({
          raid: foundRaid,
          anchorPos: new HD_BlockPos(item.anchorX | 0, item.anchorY | 0, item.anchorZ | 0),
          anchorX: Number(item.anchorX),
          anchorY: Number(item.anchorY),
          anchorZ: Number(item.anchorZ),
          skippedScout: Boolean(item.skippedScout),
          forcedBreach: Boolean(item.forcedBreach)
        });
      }
    }
    saveTrackedRaids(server);
  } catch (err) {
    console.warn('[KovchegDirector] restoreTrackedRaids error: ' + err);
  }
}

function triggerHordeRaid(server, anchor, forceNotify) {
  try {
    if (!HD_ModConfig.SERVER.sculk_raid_enabled.get()) {
      reportRaidSkip(server, 'рейды отключены в конфиге (sculk_raid_enabled=false)', forceNotify);
      return false;
    }

    var sd = HD_ModSavedData.getSaveData();
    if (!sd) {
      reportRaidSkip(server, 'saveData Sculk Horde недоступны', forceNotify);
      return false;
    }
    if (sd.isHordeDefeated()) {
      reportRaidSkip(server, 'Орда уже повержена (isHordeDefeated=true)', forceNotify);
      return false;
    }
    ensureHordeActive();

    var activeRaidState = null;
    var evIt = HD_SculkHorde.eventSystem.getEvents().values().iterator();
    while (evIt.hasNext()) {
      var ev = evIt.next();
      if (ev instanceof HD_RaidEvent && ev.canContinue()) {
        activeRaidState = String(ev.getState());
        break;
      }
    }
    if (activeRaidState !== null) {
      reportRaidSkip(server, 'уже активен рейд Орды (state=' + activeRaidState + ')', forceNotify);
      return false;
    }

    var ow = server.overworld();
    var tx = Math.floor(anchor ? anchor.x : 0);
    var ty = Math.floor(anchor ? anchor.y : 65);
    var tz = Math.floor(anchor ? anchor.z : 0);
    ow.getChunk(tx >> 4, tz >> 4);

    // Приземляем точку интереса на твёрдый блок (BlockSearcher рейда стартует от поверхности)
    var targetPos = new HD_BlockPos(tx, ty, tz);
    var minY = -64;
    for (var step = 0; step < 64; step++) {
      if (!ow.getBlockState(targetPos).isAir() || targetPos.getY() <= minY) break;
      targetPos = targetPos.below();
    }
    if (ow.getBlockState(targetPos).isAir()) {
      var hmY = Math.max(64, Number(ow.getHeight(HD_HeightmapTypes.MOTION_BLOCKING_NO_LEAVES, tx, tz)) - 1);
      targetPos = new HD_BlockPos(tx, hmY, tz);
    }

    // Аналог DevRaidWand.removeNoRaidZoneAtBlockPos: очищаем устаревшую NoRaidZone у базы
    var noRaidZones = sd.getNoRaidZoneEntries();
    for (var zi = noRaidZones.size() - 1; zi >= 0; zi--) {
      if (noRaidZones.get(zi).isBlockPosInRadius(ow, targetPos)) {
        noRaidZones.remove(zi);
      }
    }

    sd.getAreasOfInterestEntries().clear();
    var aoiOpt = sd.addAreaOfInterestToMemory(ow, targetPos);
    if (!aoiOpt.isPresent()) {
      reportRaidSkip(server, 'нет области интереса (addAreaOfInterestToMemory вернул empty в ' + targetPos.getX() + ', ' + targetPos.getY() + ', ' + targetPos.getZ() + ')', forceNotify);
      return false;
    }

    var raid = new HD_RaidEvent(HD_Level.OVERWORLD);
    raid.setAreaOfInterestEntry(aoiOpt.get());
    raid.setMaxWaves(10);
    raid.setState(HD_RaidState.EVENT_INITIALIZATION);
    var cdMin = Number(HD_ModConfig.SERVER.sculk_raid_global_cooldown_between_raids_minutes.get());
    sd.setTicksSinceLastRaid(HD_TickUnits.convertMinutesToTicks(cdMin) + 20);
    HD_SculkHorde.eventSystem.addEvent(raid);
    if (!raid.isEventActive()) {
      raid.setEventActive(true);
    }
    DIRECTOR_TRACKED_RAIDS.push({
      raid: raid,
      anchorPos: targetPos,
      anchorX: Number(targetPos.getX()),
      anchorY: Number(targetPos.getY()),
      anchorZ: Number(targetPos.getZ()),
      skippedScout: false,
      forcedBreach: false
    });
    saveTrackedRaids(server);

    if (anchor && anchor.players && anchor.players.length > 0) {
      var raidTarget = anchor.players[0];
      server.runCommandSilent(`effect give ${raidTarget.username} sculkhorde:sculk_lure 180 0 true`);
    }

    console.info('[KovchegDirector] Started RaidEvent at (' + targetPos.getX() + ', ' + targetPos.getY() + ', ' + targetPos.getZ() + ') state=' + raid.getState() + ' active=' + raid.isEventActive() + ' canStart=' + raid.canStart() + ' canContinue=' + raid.canContinue() + ' failure=' + raid.getFailure() + ' players=' + server.getPlayerCount() + ' raidCdOver=' + sd.isRaidCooldownOver());
    server.tell(Text.darkRed('[Орда знает вас] Зафиксирован целевой рейд Sculk Horde к координатам крепости (' + targetPos.getX() + ', ' + targetPos.getY() + ', ' + targetPos.getZ() + ')!'));
    return true;
  } catch (err) {
    reportRaidSkip(server, 'ошибка при запуске рейда: ' + err, forceNotify);
    return false;
  }
}

function deployForwardNode(server, basePos) {
  try {
    var sd = HD_ModSavedData.getSaveData();
    if (sd && sd.getNodeEntries().size() === 0) {
      var off = EXACT_128_OFFSETS[Math.floor(Math.random() * EXACT_128_OFFSETS.length)];
      var nx = Math.floor(basePos.x) + off[0];
      var nz = Math.floor(basePos.z) + off[1];
      var ow = server.overworld();
      ow.getChunk(nx >> 4, nz >> 4);
      var ny = Math.max(64, Number(ow.getHeight(HD_HeightmapTypes.MOTION_BLOCKING_NO_LEAVES, nx, nz)));
      HD_SculkNodeBlock.PlaceNode(ow, new HD_BlockPos(nx, ny, nz), false);
      activateSculkNodesDirect();
      server.tell(Text.red(`[Внимание] Передовой Sculk Node (fallback) развёрнут ровно в 128 блоках от крепости (${nx}, ${ny}, ${nz})!`));
      return true;
    }

    var pos = pickOffsetPos(basePos, BALANCE_DEFAULTS.forwardNodeMinDist, BALANCE_DEFAULTS.forwardNodeMaxDist);
    var ow2 = server.overworld();
    ow2.getChunk(pos.x >> 4, pos.z >> 4);
    pos.y = Math.max(64, Number(ow2.getHeight(HD_HeightmapTypes.MOTION_BLOCKING_NO_LEAVES, pos.x, pos.z)));

    if (sd) {
      var entries = sd.getNodeEntries();
      var hasInactive = false;
      for (var i = 0; i < entries.size(); i++) {
        if (!entries.get(i).isActive()) {
          hasInactive = true;
          break;
        }
      }
      if (!hasInactive && entries.size() > 0) {
        entries.get(0).setActive(false);
      }
    }

    server.runCommandSilent(`execute in minecraft:overworld positioned ${pos.x} ${pos.y} ${pos.z} run shd node move_most_inactive_node_to_me`);
    activateSculkNodesDirect();

    var moved = true;
    if (sd && sd.getNodeEntries().size() > 0) {
      moved = false;
      var entriesAfter = sd.getNodeEntries();
      for (var j = 0; j < entriesAfter.size(); j++) {
        var np = entriesAfter.get(j).getPosition();
        if (Math.abs(Number(np.getX()) - pos.x) <= 2 && Math.abs(Number(np.getZ()) - pos.z) <= 2) {
          moved = true;
          break;
        }
      }
    }
    if (!moved) {
      console.warn('[KovchegDirector] deployForwardNode skipped: no node moved to target ' + pos.x + ',' + pos.y + ',' + pos.z);
      return false;
    }

    var bx = (basePos && basePos.x !== undefined) ? (Number(basePos.x) || 0) : 0;
    var bz = (basePos && basePos.z !== undefined) ? (Number(basePos.z) || 0) : 0;
    var dx = Number(pos.x) - bx;
    var dz = Number(pos.z) - bz;
    var nodeDist = Math.round(Math.sqrt(dx * dx + dz * dz));
    server.tell(Text.red(`[Внимание] Передовой Sculk Node обнаружен примерно в ${nodeDist} блоках от крепости!`));
    return true;
  } catch (err) {
    console.error('[KovchegDirector] deployForwardNode error: ' + err);
    return false;
  }
}

function processDirectorTick(server) {
  var state = getDirectorState(server);
  try {
    var sdCheck = HD_ModSavedData.getSaveData();
    if (sdCheck && sdCheck.isHordeDefeated()) return;
  } catch (eDef) {}

  var phase = state.getInt('kovcheg_horde_phase');
  var worldDays = getWorldDays(server);
  var nowTick = Number(state.getLong('kovcheg_director_clock'));
  if (server.getPlayerCount() > 0 || state.getBoolean('kovcheg_sim_anchor_enabled')) {
    nowTick += BALANCE_DEFAULTS.directorTickInterval;
    state.putLong('kovcheg_director_clock', nowTick);
  }

  // Страховочный таймер Этапа 1
  if (phase === PHASE_SLEEPING && worldDays >= BALANCE_DEFAULTS.stage1FailsafeDays) {
    activatePhaseOne(server, `страховочный таймер (${BALANCE_DEFAULTS.stage1FailsafeDays} дн.)`);
    return;
  }

  // Страховочный таймер Этапа 2
  var phase1Day = state.getInt('kovcheg_phase1_day');
  if (phase === PHASE_SCOUTING && phase1Day >= 0 && worldDays >= phase1Day + BALANCE_DEFAULTS.stage2FailsafeDays) {
    activatePhaseTwo(server, `страховочный таймер (${BALANCE_DEFAULTS.stage2FailsafeDays} дн.)`);
    return;
  }

  if (phase < PHASE_SCOUTING) return;

  var anchor = updateBaseAnchor(server, state);
  if (!anchor) return;

  var cap = phase === PHASE_SCOUTING ? BALANCE_DEFAULTS.phase1NotorietyThreshold : BALANCE_DEFAULTS.phase2NotorietyThreshold;
  var notoriety = Math.min(cap, state.getInt('kovcheg_base_notoriety') + BALANCE_DEFAULTS.notorietyPerTickNearBase);
  state.putInt('kovcheg_base_notoriety', notoriety);

  if (phase === PHASE_SCOUTING) {
    var lastScout = Number(state.getLong('kovcheg_last_scout_tick'));
    if (notoriety >= BALANCE_DEFAULTS.phase1NotorietyThreshold && (nowTick - lastScout) >= BALANCE_DEFAULTS.scoutCooldownTicks) {
      state.putLong('kovcheg_last_scout_tick', nowTick);
      state.putInt('kovcheg_base_notoriety', 0);
      spawnScoutPatrol(server, anchor);
    }
  } else if (phase >= PHASE_BREACH) {
    var lastRaid = Number(state.getLong('kovcheg_last_raid_tick'));
    var lastNode = Number(state.getLong('kovcheg_last_node_tick'));
    if (notoriety >= BALANCE_DEFAULTS.phase2NotorietyThreshold && (nowTick - lastRaid) >= BALANCE_DEFAULTS.raidCooldownTicks) {
      if (triggerHordeRaid(server, anchor, false)) {
        state.putLong('kovcheg_last_raid_tick', nowTick);
        state.putInt('kovcheg_base_notoriety', 0);
      }
    }
    if ((nowTick - lastNode) >= BALANCE_DEFAULTS.nodeCooldownTicks) {
      if (deployForwardNode(server, anchor)) {
        state.putLong('kovcheg_last_node_tick', nowTick);
      }
    }
  }
}

function findForcedBreachSpawnPos(ow, entry) {
  var ax = (entry.anchorX | 0);
  var az = (entry.anchorZ | 0);
  var baseY = Math.max(64, (entry.anchorY | 0));
  var startY = Math.min(200, baseY + 20) | 0;
  var endY = Math.max(-60, baseY - 20) | 0;

  for (var oi = 0; oi < FORCED_BREACH_OFFSETS.length; oi++) {
    var sx = (ax + FORCED_BREACH_OFFSETS[oi][0]) | 0;
    var sz = (az + FORCED_BREACH_OFFSETS[oi][1]) | 0;
    ow.getChunk(sx >> 4, sz >> 4);
    for (var y = startY; y >= endY; y--) {
      var groundPos = new HD_BlockPos(sx, y, sz);
      var gs = ow.getBlockState(groundPos);
      if (gs.isAir() || !gs.getFluidState().isEmpty()) continue;
      if (ow.getBlockState(new HD_BlockPos(sx, y + 1, sz)).isAir() &&
          ow.getBlockState(new HD_BlockPos(sx, y + 2, sz)).isAir()) {
        return groundPos;
      }
    }
  }
  return new HD_BlockPos((ax + 30) | 0, (baseY - 1) | 0, az);
}

function forceDirectorRaidBreach(server, entry) {
  var ow = server.overworld();
  var forcedSpawnPos = findForcedBreachSpawnPos(ow, entry);
  var raid = entry.raid;

  raid.setFailure(HD_RaidFailure.NONE);
  raid.setBlockSearcher(null);
  raid.setMaxWaves(10);
  if (raid.getHighPriorityTargets().size() + raid.getMediumPriorityTargets().size() === 0) {
    raid.getMediumPriorityTargets().add(entry.anchorPos);
    raid.setRaidLocation(entry.anchorPos);
    raid.setRaidCenter(entry.anchorPos);
  } else if (raid.getRaidCenter().equals(HD_BlockPos.ZERO)) {
    raid.setRaidCenter(entry.anchorPos);
  }
  raid.advanceToNextObjective();
  raid.setSpawnLocation(forcedSpawnPos);
  var furthest = Number(raid.getDistanceOfFurthestObjective());
  var raidRad = (isFinite(furthest) ? Math.max(48, Math.floor(furthest)) : 48) | 0;
  raid.setCurrentRaidRadius(raidRad);
  raid.loadRaidChunksCenter();
  raid.loadSpawningChunks();
  raid.setState(HD_RaidState.WAVE_INITIALIZATION);
  if (!raid.isEventActive()) {
    raid.setEventActive(true);
  }

  entry.forcedBreach = true;
  console.info('[KovchegDirector] Forced raid breach spawn at (' + forcedSpawnPos.getX() + ', ' + forcedSpawnPos.getY() + ', ' + forcedSpawnPos.getZ() + ') (maxWaves=' + raid.getMaxWaves() + ')');
  server.tell(Text.darkRed('[Орда знает вас] Периметр перекрыт — Орда разворачивает штурмовую группу прорыва у стен крепости (' + forcedSpawnPos.getX() + ', ' + (forcedSpawnPos.getY() + 1) + ', ' + forcedSpawnPos.getZ() + ')!'));
}

function processDirectorRaidFastForward(server) {
  for (var i = DIRECTOR_TRACKED_RAIDS.length - 1; i >= 0; i--) {
    var entry = DIRECTOR_TRACKED_RAIDS[i];
    var raid = entry.raid;
    try {
      var st = String(raid.getState());
      if (st === 'EVENT_INITIALIZATION' && !raid.isEventActive()) {
        raid.setEventActive(true);
      }
      if (st === 'SCOUTING') {
        raid.setMaxWaves(10);
        var eOpt = raid.getEndermanEntity();
        if (eOpt && eOpt.isPresent()) {
          eOpt.get().discard();
        }
        raid.setState(HD_RaidState.RAID_INITIALIZATION);
        entry.skippedScout = true;
        console.info('[KovchegDirector] Director raid skipped SCOUTING -> RAID_INITIALIZATION (maxWaves=' + raid.getMaxWaves() + ')');
      } else if (st === 'FAILURE' && !entry.forcedBreach) {
        forceDirectorRaidBreach(server, entry);
        DIRECTOR_TRACKED_RAIDS.splice(i, 1);
        saveTrackedRaids(server);
      } else if (st === 'WAVE_INITIALIZATION' || st === 'WAVE_ACTIVE' || st === 'FINISHED' || st === 'SUCCESS') {
        DIRECTOR_TRACKED_RAIDS.splice(i, 1);
        saveTrackedRaids(server);
      }
    } catch (err) {
      console.error('[KovchegDirector] processDirectorRaidFastForward error: ' + err);
      DIRECTOR_TRACKED_RAIDS.splice(i, 1);
      saveTrackedRaids(server);
    }
  }
}

ServerEvents.tick(event => {
  var server = event.server;
  restoreTrackedRaids(server);
  if (DIRECTOR_TRACKED_RAIDS.length > 0) {
    processDirectorRaidFastForward(server);
  }
  if (server.tickCount % BALANCE_DEFAULTS.directorTickInterval !== 0) return;
  processDirectorTick(server);
});

PlayerEvents.inventoryChanged(event => {
  var itemId = String(event.item.id);
  var server = event.server;
  if (!server) return;
  if (itemId === 'kubejs:quarantine_chip_t2') {
    activatePhaseOne(server, 'получен Чип допуска Тир 2');
  } else if (itemId === 'kubejs:containment_core_t3') {
    activatePhaseTwo(server, 'получено Ядро Контейнмента Тир 3');
  }
});

EntityEvents.death(event => {
  var entity = event.entity;
  if (!entity || entity.isPlayer()) return;
  var server = event.server;
  if (!server) return;

  if (String(entity.type) === 'alexscaves:forsaken') {
    activatePhaseTwo(server, 'повержен Forsaken');
  }
});

ServerEvents.commandRegistry(event => {
  var Commands = event.commands;
  event.register(
    Commands.literal('kovcheg_horde')
      .requires(src => src.hasPermission(2))
      .then(Commands.literal('status').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        var phase = state.getInt('kovcheg_horde_phase');
        var notoriety = state.getInt('kovcheg_base_notoriety');
        var days = getWorldDays(server);
        var clock = Number(state.getLong('kovcheg_director_clock'));
        var raidCdLeft = Math.max(0, BALANCE_DEFAULTS.raidCooldownTicks - (clock - Number(state.getLong('kovcheg_last_raid_tick'))));
        var nodeCdLeft = Math.max(0, BALANCE_DEFAULTS.nodeCooldownTicks - (clock - Number(state.getLong('kovcheg_last_node_tick'))));
        var nodesCount = -1;
        var aoiCount = -1;
        var defeated = false;
        var activeRaids = 0;
        try {
          var sd = HD_ModSavedData.getSaveData();
          if (sd) {
            nodesCount = sd.getNodeEntries().size();
            aoiCount = sd.getAreasOfInterestEntries().size();
            defeated = sd.isHordeDefeated();
          }
          var evIt = HD_SculkHorde.eventSystem.getEvents().values().iterator();
          while (evIt.hasNext()) {
            var ev = evIt.next();
            if (ev instanceof HD_RaidEvent && ev.canContinue()) activeRaids++;
          }
        } catch (err) {}
        server.tell(Text.aqua(`[KovchegDirector] phase=${phase}, notoriety=${notoriety}, worldDays=${days}, clock=${clock}, raidCdLeft=${raidCdLeft}, nodeCdLeft=${nodeCdLeft}, nodes=${nodesCount}, activeRaids=${activeRaids}, defeated=${defeated}, aoi=${aoiCount}`));
        return 1;
      }))
      .then(Commands.literal('phase1').executes(ctx => {
        try {
          var phase1Activated = activatePhaseOne(ctx.source.server, 'ручной вызов');
          ctx.source.server.tell(Text.green(`[KovchegDirector] phase1 -> ${phase1Activated ? 'activated' : 'already >= 1'}`));
          return 1;
        } catch (err) {
          console.error('[KovchegDirector] phase1 error: ' + err);
          return 0;
        }
      }))
      .then(Commands.literal('phase2').executes(ctx => {
        try {
          var phase2Activated = activatePhaseTwo(ctx.source.server, 'ручной вызов');
          ctx.source.server.tell(Text.green(`[KovchegDirector] phase2 -> ${phase2Activated ? 'activated' : 'already >= 2'}`));
          return 1;
        } catch (err) {
          console.error('[KovchegDirector] phase2 error: ' + err);
          return 0;
        }
      }))
      .then(Commands.literal('test_scout').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        var anchor = updateBaseAnchor(server, state) || getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0, players: [] };
        spawnScoutPatrol(server, anchor);
        return 1;
      }))
      .then(Commands.literal('test_node').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        var anchor = updateBaseAnchor(server, state) || getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0 };
        deployForwardNode(server, anchor);
        return 1;
      }))
      .then(Commands.literal('test_raid').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        var anchor = updateBaseAnchor(server, state) || getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0, players: [] };
        var started = triggerHordeRaid(server, anchor, true);
        server.tell(Text.green(`[KovchegDirector] test_raid -> ${started ? 'started' : 'skipped'}`));
        return started ? 1 : 0;
      }))
      .then(Commands.literal('selftest').executes(ctx => {
        var server = ctx.source.server;
        var mockAnchor = { x: 0, y: 65, z: 0, players: [{ username: 'KovchegDummy' }] };
        spawnScoutPatrol(server, mockAnchor);
        var started = triggerHordeRaid(server, mockAnchor, true);
        server.tell(Text.green(`[KovchegDirector] selftest -> scout_ok, raid=${started ? 'started' : 'skipped'}`));
        return started ? 1 : 0;
      }))
      .then(Commands.literal('sim_anchor')
        .then(Commands.literal('on').executes(ctx => {
          var server = ctx.source.server;
          var state = getDirectorState(server);
          state.putBoolean('kovcheg_sim_anchor_enabled', true);
          if (!state.contains('kovcheg_base_x')) {
            state.putInt('kovcheg_base_x', 0);
            state.putInt('kovcheg_base_y', 65);
            state.putInt('kovcheg_base_z', 0);
          }
          server.tell(Text.aqua(`[KovchegDirector] sim_anchor=ON (${state.getInt('kovcheg_base_x')}, ${state.getInt('kovcheg_base_y')}, ${state.getInt('kovcheg_base_z')})`));
          return 1;
        }))
        .then(Commands.literal('off').executes(ctx => {
          var server = ctx.source.server;
          var state = getDirectorState(server);
          state.putBoolean('kovcheg_sim_anchor_enabled', false);
        state.putBoolean('kovcheg_base_locked', false);
        state.putInt('kovcheg_base_score', 0);
          server.tell(Text.aqua('[KovchegDirector] sim_anchor=OFF'));
          return 1;
        }))
      )
      .then(Commands.literal('probe').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        var phase = state.getInt('kovcheg_horde_phase');
        var notoriety = state.getInt('kovcheg_base_notoriety');
        var days = getWorldDays(server);
        var clock = Number(state.getLong('kovcheg_director_clock'));
        var anchor = getStoredBaseAnchor(state) || { x: 0, y: 65, z: 0 };
        var mass = -1;
        var gmState = '?';
        var nodesCount = 0;
        var nodeInfo = 'none';
        var sculkBlocks = 0;
        var raidInfo = 'none';
        var sculkMobs = 0;
        var cursors = -1;
        try {
          var sd = HD_ModSavedData.getSaveData();
          if (sd) {
            mass = sd.getSculkAccumulatedMass();
            var nodes = sd.getNodeEntries();
            nodesCount = nodes.size();
            if (nodesCount > 0) {
              var np = nodes.get(0).getPosition();
              var dx = Number(np.getX()) - Number(anchor.x);
              var dz = Number(np.getZ()) - Number(anchor.z);
              var nd = Math.round(Math.sqrt(dx * dx + dz * dz));
              nodeInfo = `(${np.getX()},${np.getY()},${np.getZ()})@${nd}b`;
              var ow = server.overworld();
              ow.getChunk(np.getX() >> 4, np.getZ() >> 4);
              for (var ox = -16; ox <= 16; ox += 2) {
                for (var oz = -16; oz <= 16; oz += 2) {
                  for (var oy = -8; oy <= 8; oy++) {
                    var bid = String(ow.getBlockState(new HD_BlockPos(np.getX() + ox, np.getY() + oy, np.getZ() + oz)).getBlock().getDescriptionId());
                    if (bid.indexOf('sculk') >= 0) sculkBlocks++;
                  }
                }
              }
            }
          }
          if (HD_SculkHorde.gravemind) gmState = String(HD_SculkHorde.gravemind.getEvolutionState());
          if (HD_SculkHorde.cursorSystem && typeof HD_SculkHorde.cursorSystem.getSizeOfCursorList === 'function') {
            cursors = HD_SculkHorde.cursorSystem.getSizeOfCursorList();
          }
          var evIt = HD_SculkHorde.eventSystem.getEvents().values().iterator();
          var rParts = [];
          while (evIt.hasNext()) {
            var ev = evIt.next();
            if (ev instanceof HD_RaidEvent) {
              rParts.push(String(ev.getState()) + '(act=' + ev.isEventActive() + ',wave=' + ev.getCurrentWave() + '/' + ev.getMaxWaves() + ',fail=' + ev.getFailure() + ')');
            }
          }
          if (rParts.length > 0) raidInfo = rParts.join(';');
          server.overworld().entities.forEach(e => {
            if (e && e.isAlive() && String(e.type).indexOf('sculkhorde:') === 0) sculkMobs++;
          });
        } catch (err) {
          console.error('[KovchegProbe] error: ' + err);
        }
        server.tell(Text.aqua(`[KovchegProbe] day=${days} clock=${clock} phase=${phase} not=${notoriety} mass=${mass} gm=${gmState} nodes=${nodesCount}:${nodeInfo} sculkSample=${sculkBlocks} cursors=${cursors} mobs=${sculkMobs} raids=[${raidInfo}]`));
        return 1;
      }))
      .then(Commands.literal('reset').executes(ctx => {
        var server = ctx.source.server;
        var state = getDirectorState(server);
        state.putInt('kovcheg_horde_phase', PHASE_SLEEPING);
        state.putInt('kovcheg_base_notoriety', 0);
        state.putInt('kovcheg_phase1_day', -1);
        state.putBoolean('kovcheg_sim_anchor_enabled', false);
        state.putBoolean('kovcheg_base_locked', false);
        state.putInt('kovcheg_base_score', 0);
        state.putLong('kovcheg_director_clock', 0);
        state.putLong('kovcheg_last_scout_tick', -1000000);
        state.putLong('kovcheg_last_raid_tick', -1000000);
        state.putLong('kovcheg_last_node_tick', -1000000);
        state.putLong('kovcheg_last_raid_warn_clock', -1000000);
        server.runCommandSilent('sculkhorde mass set 0');
        try {
          var evMap = HD_SculkHorde.eventSystem.getEvents();
          var evKeys = evMap.keySet().toArray();
          for (var ki = 0; ki < evKeys.length; ki++) {
            var evObj = evMap.get(evKeys[ki]);
            if (evObj instanceof HD_RaidEvent) {
              evObj.setState(HD_RaidState.FINISHED);
              evMap.remove(evKeys[ki]);
            }
          }
          DIRECTOR_TRACKED_RAIDS.length = 0;
        } catch (err) {
          console.error('[KovchegDirector] reset raids cleanup error: ' + err);
        }
        server.tell(Text.yellow('[KovchegDirector] Сброс состояния директора выполнен.'));
        return 1;
      }))
      .then(Commands.literal('test_base_anchor').executes(ctx => {
        var server = ctx.source.server;
        var ow = server.overworld();
        ow.getChunk(200 >> 4, 200 >> 4);
        var coords = [
          [200, 200, 200, 'minecraft:chest'],
          [201, 200, 200, 'minecraft:chest'],
          [200, 200, 201, 'minecraft:barrel'],
          [201, 200, 201, 'minecraft:barrel'],
          [202, 200, 200, 'minecraft:furnace']
        ];
        var res = null;
        try {
          for (var ti = 0; ti < coords.length; ti++) {
            var c = coords[ti];
            server.runCommandSilent(`execute in minecraft:overworld run setblock ${c[0]} ${c[1]} ${c[2]} ${c[3]}`);
          }
          res = detectBaseClusterNear(ow, 202, 200, 202);
        } finally {
          for (var tj = 0; tj < coords.length; tj++) {
            var c2 = coords[tj];
            server.runCommandSilent(`execute in minecraft:overworld run setblock ${c2[0]} ${c2[1]} ${c2[2]} minecraft:air`);
          }
        }
        var ok = res !== null && res.score >= 5 && Math.abs(res.x - 201) <= 2 && Math.abs(res.z - 200) <= 2;
        var msg = `[KovchegDirector] test_base_anchor -> ${ok ? 'PASS' : 'FAIL'} (res=${res ? JSON.stringify(res) : 'null'})`;
        console.info(msg);
        server.tell(ok ? Text.green(msg) : Text.red(msg));
        return ok ? 1 : 0;
      }))
  );
});
