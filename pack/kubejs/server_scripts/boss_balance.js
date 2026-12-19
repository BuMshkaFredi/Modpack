// priority: 10
// Этап 8+: сбалансированная лестница боссов T1 < T2 < T3 < T4 < T5 с учётом скрытых механик из байткода
// и кооперативной цели T3 ≈ 120 с на двоих игроков в снаряжении этапа (T2–T3, День 50–100).
//
// ===================================================================================================
// СКРЫТЫЕ МНОЖИТЕЛИ И МЕХАНИКИ БОССОВ (проверено по байткоду JAR):
// 1. aquamirae:maze_mother и aquamirae:captain_cornelia:
//    - aquamirae:depths_fury (дефолт 1.0 у игрока без экипа Aquamirae) режет входящий урон до 0.2x -> x5.0 EHP.
//    - captain_cornelia: rage() срабатывает ОДИН раз (phase < 1), даёт Levitation на 200 т -> фикс. хил 400 HP.
//      При капе maxHealth=1024 и ehpRatio>1.0, 400 HP хила на баре эквивалентны 400 * ehpRatio эфф. HP.
//    - Bare-spawn баг: при спавне без инициализации Aquamirae (например, командой/аудитом) baseValue может быть 20 HP / 0 arm;
//      принудительно фиксируем минимальную базу: cornelia >= 300 HP / 16 arm, maze_mother >= 100 HP / 10 arm.
// 2. alexscaves:luxtructosaurus:
//    - reducedDamageTicks (10 тиков = 0.5 с после любого удара) режет входящий урон до 0.35x (~2.5x эфф. EHP при автоогне).
//    - Модификатор 0.55x для IS_PROJECTILE не действует на пули TaCZ (используется тип tacz:bullets).
// 3. alexscaves:magnetron:
//    - При сборке тела меняет базу MAX_HEALTH с 30 на 80 HP; MULTIPLY_TOTAL корректно масштабирует оба состояния.
// 4. Кап MAX_HEALTH = 1024.0 компенсируется через kovcheg_diff_ehp_ratio на LivingDamageEvent (EventPriority.LOWEST).
// ===================================================================================================

const BB_UUID = Java.loadClass('java.util.UUID');
const BB_Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
const BB_AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
const BB_ModOp = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

// Сохраняем исходные UUID для обратной совместимости с ранее заспавненными сущностями
const BOSS_HP_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000001');
const BOSS_ARMOR_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000002');
const BOSS_TOUGH_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000003');

const BOSS_PROFILES = {
  // T1 (~0.42-0.45x от T3)
  'aquamirae:maze_mother':        { tier: 'T1', hpMult: 3.60, armAdd: 0.0, toughAdd: 0.0, minBaseHp: 100.0, minBaseArm: 10.0 },
  'alexscaves:magnetron':         { tier: 'T1', hpMult: 24.0, armAdd: 2.0, toughAdd: 0.0 },
  'alexscaves:forsaken':          { tier: 'T1', hpMult: 9.20, armAdd: 4.0, toughAdd: 0.0 },
  // T2 (~0.72x от T3; исправлена инверсия forsaken > stalker)
  'deeperdarker:stalker':         { tier: 'T2', hpMult: 15.5, armAdd: 6.0, toughAdd: 2.0 },
  // T3 (1.00x эталон; ~120 с на двоих в T2-T3 на Дне 50-100)
  'alexscaves:hullbreaker':       { tier: 'T3', hpMult: 11.2, armAdd: 8.0, toughAdd: 4.0 },
  'aquamirae:captain_cornelia':   { tier: 'T3', hpMult: 1.85, armAdd: 0.0, toughAdd: 4.0, minBaseHp: 300.0, minBaseArm: 16.0 },
  // T4 (~1.46x от T3)
  'sculkhorde:angel_of_reaping':  { tier: 'T4', hpMult: 29.0, armAdd: 9.0, toughAdd: 6.0 },
  // T5 (~1.80x от T3)
  'alexscaves:luxtructosaurus':   { tier: 'T5', hpMult: 4.40, armAdd: 0.0, toughAdd: 6.0 }
};

