import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from build_thunderhawk_v3 import (
    MODS_DIR,
    SIZE_X,
    SIZE_Y,
    SIZE_Z,
    STRUCT_DIR,
    ShipGrid,
    build_shared_interior,
    export_nbt,
)

FORBIDDEN_EXTERIOR_TOKENS = (
    "deepslate",
    "blackstone",
    "stone",
    "brick",
    "sculk",
    "gloomslate",
    "cobble",
    "tuff",
    "galena",
    "abyssmarine",
)


def load_mod_blockstates_v5() -> set[str]:
    found: set[str] = set()
    if not MODS_DIR.exists():
        return found
    for jp in MODS_DIR.glob("*.jar"):
        with zipfile.ZipFile(jp) as z:
            for n in z.namelist():
                if n.startswith("assets/") and "/blockstates/" in n and n.endswith(".json"):
                    prefix, rest = n.split("/blockstates/", 1)
                    ns = prefix.split("/", 1)[1]
                    bname = rest[:-5]
                    found.add(f"{ns}:{bname}")
    return found


PALETTE_V5B1 = {
    "label": "v5b1 (Light Steel / Chisel Iron)",
    "file": "thunderhawk_v5b1.nbt",
    "hull": "chisel:plates/iron_block",
    "hull_smooth": "chisel:simple/iron_block",
    "hull_chiseled": "chisel:rivets/iron_block",
    "hull_trim": "thermal:invar_block",
    "hull_plate": "chisel:largeingot/iron_block",
    "hull_dark": "chisel:space/iron_block",
    "hull_vent": "chisel:vents/iron_block",
    "hull_gear": "chisel:gears/iron_block",
    "hull_damaged": "alexscaves:scrap_metal_plate",
    "hull_accent": "refinedstorage:quartz_enriched_iron_block",
    "hull_light_metal": "thermal:silver_block",
    "hull_base": "minecraft:iron_block",
    "wing_edge": "minecraft:iron_trapdoor",
    "plate": "minecraft:heavy_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_light_blue",
    "lamp_secondary": "alexscaves:radon_lamp_white",
    "lamp_core": "minecraft:sea_lantern",
    "lamp_emblem": "minecraft:sea_lantern",
    "glass_front": "chisel:steelframe/glass",
    "glass_side": "thermal:lumium_glass",
    "rebar": "alexscaves:metal_rebar",
}

PALETTE_V5B2 = {
    "label": "v5b2 (Dark Metal / Netherite & Chisel SpaceBlack)",
    "file": "thunderhawk_v5b2.nbt",
    "hull": "chisel:spaceblack/iron_block",
    "hull_smooth": "chisel:space/iron_block",
    "hull_chiseled": "chisel:rivets/iron_block",
    "hull_trim": "thermal:lead_block",
    "hull_plate": "alexscaves:scrap_metal_plate",
    "hull_dark": "minecraft:netherite_block",
    "hull_vent": "chisel:vents/iron_block",
    "hull_gear": "chisel:gears/iron_block",
    "hull_damaged": "alexscaves:rusty_scrap_metal_plate",
    "hull_accent": "thermal:enderium_block",
    "hull_light_metal": "minecraft:waxed_oxidized_copper",
    "hull_base": "minecraft:netherite_block",
    "wing_edge": "minecraft:waxed_oxidized_cut_copper_slab",
    "plate": "minecraft:heavy_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_cyan",
    "lamp_secondary": "alexscaves:radon_lamp_light_blue",
    "lamp_core": "aquamirae:luminescent_lamp",
    "lamp_emblem": "alexscaves:radon_lamp_cyan",
    "glass_front": "thermal:enderium_glass",
    "glass_side": "thermal:obsidian_glass",
    "rebar": "alexscaves:metal_rebar",
}

