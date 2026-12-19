// Замена урона снарядов и взрывов от враждебных мобов по шкале дневной сложности (Improved Mobs -> KubeJS).
// Работает в связке с server_scripts/difficulty_scaling.js (читает attacker.persistentData['kovcheg_diff_applied']).

const DDS_Projectile = Java.loadClass('net.minecraft.world.entity.projectile.Projectile');
const DDS_PrimedTnt = Java.loadClass('net.minecraft.world.entity.item.PrimedTnt');
const DDS_EventPriority = Java.loadClass('net.minecraftforge.eventbus.api.EventPriority');
const DDS_LivingDamageEvent = Java.loadClass('net.minecraftforge.event.entity.living.LivingDamageEvent');
const DDS_Consumer = Java.loadClass('java.util.function.Consumer');

// Компенсация EHP для боссов (кап MAX_HEALTH = 1024.0) строго ПОСЛЕ расчёта брони ALCombatRules и lifeStealOverheal.
if (!global.__kovchegEhpDamageRegistered) {
  global.__kovchegEhpDamageRegistered = true;
  ForgeEvents.eventBus().addListener(
    DDS_EventPriority.LOWEST,
    false,
    DDS_LivingDamageEvent,
    new DDS_Consumer({
      accept: function (event) {
        var victim = event.entity;
        if (!victim || !victim.level || victim.level.isClientSide() || victim.player) return;
        if (!victim.persistentData || !victim.persistentData.contains('kovcheg_diff_ehp_ratio')) return;
        var ehpRatio = Number(victim.persistentData.getDouble('kovcheg_diff_ehp_ratio'));
        if (ehpRatio > 1.01) {
          event.setAmount(event.getAmount() / ehpRatio);
        }
      }
    })
  );
}

ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
  var victim = event.entity;
  if (!victim || !victim.level || victim.level.isClientSide()) return;

  var source = event.source;
  if (!source) return;

  var attacker = source.entity;
  if (!attacker || attacker.player) return;

  var pdata = attacker.persistentData;
  if (!pdata || !pdata.contains('kovcheg_diff_applied')) return;

  var d = Number(pdata.getDouble('kovcheg_diff_applied'));
  if (!(d > 0)) return;

  var direct = source.directEntity;
  var msgId = String(source.getMsgId ? source.getMsgId() : '');

  // Взрывы (криперы, гасты, динамит и т.п.): x(1 + d * 0.003), кап x1.75
  if (msgId.indexOf('explosion') >= 0 || (direct && direct instanceof DDS_PrimedTnt)) {
    var explMult = Math.min(1.75, 1.0 + d * 0.003);
    event.setAmount(event.getAmount() * explMult);
    return;
  }

  // Снаряды (стрелы скелетов, фаерболы и т.п.): x(1 + d * 0.008), кап x2.0
  if (direct && direct !== attacker && (direct instanceof DDS_Projectile)) {
    var projMult = Math.min(2.0, 1.0 + d * 0.008);
    event.setAmount(event.getAmount() * projMult);
  }
});
