import gzip
import json
import struct
import zipfile
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
STRUCT_DIR = ROOT / "pack" / "kubejs" / "data" / "kovcheg" / "structures"
MODS_DIR = ROOT / "tools" / "stage8-server" / "mods"
EUREKA_JAR = MODS_DIR / "eureka-1201-1.6.4.jar"

DATA_VERSION = 3465  # Minecraft 1.20.1
SIZE_X, SIZE_Y, SIZE_Z = 21, 10, 25

FORBIDDEN_PREFIXES = ("securitycraft:", "tacz_turrets:")
FORBIDDEN_EXACT = {
    "minecraft:stone",
    "minecraft:deepslate",
    "minecraft:reinforced_deepslate",
    "minecraft:andesite",
    "minecraft:granite",
    "minecraft:diorite",
    "minecraft:tuff",
    "minecraft:netherrack",
    "minecraft:basalt",
    "minecraft:blackstone",
    "minecraft:dirt",
    "minecraft:grass_block",
    "minecraft:coarse_dirt",
    "minecraft:moss_block",
    "minecraft:gravel",
    "minecraft:sand",
    "minecraft:sandstone",
    "minecraft:sculk",
    "minecraft:sculk_vein",
    "minecraft:cobblestone",
    "minecraft:bedrock",
    "minecraft:water",
    "minecraft:lava",
}

TAG_BYTE = 1
TAG_SHORT = 2
TAG_INT = 3
TAG_LONG = 4
TAG_FLOAT = 5
TAG_DOUBLE = 6
TAG_STRING = 8
TAG_LIST = 9
TAG_COMPOUND = 10


def _pack_str(s: str) -> bytes:
    raw = s.encode("utf-8")
    return struct.pack(">H", len(raw)) + raw


def _pack_payload(tag_type: int, value) -> bytes:
    if tag_type == TAG_BYTE:
        return struct.pack(">b", value)
    if tag_type == TAG_SHORT:
        return struct.pack(">h", value)
    if tag_type == TAG_INT:
        return struct.pack(">i", value)
    if tag_type == TAG_LONG:
        return struct.pack(">q", value)
    if tag_type == TAG_FLOAT:
        return struct.pack(">f", value)
    if tag_type == TAG_DOUBLE:
        return struct.pack(">d", value)
    if tag_type == TAG_STRING:
        return _pack_str(value)
    if tag_type == TAG_LIST:
        elem_type, items = value
        out = [struct.pack(">bi", elem_type, len(items))]
        for item in items:
            out.append(_pack_payload(elem_type, item))
        return b"".join(out)
    if tag_type == TAG_COMPOUND:
        out = []
        for k, (t, v) in value.items():
            out.append(struct.pack(">b", t))
            out.append(_pack_str(k))
            out.append(_pack_payload(t, v))
        out.append(b"\x00")
        return b"".join(out)
    raise ValueError(f"Unsupported NBT tag type: {tag_type}")


def write_root_nbt(root_name: str, compound: dict, out_path: Path) -> None:
    raw = struct.pack(">b", TAG_COMPOUND) + _pack_str(root_name) + _pack_payload(TAG_COMPOUND, compound)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(out_path, "wb", compresslevel=9) as f:
        f.write(raw)


def _item_nbt(slot: int, item_id: str, count: int = 1, extra_tag: dict | None = None) -> dict:
    d = {
        "Slot": (TAG_BYTE, slot),
        "id": (TAG_STRING, item_id),
        "Count": (TAG_BYTE, count),
    }
    if extra_tag is not None:
        d["tag"] = (TAG_COMPOUND, extra_tag)
    return d


def _sign_nbt(lines: list[str]) -> dict:
    padded = (lines + ["", "", "", ""])[:4]
    msgs = [json.dumps({"text": line}, ensure_ascii=False) for line in padded]
    return {
        "is_waxed": (TAG_BYTE, 1),
        "front_text": (
            TAG_COMPOUND,
            {
                "color": (TAG_STRING, "yellow"),
                "has_glowing_text": (TAG_BYTE, 1),
                "messages": (TAG_LIST, (TAG_STRING, msgs)),
            },
        ),
    }


class ShipGrid:
    def __init__(self, sx: int, sy: int, sz: int) -> None:
        self.sx, self.sy, self.sz = sx, sy, sz
        self.blocks: dict[tuple[int, int, int], tuple[str, dict | None, dict | None]] = {}

    def set(
        self,
        x: int,
        y: int,
        z: int,
        block_id: str,
        props: dict[str, str] | None = None,
        nbt: dict | None = None,
    ) -> None:
        if not (0 <= x < self.sx and 0 <= y < self.sy and 0 <= z < self.sz):
            raise IndexError(f"Out of bounds: {(x, y, z)}")
        self.blocks[(x, y, z)] = (block_id, props, nbt)

    def clear(self, x: int, y: int, z: int) -> None:
        self.blocks.pop((x, y, z), None)

    def fill(
        self,
        x1: int,
        y1: int,
        z1: int,
        x2: int,
        y2: int,
        z2: int,
        block_id: str,
        props: dict[str, str] | None = None,
    ) -> None:
        for x in range(min(x1, x2), max(x1, x2) + 1):
            for y in range(min(y1, y2), max(y1, y2) + 1):
                for z in range(min(z1, z2), max(z1, z2) + 1):
                    self.set(x, y, z, block_id, props)

    def carve(self, x1: int, y1: int, z1: int, x2: int, y2: int, z2: int) -> None:
        for x in range(min(x1, x2), max(x1, x2) + 1):
            for y in range(min(y1, y2), max(y1, y2) + 1):
                for z in range(min(z1, z2), max(z1, z2) + 1):
                    self.clear(x, y, z)


