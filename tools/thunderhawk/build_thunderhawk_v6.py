#!/usr/bin/env python3
"""
Генератор Thunderhawk v6 (v6a «Сталь светлая», v6b «Сталь тёмная»):
- Силуэт B («Ночной охотник», ~21x10x25) с чисто стальной обшивкой;
- Полностью металлический интерьер (кабина, десантный отсек, машинное отделение, 2 сундука, таблички, холодный свет);
- Никакого камня/кирпича/deepslate/blackstone/sculk/gloomslate, никакой меди/бронзы/золота, никакого space/spaceblack, никакого оранжевого света;
- Строгая проверка ID в JAR, blacklist #vs_eureka:assemble_blacklist, 100% 6-соседняя BFS-связность и опоры декора.
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

from build_thunderhawk_v3 import (
    STRUCT_DIR,
    ShipGrid,
    TAG_COMPOUND,
    TAG_LIST,
    TAG_STRING,
    _item_nbt,
    export_nbt,
)
from build_thunderhawk_v5 import (
    build_metallic_night_hunter,
    load_mod_blockstates_v5,
)

PALETTE_V6A: dict[str, str] = {
    "label": "v6a (Pure Light Steel)",
    "file": "thunderhawk_v6a.nbt",
    "hull": "chisel:plates/iron_block",
    "hull_smooth": "chisel:simple/iron_block",
    "hull_chiseled": "chisel:rivets/iron_block",
    "hull_trim": "thermal:invar_block",
    "hull_plate": "chisel:largeingot/iron_block",
    "hull_dark": "thermal:invar_block",
    "hull_vent": "chisel:vents/iron_block",
    "hull_gear": "chisel:gears/iron_block",
    "hull_damaged": "alexscaves:scrap_metal_plate",
    "hull_accent": "refinedstorage:quartz_enriched_iron_block",
    "hull_light_metal": "thermal:silver_block",
    "hull_base": "minecraft:iron_block",
    "wing_edge": "minecraft:iron_trapdoor",
    "plate": "minecraft:heavy_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_light_blue",
    "lamp_secondary": "aquamirae:luminescent_lamp",
    "lamp_core": "minecraft:sea_lantern",
    "lamp_emblem": "alexscaves:radon_lamp_light_blue",
    "glass_front": "chisel:steelframe/glass",
    "glass_side": "minecraft:light_blue_stained_glass",
    "rebar": "alexscaves:metal_rebar",
}

PALETTE_V6B: dict[str, str] = {
    "label": "v6b (Pure Dark Steel, No Netherite)",
    "file": "thunderhawk_v6b.nbt",
    "hull": "thermal:lead_block",
    "hull_smooth": "chisel:rivets/iron_block",
    "hull_chiseled": "chisel:plates/iron_block",
    "hull_trim": "alexscaves:scrap_metal",
    "hull_plate": "alexscaves:scrap_metal_plate",
    "hull_dark": "alexscaves:scrap_metal",
    "hull_vent": "chisel:vents/iron_block",
    "hull_gear": "chisel:gears/iron_block",
    "hull_damaged": "thermal:cured_rubber_block",
    "hull_accent": "refinedstorage:machine_casing",
    "hull_light_metal": "chisel:simple/iron_block",
    "hull_base": "alexscaves:scrap_metal_plate",
    "wing_edge": "minecraft:iron_trapdoor",
    "plate": "minecraft:heavy_weighted_pressure_plate",
    "lamp_primary": "alexscaves:radon_lamp_cyan",
    "lamp_secondary": "alexscaves:radon_lamp_white",
    "lamp_core": "aquamirae:luminescent_lamp",
    "lamp_emblem": "alexscaves:radon_lamp_cyan",
    "glass_front": "chisel:steelframe/glass",
    "glass_side": "minecraft:cyan_stained_glass",
    "rebar": "alexscaves:metal_rebar",
}

FORBIDDEN_SUBSTRINGS = (
    "deepslate",
    "blackstone",
    "stone",
    "brick",
    "sculk",
    "gloomslate",
    "copper",
    "bronze",
    "brass",
    "gold",
    "space/",
    "spaceblack/",
    "shroomlight",
    "redstone_lamp",
    "radon_lamp_orange",
    "obsidian",
)

FORBIDDEN_EXACT = (
    "minecraft:campfire",
    "minecraft:lantern",
)


def convert_interior_to_pure_steel(g: ShipGrid, pal: dict[str, str]) -> None:
    """Заменяет оставшиеся каменные/медные/оранжевые блоки экстерьера и интерьера на чистую сталь и холодный свет."""
    replacements: dict[str, str] = {
        "minecraft:deepslate_tiles": pal["hull_dark"],
        "minecraft:polished_deepslate": pal["hull_trim"],
        "minecraft:chiseled_deepslate": pal["hull_gear"],
        "minecraft:deepslate_tile_slab": pal["hull_plate"],
        "minecraft:polished_blackstone": pal["hull_dark"],
        "minecraft:polished_blackstone_bricks": pal["hull_trim"],
        "minecraft:chiseled_polished_blackstone": pal["hull_gear"],
        "minecraft:polished_blackstone_slab": pal["hull_plate"],
        "minecraft:blackstone": pal["hull_damaged"],
        "minecraft:polished_blackstone_stairs": "minecraft:anvil",
        "minecraft:copper_block": pal["hull_accent"],
        "minecraft:exposed_copper": pal["hull_damaged"],
        "minecraft:oxidized_copper": pal["hull_plate"],
        "minecraft:weathered_copper": pal["hull_vent"],
        "minecraft:shroomlight": "aquamirae:luminescent_lamp",
        "minecraft:redstone_lamp": "minecraft:sea_lantern",
        "minecraft:lantern": "minecraft:soul_lantern",
        "minecraft:campfire": "minecraft:soul_campfire",
    }

    for pos, (block_id, props, nbt) in list(g.blocks.items()):
        if block_id in replacements:
            new_id = replacements[block_id]
            new_props = props
            if new_id == "minecraft:anvil":
                new_props = {"facing": "north"}
            elif new_id in (
                "aquamirae:luminescent_lamp",
                "minecraft:sea_lantern",
                pal["hull_dark"],
                pal["hull_trim"],
                pal["hull_gear"],
                pal["hull_plate"],
                pal["hull_damaged"],
                pal["hull_accent"],
                pal["hull_vent"],
            ):
                new_props = None
            elif new_id == "minecraft:soul_lantern":
                new_props = props if props and "hanging" in props else {"hanging": "true"}
            elif new_id == "minecraft:soul_campfire":
                new_props = {"lit": "true"}
            g.blocks[pos] = (new_id, new_props, nbt)

    if pal["file"] == "thunderhawk_v6b.nbt":
        for pos, (block_id, props, nbt) in list(g.blocks.items()):
            if block_id == "minecraft:iron_block":
                g.blocks[pos] = ("chisel:plates/iron_block", None, nbt)

    # Перезаписываем сундук 1 (комплект реставрации + металлические стройблоки вместо deepslate_tiles)
    chest1_items = [
        _item_nbt(0, "vs_eureka:oak_ship_helm", 1),
        _item_nbt(1, "vs_eureka:engine", 1),
        _item_nbt(2, "vs_eureka:white_balloon", 4),
        _item_nbt(3, "minecraft:coal", 16),
        _item_nbt(4, "minecraft:iron_ingot", 8),
        _item_nbt(5, "minecraft:iron_bars", 16),
    ]
    g.set(
        8,
        1,
        10,
        "minecraft:chest",
        {"facing": "east"},
        {
            "id": (TAG_STRING, "minecraft:chest"),
            "Items": (TAG_LIST, (TAG_COMPOUND, chest1_items)),
        },
    )


def check_pure_steel(g: ShipGrid, label: str) -> None:
    """Проверяет отсутствие запрещённых неметаллических/цветных/узорчатых блоков и корректность опор soul_campfire."""
    violations: list[str] = []
    for pos, (block_id, _props, nbt) in g.blocks.items():
        if block_id in FORBIDDEN_EXACT:
            violations.append(f"{pos}: {block_id}")
        for tok in FORBIDDEN_SUBSTRINGS:
            if tok in block_id:
                violations.append(f"{pos}: {block_id} (matched '{tok}')")
        if block_id == "minecraft:soul_campfire":
            below = (pos[0], pos[1] - 1, pos[2])
            if below not in g.blocks:
                violations.append(f"{pos}: soul_campfire without support block below")
        if nbt:
            def _iter_ids(obj):
                if isinstance(obj, tuple):
                    if len(obj) == 2 and obj[0] == "id":
                        val = obj[1]
                        if isinstance(val, tuple) and len(val) == 2 and isinstance(val[1], str):
                            yield val[1]
                        elif isinstance(val, str):
                            yield val
                    else:
                        for el in obj:
                            yield from _iter_ids(el)
                elif isinstance(obj, list):
                    for el in obj:
                        yield from _iter_ids(el)
                elif isinstance(obj, dict):
                    if "id" in obj and isinstance(obj["id"], str):
                        yield obj["id"]
                    for val in obj.values():
                        yield from _iter_ids(val)

            for item_id in _iter_ids(nbt):
                for tok in FORBIDDEN_SUBSTRINGS:
                    if tok in item_id:
                        violations.append(f"{pos} nbt id: {item_id} (matched '{tok}')")
    if violations:
        raise RuntimeError(f"[{label}] Pure steel validation failed:\n  " + "\n  ".join(violations[:20]))
    print(f"[{label}] Pure steel check PASSED (0 forbidden blocks/items)")


VALUABLE_BLOCK_SUBSTRINGS = (
    "netherite",
    "gold",
    "diamond",
    "emerald",
    "enderium",
    "signalum",
    "lumium",
    "invar",
    "silver",
    "electrum",
    "bronze",
    "brass",
    "platinum",
    "nickel",
    "tin",
)


def check_no_valuable_blocks_v6b(g: ShipGrid) -> None:
    """Проверяет отсутствие незерита и ценных ресурсных блоков в основном корабле v6b."""
    violations: list[str] = []
    for pos, (block_id, _props, _nbt) in g.blocks.items():
        if block_id == "minecraft:iron_block":
            violations.append(f"{pos}: {block_id}")
        for tok in VALUABLE_BLOCK_SUBSTRINGS:
            if tok in block_id:
                violations.append(f"{pos}: {block_id} (matched '{tok}')")
    if violations:
        raise RuntimeError("[v6b] Valuable blocks check failed:\n  " + "\n  ".join(violations[:20]))
    print("[v6b] No valuable resource blocks check PASSED")


def add_side_entrances_v6b(g: ShipGrid, pal: dict[str, str]) -> None:
    """Добавляет симметричные боковые входы (лестница + площадка + порог + железная дверь + кнопки) на z=9 для v6b."""
    # Убираем торчащие спонсонные end_rod и передние скамьи, чтобы проход y=1..2 в десантный отсек был свободен
    for pos in (
        (6, 1, 9),
        (6, 2, 9),
        (8, 1, 9),
        (8, 2, 9),
        (12, 1, 9),
        (12, 2, 9),
        (14, 1, 9),
        (14, 2, 9),
    ):
        g.clear(*pos)

    # Левый борт (запад, x = 5..8)
    g.set(7, 0, 9, pal["hull_base"])
    g.set(6, 0, 9, pal["hull_chiseled"])
    g.set(5, 0, 9, "minecraft:ladder", {"facing": "west", "waterlogged": "false"})
    g.set(7, 1, 9, "minecraft:iron_door", {"facing": "east", "half": "lower", "hinge": "right", "open": "false", "powered": "false"})
    g.set(7, 2, 9, "minecraft:iron_door", {"facing": "east", "half": "upper", "hinge": "right", "open": "false", "powered": "false"})
    g.set(6, 2, 8, "minecraft:dark_oak_button", {"face": "wall", "facing": "west", "powered": "false"})
    g.set(8, 2, 8, "minecraft:dark_oak_button", {"face": "wall", "facing": "east", "powered": "false"})

    # Правый борт (восток, x = 12..15)
    g.set(13, 0, 9, pal["hull_base"])
    g.set(14, 0, 9, pal["hull_chiseled"])
    g.set(15, 0, 9, "minecraft:ladder", {"facing": "east", "waterlogged": "false"})
    g.set(13, 1, 9, "minecraft:iron_door", {"facing": "west", "half": "lower", "hinge": "left", "open": "false", "powered": "false"})
    g.set(13, 2, 9, "minecraft:iron_door", {"facing": "west", "half": "upper", "hinge": "left", "open": "false", "powered": "false"})
    g.set(14, 2, 8, "minecraft:dark_oak_button", {"face": "wall", "facing": "east", "powered": "false"})
    g.set(12, 2, 8, "minecraft:dark_oak_button", {"face": "wall", "facing": "west", "powered": "false"})


def add_thruster_nozzles_v6b(g: ShipGrid, pal: dict[str, str]) -> None:
    """Оформляет 6 декоративных тёмно-стальных реактивных сопел-раструбов для v6b (2 главных + 2 нижних + 2 верхних)."""
    nozzle_core = "alexscaves:radon_lamp_light_blue"
    cowl_top = {"facing": "south", "half": "bottom", "open": "false"}
    cowl_bot = {"facing": "south", "half": "top", "open": "false"}

    # 1. Два главных сопла на крыльевых гондолах (центры x=5 и x=15, y=3)
    for cx in (5, 15):
        g.set(cx, 3, 19, nozzle_core)
        g.clear(cx, 3, 20)
        for vx, vy in ((cx, 4), (cx, 2), (cx - 1, 3), (cx + 1, 3)):
            g.set(vx, vy, 19, pal["hull_vent"])
        for dx, dy in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
            g.set(cx + dx, 3 + dy, 19, pal["hull_dark"])
            g.set(cx + dx, 3 + dy, 20, "minecraft:iron_bars")
        g.set(cx, 4, 20, "minecraft:iron_trapdoor", cowl_top)
        g.set(cx, 2, 20, "minecraft:iron_trapdoor", cowl_bot)
        g.set(cx - 1, 3, 20, pal["hull_vent"])
        g.set(cx + 1, 3, 20, pal["hull_vent"])

    # 2. Два нижних вспомогательных хвостовых сопла (центры x=8 и x=12, y=2)
    for cx, bar_x in ((8, 7), (12, 13)):
        g.set(cx, 2, 20, nozzle_core)
        g.clear(cx, 2, 21)
        g.set(cx, 3, 21, "minecraft:iron_trapdoor", cowl_top)
        g.set(cx, 1, 21, "minecraft:iron_trapdoor", cowl_bot)
        g.set(bar_x, 2, 21, "minecraft:iron_bars")

    # 3. Два верхних разгонных сопла по бокам хвостового киля (центры x=9 и x=11, y=6)
    g.set(10, 6, 19, pal["hull_vent"])
    for cx, bar_x in ((9, 8), (11, 12)):
        g.set(cx, 6, 19, nozzle_core)
        g.clear(cx, 6, 20)
        g.set(cx, 5, 20, pal["hull_vent"])
        g.set(cx, 7, 19, "minecraft:iron_trapdoor", cowl_top)
        g.set(bar_x, 6, 19, "minecraft:iron_bars")


def build_v6(pal: dict[str, str], mod_bs: set[str]) -> None:
    g = build_metallic_night_hunter(pal)
    convert_interior_to_pure_steel(g, pal)
    if pal["file"] == "thunderhawk_v6b.nbt":
        add_side_entrances_v6b(g, pal)
        add_thruster_nozzles_v6b(g, pal)
    check_pure_steel(g, pal["label"])
    if pal["file"] == "thunderhawk_v6b.nbt":
        check_no_valuable_blocks_v6b(g)
    out_path = STRUCT_DIR / pal["file"]
    export_nbt(g, out_path, pal["label"], mod_bs)


def main() -> None:
    mod_bs = load_mod_blockstates_v5()
    build_v6(PALETTE_V6A, mod_bs)
    build_v6(PALETTE_V6B, mod_bs)
    src = STRUCT_DIR / "thunderhawk_v6b.nbt"
    dst = STRUCT_DIR / "thunderhawk_wreck.nbt"
    shutil.copy2(src, dst)
    print(f"Promoted {src.name} -> {dst.name} ({dst.stat().st_size} bytes)")
    print("Done generating Thunderhawk v6a, v6b, and thunderhawk_wreck.")


if __name__ == "__main__":
    main()
