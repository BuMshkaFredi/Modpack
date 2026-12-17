// priority: 15
// Правило анти-сыра концепта (Этап 4): никакого готового оружия, патронов и обвесов TaCZ
// и высокотировой готовой брони/оружия (Simply Swords, алмазная/незеритовая экипировка, Aquamirae/Warden) в сундуках мира.
// Ресурсы (diamond, netherite_scrap/ingot, шаблоны), kubejs:*, а также artifacts:* и relics:* не затрагиваются.

const HIGH_TIER_COMBAT_GEAR = [
  'minecraft:diamond_helmet',
  'minecraft:diamond_chestplate',
  'minecraft:diamond_leggings',
  'minecraft:diamond_boots',
  'minecraft:diamond_sword',
  'minecraft:netherite_helmet',
  'minecraft:netherite_chestplate',
  'minecraft:netherite_leggings',
  'minecraft:netherite_boots',
  'minecraft:netherite_sword'
];

LootJS.modifiers(event => {
  const mod = event
    .addLootTypeModifier(LootType.CHEST)
    .removeLoot('@tacz')
    .removeLoot('@simplyswords')
    .removeLoot(/^aquamirae:(abyssal|terrible)_.*/)
    .removeLoot(/^deeperdarker:warden_.*/);

  for (let i = 0; i < HIGH_TIER_COMBAT_GEAR.length; i++) {
    mod.removeLoot(HIGH_TIER_COMBAT_GEAR[i]);
  }
});

const AUDIT_CHEST_TABLES = [
  'minecraft:chests/simple_dungeon',
  'minecraft:chests/abandoned_mineshaft',
  'minecraft:chests/desert_pyramid',
  'minecraft:chests/jungle_temple',
  'minecraft:chests/pillager_outpost',
  'minecraft:chests/stronghold_corridor',
  'minecraft:chests/stronghold_crossing',
  'minecraft:chests/stronghold_library',
  'minecraft:chests/nether_bridge',
  'minecraft:chests/bastion_treasure',
  'minecraft:chests/end_city_treasure',
  'minecraft:chests/ancient_city',
  'minecraft:chests/buried_treasure',
  'minecraft:chests/shipwreck_treasure',
  'minecraft:chests/woodland_mansion',
  'minecraft:chests/village/village_weaponsmith',
  'minecraft:chests/village/village_armorer',
  'minecraft:chests/village/village_toolsmith',
  'alexscaves:chests/magnetic_ruins',
  'alexscaves:chests/forlorn_ruins',
  'deeperdarker:chests/ancient_temple_storage',
  'deeperdarker:chests/ancient_temple_basement',
  'aquamirae:chests/ship_1',
  'aquamirae:chests/frozen_chest'
];

function isHighTierCombatGear(itemId) {
  if (itemId.indexOf('tacz:') === 0) return true;
  if (itemId.indexOf('simplyswords:') === 0) return true;
  if (HIGH_TIER_COMBAT_GEAR.indexOf(itemId) !== -1) return true;
  if (itemId.indexOf('aquamirae:abyssal_') === 0 || itemId.indexOf('aquamirae:terrible_') === 0) return true;
  if (itemId.indexOf('deeperdarker:warden_') === 0) return true;
  return false;
}

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event;
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
  const LootParamsBuilder = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams$Builder');
  const LootContextParams = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParams');
  const LootContextParamSets = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets');
  const Vec3 = Java.loadClass('net.minecraft.world.phys.Vec3');
  const BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');

  event.register(
    Commands.literal('kovcheg_loot_audit')
      .requires(src => src.hasPermission(2))
      .executes(ctx => {
        try {
          var srv = ctx.source.server;
          var ow = srv.overworld();
          var rollsPerTable = 5;
          var totalChests = 0;
          var totalItems = 0;
          var taczCount = 0;
          var highTierCount = 0;
          var artifactsCount = 0;
          var highTierFindings = [];

          for (var i = 0; i < AUDIT_CHEST_TABLES.length; i++) {
            var tableId = AUDIT_CHEST_TABLES[i];
            var table = srv.lootData.getLootTable(ResourceLocation.tryParse(tableId));
            for (var r = 0; r < rollsPerTable; r++) {
              totalChests += 1;
              var params = new LootParamsBuilder(ow)
                .withParameter(LootContextParams.ORIGIN, new Vec3(0.5, 64.5, 0.5))
                .create(LootContextParamSets.CHEST);
              var stacks = table.getRandomItems(params);
              stacks.forEach(st => {
                if (st.isEmpty()) return;
                totalItems += st.count;
                var id = String(BuiltInRegistries.ITEM.getKey(st.item));
                if (id.indexOf('tacz:') === 0) {
                  taczCount += st.count;
                }
                if (isHighTierCombatGear(id)) {
                  highTierCount += st.count;
                  highTierFindings.push(`${tableId}->${id}x${st.count}`);
                }
                if (id.indexOf('artifacts:') === 0 || id.indexOf('relics:') === 0) {
                  artifactsCount += st.count;
                }
              });
            }
          }

          var findingsStr = highTierFindings.length > 0 ? highTierFindings.slice(0, 12).join(', ') : 'none';
          srv.tell(Text.aqua(
            `[KovchegLootAudit] tables=${AUDIT_CHEST_TABLES.length}, chests=${totalChests}, items=${totalItems}, tacz=${taczCount}, highTierGear=${highTierCount}, artifactsOrRelics=${artifactsCount}, kubejsUntouched=true | findings=[${findingsStr}]`
          ));
          return 1;
        } catch (err) {
          ctx.source.server.tell(Text.red(`[KovchegLootAudit] ERROR: ${err}`));
          return 0;
        }
      })
  );
});