def load_mod_blockstates() -> set[str]:
    found: set[str] = set()
    if not MODS_DIR.exists():
        return found
    for jp in MODS_DIR.glob("*.jar"):
        with zipfile.ZipFile(jp) as z:
            for n in z.namelist():
                if n.startswith("assets/") and "/blockstates/" in n and n.endswith(".json"):
                    parts = n.split("/")
                    if len(parts) == 4 and parts[2] == "blockstates":
                        found.add(f"{parts[1]}:{parts[3][:-5]}")
    return found


def validate_mod_ids(blocks: dict[tuple[int, int, int], tuple[str, dict | None, dict | None]], mod_bs: set[str]) -> None:
    used_ids = {b[0] for b in blocks.values()}
    for bid in sorted(used_ids):
        ns = bid.split(":", 1)[0]
        if ns != "minecraft" and mod_bs and bid not in mod_bs:
            raise AssertionError(f"Mod block ID not found in any server JAR blockstates: {bid}")


def validate_blacklist(blocks: dict[tuple[int, int, int], tuple[str, dict | None, dict | None]]) -> None:
    eureka_blacklist: set[str] = set()
    if EUREKA_JAR.exists():
        with zipfile.ZipFile(EUREKA_JAR) as z:
            data = json.loads(z.read("data/vs_eureka/tags/blocks/assemble_blacklist.json").decode("utf-8"))
            for val in data.get("values", []):
                if not val.startswith("#"):
                    eureka_blacklist.add(val)

    used_ids = {b[0] for b in blocks.values()}
    for bid in sorted(used_ids):
        for pref in FORBIDDEN_PREFIXES:
            if bid.startswith(pref):
                raise AssertionError(f"Forbidden mod block in Thunderhawk: {bid}")
        if bid in FORBIDDEN_EXACT or bid in eureka_blacklist:
            raise AssertionError(f"Eureka assemble_blacklist block in Thunderhawk: {bid}")


FACING_BACK = {
    "north": (0, 0, 1),
    "south": (0, 0, -1),
    "east": (-1, 0, 0),
    "west": (1, 0, 0),
    "up": (0, -1, 0),
    "down": (0, 1, 0),
}


def is_full_support(entry: tuple[str, dict | None, dict | None] | None) -> bool:
    if entry is None:
        return False
    bid, props, _ = entry
    name = bid.split(":", 1)[1]
    non_full_tokens = (
        "_slab",
        "_stairs",
        "_wall",
        "_button",
        "_pressure_plate",
        "_trapdoor",
        "_sign",
        "iron_bars",
        "chain",
        "end_rod",
        "lightning_rod",
        "lantern",
        "campfire",
        "lever",
        "anvil",
        "grindstone",
        "hopper",
        "rebar",
        "glass_pane",
        "_door",
        "ladder",
    )
    if any(tok in name for tok in non_full_tokens):
        return False
    return True


def validate_connectivity_and_supports(g: ShipGrid) -> None:
    if not g.blocks:
        raise AssertionError("Empty ShipGrid")

    # 1. 6-neighbor BFS flood-fill from floor center
    seed = (10, 0, 12) if (10, 0, 12) in g.blocks else next(iter(sorted(g.blocks.keys())))
    visited: set[tuple[int, int, int]] = {seed}
    q: deque[tuple[int, int, int]] = deque([seed])
    while q:
        x, y, z = q.popleft()
        for dx, dy, dz in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)):
            nb = (x + dx, y + dy, z + dz)
            if nb in g.blocks and nb not in visited:
                visited.add(nb)
                q.append(nb)

    disconnected = sorted(set(g.blocks.keys()) - visited)
    if disconnected:
        preview = ", ".join(f"{pos}:{g.blocks[pos][0]}" for pos in disconnected[:10])
        raise AssertionError(f"Disconnected blocks ({len(disconnected)}): {preview}")

    # 2. Support rules for decorative / attached blocks
    for pos, (bid, props, _) in sorted(g.blocks.items()):
        x, y, z = pos
        name = bid.split(":", 1)[1]
        p = props or {}

        if name.endswith("_wall_sign"):
            dx, dy, dz = FACING_BACK[p["facing"]]
            back = (x + dx, y + dy, z + dz)
            if not is_full_support(g.blocks.get(back)):
                raise AssertionError(f"Wall sign at {pos} lacks full block behind it at {back}: {g.blocks.get(back)}")

        elif name.endswith("_button") or name == "lever":
            face = p.get("face", "floor")
            if face == "wall":
                dx, dy, dz = FACING_BACK[p["facing"]]
                back = (x + dx, y + dy, z + dz)
                if not is_full_support(g.blocks.get(back)):
                    raise AssertionError(f"Wall-mounted {bid} at {pos} lacks full block behind it at {back}: {g.blocks.get(back)}")
            elif face == "ceiling":
                above = g.blocks.get((x, y + 1, z))
                if not is_full_support(above):
                    raise AssertionError(f"Ceiling-mounted {bid} at {pos} lacks full block above: {above}")
            else:
                below = g.blocks.get((x, y - 1, z))
                ok_slab = below is not None and below[0].endswith("_slab") and (below[1] or {}).get("type") == "top"
                if not (is_full_support(below) or ok_slab):
                    raise AssertionError(f"Floor-mounted {bid} at {pos} lacks support below: {below}")

        elif name.endswith("_pressure_plate") or name == "campfire" or (name == "anvil" and y > 0):
            below = g.blocks.get((x, y - 1, z))
            ok_slab = below is not None and below[0].endswith("_slab") and (below[1] or {}).get("type") == "top"
            if not (is_full_support(below) or ok_slab):
                raise AssertionError(f"Floor-mounted {bid} at {pos} lacks support below: {below}")

        elif name == "ladder":
            dx, dy, dz = FACING_BACK[p["facing"]]
            back = (x + dx, y + dy, z + dz)
            if not is_full_support(g.blocks.get(back)):
                raise AssertionError(f"Ladder at {pos} lacks full block behind it at {back}: {g.blocks.get(back)}")

        elif name.endswith("_door"):
            half = p.get("half")
            if half == "lower":
                below = g.blocks.get((x, y - 1, z))
                if not is_full_support(below):
                    raise AssertionError(f"Door lower half at {pos} lacks full support below: {below}")
                upper = g.blocks.get((x, y + 1, z))
                if upper is None or upper[0] != bid or (upper[1] or {}).get("half") != "upper":
                    raise AssertionError(f"Door lower half at {pos} lacks matching upper half at {(x, y + 1, z)}: {upper}")
            elif half == "upper":
                lower = g.blocks.get((x, y - 1, z))
                if lower is None or lower[0] != bid or (lower[1] or {}).get("half") != "lower":
                    raise AssertionError(f"Door upper half at {pos} lacks matching lower half at {(x, y - 1, z)}: {lower}")
            else:
                raise AssertionError(f"Door at {pos} has invalid half={half!r}")

        elif name in ("lantern", "soul_lantern") and p.get("hanging") == "true":
            above = g.blocks.get((x, y + 1, z))
            ok_chain = above is not None and (above[0] == "minecraft:chain" or (above[0].endswith("_slab") and (above[1] or {}).get("type") == "bottom"))
            if not (is_full_support(above) or ok_chain):
                raise AssertionError(f"Hanging {bid} at {pos} lacks support above: {above}")

        elif name in ("end_rod", "lightning_rod"):
            dx, dy, dz = FACING_BACK[p.get("facing", "up")]
            back_pos = (x + dx, y + dy, z + dz)
            if back_pos not in g.blocks:
                raise AssertionError(f"Floating rod {bid} at {pos} has air behind at {back_pos}")

        elif name == "chain":
            axis = p.get("axis", "y")
            deltas = {"x": ((1, 0, 0), (-1, 0, 0)), "y": ((0, 1, 0), (0, -1, 0)), "z": ((0, 0, 1), (0, 0, -1))}[axis]
            if not any((x + dx, y + dy, z + dz) in g.blocks for dx, dy, dz in deltas):
                raise AssertionError(f"Floating chain at {pos} along axis={axis}")

        elif name.endswith("_trapdoor"):
            has_full = any(
                is_full_support(g.blocks.get((x + dx, y + dy, z + dz)))
                for dx, dy, dz in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))
            )
            if not has_full:
                raise AssertionError(f"Floating trapdoor {bid} at {pos} has no full-block neighbor")


