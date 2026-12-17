// priority: 10
// Этап 3: логика крафтового радара вместо Explorer's / Nature's Compass

const RADAR_COOLDOWN_TICKS = 300; // 15 секунд

const RADAR_TIERS = {
  'kubejs:radar_scanner_t1': {
    tier: 1,
    cost: 1,
    targets: [
      { name: 'Магнитные пещеры (Alex\'s Caves)', kind: 'biome', id: 'alexscaves:magnetic_caves', dim: 'minecraft:overworld', radius: 3600 },
      { name: 'Аванпост разбойников (Pillager Outpost)', kind: 'structure', id: 'minecraft:pillager_outpost', dim: 'minecraft:overworld', radius: 80 },
      { name: 'Разрушенный портал (Ruined Portal)', kind: 'structure', id: 'minecraft:ruined_portal', dim: 'minecraft:overworld', radius: 80 }
    ]
  },
  'kubejs:radar_scanner_t2': {
    tier: 2,
    cost: 2,
    targets: [
      { name: 'Древняя фабрика (The Harbinger)', kind: 'structure', id: 'cataclysm:ancient_factory', dim: 'minecraft:overworld', radius: 100 },
      { name: 'Токсичные пещеры (Alex\'s Caves)', kind: 'biome', id: 'alexscaves:toxic_caves', dim: 'minecraft:overworld', radius: 3600 },
      { name: 'Первобытные пещеры (Alex\'s Caves)', kind: 'biome', id: 'alexscaves:primordial_caves', dim: 'minecraft:overworld', radius: 4000 }
    ]
  },
  'kubejs:radar_scanner_t3': {
    tier: 3,
    cost: 4,
    targets: [
      { name: 'Древний город (вход в Изнанку)', kind: 'structure', id: 'minecraft:ancient_city', dim: 'minecraft:overworld', radius: 100 },
      { name: 'Древний храм Изнанки (Otherside)', kind: 'structure', id: 'deeperdarker:ancient_temple', dim: 'deeperdarker:otherside', radius: 100 },
      { name: 'Эхо-лес Изнанки (Otherside)', kind: 'biome', id: 'deeperdarker:echoing_forest', dim: 'deeperdarker:otherside', radius: 3200 },
      { name: 'Глубинная бездна (Abyssal Chasm)', kind: 'biome', id: 'alexscaves:abyssal_chasm', dim: 'minecraft:overworld', radius: 4800 }
    ]
  },
  'kubejs:radar_scanner_t4': {
    tier: 4,
    cost: 6,
    targets: [
      { name: 'Проклятая пирамида (Ancient Remnant)', kind: 'structure', id: 'cataclysm:cursed_pyramid', dim: 'minecraft:overworld', radius: 120 },
      { name: 'Затонувший город (The Leviathan)', kind: 'structure', id: 'cataclysm:sunken_city', dim: 'minecraft:overworld', radius: 120 },
      { name: 'Пылающая арена (Ignis)', kind: 'structure', id: 'cataclysm:burning_arena', dim: 'minecraft:the_nether', radius: 100 },
      { name: 'Очаг Орды — Финал (Sculk Tomb)', kind: 'structure', id: 'sculkhorde:sculk_tomb_main', dim: 'minecraft:overworld', radius: 120 }
    ]
  }
};

function getCompassBearing(dx, dz) {
  const deg = ((Math.atan2(dz, dx) * 180 / Math.PI) + 360) % 360;
  // В Minecraft: +X = Восток (0°), +Z = Юг (90°), -X = Запад (180°), -Z = Север (270°)
  if (deg >= 337.5 || deg < 22.5) return { dir: 'Восток (+X)', deg: Math.round(deg) };
  if (deg < 67.5) return { dir: 'Юго-Восток (+X,+Z)', deg: Math.round(deg) };
  if (deg < 112.5) return { dir: 'Юг (+Z)', deg: Math.round(deg) };
  if (deg < 157.5) return { dir: 'Юго-Запад (-X,+Z)', deg: Math.round(deg) };
  if (deg < 202.5) return { dir: 'Запад (-X)', deg: Math.round(deg) };
  if (deg < 247.5) return { dir: 'Северо-Запад (-X,-Z)', deg: Math.round(deg) };
  if (deg < 292.5) return { dir: 'Север (-Z)', deg: Math.round(deg) };
  return { dir: 'Северо-Восток (+X,-Z)', deg: Math.round(deg) };
}

