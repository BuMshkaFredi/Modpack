// priority: 5
// Замена дневного скейлинга сложности Improved Mobs (удалённого при переходе на Epic Siege Mod).
// Формула из старого конфига: "Difficulty Increase" = ["0.0-0.1", "250.0-0.0"] -> +0.1 каждые 2400 тиков = +1.0/день (кап d = 250).
// Учитывает пропущенное время сна и /time add через overworld.dayTime() (Punish Time Skip = true).

const DS_UUID = Java.loadClass('java.util.UUID');
const DS_Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
const DS_AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
const DS_ModOp = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
const DS_Mob = Java.loadClass('net.minecraft.world.entity.Mob');
const DS_Enemy = Java.loadClass('net.minecraft.world.entity.monster.Enemy');
const DS_Tamable = Java.loadClass('net.minecraft.world.entity.TamableAnimal');
const DS_EquipSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

const DS_HP_UUID = DS_UUID.fromString('d1ff5c01-2026-4000-8000-000000000001');
const DS_DMG_UUID = DS_UUID.fromString('d1ff5c01-2026-4000-8000-000000000002');
const DS_SPD_UUID = DS_UUID.fromString('d1ff5c01-2026-4000-8000-000000000003');
const DS_KB_UUID = DS_UUID.fromString('d1ff5c01-2026-4000-8000-000000000004');
const DS_SPD_BOOST_UUID = DS_UUID.fromString('d1ff5c01-2026-4000-8000-000000000005');
const DS_ANGEL_HP_UUID = DS_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000001');

// Боссы/крупные хищники и 8 мобов Sculk Horde, не реализующие Enemy (FlyingMob / WaterAnimal / PathfinderMob / DinosaurEntity)
const FORCE_SCALE_HOSTILES = {
  'alexscaves:tremorsaurus': true,
  'alexscaves:hullbreaker': true,
  'sculkhorde:sculk_stinger': true,
  'sculkhorde:sculk_salmon': true,
  'sculkhorde:sculk_squid': true,
  'sculkhorde:sculk_pufferfish': true,
  'sculkhorde:sculk_ghast': true,
  'sculkhorde:sculk_phantom': true,
  'sculkhorde:sculk_leech': true,
  'sculkhorde:sculk_guardian': true
};

// Полный чёрный список из старого Entity Configs (Improved Mobs) + союзные/сервисные сущности Sculk Horde
const DIFF_BLACKLIST = {
  'sculkhorde:golem_of_wrath': true,
  'sculkhorde:infestation_purifier': true,
  'valkyrienskies:vs_physics_entity': true,
  'minecraft:glow_squid': true,
  'minecraft:strider': true,
  'minecraft:trader_llama': true,
  'minecraft:parrot': true,
  'minecraft:horse': true,
  'minecraft:polar_bear': true,
  'minecraft:bat': true,
  'minecraft:wandering_trader': true,
  'minecraft:llama': true,
  'minecraft:pig': true,
  'minecraft:frog': true,
  'minecraft:iron_golem': true,
  'minecraft:turtle': true,
  'minecraft:sheep': true,
  'minecraft:tadpole': true,
  'minecraft:goat': true,
  'minecraft:dolphin': true,
  'minecraft:cod': true,
  'minecraft:donkey': true,
  'minecraft:squid': true,
  'minecraft:mule': true,
  'minecraft:skeleton_horse': true,
  'minecraft:sniffer': true,
  'minecraft:cow': true,
  'minecraft:zombie_horse': true,
  'minecraft:camel': true,
  'minecraft:bee': true,
  'minecraft:cat': true,
  'minecraft:pufferfish': true,
  'minecraft:salmon': true,
  'minecraft:fox': true,
  'minecraft:allay': true,
  'minecraft:tropical_fish': true,
  'minecraft:snow_golem': true,
  'minecraft:mooshroom': true,
  'minecraft:villager': true,
  'minecraft:ocelot': true,
  'minecraft:chicken': true,
  'minecraft:wolf': true,
  'minecraft:panda': true,
  'minecraft:rabbit': true,
  'minecraft:axolotl': true
};

