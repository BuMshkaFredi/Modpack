// priority: 10
// Заготовка KubeJS 1.20.1 (Этап 4): Модуль «Скалковый психоз» поверх Sculk Horde
// ВНИМАНИЕ: скелет без финального баланса; значения порогов будут настроены на Этапе 4.

const PSYCHOSIS_CHECK_INTERVAL = 100; // каждые 5 секунд
const PSYCHOSIS_MAX = 100;
const PSYCHOSIS_WARN_THRESHOLD = 40;
const PSYCHOSIS_HALLUCINATION_THRESHOLD = 75;

function getPsychosisMap(server) {
  const root = server.persistentData;
  if (!root.contains('kovcheg_psychosis')) {
    root.put('kovcheg_psychosis', {});
  }
  return root.getCompound('kovcheg_psychosis');
}

function getPlayerPsychosis(server, uuid) {
  const map = getPsychosisMap(server);
  return map.contains(uuid) ? map.getInt(uuid) : 0;
}

function setPlayerPsychosis(server, uuid, value) {
  const clamped = Math.max(0, Math.min(PSYCHOSIS_MAX, value));
  getPsychosisMap(server).putInt(uuid, clamped);
  return clamped;
}

function isInInfectedEnvironment(player) {
  // TODO (Этап 4): проверять измерение deeperdarker:otherside или близость скалк-блоков
  // при отсутствии надетого защитного фильтра/модуля в слоте головы или Curios.
  const dim = String(player.level.dimension);
  return dim === 'deeperdarker:otherside';
}

ServerEvents.tick(event => {
  const server = event.server;
  if (server.tickCount % PSYCHOSIS_CHECK_INTERVAL !== 0) return;

  server.players.forEach(player => {
    if (player.isCreative() || player.isSpectator()) return;
    const uuid = String(player.uuid);
    let level = getPlayerPsychosis(server, uuid);

    if (isInInfectedEnvironment(player)) {
      level = setPlayerPsychosis(server, uuid, level + 2);
    } else if (level > 0) {
      level = setPlayerPsychosis(server, uuid, level - 1);
    }

    if (level >= PSYCHOSIS_HALLUCINATION_THRESHOLD) {
      // TODO (Этап 4): кратковременное затемнение и ложные звуки шагов/криков
      player.displayClientMessage(Text.darkPurple('Шёпот скалка заглушает мысли...'), true);
    } else if (level >= PSYCHOSIS_WARN_THRESHOLD) {
      player.displayClientMessage(Text.gray('Воздух тяжёлый — рассудок на грани.'), true);
    }
  });
});

// TODO (Этап 4): сброс шкалы психоза при использовании стабилизатора / био-аптечки (ItemEvents.rightClicked)
