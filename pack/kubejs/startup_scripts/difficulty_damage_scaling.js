// Замена урона снарядов и взрывов от враждебных мобов по шкале дневной сложности (Improved Mobs -> KubeJS).
// Работает в связке с server_scripts/difficulty_scaling.js (читает attacker.persistentData['kovcheg_diff_applied']).

const DDS_Projectile = Java.loadClass('net.minecraft.world.entity.projectile.Projectile');
const DDS_PrimedTnt = Java.loadClass('net.minecraft.world.entity.item.PrimedTnt');

ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
  const victim = event.entity;
  if (!victim || !victim.level || victim.level.isClientSide()) return;

  const source = event.source;
  if (!source) return;

  const attacker = source.entity;
  if (!attacker || attacker.player) return;

  const pdata = attacker.persistentData;
  if (!pdata || !pdata.contains('kovcheg_diff_applied')) return;

  const d = Number(pdata.getDouble('kovcheg_diff_applied'));
  if (!(d > 0)) return;

  const direct = source.directEntity;
  const msgId = String(source.getMsgId ? source.getMsgId() : '');

  // Взрывы (криперы, гасты, динамит и т.п.): x(1 + d * 0.003), кап x1.75
  if (msgId.indexOf('explosion') >= 0 || (direct && direct instanceof DDS_PrimedTnt)) {
    const explMult = Math.min(1.75, 1.0 + d * 0.003);
    event.setAmount(event.getAmount() * explMult);
    return;
  }

  // Снаряды (стрелы скелетов, фаерболы и т.п.): x(1 + d * 0.008), кап x2.0
  if (direct && direct !== attacker && (direct instanceof DDS_Projectile)) {
    const projMult = Math.min(2.0, 1.0 + d * 0.008);
    event.setAmount(event.getAmount() * projMult);
  }
});