def build_shared_interior(g: ShipGrid) -> None:
    # Центр по X = 10; внутренний коридор X = 8..12, Y = 1..3
    # Кабина пилота (z = 5..7)
    g.set(10, 1, 7, "minecraft:iron_block")
    g.set(10, 2, 7, "minecraft:iron_block")
    g.set(10, 3, 7, "minecraft:polished_blackstone_stairs", {"facing": "north"})
    g.set(10, 2, 6, "minecraft:iron_block")
    g.set(9, 2, 6, "minecraft:polished_blackstone_slab", {"type": "top"})
    g.set(11, 2, 6, "minecraft:polished_blackstone_slab", {"type": "top"})
    g.set(10, 3, 6, "minecraft:observer", {"facing": "south"})
    g.set(9, 3, 6, "minecraft:redstone_lamp", {"lit": "true"})
    g.set(11, 3, 6, "minecraft:lever", {"face": "floor", "facing": "south"})
    # Табличка крепится на полный блок стены x=7 (facing=east)
    g.set(
        8,
        2,
        7,
        "minecraft:dark_oak_wall_sign",
        {"facing": "east"},
        _sign_nbt(["БОРТ КОВЧЕГ-07", "КОНТУР: АВАРИЯ", "VS2: ГОТОВ", ""]),
    )

    # Десантный отсек (z = 8..13, x = 8..12)
    for z in (9, 11, 12):
        g.set(8, 1, z, "minecraft:dark_oak_stairs", {"facing": "east"})
        g.set(12, 1, z, "minecraft:dark_oak_stairs", {"facing": "west"})
    g.set(8, 1, 8, "minecraft:barrel", {"facing": "east"})
    g.set(12, 1, 8, "minecraft:barrel", {"facing": "west"})
    g.set(10, 3, 9, "minecraft:soul_lantern", {"hanging": "true"})
    g.set(10, 3, 12, "minecraft:lantern", {"hanging": "true"})
    g.set(8, 3, 13, "minecraft:chain", {"axis": "z"})
    g.set(12, 3, 13, "minecraft:chain", {"axis": "z"})

    # Машинное отделение (переборка z = 14, отсек z = 15..19, x = 8..12)
    g.fill(9, 1, 18, 11, 2, 19, "minecraft:copper_block")
    g.set(10, 2, 18, "minecraft:shroomlight")
    g.set(9, 1, 18, "minecraft:blast_furnace", {"facing": "north"})
    g.set(11, 1, 18, "minecraft:blast_furnace", {"facing": "north"})
    g.set(10, 1, 17, "minecraft:observer", {"facing": "south"})
    g.set(8, 3, 17, "minecraft:chain", {"axis": "y"})
    g.set(8, 2, 17, "minecraft:chain", {"axis": "y"})
    g.set(12, 3, 17, "minecraft:chain", {"axis": "y"})
    g.set(12, 2, 17, "minecraft:chain", {"axis": "y"})
    g.set(10, 3, 16, "minecraft:soul_lantern", {"hanging": "true"})
    g.set(
        8,
        2,
        16,
        "minecraft:dark_oak_wall_sign",
        {"facing": "east"},
        _sign_nbt(["РЕАКТОР VS2", "ТЯГА: 0%", "УСТАНОВИТЕ", "ДВИГАТЕЛЬ"]),
    )

    # Два сундука с квестовым комплектом реставрации и аварийным БК
    chest1_items = [
        _item_nbt(0, "vs_eureka:oak_ship_helm", 1),
        _item_nbt(1, "vs_eureka:engine", 1),
        _item_nbt(2, "vs_eureka:white_balloon", 4),
        _item_nbt(3, "minecraft:coal", 16),
        _item_nbt(4, "minecraft:iron_ingot", 8),
        _item_nbt(5, "minecraft:deepslate_tiles", 16),
    ]
    g.set(
        8,
        1,
        10,
        "minecraft:chest",
        {"facing": "east", "type": "single"},
        {"Items": (TAG_LIST, (TAG_COMPOUND, chest1_items))},
    )

    logbook_pages = [
        json.dumps(
            {
                "text": "БОРТОВОЙ ЖУРНАЛ «КОВЧЕГ-07»\n\nЛевая гондола пробита осколками над магнитным разломом. Аварийная посадка прошла жёстко, но узлы VS2 уцелели в сундуке у носовой аппарели."
            },
            ensure_ascii=False,
        ),
        json.dumps(
            {
                "text": "ДЛЯ ГРУППЫ ЭВАКУАЦИИ\n\nЗабирайте штурвал, двигатель и баллоны. Не забудьте: тяжёлая броня снижает подъёмную силу — для полного взлёта облегчите корпус или добавьте баллоны."
            },
            ensure_ascii=False,
        ),
    ]
    chest2_items = [
        _item_nbt(0, "tacz:ammo", 32, {"AmmoId": (TAG_STRING, "tacz:9mm")}),
        _item_nbt(1, "tacz:ammo", 24, {"AmmoId": (TAG_STRING, "tacz:45acp")}),
        _item_nbt(2, "tacz:ammo", 16, {"AmmoId": (TAG_STRING, "tacz:12g")}),
        _item_nbt(3, "kubejs:bio_medkit_t1", 2),
        _item_nbt(4, "minecraft:cooked_beef", 12),
        _item_nbt(5, "minecraft:torch", 8),
        _item_nbt(
            6,
            "minecraft:written_book",
            1,
            {
                "author": (TAG_STRING, "Капитан В. Соколов"),
                "title": (TAG_STRING, "Аварийный журнал «Ковчег-07»"),
                "resolved": (TAG_BYTE, 1),
                "pages": (TAG_LIST, (TAG_STRING, logbook_pages)),
            },
        ),
    ]
    g.set(
        12,
        1,
        13,
        "minecraft:chest",
        {"facing": "west", "type": "single"},
        {"Items": (TAG_LIST, (TAG_COMPOUND, chest2_items))},
    )