function setBossModifier(attr, uuid, name, value, op) {
  if (!attr) return false;
  var existing = attr.getModifier(uuid);
  if (existing !== null) {
    if (Math.abs(Number(existing.getAmount()) - value) < 0.0001) {
      return false;
    }
    attr.removeModifier(uuid);
  }
  if (Math.abs(value) > 0.000001) {
    attr.addPermanentModifier(new BB_AttributeModifier(uuid, name, value, op));
    return true;
  }
  return existing !== null;
}

function applyBossProfile(entity) {
  if (!entity || !entity.isAlive()) return false;
  var typeId = String(entity.type);
  var profile = BOSS_PROFILES[typeId];
  if (!profile) return false;

  var hpAttr = entity.getAttribute(BB_Attributes.MAX_HEALTH);
  var armAttr = entity.getAttribute(BB_Attributes.ARMOR);
  var toughAttr = entity.getAttribute(BB_Attributes.ARMOR_TOUGHNESS);
  var changed = false;

  // Защита от голого спавна Aquamirae без ConfiguredAttribute (20 HP / 0 arm -> 300/16 у Cornelia, 100/10 у Maze Mother)
  if (profile.minBaseHp && hpAttr && Number(hpAttr.getBaseValue()) < profile.minBaseHp - 0.1) {
    hpAttr.setBaseValue(profile.minBaseHp);
    changed = true;
  }
  if (profile.minBaseArm && armAttr && Number(armAttr.getBaseValue()) < profile.minBaseArm - 0.1) {
    armAttr.setBaseValue(profile.minBaseArm);
    changed = true;
  }

  var hpBonus = profile.hpMult - 1.0;
  if (setBossModifier(hpAttr, BOSS_HP_UUID, 'kovcheg_boss_hp_buff', hpBonus, BB_ModOp.MULTIPLY_TOTAL)) {
    changed = true;
  }
  if (setBossModifier(armAttr, BOSS_ARMOR_UUID, 'kovcheg_boss_armor_buff', profile.armAdd, BB_ModOp.ADDITION)) {
    changed = true;
  }
  if (setBossModifier(toughAttr, BOSS_TOUGH_UUID, 'kovcheg_boss_toughness_buff', profile.toughAdd, BB_ModOp.ADDITION)) {
    changed = true;
  }

  // Пересчитываем ehpRatio, если difficulty_scaling.js уже успел отработать
  if (hpAttr && entity.persistentData && entity.persistentData.contains('kovcheg_diff_applied')) {
    var uncapped = Number(hpAttr.getBaseValue());
    hpAttr.getModifiers(BB_ModOp.ADDITION).forEach(mod => { uncapped += Number(mod.getAmount()); });
    var multBase = 1.0;
    hpAttr.getModifiers(BB_ModOp.MULTIPLY_BASE).forEach(mod => { multBase += Number(mod.getAmount()); });
    uncapped *= multBase;
    hpAttr.getModifiers(BB_ModOp.MULTIPLY_TOTAL).forEach(mod => { uncapped *= (1.0 + Number(mod.getAmount())); });
    var curMax = Number(entity.maxHealth);
    var ehpRatio = (curMax > 0 && uncapped > curMax + 0.5) ? (uncapped / curMax) : 1.0;
    entity.persistentData.putDouble('kovcheg_diff_ehp_ratio', ehpRatio);
  }

  if (changed && !entity.persistentData.getBoolean('kovcheg_boss_hp_init')) {
    entity.persistentData.putBoolean('kovcheg_boss_hp_init', true);
    entity.setHealth(entity.maxHealth);
  }
  return changed;
}

global.__kovchegApplyBossBalance = applyBossProfile;

Object.keys(BOSS_PROFILES).forEach(bossId => {
  EntityEvents.spawned(bossId, event => {
    var ent = event.entity;
    applyBossProfile(ent);
    if (event.server) {
      event.server.scheduleInTicks(1, () => {
        if (ent && ent.isAlive()) {
          applyBossProfile(ent);
        }
      });
    }
  });
});

// Страховка для captain_cornelia: при активации боя / тике проверяем, что база не осталась на 20 HP
ServerEvents.tick(event => {
  var srv = event.server;
  if (!srv || srv.tickCount % 40 !== 0) return;
  srv.allLevels.forEach(lvl => {
    lvl.entities.forEach(ent => {
      if (ent && ent.isAlive() && BOSS_PROFILES[String(ent.type)]) {
        applyBossProfile(ent);
      }
    });
  });
});
