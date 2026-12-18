// priority: 10
// Этап 5 (Раунд 2): точечный баланс элитного босса Sculk Horde (Angel of Reaping).
// Целевой TTK на Дне 100 против T4-оружия (PKM/M249/M95): ~10-20 с (вместо 3.6 с).

const BB_UUID = Java.loadClass('java.util.UUID');
const BB_Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
const BB_AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
const BB_ModOp = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

const ANGEL_HP_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000001');
const ANGEL_ARMOR_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000002');
const ANGEL_TOUGH_UUID = BB_UUID.fromString('a1b2c3d4-1111-4000-8000-000000000003');

function applyAngelBuff(entity) {
  if (!entity || !entity.isAlive()) return;
  var added = false;
  var hpAttr = entity.getAttribute(BB_Attributes.MAX_HEALTH);
  if (hpAttr && hpAttr.getModifier(ANGEL_HP_UUID) === null) {
    hpAttr.addPermanentModifier(new BB_AttributeModifier(ANGEL_HP_UUID, 'kovcheg_angel_hp_buff', 0.85, BB_ModOp.MULTIPLY_TOTAL));
    added = true;
  }
  var armAttr = entity.getAttribute(BB_Attributes.ARMOR);
  if (armAttr && armAttr.getModifier(ANGEL_ARMOR_UUID) === null) {
    armAttr.addPermanentModifier(new BB_AttributeModifier(ANGEL_ARMOR_UUID, 'kovcheg_angel_armor_buff', 7.0, BB_ModOp.ADDITION));
    added = true;
  }
  var toughAttr = entity.getAttribute(BB_Attributes.ARMOR_TOUGHNESS);
  if (toughAttr && toughAttr.getModifier(ANGEL_TOUGH_UUID) === null) {
    toughAttr.addPermanentModifier(new BB_AttributeModifier(ANGEL_TOUGH_UUID, 'kovcheg_angel_toughness_buff', 6.0, BB_ModOp.ADDITION));
    added = true;
  }
  if (added) {
    entity.setHealth(entity.maxHealth);
  }
}

EntityEvents.spawned('sculkhorde:angel_of_reaping', event => {
  var ent = event.entity;
  applyAngelBuff(ent);
  if (event.server) {
    event.server.scheduleInTicks(1, () => {
      if (ent && ent.isAlive()) {
        applyAngelBuff(ent);
      }
    });
  }
});