function locateRadarTarget(level, originPos, target) {
  try {
    var Registries = Java.loadClass('net.minecraft.core.registries.Registries');
    var ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
    var ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
    var HolderSet = Java.loadClass('net.minecraft.core.HolderSet');
    var Arrays = Java.loadClass('java.util.Arrays');

    if (target.kind === 'structure') {
      var reg = level.registryAccess().registryOrThrow(Registries.STRUCTURE);
      var key = ResourceKey.create(Registries.STRUCTURE, ResourceLocation.tryParse(target.id));
      var holderOpt = reg.getHolder(key);
      if (!holderOpt.isPresent()) {
        return { error: `Структура ${target.id} не найдена в реестре` };
      }
      var holderList = Arrays.asList(holderOpt.get());
      var holderSet = HolderSet.direct(holderList);
      var pair = level.chunkSource.getGenerator().findNearestMapStructure(
        level,
        holderSet,
        originPos,
        target.radius,
        false
      );
      if (!pair) return { found: false };
      var foundPos = pair.getFirst();
      return { found: true, x: foundPos.getX(), y: foundPos.getY(), z: foundPos.getZ() };
    }

    if (target.kind === 'biome') {
      var bpair = level.findClosestBiome3d(
        holder => holder.unwrapKey().isPresent() && String(holder.unwrapKey().get().location()) === target.id,
        originPos,
        target.radius,
        32,
        64
      );
      if (!bpair) return { found: false };
      var bpos = bpair.getFirst();
      return { found: true, x: bpos.getX(), y: bpos.getY(), z: bpos.getZ() };
    }

    return { error: 'Неизвестный тип цели' };
  } catch (err) {
    console.error('[KovchegRadar] locate error: ' + err);
    return { error: String(err) };
  }
}

function consumeRedstoneFromPlayer(player, amount) {
  if (player.isCreative()) return true;
  const inv = player.inventory;
  let total = 0;
  for (let i = 0; i < inv.getContainerSize(); i++) {
    let st = inv.getItem(i);
    if (!st.isEmpty() && String(st.id) === 'minecraft:redstone') {
      total += st.count;
    }
  }
  if (total < amount) return false;

  let remaining = amount;
  for (let j = 0; j < inv.getContainerSize() && remaining > 0; j++) {
    let st2 = inv.getItem(j);
    if (!st2.isEmpty() && String(st2.id) === 'minecraft:redstone') {
      let take = Math.min(remaining, st2.count);
      st2.shrink(take);
      remaining -= take;
    }
  }
  return true;
}