const ARMOR_ELIGIBLE = {
  'minecraft:zombie': true,
  'minecraft:husk': true,
  'minecraft:drowned': true,
  'minecraft:skeleton': true,
  'minecraft:stray': true,
  'minecraft:wither_skeleton': true,
  'minecraft:zombified_piglin': true
};

const ARMOR_SLOTS = [
  { slot: DS_EquipSlot.HEAD, suffix: 'helmet' },
  { slot: DS_EquipSlot.CHEST, suffix: 'chestplate' },
  { slot: DS_EquipSlot.LEGS, suffix: 'leggings' },
  { slot: DS_EquipSlot.FEET, suffix: 'boots' }
];

function getWorldDayTime(server) {
  var ow = server.overworld();
  var raw = (typeof ow.dayTime === 'function') ? ow.dayTime() : Number(ow.dayTime);
  return Math.max(0, Number(raw) || 0);
}

function getWorldDifficulty(server) {
  var dayTime = getWorldDayTime(server);
  var steps = Math.floor(dayTime / 2400);
  var d = Math.min(250.0, Math.round(steps) * 0.1);
  return Math.round(d * 10) / 10;
}

function computeMultipliers(d) {
  return {
    d: d,
    hpMult: Math.min(5.0, 1.0 + d * 0.016),
    dmgMult: Math.min(3.0, 1.0 + d * 0.008),
    speedAdd: Math.min(0.1, d * 0.0008),
    kbAdd: Math.min(0.5, d * 0.002),
    projMult: Math.min(2.0, 1.0 + d * 0.008),
    explMult: Math.min(1.75, 1.0 + d * 0.003)
  };
}

function isScalableHostile(entity) {
  if (!entity || !entity.isAlive() || entity.player) return false;
  if (typeof entity.getAttribute !== 'function') return false;
  var typeId = String(entity.type);
  if (DIFF_BLACKLIST[typeId]) return false;
  if (entity instanceof DS_Tamable && entity.getOwnerUUID && entity.getOwnerUUID() !== null) return false;
  if (FORCE_SCALE_HOSTILES[typeId]) return true;
  if (!(entity instanceof DS_Mob) || !(entity instanceof DS_Enemy)) return false;
  return true;
}

function recalcEhpRatio(entity) {
  var hpAttr = entity.getAttribute(DS_Attributes.MAX_HEALTH);
  if (!hpAttr) return 1.0;
  var uncapped = Number(hpAttr.getBaseValue());
  hpAttr.getModifiers(DS_ModOp.ADDITION).forEach(mod => { uncapped += Number(mod.getAmount()); });
  var multBase = 1.0;
  hpAttr.getModifiers(DS_ModOp.MULTIPLY_BASE).forEach(mod => { multBase += Number(mod.getAmount()); });
  uncapped *= multBase;
  hpAttr.getModifiers(DS_ModOp.MULTIPLY_TOTAL).forEach(mod => { uncapped *= (1.0 + Number(mod.getAmount())); });
  var newMax = Number(entity.maxHealth);
  var ehpRatio = (newMax > 0 && uncapped > newMax + 0.5) ? (uncapped / newMax) : 1.0;
  entity.persistentData.putDouble('kovcheg_diff_ehp_ratio', ehpRatio);
  return ehpRatio;
}

function setAttrModifier(entity, attrKey, uuid, name, value, op) {
  var attr = entity.getAttribute(attrKey);
  if (!attr) return;
  if (attr.getModifier(uuid) !== null) {
    attr.removeModifier(uuid);
  }
  if (value > 0.000001) {
    attr.addPermanentModifier(new DS_AttributeModifier(uuid, name, value, op));
  }
}

