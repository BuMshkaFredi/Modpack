// priority: 10
// Этап 5: «Медблок» («Цена смерти») — Вариант А (100% KubeJS)
// Параметры владельца:
// - Штраф за смерть: -1 сердце (-2 HP)
// - Нижний порог базового HP: 4 сердца (8 HP) -> MAX_TRAUMA_HP = 12
// - Пассивное восстановление: +1 сердце (-2 HP травмы) за 2 игровых дня без смертей (48000 тиков)
// - Хранение: server.persistentData['kovcheg_medblock'][uuid] (НЕ player.persistentData!)
// - Атрибут: аддитивный AttributeModifier с фиксированным UUID (НЕ baseValue!)

const MEDBLOCK_CONFIG = {
  traumaPerDeath: 2,
  maxTraumaHp: 12,
  recoveryTicks: 48000,
  recoveryAmount: 2,
  tickInterval: 100,
  cooldownT1: 80,
  cooldownT2: 100,
  modifierUuidStr: 'c8a4f2d1-7b3e-4e9a-9f12-5d6e8a1b4c30',
  modifierName: 'kovcheg_medblock_trauma'
};

const MedblockUUID = Java.loadClass('java.util.UUID');
const MedblockAttributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
const MedblockAttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
const MedblockModOp = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
const MEDBLOCK_UUID = MedblockUUID.fromString(MEDBLOCK_CONFIG.modifierUuidStr);

function getMedblockRoot(server) {
  const root = server.persistentData;
  if (!root.contains('kovcheg_medblock')) {
    root.put('kovcheg_medblock', {});
  }
  return root.getCompound('kovcheg_medblock');
}

function getPlayerMedState(server, uuidStr) {
  const map = getMedblockRoot(server);
  if (!map.contains(uuidStr)) {
    map.put(uuidStr, { trauma_hp: 0, survived_ticks: 0 });
  }
  const entry = map.getCompound(uuidStr);
  const trauma = entry.contains('trauma_hp') ? entry.getInt('trauma_hp') : 0;
  const survived = entry.contains('survived_ticks') ? Number(entry.getLong('survived_ticks')) : 0;
  return {
    trauma_hp: Math.max(0, Math.min(MEDBLOCK_CONFIG.maxTraumaHp, trauma)),
    survived_ticks: Math.max(0, survived)
  };
}

function setPlayerMedState(server, uuidStr, traumaHp, survivedTicks) {
  const clampedTrauma = Math.max(0, Math.min(MEDBLOCK_CONFIG.maxTraumaHp, Math.round(traumaHp)));
  const clampedTicks = Math.max(0, Math.round(survivedTicks));
  const map = getMedblockRoot(server);
  map.put(uuidStr, {
    trauma_hp: clampedTrauma,
    survived_ticks: clampedTicks
  });
  return { trauma_hp: clampedTrauma, survived_ticks: clampedTicks };
}

function buildTraumaModifier(traumaHp) {
  return new MedblockAttributeModifier(
    MEDBLOCK_UUID,
    MEDBLOCK_CONFIG.modifierName,
    -traumaHp,
    MedblockModOp.ADDITION
  );
}

function applyMedblockModifier(player, traumaHp) {
  if (!player) return false;
  const attr = player.getAttribute(MedblockAttributes.MAX_HEALTH);
  if (!attr) return false;

  attr.removeModifier(MEDBLOCK_UUID);
  if (traumaHp > 0) {
    attr.addPermanentModifier(buildTraumaModifier(traumaHp));
  }
  if (player.health > player.maxHealth) {
    player.setHealth(player.maxHealth);
  }
  return true;
}

function syncPlayerModifierIfNeeded(player, traumaHp) {
  const attr = player.getAttribute(MedblockAttributes.MAX_HEALTH);
  if (!attr) return;
  const existing = attr.getModifier(MEDBLOCK_UUID);
  const expectedAmount = -traumaHp;
  if (traumaHp <= 0) {
    if (existing !== null) {
      applyMedblockModifier(player, 0);
    }
    return;
  }
  if (existing === null || Math.abs(Number(existing.amount) - expectedAmount) > 0.001) {
    applyMedblockModifier(player, traumaHp);
  }
}