def build_v3a() -> ShipGrid:
    """Вариант A — «Имперский штурмовик» (Thermal Series + Refined Storage + Alex's Caves)."""
    g = ShipGrid(SIZE_X, SIZE_Y, SIZE_Z)

    SLAG = "thermal:polished_slag"
    SLAG_B = "thermal:slag_bricks"
    SLAG_CH = "thermal:chiseled_slag"
    SLAG_CR = "thermal:cracked_slag_bricks"
    RUBBER = "thermal:cured_rubber_block"
    INVAR = "thermal:invar_block"
    BRONZE = "thermal:bronze_block"
    CONST = "thermal:constantan_block"
    SIGNAL = "thermal:signalum_block"
    ENDER = "thermal:enderium_block"
    FRAME = "thermal:machine_frame"
    E_FRAME = "thermal:energy_cell_frame"
    RS_CASE = "refinedstorage:machine_casing"
    RS_IRON = "refinedstorage:quartz_enriched_iron_block"
    SCRAP = "alexscaves:scrap_metal_plate"
    RUSTY = "alexscaves:rusty_scrap_metal_plate"
    RADON_O = "alexscaves:radon_lamp_orange"
    REBAR = "alexscaves:metal_rebar"
    STRIPE = "minecraft:yellow_concrete"
    BLACK_C = "minecraft:black_concrete"
    CHARRED = "minecraft:coal_block"

    # 1. Основной корпус: x=7..13, z=5..20, y=0..5
    g.fill(8, 0, 3, 12, 0, 19, RUBBER)
    g.fill(7, 1, 5, 13, 4, 20, SLAG)
    g.fill(8, 5, 7, 12, 5, 20, SLAG_B)
    # Внутреннее пространство: десант z=5..13, переборка z=14, машинное z=15..19
    g.carve(8, 1, 5, 12, 3, 13)
    g.carve(8, 1, 15, 12, 3, 19)
    g.carve(9, 1, 14, 11, 2, 14)
    # Подиум/рамка стены кабины на x=7 (чтобы wall_sign имел полную опору)
    g.set(7, 2, 7, INVAR)
    g.set(7, 2, 16, INVAR)

    # Контрастная бронзовая/стальная броня и панельные швы на бортах
    for z in (6, 10, 14, 18):
        for x in (7, 13):
            g.fill(x, 1, z, x, 4, z, INVAR)
            g.set(x, 2, z, SLAG_CH)
            g.set(x, 3, z, BRONZE)
    for x in (7, 13):
        g.fill(x, 3, 7, x, 3, 9, RS_IRON)
        g.fill(x, 3, 11, x, 3, 13, RS_IRON)
        g.set(x, 3, 8, STRIPE)
        g.set(x, 3, 12, STRIPE)
        g.set(x, 2, 15, FRAME)
        g.set(x, 2, 17, "minecraft:iron_trapdoor", {"facing": "west" if x == 7 else "east", "half": "top", "open": "true"})
        for z in (7, 8, 9, 11, 12, 13, 15, 16, 17):
            g.set(x, 4, z, "minecraft:deepslate_tile_stairs", {"facing": "west" if x == 7 else "east"})

    # 2. Нос и рампа (z = 0..4)
    g.fill(8, 1, 1, 12, 3, 4, SLAG)
    g.carve(9, 1, 1, 11, 2, 4)
    g.fill(9, 0, 0, 11, 0, 2, RUBBER)
    g.set(9, 1, 0, STRIPE)
    g.set(11, 1, 0, BLACK_C)
    g.set(8, 1, 1, STRIPE)
    g.set(12, 1, 1, STRIPE)
    # Многослойные скосы носа + бронзовая эмблема
    g.fill(9, 3, 2, 11, 3, 4, INVAR)
    g.set(8, 3, 1, "minecraft:polished_deepslate_stairs", {"facing": "south"})
    g.set(12, 3, 1, "minecraft:polished_deepslate_stairs", {"facing": "south"})
    g.set(10, 3, 2, BRONZE)
    g.set(10, 4, 3, SIGNAL)
    # Носовые орудия
    g.set(8, 2, 1, "minecraft:dispenser", {"facing": "north"})
    g.set(12, 2, 1, "minecraft:dispenser", {"facing": "north"})
    g.set(8, 2, 0, "minecraft:end_rod", {"facing": "north"})
    g.set(12, 2, 0, "minecraft:end_rod", {"facing": "north"})

    # 3. Передние канард-крылья (z = 6..8, x = 4..6 и 14..16, y = 4)
    for sx in (5, 6):
        g.fill(sx, 4, 6, sx, 4, 7, INVAR)
    for sx in (14, 15):
        g.fill(sx, 4, 6, sx, 4, 7, INVAR)
    g.set(4, 4, 7, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(16, 4, 7, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(5, 4, 8, "minecraft:iron_trapdoor", {"facing": "south", "half": "bottom", "open": "false"})
    g.set(15, 4, 8, "minecraft:iron_trapdoor", {"facing": "south", "half": "bottom", "open": "false"})

    # 4. Остеклённая кабина и козырёк (z = 5..8, y = 4..5)
    g.fill(8, 4, 5, 12, 5, 8, INVAR)
    g.carve(9, 3, 6, 11, 4, 7)
    g.fill(9, 4, 5, 11, 4, 5, "thermal:obsidian_glass")
    g.set(8, 4, 6, "thermal:lumium_glass")
    g.set(12, 4, 6, "thermal:lumium_glass")
    g.fill(8, 5, 5, 12, 5, 5, "minecraft:polished_blackstone_stairs", {"facing": "south", "half": "top"})
    g.fill(9, 5, 6, 11, 5, 7, RS_CASE)
    g.set(8, 5, 7, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(12, 5, 7, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})

    # 5. Крупный «горб» с батареей стволов (y = 6..8, z = 3..15)
    g.fill(9, 6, 9, 11, 7, 15, INVAR)
    g.set(9, 6, 10, BRONZE)
    g.set(11, 6, 10, BRONZE)
    g.set(9, 6, 12, E_FRAME)
    g.set(11, 6, 12, E_FRAME)
    g.set(10, 7, 9, "minecraft:grindstone", {"face": "floor", "facing": "north"})
    g.set(10, 7, 14, "minecraft:anvil", {"facing": "north"})
    g.set(10, 8, 11, "minecraft:heavy_weighted_pressure_plate")
    g.set(10, 8, 12, ENDER)
    g.set(10, 8, 13, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    # Главный ствол + 2 боковые автопушки
    g.fill(10, 6, 6, 10, 6, 8, "minecraft:polished_blackstone_wall")
    g.set(10, 6, 5, "minecraft:dispenser", {"facing": "north"})
    g.set(10, 6, 4, "minecraft:end_rod", {"facing": "north"})
    g.set(10, 6, 3, "minecraft:lightning_rod", {"facing": "north"})
    for bx in (9, 11):
        g.set(bx, 6, 8, "minecraft:observer", {"facing": "north"})
        g.set(bx, 6, 7, "minecraft:end_rod", {"facing": "north"})

    # 6. Бортовые спонсоны (z = 9..11, x = 6 и 14, y = 2..3)
    for sx in (6, 14):
        g.set(sx, 2, 10, "minecraft:observer", {"facing": "north"})
        g.set(sx, 2, 9, "minecraft:end_rod", {"facing": "north"})
        g.set(sx, 2, 11, BRONZE)
        g.set(sx, 3, 10, "minecraft:polished_blackstone_slab", {"type": "bottom"})
        g.set(sx, 3, 11, "minecraft:dark_oak_trapdoor", {"facing": "west" if sx == 6 else "east", "half": "top", "open": "false"})

    # 7. Крылья и мощные гондолы (x = 0..6 и 14..20, z = 12..18)
    # Левое крыло (плотная связка с корпусом без диагональных дыр)
    g.fill(4, 3, 12, 6, 3, 17, SCRAP)
    g.fill(2, 3, 13, 3, 3, 17, SLAG)
    g.fill(1, 2, 14, 1, 3, 17, INVAR)
    g.fill(0, 2, 14, 0, 2, 18, RUBBER)
    g.set(3, 4, 15, STRIPE)
    g.set(2, 4, 14, "minecraft:polished_blackstone_pressure_plate")
    g.set(5, 4, 13, "minecraft:polished_blackstone_button", {"face": "floor", "facing": "north"})
    g.set(1, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Правое крыло
    g.fill(14, 3, 12, 16, 3, 17, SCRAP)
    g.fill(17, 3, 13, 18, 3, 17, SLAG)
    g.fill(19, 2, 14, 19, 3, 17, INVAR)
    g.fill(20, 2, 14, 20, 2, 18, RUBBER)
    g.set(17, 4, 15, STRIPE)
    g.set(18, 4, 14, "minecraft:polished_blackstone_pressure_plate")
    g.set(15, 4, 13, "minecraft:polished_blackstone_button", {"face": "floor", "facing": "north"})
    g.set(19, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Боковые гондолы двигателей (x = 4..6 и 14..16, z = 11..19, y = 2..4)
    for gx in (4, 14):
        g.fill(gx, 2, 11, gx + 2, 4, 18, INVAR)
        g.set(gx + 1, 3, 11, "minecraft:hopper", {"facing": "south"})
        g.set(gx, 3, 11, "minecraft:iron_bars")
        g.set(gx + 2, 3, 11, "minecraft:iron_bars")
        g.set(gx + 1, 4, 14, BRONZE)
        g.set(gx + 1, 4, 15, CONST)
        g.set(gx + 1, 3, 18, RADON_O)
        g.fill(gx, 2, 19, gx + 2, 4, 19, SLAG_B)
        g.set(gx + 1, 3, 19, "minecraft:shroomlight")

    # Верхняя центральная турбина (x = 9..11, y = 5..7, z = 16..20)
    g.fill(9, 5, 16, 11, 6, 19, RS_CASE)
    g.set(10, 6, 16, "minecraft:iron_bars")
    g.set(9, 6, 17, BRONZE)
    g.set(11, 6, 17, BRONZE)
    g.set(10, 6, 19, RADON_O)
    g.set(10, 6, 20, "minecraft:blast_furnace", {"facing": "south"})
    g.set(10, 7, 17, "minecraft:heavy_weighted_pressure_plate")

    # 8. Посадочные опоры (y = 0, плотно упираются в y = 1 корпуса)
    for lx, lz in ((8, 3), (12, 3), (5, 14), (15, 14)):
        g.set(lx, 0, lz, "minecraft:anvil", {"facing": "north"})
        g.set(lx, 1, lz, SLAG_B)

    # 9. Хвост и киль (z = 20..24)
    g.fill(9, 1, 21, 11, 3, 23, SLAG)
    g.set(10, 2, 24, RUBBER)
    g.fill(7, 4, 21, 13, 4, 23, "minecraft:polished_deepslate_slab", {"type": "bottom"})
    g.set(7, 4, 21, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(13, 4, 21, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})
    g.fill(10, 4, 20, 10, 6, 24, INVAR)
    g.fill(10, 7, 21, 10, 8, 24, SLAG_B)
    g.set(10, 8, 22, STRIPE)
    g.set(10, 9, 22, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(10, 9, 23, "minecraft:lightning_rod", {"facing": "up"})

    # 10. Общий интерьер v2
    build_shared_interior(g)

    # 11. Следы аварии (всё связно и с опорами)
    g.clear(7, 2, 11)
    g.set(7, 1, 11, SLAG_CR)
    g.set(7, 3, 11, RUSTY)
    g.set(7, 2, 12, REBAR)
    g.clear(4, 4, 15)
    g.set(4, 3, 15, CHARRED)
    g.set(4, 4, 16, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})
    g.clear(17, 3, 14)
    g.set(16, 3, 14, RUSTY)
    g.set(17, 3, 15, REBAR)
    g.set(13, 1, 10, CHARRED)
    g.set(14, 1, 10, CHARRED)
    g.set(14, 2, 10, "minecraft:campfire", {"lit": "true", "facing": "east", "signal_fire": "true"})

    return g


def build_v3b() -> ShipGrid:
    """Вариант B — «Ночной охотник» (Deeper & Darker + Alex's Caves + Aquamirae + Thermal)."""
    g = ShipGrid(SIZE_X, SIZE_Y, SIZE_Z)

    GLOOM_T = "deeperdarker:gloomslate_tiles"
    GLOOM_P = "deeperdarker:polished_gloomslate"
    GLOOM_S = "deeperdarker:smooth_gloomslate"
    GLOOM_CH = "deeperdarker:chiseled_gloomslate"
    GLOOM_COB = "deeperdarker:cobbled_gloomslate"
    SCULK_P = "deeperdarker:polished_sculk_stone"
    SCULK_T = "deeperdarker:sculk_stone_tiles"
    GLEAM = "deeperdarker:sculk_gleam"
    ABYSS_T = "alexscaves:abyssmarine_tiles"
    ABYSS_B = "alexscaves:abyssmarine_bricks"
    GALENA_B = "alexscaves:galena_bricks"
    AZURE = "alexscaves:energized_galena_azure"
    RADON_C = "alexscaves:radon_lamp_cyan"
    RADON_LB = "alexscaves:radon_lamp_light_blue"
    REBAR = "alexscaves:metal_rebar"
    AQUA_LAMP = "aquamirae:luminescent_lamp"
    OBS_G = "thermal:obsidian_glass"
    END_G = "thermal:enderium_glass"
    RUBBER = "thermal:cured_rubber_block"
    CHARRED = "minecraft:coal_block"

    # 1. Обтекаемый тёмный корпус: x=7..13, z=5..20, y=0..5
    g.fill(8, 0, 3, 12, 0, 19, RUBBER)
    g.fill(7, 1, 5, 13, 4, 20, GLOOM_T)
    g.fill(8, 5, 7, 12, 5, 20, GLOOM_P)
    g.carve(8, 1, 5, 12, 3, 13)
    g.carve(8, 1, 15, 12, 3, 19)
    g.carve(9, 1, 14, 11, 2, 14)
    # Опоры для wall_sign
    g.set(7, 2, 7, SCULK_P)
    g.set(7, 2, 16, SCULK_P)

    # Ступенчатые рёбра и бирюзовые акценты без «коробочности»
    for x in (7, 13):
        face = "west" if x == 7 else "east"
        g.fill(x, 1, 6, x, 3, 18, ABYSS_T)
        for z in (6, 10, 14, 18):
            g.fill(x, 1, z, x, 4, z, GLOOM_CH)
            g.set(x, 2, z, AZURE)
        for z in range(6, 20):
            g.set(x, 4, z, "deeperdarker:gloomslate_tile_stairs", {"facing": face})
        g.set(x, 3, 8, RADON_C)
        g.set(x, 3, 12, RADON_LB)
        g.set(x, 2, 17, "deeperdarker:echo_trapdoor", {"facing": face, "half": "top", "open": "true"})

    # 2. Вытянутый хищный нос (z = 0..4) со ступенчатым сведением
    g.fill(9, 1, 0, 11, 2, 4, GLOOM_P)
    g.fill(8, 1, 2, 12, 3, 4, GLOOM_T)
    g.carve(9, 1, 1, 11, 2, 4)
    g.fill(9, 0, 0, 11, 0, 2, RUBBER)
    g.set(10, 2, 0, "deeperdarker:polished_gloomslate_slab", {"type": "bottom"})
    g.set(9, 2, 1, "deeperdarker:gloomslate_tile_stairs", {"facing": "south"})
    g.set(11, 2, 1, "deeperdarker:gloomslate_tile_stairs", {"facing": "south"})
    g.fill(9, 3, 2, 11, 3, 4, GLOOM_S)
    g.set(10, 3, 2, AQUA_LAMP)
    g.set(10, 4, 3, "deeperdarker:echo_pressure_plate")
    g.set(8, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(12, 2, 2, "minecraft:dispenser", {"facing": "north"})
    g.set(8, 2, 1, "minecraft:end_rod", {"facing": "north"})
    g.set(12, 2, 1, "minecraft:end_rod", {"facing": "north"})

    # 3. Острые канард-крылья (z = 5..8, x = 3..6 и 14..17, y = 4)
    g.fill(5, 4, 6, 6, 4, 7, "deeperdarker:smooth_gloomslate_slab", {"type": "bottom"})
    g.fill(14, 4, 6, 15, 4, 7, "deeperdarker:smooth_gloomslate_slab", {"type": "bottom"})
    g.set(4, 4, 7, GLOOM_S)
    g.set(16, 4, 7, GLOOM_S)
    g.set(3, 4, 7, "deeperdarker:echo_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(17, 4, 7, "deeperdarker:echo_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})

    # 4. Остеклённый хищный визор кабины (z = 5..8, y = 4..5)
    g.fill(8, 4, 5, 12, 5, 8, GLOOM_P)
    g.carve(9, 3, 6, 11, 4, 7)
    g.fill(9, 4, 5, 11, 4, 5, END_G)
    g.set(8, 4, 6, OBS_G)
    g.set(12, 4, 6, OBS_G)
    g.fill(8, 5, 5, 12, 5, 5, "deeperdarker:polished_gloomslate_stairs", {"facing": "south", "half": "top"})
    g.fill(9, 5, 6, 11, 5, 7, SCULK_T)

    # 5. Обтекаемый горб с рельсовой пушкой (y = 6..8, z = 2..15)
    g.fill(9, 6, 9, 11, 7, 15, GALENA_B)
    g.set(9, 6, 10, AZURE)
    g.set(11, 6, 10, AZURE)
    g.set(10, 7, 9, "deeperdarker:gloomslate_tile_stairs", {"facing": "south"})
    g.set(10, 7, 14, "deeperdarker:gloomslate_tile_stairs", {"facing": "north"})
    g.set(10, 8, 11, RADON_C)
    g.set(10, 8, 12, "deeperdarker:smooth_gloomslate_slab", {"type": "bottom"})
    # Длинная рельсовая пушка вперёд
    g.fill(10, 6, 5, 10, 6, 8, "alexscaves:galena_brick_wall")
    g.set(10, 6, 4, "minecraft:dispenser", {"facing": "north"})
    g.set(10, 6, 3, "minecraft:end_rod", {"facing": "north"})
    g.set(10, 6, 2, "minecraft:lightning_rod", {"facing": "north"})

    # 6. Спонсоны (z = 9..11, x = 6 и 14)
    for sx in (6, 14):
        g.set(sx, 2, 10, "minecraft:observer", {"facing": "north"})
        g.set(sx, 2, 9, "minecraft:end_rod", {"facing": "north"})
        g.set(sx, 2, 11, ABYSS_B)
        g.set(sx, 3, 10, "deeperdarker:echo_slab", {"type": "bottom"})

    # 7. Широкие тонкие крылья и крупные гондолы с бирюзовым свечением
    # Левое крыло (плотная связка с x=6..7, плавный скос на x=0..3)
    g.fill(3, 3, 12, 6, 3, 17, GLOOM_T)
    g.fill(1, 3, 13, 2, 3, 17, "deeperdarker:polished_gloomslate_slab", {"type": "top"})
    g.fill(0, 2, 14, 0, 3, 18, ABYSS_B)
    g.set(2, 4, 15, "deeperdarker:echo_pressure_plate")
    g.set(3, 4, 16, RADON_LB)
    g.set(5, 4, 13, "deeperdarker:echo_button", {"face": "floor", "facing": "north"})
    g.set(0, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Правое крыло
    g.fill(14, 3, 12, 17, 3, 17, GLOOM_T)
    g.fill(18, 3, 13, 19, 3, 17, "deeperdarker:polished_gloomslate_slab", {"type": "top"})
    g.fill(20, 2, 14, 20, 3, 18, ABYSS_B)
    g.set(18, 4, 15, "deeperdarker:echo_pressure_plate")
    g.set(17, 4, 16, RADON_LB)
    g.set(15, 4, 13, "deeperdarker:echo_button", {"face": "floor", "facing": "north"})
    g.set(20, 4, 16, "minecraft:lightning_rod", {"facing": "up"})

    # Крупные гондолы двигателей (x = 4..6 и 14..16, z = 11..19, y = 2..4)
    for gx in (4, 14):
        g.fill(gx, 2, 11, gx + 2, 4, 18, GLOOM_P)
        g.set(gx + 1, 3, 11, "minecraft:hopper", {"facing": "south"})
        g.set(gx, 3, 11, "minecraft:iron_bars")
        g.set(gx + 2, 3, 11, "minecraft:iron_bars")
        g.set(gx + 1, 4, 14, AZURE)
        g.set(gx + 1, 4, 15, GLEAM)
        g.set(gx + 1, 3, 18, RADON_C)
        g.fill(gx, 2, 19, gx + 2, 4, 19, ABYSS_B)
        g.set(gx + 1, 3, 19, AQUA_LAMP)

    # Верхняя турбина
    g.fill(9, 5, 16, 11, 6, 19, SCULK_P)
    g.set(10, 6, 16, "minecraft:iron_bars")
    g.set(9, 6, 17, GLEAM)
    g.set(11, 6, 17, GLEAM)
    g.set(10, 6, 19, RADON_C)
    g.set(10, 6, 20, "minecraft:blast_furnace", {"facing": "south"})

    # 8. Посадочные опоры (y = 0, плотно в y = 1)
    for lx, lz in ((8, 3), (12, 3), (5, 14), (15, 14)):
        g.set(lx, 0, lz, "minecraft:anvil", {"facing": "north"})
        g.set(lx, 1, lz, ABYSS_B)

    # 9. Узкий скошенный хвост и киль (z = 20..24)
    g.fill(9, 1, 21, 11, 3, 23, GLOOM_T)
    g.set(10, 2, 24, RUBBER)
    g.fill(7, 4, 21, 13, 4, 23, "deeperdarker:smooth_gloomslate_slab", {"type": "bottom"})
    g.set(7, 4, 21, "deeperdarker:echo_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(13, 4, 21, "deeperdarker:echo_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})
    g.fill(10, 4, 20, 10, 6, 24, GLOOM_P)
    g.fill(10, 7, 21, 10, 8, 24, ABYSS_B)
    g.set(10, 8, 22, RADON_C)
    g.set(10, 9, 22, "deeperdarker:smooth_gloomslate_slab", {"type": "bottom"})
    g.set(10, 9, 23, "minecraft:lightning_rod", {"facing": "up"})

    # 10. Общий интерьер v2
    build_shared_interior(g)

    # 11. Следы боя
    g.clear(7, 2, 11)
    g.set(7, 1, 11, GLOOM_COB)
    g.set(7, 3, 11, GLOOM_COB)
    g.set(7, 2, 12, REBAR)
    g.clear(4, 4, 15)
    g.set(4, 3, 15, CHARRED)
    g.set(4, 4, 16, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})
    g.clear(17, 3, 14)
    g.set(16, 3, 14, GLOOM_COB)
    g.set(17, 3, 15, REBAR)
    g.set(13, 1, 10, CHARRED)
    g.set(14, 1, 10, CHARRED)
    g.set(14, 2, 10, "minecraft:campfire", {"lit": "true", "facing": "east", "signal_fire": "true"})

    return g


def export_nbt(g: ShipGrid, out_path: Path, label: str, mod_bs: set[str]) -> None:
    validate_mod_ids(g.blocks, mod_bs)
    validate_blacklist(g.blocks)
    validate_connectivity_and_supports(g)

    palette_list: list[dict] = []
    palette_index: dict[tuple[str, tuple[tuple[str, str], ...]], int] = {}

    def get_state_idx(bid: str, props: dict[str, str] | None) -> int:
        prop_key = tuple(sorted(props.items())) if props else ()
        key = (bid, prop_key)
        if key not in palette_index:
            palette_index[key] = len(palette_list)
            entry: dict = {"Name": (TAG_STRING, bid)}
            if prop_key:
                entry["Properties"] = (TAG_COMPOUND, {k: (TAG_STRING, v) for k, v in prop_key})
            palette_list.append(entry)
        return palette_index[key]

    block_entries: list[dict] = []
    for (x, y, z) in sorted(g.blocks.keys()):
        bid, props, nbt = g.blocks[(x, y, z)]
        state = get_state_idx(bid, props)
        b_entry: dict = {
            "pos": (TAG_LIST, (TAG_INT, [x, y, z])),
            "state": (TAG_INT, state),
        }
        if nbt is not None:
            b_entry["nbt"] = (TAG_COMPOUND, nbt)
        block_entries.append(b_entry)

    root_compound = {
        "DataVersion": (TAG_INT, DATA_VERSION),
        "size": (TAG_LIST, (TAG_INT, [g.sx, g.sy, g.sz])),
        "palette": (TAG_LIST, (TAG_COMPOUND, palette_list)),
        "blocks": (TAG_LIST, (TAG_COMPOUND, block_entries)),
        "entities": (TAG_LIST, (TAG_COMPOUND, [])),
    }
    write_root_nbt("", root_compound, out_path)

    mod_blocks = sorted({b[0] for b in g.blocks.values() if not b[0].startswith("minecraft:")})
    print(f"=== {label} ===")
    print(f"File: {out_path}")
    print(f"Dimensions: {g.sx} x {g.sy} x {g.sz} (X x Y x Z)")
    print(f"Blocks: {len(block_entries)}, Palette states: {len(palette_list)}, File bytes: {out_path.stat().st_size}")
    print(f"Mod blocks ({len(mod_blocks)}): {', '.join(mod_blocks)}")
    print("Connectivity: 100% BFS connected, all supports valid.")

    print(f"\n--- {label} Top-down (Z=0..{g.sz-1}, X=0..{g.sx-1}) ---")
    for z in range(g.sz):
        row = ["#" if any((x, y, z) in g.blocks for y in range(g.sy)) else "." for x in range(g.sx)]
        print(f"z={z:2d} " + "".join(row))


if __name__ == "__main__":
    mod_bs = load_mod_blockstates()
    export_nbt(build_v3a(), STRUCT_DIR / "thunderhawk_v3a.nbt", "v3a (Imperial Gunship)", mod_bs)
    export_nbt(build_v3b(), STRUCT_DIR / "thunderhawk_v3b.nbt", "v3b (Night Hunter)", mod_bs)
