import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from build_thunderhawk_v3 import (
    SIZE_X,
    SIZE_Y,
    SIZE_Z,
    STRUCT_DIR,
    ShipGrid,
    build_shared_interior,
    export_nbt,
    load_mod_blockstates,
)

PALETTE_B1 = {
    "label": "v4b1 (Obsidian Night Hunter)",
    "file": "thunderhawk_v4b1.nbt",
    "hull": "minecraft:polished_blackstone_bricks",
    "hull_smooth": "minecraft:polished_blackstone",
    "hull_chiseled": "minecraft:chiseled_polished_blackstone",
    "hull_trim": "minecraft:deepslate_tiles",
    "hull_plate": "minecraft:polished_deepslate",
    "hull_dark": "thermal:coal_coke_block",
    "hull_damaged": "minecraft:cracked_polished_blackstone_bricks",
    "hull_accent": "minecraft:chiseled_deepslate",
    "hull_stairs": "minecraft:polished_blackstone_stairs",
    "hull_slab": "minecraft:polished_blackstone_slab",
    "wing_slab": "minecraft:deepslate_tile_slab",
    "wing_stairs": "minecraft:polished_deepslate_stairs",
    "tail_slab": "minecraft:polished_deepslate_slab",
    "gun_wall": "minecraft:polished_blackstone_wall",
    "trapdoor": "minecraft:iron_trapdoor",
    "button": "minecraft:polished_blackstone_button",
    "plate": "minecraft:polished_blackstone_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_cyan",
    "lamp_secondary": "alexscaves:radon_lamp_light_blue",
    "lamp_core": "deeperdarker:sculk_gleam",
    "lamp_emblem": "deeperdarker:sculk_gleam",
    "glass_front": "thermal:enderium_glass",
    "glass_side": "thermal:obsidian_glass",
    "rubber": "thermal:cured_rubber_block",
    "rebar": "alexscaves:metal_rebar",
}

PALETTE_B2 = {
    "label": "v4b2 (Sculk & Abyss Night Hunter)",
    "file": "thunderhawk_v4b2.nbt",
    "hull": "deeperdarker:sculk_stone_tiles",
    "hull_smooth": "deeperdarker:polished_sculk_stone",
    "hull_chiseled": "deeperdarker:chiseled_sculk_stone",
    "hull_trim": "alexscaves:abyssmarine_tiles",
    "hull_plate": "alexscaves:abyssmarine_bricks",
    "hull_dark": "deeperdarker:smooth_sculk_stone",
    "hull_damaged": "deeperdarker:cobbled_sculk_stone",
    "hull_accent": "alexscaves:energized_galena_azure",
    "hull_stairs": "deeperdarker:sculk_stone_tile_stairs",
    "hull_slab": "deeperdarker:polished_sculk_stone_slab",
    "wing_slab": "deeperdarker:polished_sculk_stone_slab",
    "wing_stairs": "deeperdarker:polished_sculk_stone_stairs",
    "tail_slab": "deeperdarker:smooth_sculk_stone_slab",
    "gun_wall": "alexscaves:abyssmarine_brick_wall",
    "trapdoor": "minecraft:iron_trapdoor",
    "button": "minecraft:polished_blackstone_button",
    "plate": "minecraft:polished_blackstone_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_cyan",
    "lamp_secondary": "alexscaves:radon_lamp_light_blue",
    "lamp_core": "deeperdarker:sculk_gleam",
    "lamp_emblem": "aquamirae:luminescent_lamp",
    "glass_front": "thermal:enderium_glass",
    "glass_side": "thermal:obsidian_glass",
    "rubber": "thermal:cured_rubber_block",
    "rebar": "alexscaves:metal_rebar",
}

PALETTE_B3 = {
    "label": "v4b3 (Cold Steel Industrial Night Hunter)",
    "file": "thunderhawk_v4b3.nbt",
    "hull": "minecraft:polished_deepslate",
    "hull_smooth": "minecraft:deepslate_tiles",
    "hull_chiseled": "minecraft:chiseled_deepslate",
    "hull_trim": "thermal:lead_block",
    "hull_plate": "alexscaves:scrap_metal_plate",
    "hull_dark": "thermal:coal_coke_block",
    "hull_damaged": "minecraft:cracked_deepslate_tiles",
    "hull_accent": "minecraft:iron_block",
    "hull_stairs": "minecraft:polished_deepslate_stairs",
    "hull_slab": "minecraft:polished_deepslate_slab",
    "wing_slab": "minecraft:deepslate_tile_slab",
    "wing_stairs": "minecraft:deepslate_tile_stairs",
    "tail_slab": "minecraft:polished_deepslate_slab",
    "gun_wall": "alexscaves:galena_brick_wall",
    "trapdoor": "minecraft:iron_trapdoor",
    "button": "minecraft:stone_button",
    "plate": "minecraft:heavy_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_light_blue",
    "lamp_secondary": "alexscaves:radon_lamp_white",
    "lamp_core": "minecraft:sea_lantern",
    "lamp_emblem": "aquamirae:luminescent_lamp",
    "glass_front": "thermal:enderium_glass",
    "glass_side": "thermal:obsidian_glass",
    "rubber": "thermal:cured_rubber_block",
    "rebar": "alexscaves:metal_rebar",
}