EntityEvents.death(event => {
  const entity = event.entity;
  if (!entity || !entity.isPlayer()) return;
  if (entity.isCreative() || entity.isSpectator()) return;

  const server = event.server;
  const uuidStr = String(entity.uuid);
  const prev = getPlayerMedState(server, uuidStr);
  const nextTrauma = Math.min(MEDBLOCK_CONFIG.maxTraumaHp, prev.trauma_hp + MEDBLOCK_CONFIG.traumaPerDeath);
  setPlayerMedState(server, uuidStr, nextTrauma, 0);

  const lostHearts = Math.floor(nextTrauma / 2);
  const maxLostHearts = Math.floor(MEDBLOCK_CONFIG.maxTraumaHp / 2);
  if (nextTrauma > prev.trauma_hp) {
    entity.tell(Text.red(`[Медблок] Травма от смерти: −1 макс. сердце (всего −${lostHearts}/${maxLostHearts} сер.).`));
  } else {
    entity.tell(Text.darkRed(`[Медблок] Достигнут нижний порог травмы (−${maxLostHearts} сер., базовое здоровье 4 сердца).`));
  }
});

function scheduleSyncForPlayer(server, uuidStr) {
  const state = getPlayerMedState(server, uuidStr);
  const p0 = server.getPlayer(MedblockUUID.fromString(uuidStr));
  if (p0) applyMedblockModifier(p0, state.trauma_hp);

  server.scheduleInTicks(5, () => {
    var p1 = server.getPlayer(MedblockUUID.fromString(uuidStr));
    if (p1) {
      var st1 = getPlayerMedState(server, uuidStr);
      applyMedblockModifier(p1, st1.trauma_hp);
    }
  });
}

PlayerEvents.loggedIn(event => {
  const player = event.player;
  scheduleSyncForPlayer(event.server, String(player.uuid));
});

PlayerEvents.respawned(event => {
  const player = event.player;
  scheduleSyncForPlayer(event.server, String(player.uuid));
});

ServerEvents.tick(event => {
  const server = event.server;
  if (server.tickCount % MEDBLOCK_CONFIG.tickInterval !== 0) return;

  server.players.forEach(player => {
    if (player.isCreative() || player.isSpectator()) return;
    const uuidStr = String(player.uuid);
    let state = getPlayerMedState(server, uuidStr);

    // Заодно гарантирует сохранение штрафа при смене измерений (Nether/End/Otherside/Maelstrom)
    syncPlayerModifierIfNeeded(player, state.trauma_hp);

    if (state.trauma_hp <= 0) {
      if (state.survived_ticks !== 0) {
        setPlayerMedState(server, uuidStr, 0, 0);
      }
      return;
    }

    let nextTicks = state.survived_ticks + MEDBLOCK_CONFIG.tickInterval;
    let nextTrauma = state.trauma_hp;
    let recoveredHearts = 0;

    while (nextTicks >= MEDBLOCK_CONFIG.recoveryTicks && nextTrauma > 0) {
      nextTicks -= MEDBLOCK_CONFIG.recoveryTicks;
      nextTrauma = Math.max(0, nextTrauma - MEDBLOCK_CONFIG.recoveryAmount);
      recoveredHearts += 1;
    }

    setPlayerMedState(server, uuidStr, nextTrauma, nextTrauma > 0 ? nextTicks : 0);

    if (recoveredHearts > 0) {
      applyMedblockModifier(player, nextTrauma);
      player.heal(recoveredHearts * MEDBLOCK_CONFIG.recoveryAmount);
      player.displayClientMessage(
        Text.green(`[Медблок] Восстановлено +${recoveredHearts} макс. сердце за выживание без смертей!`),
        true
      );
    }
  });
});

