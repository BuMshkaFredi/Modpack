// priority: 10
// Заготовка KubeJS 1.20.1 (Этап 4): Директор преследования и двухфазного пробуждения Sculk Horde
// ВНИМАНИЕ: это скелет без финального баланса. Команды /sculkhorde верифицируются на Этапе 1.

const PHASE_SLEEPING = 0;
const PHASE_SCOUTING = 1; // Этап 1 -> 2 (Undeveloped, разведка)
const PHASE_BREACH = 2;   // Этап 2 -> 3 (Immature -> Mature, Прорыв карантина)

const STAGE1_FAILSAFE_DAYS = 14;
const FORWARD_NODE_MIN_DIST = 150;
const FORWARD_NODE_MAX_DIST = 300;
const DIRECTOR_TICK_INTERVAL = 200; // каждые 10 секунд

function getDirectorState(server) {
  const data = server.persistentData;
  if (!data.contains('kovcheg_horde_phase')) {
    data.putInt('kovcheg_horde_phase', PHASE_SLEEPING);
  }
  if (!data.contains('kovcheg_base_notoriety')) {
    data.putInt('kovcheg_base_notoriety', 0);
  }
  return data;
}

function activatePhaseOne(server) {
  const state = getDirectorState(server);
  if (state.getInt('kovcheg_horde_phase') >= PHASE_SCOUTING) return;
  state.putInt('kovcheg_horde_phase', PHASE_SCOUTING);

  // TODO (Этап 4): проверить точный синтаксис /sculkhorde на тесте Этапа 1
  // server.runCommandSilent('sculkhorde ...');
  server.tell(Text.red('[Карантин] Фиксируется первичная активность скалк-разведчиков...'));
}

function activatePhaseTwo(server) {
  const state = getDirectorState(server);
  if (state.getInt('kovcheg_horde_phase') >= PHASE_BREACH) return;
  state.putInt('kovcheg_horde_phase', PHASE_BREACH);

  // TODO (Этап 4): влить импульс массы для перевода Gravemind в Immature
  // server.runCommandSilent('sculkhorde mass add 5000');
  server.tell(Text.darkRed('[ПРОРЫВ КАРАНТИНА] Гравеминд перешёл в фазу активного преследования!'));
}

function checkBaseVisibility(server, state) {
  // TODO (Этап 4): накапливать скрытый индекс заметности от чанков, цехов и убийств;
  // при достижении порога накладывать Sculk Lure и запускать /sculkhorde raid к координатам базы.
}

function deployForwardNode(server, basePos) {
  // TODO (Этап 4): высадка передового Sculk Node на дистанции FORWARD_NODE_MIN_DIST..FORWARD_NODE_MAX_DIST
  // от текущих координат крепости (вне защищённого ядра).
}

ServerEvents.tick(event => {
  const server = event.server;
  if (server.tickCount % DIRECTOR_TICK_INTERVAL !== 0) return;

  const state = getDirectorState(server);
  const phase = state.getInt('kovcheg_horde_phase');
  const worldDays = Math.floor(server.overworld().dayTime / 24000);

  // Страховочный таймер пробуждения на Этапе 1
  if (phase === PHASE_SLEEPING && worldDays >= STAGE1_FAILSAFE_DAYS) {
    activatePhaseOne(server);
  }

  if (phase >= PHASE_SCOUTING) {
    checkBaseVisibility(server, state);
  }
});

EntityEvents.death(event => {
  const entity = event.entity;
  if (!entity || entity.isPlayer()) return;

  // TODO (Этап 4): триггер Фазы 2 после убийства cataclysm:the_harbinger
  // if (entity.type === 'cataclysm:the_harbinger') { activatePhaseTwo(event.server); }
});