def build_night_hunter(pal: dict) -> ShipGrid:
    g = ShipGrid(SIZE_X, SIZE_Y, SIZE_Z)
    CHARRED = "minecraft:coal_block"

    # 1. Обтекаемый тёмный корпус: x=7..13, z=5..20, y=0..5
    g.fill(8, 0, 3, 12, 0, 19, pal["rubber"])
    g.fill(7, 1, 5, 13, 4, 20, pal["hull"])
    g.fill(8, 5, 7, 12, 5, 20, pal["hull_smooth"])
    g.carve(8, 1, 5, 12, 3, 13)
    g.carve(8, 1, 15, 12, 3, 19)
    g.carve(9, 1, 14, 11, 2, 14)
    # Опоры для wall_sign
    g.set(7, 2, 7, pal["hull_smooth"])
    g.set(7, 2, 16, pal["hull_smooth"])

    # Ступенчатые рёбра и холодная подсветка без «коробочности»
    for x in (7, 13):
        face = "west" if x == 7 else "east"
        g.fill(x, 1, 6, x, 3, 18, pal["hull_trim"])
        for z in (6, 10, 14, 18):
            g.fill(x, 1, z, x, 4, z, pal["hull_chiseled"])
            g.set(x, 2, z, pal["hull_accent"])
        for z in range(6, 20):
            g.set(x, 4, z, pal["hull_stairs"], {"facing": face})
        g.set(x, 3, 8, pal["lamp_primary"])
        g.set(x, 3, 12, pal["lamp_secondary"])
        g.set(x, 2, 17, pal["trapdoor"], {"facing": face, "half": "top", "open": "true"})

    # 2. Вытянутый хищный нос (z = 0..4)
    g.fill(9, 1, 0, 11, 2, 4, pal["hull_smooth"])
    g.fill(8, 1, 2, 12, 3, 4, pal["hull"])
    g.carve(9, 1, 1, 11, 2, 4)
    g.fill(9, 0, 0, 11, 0, 2, pal["rubber"])
    g.set(10, 2, 0, pal["hull_slab"], {"type": "bottom"})
    g.set(9, 2, 1, pal["hull_stairs"], {"facing": "south"})
    g.set(11, 2, 1, pal["hull_stairs"], {"facing": "south"})
    g.fill(9, 3, 2, 11, 3, 4, pal["hull_dark"])
    g.set(10, 3, 2, pal["lamp_emblem"])
    g.set(10, 4, 3, pal["plate"])
    g.set(8, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(12, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(8, 2, 1, "minecraft:end_rod", {"facing": "north"})
    g.set(12, 2, 1, "minecraft:end_rod", {"facing": "north"})

    # 3. Острые канард-крылья (z = 5..8, x = 3..6 и 14..17, y = 4)
    g.fill(5, 4, 6, 6, 4, 7, pal["tail_slab"], {"type": "bottom"})
    g.fill(14, 4, 6, 15, 4, 7, pal["tail_slab"], {"type": "bottom"})
    g.set(4, 4, 7, pal["hull_dark"])
    g.set(16, 4, 7, pal["hull_dark"])
    g.set(3, 4, 7, pal["trapdoor"], {"facing": "west", "half": "bottom", "open": "false"})
    g.set(17, 4, 7, pal["trapdoor"], {"facing": "east", "half": "bottom", "open": "false"})

    # 4. Остеклённый хищный визор кабины (z = 5..8, y = 4..5)
    g.fill(8, 4, 5, 12, 5, 8, pal["hull_smooth"])
    g.carve(9, 3, 6, 11, 4, 7)
    g.fill(9, 4, 5, 11, 4, 5, pal["glass_front"])
    g.set(8, 4, 6, pal["glass_side"])
    g.set(12, 4, 6, pal["glass_side"])
    g.fill(8, 5, 5, 12, 5, 5, pal["wing_stairs"], {"facing": "south", "half": "top"})
    g.fill(9, 5, 6, 11, 5, 7, pal["hull_trim"])

    # 5. Обтекаемый горб с рельсовой пушкой (y = 6..8, z = 2..15)
    g.fill(9, 6, 9, 11, 7, 15, pal["hull_plate"])
    g.set(9, 6, 10, pal["hull_accent"])
    g.set(11, 6, 10, pal["hull_accent"])
    g.set(10, 7, 9, pal["hull_stairs"], {"facing": "south"})
    g.set(10, 7, 14, pal["hull_stairs"], {"facing": "north"})
    g.set(10, 8, 11, pal["lamp_primary"])
    g.set(10, 8, 12, pal["tail_slab"], {"type": "bottom"})
    # Длинная рельсовая пушка вперёд
    g.fill(10, 6, 5, 10, 6, 8, pal["gun_wall"])
    g.set(10, 6, 4, "minecraft:dispenser", {"facing": "north"})
    g.set(10, 6, 3, "minecraft:end_rod", {"facing": "north"})
    g.set(10, 6, 2, "minecraft:lightning_rod", {"facing": "north"})

    # 6. Спонсоны (z = 9..11, x = 6 и 14)
    for sx in (6, 14):
        g.set(sx, 2, 10, "minecraft:observer", {"facing": "north"})
        g.set(sx, 2, 9, "minecraft:end_rod", {"facing": "north"})
        g.set(sx, 2, 11, pal["hull_plate"])
        g.set(sx, 3, 10, pal["hull_slab"], {"type": "bottom"})

    # 7. Широкие тонкие крылья и крупные гондолы с холодным свечением
    g.fill(3, 3, 12, 6, 3, 17, pal["hull"])
    g.fill(1, 3, 13, 2, 3, 17, pal["wing_slab"], {"type": "top"})
    g.fill(0, 2, 14, 0, 3, 18, pal["hull_plate"])
    g.set(2, 4, 15, pal["plate"])
    g.set(3, 4, 16, pal["lamp_secondary"])
    g.set(5, 4, 13, pal["button"], {"face": "floor", "facing": "north"})
    g.set(0, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    g.fill(14, 3, 12, 17, 3, 17, pal["hull"])
    g.fill(18, 3, 13, 19, 3, 17, pal["wing_slab"], {"type": "top"})
    g.fill(20, 2, 14, 20, 3, 18, pal["hull_plate"])
    g.set(18, 4, 15, pal["plate"])
    g.set(17, 4, 16, pal["lamp_secondary"])
    g.set(15, 4, 13, pal["button"], {"face": "floor", "facing": "north"})
    g.set(20, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Крупные гондолы двигателей (x = 4..6 и 14..16, z = 11..19, y = 2..4)
    for gx in (4, 14):
        g.fill(gx, 2, 11, gx + 2, 4, 18, pal["hull_smooth"])
        g.set(gx + 1, 3, 11, "minecraft:hopper", {"facing": "south"})
        g.set(gx, 3, 11, "minecraft:iron_bars")
        g.set(gx + 2, 3, 11, "minecraft:iron_bars")
        g.set(gx + 1, 4, 14, pal["hull_accent"])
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

    # 9. Узкий скошенный хвост и киль (z = 20..24)
    g.fill(9, 1, 21, 11, 3, 23, pal["hull"])
    g.set(10, 2, 24, pal["rubber"])
    g.fill(7, 4, 21, 13, 4, 23, pal["tail_slab"], {"type": "bottom"})
    g.set(7, 4, 21, pal["trapdoor"], {"facing": "west", "half": "bottom", "open": "false"})
    g.set(13, 4, 21, pal["trapdoor"], {"facing": "east", "half": "bottom", "open": "false"})
    g.fill(10, 4, 20, 10, 6, 24, pal["hull_smooth"])
    g.fill(10, 7, 21, 10, 8, 24, pal["hull_plate"])
    g.set(10, 8, 22, pal["lamp_primary"])
    g.set(10, 9, 22, pal["tail_slab"], {"type": "bottom"})
    g.set(10, 9, 23, "minecraft:lightning_rod", {"facing": "up"})

    # 10. Общий интерьер v2
    build_shared_interior(g)

    # 11. Следы боя
    g.clear(7, 2, 11)
    g.set(7, 1, 11, pal["hull_damaged"])
    g.set(7, 3, 11, pal["hull_damaged"])
    g.set(7, 2, 12, pal["rebar"])
    g.clear(4, 4, 15)
    g.set(4, 3, 15, CHARRED)
    g.set(4, 4, 16, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})
    g.clear(17, 3, 14)
    g.set(16, 3, 14, pal["hull_damaged"])
    g.set(17, 3, 15, pal["rebar"])
    g.set(13, 1, 10, CHARRED)
    g.set(14, 1, 10, CHARRED)
    g.set(14, 2, 10, "minecraft:campfire", {"lit": "true", "facing": "east", "signal_fire": "true"})

    # Жёсткая проверка: ни одного коричневого gloomslate_* блока
    for pos, (bid, _, _) in g.blocks.items():
        if "gloomslate" in bid:
            raise AssertionError(f"Brown gloomslate block forbidden in v4: {bid} at {pos}")

    return g


if __name__ == "__main__":
    mod_bs = load_mod_blockstates()
    for pal in (PALETTE_B1, PALETTE_B2, PALETTE_B3):
        grid = build_night_hunter(pal)
        export_nbt(grid, STRUCT_DIR / pal["file"], pal["label"], mod_bs)