ItemEvents.rightClicked('kubejs:bio_medkit_t1', event => {
  const player = event.player;
  const item = event.item;
  if (event.hand !== 'main_hand' && event.hand !== 'MAIN_HAND') return;
  if (player.cooldowns.isOnCooldown(item.item)) return;

  const server = event.server;
  const uuidStr = String(player.uuid);
  const state = getPlayerMedState(server, uuidStr);
  if (state.trauma_hp <= 0) {
    player.tell(Text.gray('[Медблок] Потерянных макс. сердец нет — Био-аптечка не требуется.'));
    return;
  }

  const nextTrauma = Math.max(0, state.trauma_hp - 2);
  setPlayerMedState(server, uuidStr, nextTrauma, state.survived_ticks);
  applyMedblockModifier(player, nextTrauma);
  player.heal(4);

  if (!player.isCreative()) {
    item.shrink(1);
  }
  player.addItemCooldown(item.item, MEDBLOCK_CONFIG.cooldownT1);
  server.runCommandSilent(`execute at ${player.username} run playsound minecraft:item.honey_bottle.drink player ${player.username} ~ ~ ~ 0.8 1.1`);
  player.displayClientMessage(Text.green('[Медблок] Био-аптечка: +1 макс. сердце и +4 HP.'), true);
});