PALETTE_V5B3 = {
    "label": "v5b3 (Bronze & Brass / Waxed Copper)",
    "file": "thunderhawk_v5b3.nbt",
    "hull": "thermal:bronze_block",
    "hull_smooth": "minecraft:waxed_exposed_copper",
    "hull_chiseled": "chisel:rivets/gold_block",
    "hull_trim": "thermal:constantan_block",
    "hull_plate": "chisel:plates/gold_block",
    "hull_dark": "chisel:spaceblack/gold_block",
    "hull_vent": "minecraft:waxed_weathered_copper",
    "hull_gear": "minecraft:waxed_copper_block",
    "hull_damaged": "alexscaves:rusty_scrap_metal_plate",
    "hull_accent": "thermal:electrum_block",
    "hull_light_metal": "minecraft:waxed_oxidized_copper",
    "hull_base": "thermal:constantan_block",
    "wing_edge": "minecraft:waxed_exposed_cut_copper_slab",
    "plate": "minecraft:light_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_orange",
    "lamp_secondary": "minecraft:shroomlight",
    "lamp_core": "minecraft:shroomlight",
    "lamp_emblem": "alexscaves:radon_lamp_orange",
    "glass_front": "thermal:lumium_glass",
    "glass_side": "thermal:obsidian_glass",
    "rebar": "alexscaves:metal_rebar",
}


def check_no_stone_in_exterior(g: ShipGrid, label: str) -> None:
    bad = []
    for pos, (bid, _, _) in sorted(g.blocks.items()):
        for tok in FORBIDDEN_EXTERIOR_TOKENS:
            if tok in bid:
                bad.append(f"{pos}:{bid}")
                break
    if bad:
        raise AssertionError(f"Non-metallic stone/brick blocks in {label} exterior: {', '.join(bad[:10])}")