function applyDifficultyToEntity(entity, d, isInitialSpawn) {
  if (!isScalableHostile(entity)) return false;
  var pdata = entity.persistentData;
  var hadKey = pdata.contains('kovcheg_diff_applied');
  if (hadKey) {
    var prev = Number(pdata.getDouble('kovcheg_diff_applied'));
    if (Math.abs(prev - d) < 0.001) return false;
  }

  var m = computeMultipliers(d);
  var oldMax = Number(entity.maxHealth);
  var oldHp = Number(entity.health);
  var ratio = oldMax > 0 ? Math.min(1.0, Math.max(0.01, oldHp / oldMax)) : 1.0;

  setAttrModifier(entity, DS_Attributes.MAX_HEALTH, DS_HP_UUID, 'kovcheg_diff_hp', m.hpMult - 1.0, DS_ModOp.MULTIPLY_TOTAL);
  setAttrModifier(entity, DS_Attributes.ATTACK_DAMAGE, DS_DMG_UUID, 'kovcheg_diff_dmg', m.dmgMult - 1.0, DS_ModOp.MULTIPLY_TOTAL);
  setAttrModifier(entity, DS_Attributes.MOVEMENT_SPEED, DS_SPD_UUID, 'kovcheg_diff_spd', m.speedAdd, DS_ModOp.ADDITION);
  setAttrModifier(entity, DS_Attributes.MOVEMENT_SPEED, DS_SPD_BOOST_UUID, 'kovcheg_esm_spd_boost', 0.2, DS_ModOp.MULTIPLY_TOTAL);
  setAttrModifier(entity, DS_Attributes.KNOCKBACK_RESISTANCE, DS_KB_UUID, 'kovcheg_diff_kb', m.kbAdd, DS_ModOp.ADDITION);

  pdata.putDouble('kovcheg_diff_applied', d);

  var newMax = Number(entity.maxHealth);
  recalcEhpRatio(entity);

  if (isInitialSpawn || !hadKey) {
    entity.setHealth(newMax);
  } else {
    entity.setHealth(Math.min(newMax, Math.max(1.0, newMax * ratio)));
  }
  return true;
}

function tryRollArmor(entity, d) {
  if (d < 10.0) return;
  var typeId = String(entity.type);
  if (!ARMOR_ELIGIBLE[typeId]) return;
  var pdata = entity.persistentData;
  if (pdata.getBoolean('kovcheg_diff_armor_rolled')) return;
  pdata.putBoolean('kovcheg_diff_armor_rolled', true);

  var baseChance = Math.min(0.75, 0.10 + d * 0.003);
  if (Math.random() > baseChance) return;

  var addChance = 0.30;
  var enchantChance = Math.min(0.70, 0.20 + d * 0.002);
  var protLvl = d >= 200 ? 3 : (d >= 100 ? 2 : 1);

  var mat = 'leather';
  if (d >= 160) {
    mat = (Math.random() < 0.35) ? 'diamond' : 'iron';
  } else if (d >= 80) {
    mat = 'iron';
  } else if (d >= 40) {
    mat = (Math.random() < 0.5) ? 'chainmail' : 'golden';
  }

  for (var i = 0; i < ARMOR_SLOTS.length; i++) {
    if (i > 0 && Math.random() > addChance) continue;
    var entry = ARMOR_SLOTS[i];
    try {
      var cur = entity.getItemBySlot(entry.slot);
      if (!cur || cur.isEmpty()) {
        var pieceMat = (mat === 'diamond' && i > 1) ? 'iron' : mat;
        var stack = Item.of(`minecraft:${pieceMat}_${entry.suffix}`);
        if (Math.random() < enchantChance) {
          stack.enchant('minecraft:protection', protLvl);
        }
        entity.setItemSlot(entry.slot, stack);
        entity.setDropChance(entry.slot, 0.0);
      }
    } catch (err) {
      // Игнорируем возможные ошибки экипировки у нестандартных подтипов
    }
  }
}

function syncAllLoadedEntities(server, d) {
  var updated = 0;
  server.allLevels.forEach(lvl => {
    lvl.entities.forEach(ent => {
      if (isScalableHostile(ent)) {
        if (applyDifficultyToEntity(ent, d, false)) {
          updated++;
        }
      }
    });
  });
  return updated;
}