ItemEvents.rightClicked(event => {
  const item = event.item;
  const player = event.player;
  const level = event.level;
  if (level.isClientSide() || !player) return;

  const cfg = RADAR_TIERS[String(item.id)];
  if (!cfg) return;

  let idx = 0;
  if (item.nbt && item.nbt.contains('kovcheg_radar_idx')) {
    idx = item.nbt.getInt('kovcheg_radar_idx') % cfg.targets.length;
  }

  if (player.isShiftKeyDown()) {
    idx = (idx + 1) % cfg.targets.length;
    item.getOrCreateTag().putInt('kovcheg_radar_idx', idx);
    const nextTarget = cfg.targets[idx];
    player.tell(Text.aqua(`[Радар T${cfg.tier}] Выбрана цель (${idx + 1}/${cfg.targets.length}): ${nextTarget.name}`));
    return;
  }

  if (player.cooldowns.isOnCooldown(item.item)) {
    player.tell(Text.gray('[Радар] Перезарядка конденсаторов...'));
    return;
  }

  const target = cfg.targets[idx];
  const currentDim = String(level.dimension);
  if (currentDim !== target.dim) {
    player.tell(Text.yellow(`[Радар T${cfg.tier}] Цель «${target.name}» находится в измерении ${target.dim} (вы сейчас в ${currentDim}).`));
    return;
  }

  if (!consumeRedstoneFromPlayer(player, cfg.cost)) {
    player.tell(Text.red(`[Радар T${cfg.tier}] Недостаточно редстоуна для сканирования (нужно ${cfg.cost} шт.).`));
    return;
  }

  player.addItemCooldown(item.item, RADAR_COOLDOWN_TICKS);
  const res = locateRadarTarget(level, player.blockPosition(), target);
  if (res.error) {
    player.tell(Text.red(`[Радар T${cfg.tier}] Ошибка: ${res.error}`));
    return;
  }
  if (!res.found) {
    player.tell(Text.gold(`[Радар T${cfg.tier}] Цель «${target.name}» не обнаружена в радиусе сканирования. Смените позицию и повторите.`));
    return;
  }

  const dx = res.x - player.x;
  const dz = res.z - player.z;
  const dist = Math.round(Math.hypot(dx, dz));
  const bearing = getCompassBearing(dx, dz);
  const yInfo = target.kind === 'biome' ? ` Y=${res.y}` : '';
  player.tell(Text.green(`[Радар T${cfg.tier}] ${target.name}: (${res.x},${yInfo} ${res.z}) | ${dist} бл. | Курс: ${bearing.dir}`));
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  const IntegerArgumentType = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType');
  const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
  const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries');
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');

  event.register(
    Commands.literal('kovcheg_radar')
      .requires(src => src.hasPermission(2))
      .then(Commands.literal('status').executes(ctx => {
        const tiersCount = Object.keys(RADAR_TIERS).length;
        ctx.source.server.tell(Text.aqua(`[KovchegRadar] Активно тиров: ${tiersCount}, КД=${RADAR_COOLDOWN_TICKS} тиков.`));
        return 1;
      }))
      .then(Commands.literal('scan')
        .then(Commands.argument('tier', IntegerArgumentType.integer(1, 4))
          .then(Commands.argument('index', IntegerArgumentType.integer(0, 10))
            .executes(ctx => {
              try {
                var tierArg = IntegerArgumentType.getInteger(ctx, 'tier');
                var indexArg = IntegerArgumentType.getInteger(ctx, 'index');
                var srv = ctx.source.server;
                var rcfg = RADAR_TIERS[`kubejs:radar_scanner_t${tierArg}`];
                var rtarget = rcfg.targets[indexArg % rcfg.targets.length];
                var rlevel = null;
                srv.getAllLevels().forEach(lvl => {
                  if (String(lvl.dimension) === rtarget.dim) rlevel = lvl;
                });
                if (!rlevel) {
                  srv.tell(Text.red(`[KovchegRadar] Измерение ${rtarget.dim} не загружено.`));
                  return 0;
                }
                var rres = locateRadarTarget(rlevel, new BlockPos(0, 64, 0), rtarget);
                if (rres.error) {
                  srv.tell(Text.red(`[KovchegRadar] T${tierArg} ${rtarget.id} -> ERROR: ${rres.error}`));
                  return 0;
                }
                if (!rres.found) {
                  srv.tell(Text.yellow(`[KovchegRadar] T${tierArg} ${rtarget.id} -> NOT_FOUND в радиусе ${rtarget.radius}`));
                  return 1;
                }
                srv.tell(Text.green(`[KovchegRadar] T${tierArg} ${rtarget.id} -> FOUND (${rres.x}, ${rres.y}, ${rres.z})`));
                return 1;
              } catch (cmdErr) {
                console.error('[KovchegRadar] cmd error: ' + cmdErr);
                return 0;
              }
            })
          )
        )
      )
  );
});