ItemEvents.rightClicked('kubejs:military_stim_t2', event => {
  const player = event.player;
  const item = event.item;
  if (event.hand !== 'main_hand' && event.hand !== 'MAIN_HAND') return;
  if (player.cooldowns.isOnCooldown(item.item)) return;

  const server = event.server;
  const uuidStr = String(player.uuid);
  const state = getPlayerMedState(server, uuidStr);
  if (state.trauma_hp <= 0) {
    player.tell(Text.gray('[Медблок] Потерянных макс. сердец нет — стимулятор сохранён.'));
    return;
  }

  const nextTrauma = Math.max(0, state.trauma_hp - 6);
  setPlayerMedState(server, uuidStr, nextTrauma, state.survived_ticks);
  applyMedblockModifier(player, nextTrauma);
  player.heal(10);

  if (!player.isCreative()) {
    item.shrink(1);
  }
  player.addItemCooldown(item.item, MEDBLOCK_CONFIG.cooldownT2);
  server.runCommandSilent(`effect give ${player.username} minecraft:resistance 10 1 true`);
  server.runCommandSilent(`execute at ${player.username} run playsound minecraft:block.beacon.power_select player ${player.username} ~ ~ ~ 0.8 1.3`);
  player.displayClientMessage(Text.aqua('[Медблок] Военный стимулятор: до +3 макс. сердец, +10 HP и Сопротивление II (10 с).'), true);
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  const BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');

  event.register(
    Commands.literal('kovcheg_medblock')
      .requires(src => src.hasPermission(2))
      .then(Commands.literal('status').executes(ctx => {
        var srv = ctx.source.server;
        var map = getMedblockRoot(srv);
        var count = map.getAllKeys().size();
        srv.tell(Text.aqua(
          `[KovchegMedblock] D6=KubeJS | death=-${MEDBLOCK_CONFIG.traumaPerDeath} HP | maxTrauma=${MEDBLOCK_CONFIG.maxTraumaHp} (floor=8 HP / 4 hearts) | recovery=-${MEDBLOCK_CONFIG.recoveryAmount} HP / ${MEDBLOCK_CONFIG.recoveryTicks} ticks | trackedPlayers=${count}`
        ));
        return 1;
      }))
      .then(Commands.literal('selftest').executes(ctx => {
        try {
          var srv = ctx.source.server;
          var testId = '00000000-0000-0000-0000-000000000001';
          var map = getMedblockRoot(srv);

          // 1. Проверка регистрации предметов и рецептов
          var hasItemT1 = BuiltInRegistries.ITEM.containsKey(ResourceLocation.tryParse('kubejs:bio_medkit_t1'));
          var hasItemT2 = BuiltInRegistries.ITEM.containsKey(ResourceLocation.tryParse('kubejs:military_stim_t2'));
          var hasRecT1 = srv.recipeManager.byKey(ResourceLocation.tryParse('kovcheg:smelter_bio_medkit_t1')).isPresent();
          var hasRecT2 = srv.recipeManager.byKey(ResourceLocation.tryParse('kovcheg:smelter_military_stim_t2')).isPresent();
          if (!hasItemT1 || !hasItemT2 || !hasRecT1 || !hasRecT2) {
            srv.tell(Text.red(`[KovchegMedblock] SELFTEST FAIL: items=(${hasItemT1},${hasItemT2}) recipes=(${hasRecT1},${hasRecT2})`));
            return 0;
          }

          // 2. Симуляция 8 смертей: кап должен остановиться на 12 HP (floor = 8 HP)
          setPlayerMedState(srv, testId, 0, 12345);
          for (var i = 0; i < 8; i++) {
            var cur = getPlayerMedState(srv, testId);
            setPlayerMedState(srv, testId, cur.trauma_hp + MEDBLOCK_CONFIG.traumaPerDeath, 0);
          }
          var afterDeaths = getPlayerMedState(srv, testId);
          if (afterDeaths.trauma_hp !== 12 || afterDeaths.survived_ticks !== 0) {
            map.remove(testId);
            srv.tell(Text.red(`[KovchegMedblock] SELFTEST FAIL cap: trauma=${afterDeaths.trauma_hp}, ticks=${afterDeaths.survived_ticks}`));
            return 0;
          }

          // 3. Пассивное восстановление за 2 дня (48000 тиков -> -2 HP)
          var recTicks = 48000;
          var recTrauma = afterDeaths.trauma_hp;
          if (recTicks >= MEDBLOCK_CONFIG.recoveryTicks && recTrauma > 0) {
            recTicks -= MEDBLOCK_CONFIG.recoveryTicks;
            recTrauma = Math.max(0, recTrauma - MEDBLOCK_CONFIG.recoveryAmount);
          }
          setPlayerMedState(srv, testId, recTrauma, recTicks);
          var afterPassive = getPlayerMedState(srv, testId);
          if (afterPassive.trauma_hp !== 10) {
            map.remove(testId);
            srv.tell(Text.red(`[KovchegMedblock] SELFTEST FAIL passive: trauma=${afterPassive.trauma_hp}`));
            return 0;
          }

          // 4. Применение bio_medkit_t1 (-2) и military_stim_t2 (-6) -> 10 -> 8 -> 2
          var afterT1 = Math.max(0, afterPassive.trauma_hp - 2);
          var afterT2 = Math.max(0, afterT1 - 6);
          setPlayerMedState(srv, testId, afterT2, 0);
          var finalState = getPlayerMedState(srv, testId);
          if (finalState.trauma_hp !== 2) {
            map.remove(testId);
            srv.tell(Text.red(`[KovchegMedblock] SELFTEST FAIL medkits: trauma=${finalState.trauma_hp}`));
            return 0;
          }

          // 5. Проверка построения аддитивного AttributeModifier с фиксированным UUID
          var mod = buildTraumaModifier(finalState.trauma_hp);
          if (String(mod.id) !== MEDBLOCK_CONFIG.modifierUuidStr || Number(mod.amount) !== -2 || mod.operation !== MedblockModOp.ADDITION) {
            map.remove(testId);
            srv.tell(Text.red(`[KovchegMedblock] SELFTEST FAIL modifier: id=${mod.id} amount=${mod.amount} op=${mod.operation}`));
            return 0;
          }

          map.remove(testId);
          srv.tell(Text.green('[KovchegMedblock] SELFTEST PASS: items=2/2, recipes=2/2, cap=12(floor=8HP), passive=48000->-2, medkits=-2/-6, additiveUUID=OK.'));
          return 1;
        } catch (err) {
          ctx.source.server.tell(Text.red(`[KovchegMedblock] SELFTEST ERROR: ${err}`));
          return 0;
        }
      }))
  );
});