EntityEvents.spawned(event => {
  var ent = event.entity;
  var srv = event.server;
  if (!srv || !isScalableHostile(ent)) return;

  var isNewSpawn = !ent.persistentData.contains('kovcheg_diff_applied');
  var d = getWorldDifficulty(srv);
  applyDifficultyToEntity(ent, d, isNewSpawn);
  tryRollArmor(ent, d);

  // Повторная синхронизация через 1 тик, чтобы корректно состыковаться с boss_balance.js
  srv.scheduleInTicks(1, () => {
    if (ent && ent.isAlive()) {
      var curD = getWorldDifficulty(srv);
      applyDifficultyToEntity(ent, curD, isNewSpawn);
      recalcEhpRatio(ent);
      if (isNewSpawn) {
        ent.setHealth(ent.maxHealth);
      }
    }
  });
});

ServerEvents.tick(event => {
  var srv = event.server;
  if (!srv || srv.tickCount % 200 !== 0) return;

  var d = getWorldDifficulty(srv);
  var sdata = srv.persistentData;
  var prevD = sdata.contains('kovcheg_difficulty') ? Number(sdata.getDouble('kovcheg_difficulty')) : -1.0;

  if (Math.abs(prevD - d) >= 0.05) {
    sdata.putDouble('kovcheg_difficulty', d);
    syncAllLoadedEntities(srv, d);
  }
});