def build_metallic_night_hunter(pal: dict) -> ShipGrid:
    g = ShipGrid(SIZE_X, SIZE_Y, SIZE_Z)

    # 1. Металлический корпус: x=7..13, z=5..20, y=0..5
    g.fill(8, 0, 3, 12, 0, 19, pal["hull_base"])
    g.fill(7, 1, 5, 13, 4, 20, pal["hull"])
    g.fill(8, 5, 7, 12, 5, 20, pal["hull_smooth"])
    g.carve(8, 1, 5, 12, 3, 13)
    g.carve(8, 1, 15, 12, 3, 19)
    g.carve(9, 1, 14, 11, 2, 14)
    # Полные металлические опоры для wall_sign внутри
    g.set(7, 2, 7, pal["hull_smooth"])
    g.set(7, 2, 16, pal["hull_smooth"])

    # Панельные швы, вентрешётки и подсветка бортов
    for x in (7, 13):
        face = "west" if x == 7 else "east"
        g.fill(x, 1, 6, x, 3, 18, pal["hull_trim"])
        for z in (6, 10, 14, 18):
            g.fill(x, 1, z, x, 4, z, pal["hull_chiseled"])
            g.set(x, 2, z, pal["hull_accent"])
        for z in range(6, 20):
            g.set(x, 4, z, pal["hull_plate"])
        g.set(x, 3, 8, pal["lamp_primary"])
        g.set(x, 3, 12, pal["lamp_secondary"])
        g.set(x, 2, 15, pal["hull_vent"])
        g.set(x, 2, 17, "minecraft:iron_trapdoor", {"facing": face, "half": "top", "open": "true"})

    # 2. Вытянутый металлический нос (z = 0..4)
    g.fill(9, 1, 0, 11, 2, 4, pal["hull_smooth"])
    g.fill(8, 1, 2, 12, 3, 4, pal["hull"])
    g.carve(9, 1, 1, 11, 2, 4)
    g.fill(9, 0, 0, 11, 0, 2, pal["hull_base"])
    g.set(10, 2, 0, "minecraft:iron_trapdoor", {"facing": "north", "half": "bottom", "open": "false"})
    g.set(9, 2, 1, pal["hull_plate"])
    g.set(11, 2, 1, pal["hull_plate"])
    g.fill(9, 3, 2, 11, 3, 4, pal["hull_dark"])
    g.set(10, 3, 2, pal["lamp_emblem"])
    g.set(10, 4, 3, pal["plate"])
    g.set(8, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(12, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(8, 2, 1, "minecraft:end_rod", {"facing": "north"})
    g.set(12, 2, 1, "minecraft:end_rod", {"facing": "north"})

    # 3. Острые канард-крылья (z = 5..8, x = 3..6 и 14..17, y = 4)
    for sx in (5, 6, 14, 15):
        g.fill(sx, 4, 6, sx, 4, 7, pal["hull_plate"])
    g.set(4, 4, 7, pal["hull_dark"])
    g.set(16, 4, 7, pal["hull_dark"])
    g.set(3, 4, 7, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(17, 4, 7, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})

    # 4. Остеклённый визор кабины и козырёк (z = 5..8, y = 4..5)
    g.fill(8, 4, 5, 12, 5, 8, pal["hull_smooth"])
    g.carve(9, 3, 6, 11, 4, 7)
    g.fill(9, 4, 5, 11, 4, 5, pal["glass_front"])
    g.set(8, 4, 6, pal["glass_side"])
    g.set(12, 4, 6, pal["glass_side"])
    g.fill(8, 5, 5, 12, 5, 5, pal["hull_dark"])
    g.fill(9, 5, 6, 11, 5, 7, pal["hull_trim"])
    g.set(8, 5, 7, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(12, 5, 7, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})

    # 5. Горб с рельсовой пушкой (y = 6..8, z = 2..15)
    g.fill(9, 6, 9, 11, 7, 15, pal["hull_plate"])
    g.set(9, 6, 10, pal["hull_gear"])
    g.set(11, 6, 10, pal["hull_gear"])
    g.set(10, 7, 9, pal["hull_accent"])
    g.set(10, 7, 14, pal["hull_accent"])
    g.set(10, 8, 11, pal["lamp_primary"])
    g.set(10, 8, 12, pal["plate"])
    # Ствол над кабиной (из металлических блоков/прутьев)
    g.fill(10, 6, 5, 10, 6, 8, pal["hull_dark"])
    g.set(10, 6, 4, "minecraft:dispenser", {"facing": "north"})
    g.set(10, 6, 3, "minecraft:end_rod", {"facing": "north"})
    g.set(10, 6, 2, "minecraft:lightning_rod", {"facing": "north"})

    # 6. Бортовые спонсоны (z = 9..11, x = 6 и 14)
    for sx in (6, 14):
        g.set(sx, 2, 10, "minecraft:observer", {"facing": "north"})
        g.set(sx, 2, 9, "minecraft:end_rod", {"facing": "north"})
        g.set(sx, 2, 11, pal["hull_plate"])
        g.set(sx, 3, 10, "minecraft:iron_trapdoor", {"facing": "west" if sx == 6 else "east", "half": "bottom", "open": "false"})

    # 7. Широкие металлические крылья и крупные гондолы
    g.fill(3, 3, 12, 6, 3, 17, pal["hull"])
    if pal["wing_edge"] == "minecraft:iron_trapdoor":
        g.fill(1, 3, 13, 2, 3, 17, pal["hull_light_metal"])
        g.fill(18, 3, 13, 19, 3, 17, pal["hull_light_metal"])
    else:
        g.fill(1, 3, 13, 2, 3, 17, pal["wing_edge"], {"type": "top"})
        g.fill(18, 3, 13, 19, 3, 17, pal["wing_edge"], {"type": "top"})

    g.fill(0, 2, 14, 0, 3, 18, pal["hull_plate"])
    g.set(2, 4, 15, pal["plate"])
    g.set(3, 4, 16, pal["lamp_secondary"])
    g.set(5, 4, 13, pal["plate"])
    g.set(0, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    g.fill(14, 3, 12, 17, 3, 17, pal["hull"])
    g.fill(20, 2, 14, 20, 3, 18, pal["hull_plate"])
    g.set(18, 4, 15, pal["plate"])
    g.set(17, 4, 16, pal["lamp_secondary"])
    g.set(15, 4, 13, pal["plate"])
    g.set(20, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Крупные гондолы двигателей (x = 4..6 и 14..16, z = 11..19, y = 2..4)
    for gx in (4, 14):
        g.fill(gx, 2, 11, gx + 2, 4, 18, pal["hull_smooth"])
        g.set(gx + 1, 3, 11, "minecraft:hopper", {"facing": "south"})
        g.set(gx, 3, 11, "minecraft:iron_bars")
        g.set(gx + 2, 3, 11, "minecraft:iron_bars")
        g.set(gx + 1, 4, 14, pal["hull_gear"])
        g.set(gx + 1, 4, 15, pal["lamp_core"])
        g.set(gx + 1, 3, 18, pal["lamp_primary"])
        g.fill(gx, 2, 19, gx + 2, 4, 19, pal["hull_plate"])
        g.set(gx + 1, 3, 19, pal["lamp_emblem"])

    # Верхняя турбина
    g.fill(9, 5, 16, 11, 6, 19, pal["hull_trim"])
    g.set(10, 6, 16, "minecraft:iron_bars")
    g.set(9, 6, 17, pal["lamp_core"])
    g.set(11, 6, 17, pal["lamp_core"])
    g.set(10, 6, 19, pal["lamp_primary"])
    g.set(10, 6, 20, "minecraft:blast_furnace", {"facing": "south"})

    # 8. Посадочные опоры (y = 0, плотно в y = 1)
    for lx, lz in ((8, 3), (12, 3), (5, 14), (15, 14)):
        g.set(lx, 0, lz, "minecraft:anvil", {"facing": "north"})
        g.set(lx, 1, lz, pal["hull_plate"])

    # 9. Узкий хвост и киль (z = 20..24)
    g.fill(9, 1, 21, 11, 3, 23, pal["hull"])
    g.set(10, 2, 24, pal["hull_base"])
    g.fill(7, 4, 21, 13, 4, 23, pal["hull_light_metal"])
    g.set(7, 4, 21, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(13, 4, 21, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})
    g.fill(10, 4, 20, 10, 6, 24, pal["hull_smooth"])
    g.fill(10, 7, 21, 10, 8, 24, pal["hull_plate"])
    g.set(10, 8, 22, pal["lamp_primary"])
    g.set(10, 9, 22, pal["plate"])
    g.set(10, 9, 23, "minecraft:lightning_rod", {"facing": "up"})

    # 10. Следы боя (только металл + костры, до вставки интерьера)
    g.clear(7, 2, 11)
    g.set(7, 1, 11, pal["hull_damaged"])
    g.set(7, 3, 11, pal["hull_damaged"])
    g.set(7, 2, 12, pal["rebar"])
    g.clear(4, 4, 15)
    g.set(4, 3, 15, pal["hull_damaged"])
    g.set(4, 4, 16, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})
    g.clear(17, 3, 14)
    g.set(16, 3, 14, pal["hull_damaged"])
    g.set(17, 3, 15, pal["rebar"])
    g.set(13, 1, 10, pal["hull_damaged"])
    g.set(14, 1, 10, pal["hull_damaged"])
    g.set(14, 2, 10, "minecraft:campfire", {"lit": "true", "facing": "east", "signal_fire": "true"})
    g.clear(10, 7, 24)

    # Жёсткая проверка: 0 каменных/кирпичных блоков в обшивке
    check_no_stone_in_exterior(g, pal["label"])

    # 11. Общий интерьер v2 (кабина, десант, машинное, сундуки)
    build_shared_interior(g)
    return g


if __name__ == "__main__":
    mod_bs = load_mod_blockstates_v5()
    for pal in (PALETTE_V5B1, PALETTE_V5B2, PALETTE_V5B3):
        grid = build_metallic_night_hunter(pal)
        export_nbt(grid, STRUCT_DIR / pal["file"], pal["label"], mod_bs)