ServerEvents.commandRegistry(event => {
  var { commands: Commands } = event;
  event.register(
    Commands.literal('kovcheg_diff')
      .then(
        Commands.literal('info').executes(ctx => {
          var srv = ctx.source.server;
          var dayTime = getWorldDayTime(srv);
          var day = (dayTime / 24000).toFixed(2);
          var d = getWorldDifficulty(srv);
          var m = computeMultipliers(d);
          ctx.source.sendSuccess(
            Text.of(
              `[KovchegDiff] day=${day} (dayTime=${dayTime}) d=${d.toFixed(1)}/250.0 | ` +
              `HP x${m.hpMult.toFixed(3)} | DMG x${m.dmgMult.toFixed(3)} | ` +
              `SPD +${m.speedAdd.toFixed(4)} | KB +${m.kbAdd.toFixed(3)} | ` +
              `Proj x${m.projMult.toFixed(3)} | Expl x${m.explMult.toFixed(3)}`
            ),
            false
          );
          return 1;
        })
      )
      .then(
        Commands.literal('sync')
          .requires(src => src.hasPermission(2))
          .executes(ctx => {
            var srv = ctx.source.server;
            var d = getWorldDifficulty(srv);
            srv.persistentData.putDouble('kovcheg_difficulty', d);
            var cnt = syncAllLoadedEntities(srv, d);
            ctx.source.sendSuccess(
              Text.of(`[KovchegDiff] Synced d=${d.toFixed(1)} across ${cnt} loaded hostile entities.`),
              true
            );
            return 1;
          })
      )
      .then(
        Commands.literal('test')
          .requires(src => src.hasPermission(2))
          .executes(ctx => {
            var dsSrv = ctx.source.server;
            var ow = dsSrv.overworld();
            var origTime = getWorldDayTime(dsSrv);
            var spawned = [];
            var passed = 0;
            var total = 0;

            function check(label, cond, details) {
              total++;
              if (cond) {
                passed++;
                console.info('[KovchegDiffTest] OK: ' + label + ' (' + details + ')');
              } else {
                console.error('[KovchegDiffTest] FAIL: ' + label + ' (' + details + ')');
              }
            }

            function setDayTimeSafe(ticks) {
              if (typeof ow.setDayTime === 'function') {
                ow.setDayTime(ticks);
              } else {
                dsSrv.runCommandSilent('time set ' + ticks);
              }
            }

            function spawnAt(id, x, y, z) {
              var e = ow.createEntity(id);
              if (typeof e.setPosition === 'function') {
                e.setPosition(x, y, z);
              } else if (typeof e.setPos === 'function') {
                e.setPos(x, y, z);
              }
              if (typeof e.spawn === 'function') {
                e.spawn();
              } else {
                ow.addFreshEntity(e);
              }
              spawned.push(e);
              return e;
            }

            try {
              // 1. День 0 (базовые значения)
              setDayTimeSafe(0);
              var dsD0 = getWorldDifficulty(dsSrv);
              var dsZ0 = spawnAt('minecraft:zombie', 10, 80, 10);
              applyDifficultyToEntity(dsZ0, dsD0, true);
              var dsZ0Hp = Number(dsZ0.maxHealth);
              var dsZ0Dmg = Number(dsZ0.getAttributeValue(DS_Attributes.ATTACK_DAMAGE));
              check('Day 0 zombie HP=20, DMG=3', Math.abs(dsZ0Hp - 20.0) < 0.01 && Math.abs(dsZ0Dmg - 3.0) < 0.01, 'd=' + dsD0 + ', hp=' + dsZ0Hp + ', dmg=' + dsZ0Dmg);

              // 2. День 250 (/time add эквивалент -> dayTime = 6 000 000)
              setDayTimeSafe(6000000);
              var dsD250 = getWorldDifficulty(dsSrv);
              var dsZ250 = spawnAt('minecraft:zombie', 12, 80, 10);
              applyDifficultyToEntity(dsZ250, dsD250, true);
              var dsZ250Hp = Number(dsZ250.maxHealth);
              var dsZ250Dmg = Number(dsZ250.getAttributeValue(DS_Attributes.ATTACK_DAMAGE));
              var dsZ250SpdMod = dsZ250.getAttribute(DS_Attributes.MOVEMENT_SPEED).getModifier(DS_SPD_UUID);
              var dsZ250KbMod = dsZ250.getAttribute(DS_Attributes.KNOCKBACK_RESISTANCE).getModifier(DS_KB_UUID);
              check(
                'Day 250 zombie HP=100 (x5), DMG=9 (x3), SPD+0.1, KB+0.5',
                dsD250 === 250.0 && Math.abs(dsZ250Hp - 100.0) < 0.01 && Math.abs(dsZ250Dmg - 9.0) < 0.01 &&
                dsZ250SpdMod !== null && Math.abs(Number(dsZ250SpdMod.getAmount()) - 0.1) < 0.0001 &&
                dsZ250KbMod !== null && Math.abs(Number(dsZ250KbMod.getAmount()) - 0.5) < 0.0001,
                'd=' + dsD250 + ', hp=' + dsZ250Hp + ', dmg=' + dsZ250Dmg
              );

              // 3. Повторное применение не дублирует множитель
              applyDifficultyToEntity(dsZ250, dsD250, false);
              applyDifficultyToEntity(dsZ250, dsD250, false);
              dsZ250.persistentData.putDouble('kovcheg_diff_applied', 100.0);
              applyDifficultyToEntity(dsZ250, dsD250, false);
              var dsZ250HpAfter = Number(dsZ250.maxHealth);
              var dsZ250DmgAfter = Number(dsZ250.getAttributeValue(DS_Attributes.ATTACK_DAMAGE));
              check('No duplicate multiplier on re-apply', Math.abs(dsZ250HpAfter - 100.0) < 0.01 && Math.abs(dsZ250DmgAfter - 9.0) < 0.01, 'hp=' + dsZ250HpAfter + ', dmg=' + dsZ250DmgAfter);

              // 4. Живой апгрейд зомби дня 0 -> день 250
              applyDifficultyToEntity(dsZ0, dsD250, false);
              var dsZ0UpHp = Number(dsZ0.maxHealth);
              check('Live entity upgrade Day 0 -> Day 250 HP=100', Math.abs(dsZ0UpHp - 100.0) < 0.01, 'hp=' + dsZ0UpHp);

              // 5. Исключения (корова и житель)
              var dsCow = spawnAt('minecraft:cow', 14, 80, 10);
              var dsVil = spawnAt('minecraft:villager', 16, 80, 10);
              applyDifficultyToEntity(dsCow, dsD250, true);
              applyDifficultyToEntity(dsVil, dsD250, true);
              check(
                'Blacklisted cow & villager untouched',
                !dsCow.persistentData.contains('kovcheg_diff_applied') && !dsVil.persistentData.contains('kovcheg_diff_applied'),
                'cow=' + dsCow.persistentData.contains('kovcheg_diff_applied') + ', villager=' + dsVil.persistentData.contains('kovcheg_diff_applied')
              );

              // 6. Совместимость с boss_balance.js (sculkhorde:angel_of_reaping)
              var dsAngel = spawnAt('sculkhorde:angel_of_reaping', 18, 80, 10);
              applyDifficultyToEntity(dsAngel, dsD250, true);
              var dsAngelHpAttr = dsAngel.getAttribute(DS_Attributes.MAX_HEALTH);
              var dsHasBossMod = dsAngelHpAttr.getModifier(DS_ANGEL_HP_UUID) !== null;
              var dsHasDiffMod = dsAngelHpAttr.getModifier(DS_HP_UUID) !== null;
              var dsAngelEhp = Number(dsAngel.persistentData.getDouble('kovcheg_diff_ehp_ratio'));
              check('Boss compatibility & EHP compensation (angel_of_reaping)', dsHasBossMod && dsHasDiffMod && dsAngelEhp > 1.7, 'bossMod=' + dsHasBossMod + ', diffMod=' + dsHasDiffMod + ', maxHp=' + dsAngel.maxHealth + ', ehpRatio=' + dsAngelEhp.toFixed(3));

              // 7. Не-Enemy боссы (alexscaves:hullbreaker)
              var dsHull = spawnAt('alexscaves:hullbreaker', 20, 80, 10);
              applyDifficultyToEntity(dsHull, dsD250, true);
              var dsHullEhp = Number(dsHull.persistentData.getDouble('kovcheg_diff_ehp_ratio'));
              check('Non-Enemy boss scaling (hullbreaker)', dsHull.persistentData.contains('kovcheg_diff_applied') && dsHullEhp > 1.8, 'applied=' + dsHull.persistentData.contains('kovcheg_diff_applied') + ', maxHp=' + dsHull.maxHealth + ', ehpRatio=' + dsHullEhp.toFixed(3));

              // 8. Оставшиеся 8 сущностей Sculk Horde (День 0 -> День 250)
              var sculkIds = [
                'sculkhorde:sculk_stinger',
                'sculkhorde:sculk_salmon',
                'sculkhorde:sculk_squid',
                'sculkhorde:sculk_pufferfish',
                'sculkhorde:sculk_ghast',
                'sculkhorde:sculk_phantom',
                'sculkhorde:sculk_leech',
                'sculkhorde:sculk_guardian'
              ];
              var sculkFail = [];
              var sculkReport = [];
              for (var si = 0; si < sculkIds.length; si++) {
                var sid = sculkIds[si];
                setDayTimeSafe(0);
                var sent = spawnAt(sid, 22 + si * 2, 80, 10);
                applyDifficultyToEntity(sent, 0.0, true);
                var bHp = Number(sent.maxHealth);
                var dmgAttr0 = sent.getAttribute(DS_Attributes.ATTACK_DAMAGE);
                var bDmg = dmgAttr0 ? Number(sent.getAttributeValue(DS_Attributes.ATTACK_DAMAGE)) : 0;

                setDayTimeSafe(6000000);
                applyDifficultyToEntity(sent, 250.0, false);
                applyDifficultyToEntity(sent, 250.0, false);
                var nHp = Number(sent.maxHealth);
                var ehpR = Number(sent.persistentData.getDouble('kovcheg_diff_ehp_ratio'));
                var nDmg = dmgAttr0 ? Number(sent.getAttributeValue(DS_Attributes.ATTACK_DAMAGE)) : 0;

                var hpOk = (bHp * 5.0 > 1024.0)
                  ? (nHp >= 1023.5 && Math.abs(nHp * ehpR - bHp * 5.0) < 1.5)
                  : (Math.abs(nHp - bHp * 5.0) < 0.05);
                var dmgOk = (!dmgAttr0 || bDmg <= 0) ? true : (Math.abs(nDmg - bDmg * 3.0) < 0.05);
                var appliedOk = Number(sent.persistentData.getDouble('kovcheg_diff_applied')) === 250.0;
                if (!hpOk || !dmgOk || !appliedOk) {
                  sculkFail.push(sid);
                }
                sculkReport.push(`${sid}: d0(${bHp},${bDmg})->d250(${nHp},${nDmg},ehp=${ehpR.toFixed(2)})`);
              }
              console.info('[KovchegDiffTest] Sculk8: ' + sculkReport.join(' | '));
              check('All 8 Sculk Horde mobs scale Day 0 -> Day 250', sculkFail.length === 0, sculkFail.length === 0 ? '8/8 ok' : 'failed=' + sculkFail.join(','));

              // 9. Исключённые golem_of_wrath и infestation_purifier НЕ скейлятся
              var dsGolem = spawnAt('sculkhorde:golem_of_wrath', 40, 80, 10);
              var dsPurifier = spawnAt('sculkhorde:infestation_purifier', 42, 80, 10);
              applyDifficultyToEntity(dsGolem, dsD250, true);
              applyDifficultyToEntity(dsPurifier, dsD250, true);
              check(
                'Blacklisted golem_of_wrath & infestation_purifier untouched',
                !dsGolem.persistentData.contains('kovcheg_diff_applied') && !dsPurifier.persistentData.contains('kovcheg_diff_applied'),
                'golem=' + dsGolem.persistentData.contains('kovcheg_diff_applied') + ', purifier=' + dsPurifier.persistentData.contains('kovcheg_diff_applied')
              );

              // 10. Точность EHP после брони (LivingDamageEvent LOWEST) на Angel, Hullbreaker, Luxtructosaurus, Forsaken (День 250)
              setDayTimeSafe(6000000);
              var ehpCheckTargets = [
                { id: 'sculkhorde:angel_of_reaping', testArmor: true },
                { id: 'alexscaves:luxtructosaurus', testArmor: true },
                { id: 'alexscaves:hullbreaker', testArmor: false },
                { id: 'alexscaves:forsaken', testArmor: false }
              ];
              var ehpFail = [];
              var ehpDetails = [];
              for (var ei = 0; ei < ehpCheckTargets.length; ei++) {
                var et = ehpCheckTargets[ei];
                var eent = spawnAt(et.id, 46 + ei * 3, 80, 10);
                if (global.__kovchegApplyBossBalance) {
                  global.__kovchegApplyBossBalance(eent);
                }
                applyDifficultyToEntity(eent, 250.0, true);
                var rVal = recalcEhpRatio(eent);
                var armVal = Number(eent.getAttributeValue(DS_Attributes.ARMOR));
                var okItem = rVal > 1.2;
                if (et.testArmor) {
                  eent.setHealth(eent.maxHealth);
                  var hpBefore = Number(eent.health);
                  eent.attack(ow.damageSources().mobAttack(dsZ0), 100.0);
                  var hpAfter = Number(eent.health);
                  var actualDelta = hpBefore - hpAfter;
                  // ALCombatRules для 100.0 урона: a = 10 + (100 - 20)/2 = 50.0
                  var afterArmor = 100.0 * (50.0 / (50.0 + armVal));
                  var expectedDelta = afterArmor / rVal;
                  var diff = Math.abs(actualDelta - expectedDelta);
                  if (diff >= 0.25) okItem = false;
                  ehpDetails.push(`${et.id}(arm=${armVal},ehpR=${rVal.toFixed(3)},actual=${actualDelta.toFixed(2)},exp=${expectedDelta.toFixed(2)})`);
                } else {
                  ehpDetails.push(`${et.id}(arm=${armVal},ehpR=${rVal.toFixed(3)})`);
                }
                if (!okItem) ehpFail.push(et.id);
              }
              check('Post-armor EHP accuracy (LivingDamageEvent LOWEST)', ehpFail.length === 0, ehpDetails.join(' | '));
            } catch (err) {
              console.error('[KovchegDiffTest] EXCEPTION: ' + err);
              ctx.source.sendFailure(Text.of('[KovchegDiffTest] EXCEPTION: ' + err));
            } finally {
              for (var i = 0; i < spawned.length; i++) {
                try { spawned[i].discard(); } catch (e) {}
              }
              setDayTimeSafe(origTime);
            }

            var summary = `[KovchegDiffTest] PASS ${passed}/${total}`;
            console.info(summary);
            ctx.source.sendSuccess(Text.of(summary), false);
            return (passed === total) ? 1 : 0;
          })
      )
  );
});
