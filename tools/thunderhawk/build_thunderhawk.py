import gzip
import json
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_NBT = ROOT / "pack" / "kubejs" / "data" / "kovcheg" / "structures" / "thunderhawk_wreck.nbt"
EUREKA_JAR = ROOT / "tools" / "stage8-server" / "mods" / "eureka-1201-1.6.4.jar"

DATA_VERSION = 3465  # Minecraft 1.20.1
SIZE_X, SIZE_Y, SIZE_Z = 19, 9, 22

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

# --- Pure-Python NBT writer (big-endian) ---
TAG_END = 0
TAG_BYTE = 1
TAG_SHORT = 2
TAG_INT = 3
TAG_LONG = 4
TAG_FLOAT = 5
TAG_DOUBLE = 6
TAG_BYTE_ARRAY = 7
TAG_STRING = 8
TAG_LIST = 9
TAG_COMPOUND = 10
TAG_INT_ARRAY = 11
TAG_LONG_ARRAY = 12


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


def validate_palette(blocks: dict[tuple[int, int, int], tuple[str, dict | None, dict | None]]) -> None:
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


def build_thunderhawk() -> ShipGrid:
    g = ShipGrid(SIZE_X, SIZE_Y, SIZE_Z)

    HULL = "minecraft:deepslate_tiles"
    ARMOR = "minecraft:polished_deepslate"
    BRICK = "minecraft:deepslate_bricks"
    CHISELED = "minecraft:chiseled_deepslate"
    TRIM = "minecraft:polished_blackstone_bricks"
    DARK = "minecraft:polished_blackstone"
    CHISELED_BLK = "minecraft:chiseled_polished_blackstone"
    GRAY = "minecraft:gray_concrete"
    CYAN_T = "minecraft:cyan_terracotta"
    STRIPE = "minecraft:yellow_concrete"
    BLACK_C = "minecraft:black_concrete"
    METAL = "minecraft:iron_block"
    COPPER = "minecraft:copper_block"
    EXP_COPPER = "minecraft:exposed_copper"
    OX_COPPER = "minecraft:oxidized_copper"
    CRACKED = "minecraft:cracked_deepslate_tiles"
    CRACKED_BRICK = "minecraft:cracked_polished_blackstone_bricks"
    MOSSY_BRICK = "minecraft:mossy_stone_bricks"
    CHARRED = "minecraft:coal_block"
    GILDED = "minecraft:gilded_blackstone"

    # 1. Основной бронекорпус (десантный отсек + машинное отделение), x = 6..12, z = 4..18, y = 1..5
    g.fill(6, 1, 4, 12, 4, 18, HULL)
    g.fill(7, 5, 6, 11, 5, 18, ARMOR)
    # Днище: центральный киль-балка y=0 под корпусом, посадочные опоры
    g.fill(7, 0, 3, 11, 0, 17, DARK)
    # Вырезка внутреннего пространства (десант z=4..12, переборка z=13, машинное z=14..17)
    g.carve(7, 1, 4, 11, 3, 12)
    g.carve(7, 1, 14, 11, 3, 17)
    g.carve(8, 1, 13, 10, 2, 13)  # проём 3x2 в машинное отделение
    g.set(8, 3, 13, "minecraft:polished_blackstone_slab", {"type": "top"})
    g.set(10, 3, 13, "minecraft:polished_blackstone_slab", {"type": "top"})

    # Панельные швы и рёбра жёсткости на бортах (комбинация deepslate/blackstone/chiseled)
    for z in (5, 9, 13, 17):
        for x in (6, 12):
            g.fill(x, 1, z, x, 4, z, TRIM)
            g.set(x, 2, z, CHISELED)
    for x in (6, 12):
        g.fill(x, 3, 6, x, 3, 8, ARMOR)
        g.fill(x, 3, 10, x, 3, 12, ARMOR)
        g.fill(x, 2, 6, x, 2, 8, BRICK)
        g.fill(x, 1, 14, x, 1, 17, MOSSY_BRICK)
        # Жёлтые/чёрные тактические полосы
        g.set(x, 3, 7, STRIPE)
        g.set(x, 3, 11, STRIPE)
        # Молдинги-ступени вдоль верхнего края бортов
        for z in (6, 7, 8, 10, 11, 12, 14, 15, 16):
            side_face = "west" if x == 6 else "east"
            g.set(x, 4, z, "minecraft:deepslate_tile_stairs", {"facing": side_face})

    # Вентиляционные решётки на бортах и корме
    g.set(6, 2, 15, "minecraft:iron_trapdoor", {"facing": "west", "half": "top", "open": "true"})
    g.set(12, 2, 15, "minecraft:iron_trapdoor", {"facing": "east", "half": "top", "open": "true"})
    g.set(6, 2, 16, "minecraft:iron_bars")
    g.set(12, 2, 16, "minecraft:iron_bars")

    # 2. Нос и приоткрытая аппарель (z = 0..3)
    g.fill(7, 1, 1, 11, 3, 3, HULL)
    g.carve(8, 1, 1, 10, 2, 3)  # внутренний проход высотой 2 блока от носа в десант
    # Клиновидные скосы носа
    g.set(7, 3, 1, "minecraft:polished_deepslate_stairs", {"facing": "south"})
    g.set(11, 3, 1, "minecraft:polished_deepslate_stairs", {"facing": "south"})
    g.fill(8, 3, 2, 10, 3, 3, ARMOR)
    g.set(9, 3, 1, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    # Аппарель/рампа (z=0..1) + hazard-полосы
    g.fill(8, 0, 0, 10, 0, 2, DARK)
    g.set(8, 1, 0, STRIPE)
    g.set(10, 1, 0, BLACK_C)
    g.set(7, 1, 1, STRIPE)
    g.set(11, 1, 1, STRIPE)
    # Эмблема-инсигния на носу (Gilded Blackstone + плита)
    g.set(9, 3, 2, GILDED)
    g.set(9, 4, 3, "minecraft:light_weighted_pressure_plate")
    # Две носовые курсовые пушки
    g.set(7, 2, 1, "minecraft:dispenser", {"facing": "north"})
    g.set(11, 2, 1, "minecraft:dispenser", {"facing": "north"})
    g.set(7, 2, 0, "minecraft:end_rod", {"facing": "north"})
    g.set(11, 2, 0, "minecraft:end_rod", {"facing": "north"})

    # 3. Передние канард-крылья (z = 5..7, x = 3..5 и 13..15, y = 4)
    g.fill(4, 4, 5, 5, 4, 6, "minecraft:deepslate_tile_slab", {"type": "bottom"})
    g.fill(13, 4, 5, 14, 4, 6, "minecraft:deepslate_tile_slab", {"type": "bottom"})
    g.set(3, 4, 6, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(15, 4, 6, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(4, 4, 7, "minecraft:iron_trapdoor", {"facing": "south", "half": "bottom", "open": "false"})
    g.set(14, 4, 7, "minecraft:iron_trapdoor", {"facing": "south", "half": "bottom", "open": "false"})

    # 4. Бронекабина («козырёк» пилота, z = 4..7, y = 4..6)
    g.fill(7, 4, 4, 11, 5, 7, ARMOR)
    g.carve(8, 3, 5, 10, 4, 6)
    # Рама и остекление визора
    g.fill(8, 4, 4, 10, 4, 4, "minecraft:cyan_stained_glass")
    g.set(7, 4, 5, "minecraft:light_blue_stained_glass")
    g.set(11, 4, 5, "minecraft:light_blue_stained_glass")
    # Нависающий бронекозырёк над стеклом
    g.fill(7, 5, 4, 11, 5, 4, "minecraft:polished_blackstone_stairs", {"facing": "south", "half": "top"})
    g.fill(8, 5, 5, 10, 5, 6, CHISELED_BLK)
    g.set(7, 5, 6, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(11, 5, 6, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})

    # 5. «Горб» и верхняя башня-орудие (Thunderhawk Battle Cannon, y = 6..8)
    g.fill(8, 6, 8, 10, 7, 13, CHISELED_BLK)
    g.set(8, 6, 9, EXP_COPPER)
    g.set(10, 6, 9, EXP_COPPER)
    g.set(8, 6, 11, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(10, 6, 11, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})
    g.set(9, 7, 8, "minecraft:grindstone", {"face": "floor", "facing": "north"})
    g.set(9, 7, 12, "minecraft:anvil", {"facing": "north"})
    g.set(9, 8, 10, "minecraft:heavy_weighted_pressure_plate")
    g.set(9, 8, 11, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    # Длинный ствол над кабиной (z = 2..7, x = 9, y = 6..7)
    g.fill(9, 6, 5, 9, 6, 7, "minecraft:polished_blackstone_wall")
    g.set(9, 6, 4, "minecraft:dispenser", {"facing": "north"})
    g.set(9, 6, 3, "minecraft:end_rod", {"facing": "north"})
    g.set(9, 6, 2, "minecraft:lightning_rod", {"facing": "north"})

    # 6. Бортовые спонсоны с тяжёлыми болтерами (z = 8..10, x = 5 и 13, y = 2..3)
    for sx in (5, 13):
        face = "west" if sx == 5 else "east"
        g.set(sx, 2, 9, "minecraft:observer", {"facing": "north"})
        g.set(sx, 2, 8, "minecraft:end_rod", {"facing": "north"})
        g.set(sx, 2, 10, TRIM)
        g.set(sx, 3, 9, "minecraft:polished_blackstone_slab", {"type": "bottom"})
        g.set(sx, 3, 10, "minecraft:dark_oak_trapdoor", {"facing": face, "half": "top", "open": "false"})

    # 7. Основные крылья (x = 0..5 и 13..18, z = 11..16, y = 3..4)
    # Левое крыло
    g.fill(3, 3, 11, 5, 3, 15, HULL)
    g.fill(1, 3, 12, 2, 3, 15, "minecraft:polished_deepslate_slab", {"type": "top"})
    g.fill(0, 2, 13, 0, 2, 16, DARK)  # опущенная законцовка
    g.set(2, 4, 13, "minecraft:polished_blackstone_pressure_plate")
    g.set(3, 4, 14, STRIPE)
    # Правое крыло
    g.fill(13, 3, 11, 15, 3, 15, HULL)
    g.fill(16, 3, 12, 17, 3, 15, "minecraft:polished_deepslate_slab", {"type": "top"})
    g.fill(18, 2, 13, 18, 2, 16, DARK)  # опущенная законцовка
    g.set(16, 4, 13, "minecraft:polished_blackstone_pressure_plate")
    g.set(15, 4, 14, STRIPE)
    # Заклёпки и антенны на крыльях
    g.set(4, 4, 11, "minecraft:polished_blackstone_button", {"face": "floor", "facing": "north"})
    g.set(14, 4, 11, "minecraft:polished_blackstone_button", {"face": "floor", "facing": "north"})
    g.set(1, 4, 15, "minecraft:lightning_rod", {"facing": "up"})
    g.set(17, 4, 15, "minecraft:lightning_rod", {"facing": "up"})
    # Внешние кабели-цепи от крыльев к фюзеляжу
    g.set(5, 4, 13, "minecraft:chain", {"axis": "x"})
    g.set(13, 4, 13, "minecraft:chain", {"axis": "x"})

    # 8. Три двигателя (2 боковые гондолы + 1 верхняя центральная турбина)
    for gx in (4, 13):
        g.fill(gx, 2, 10, gx + 1, 4, 16, ARMOR)
        # Воздухозаборник спереди (z = 10)
        g.set(gx, 3, 10, "minecraft:hopper", {"facing": "south"})
        g.set(gx + 1, 3, 10, "minecraft:iron_bars")
        # Медная обвязка и сопло (z = 15..17)
        g.set(gx, 3, 14, EXP_COPPER)
        g.set(gx + 1, 3, 14, OX_COPPER)
        g.set(gx, 3, 16, "minecraft:magma_block")
        g.set(gx + 1, 3, 16, "minecraft:shroomlight")
        g.set(gx, 2, 17, "minecraft:polished_blackstone_stairs", {"facing": "south"})
        g.set(gx + 1, 2, 17, "minecraft:polished_blackstone_stairs", {"facing": "south"})
        g.set(gx, 4, 17, "minecraft:polished_blackstone_slab", {"type": "bottom"})
        g.set(gx + 1, 4, 17, "minecraft:polished_blackstone_slab", {"type": "bottom"})

    # Верхняя центральная турбина (x = 8..10, y = 5..7, z = 14..18)
    g.fill(8, 5, 14, 10, 6, 17, DARK)
    g.set(9, 6, 14, "minecraft:iron_bars")
    g.set(8, 6, 15, COPPER)
    g.set(10, 6, 15, COPPER)
    g.set(9, 6, 17, "minecraft:shroomlight")
    g.set(9, 6, 18, "minecraft:blast_furnace", {"facing": "south"})
    g.set(9, 7, 15, "minecraft:heavy_weighted_pressure_plate")

    # 9. Посадочные опоры (y = 0)
    for lx, lz in ((7, 3), (11, 3), (5, 12), (13, 12)):
        g.set(lx, 0, lz, "minecraft:anvil", {"facing": "north"})
    g.set(5, 1, 12, "minecraft:deepslate_tile_wall")
    g.set(13, 1, 12, "minecraft:deepslate_tile_wall")

    # 10. Хвост и высокий киль (z = 18..21)
    g.fill(8, 1, 19, 10, 3, 20, HULL)
    g.set(9, 2, 21, DARK)
    # Горизонтальные стабилизаторы
    g.fill(6, 4, 19, 12, 4, 21, "minecraft:polished_deepslate_slab", {"type": "bottom"})
    g.set(6, 4, 19, "minecraft:iron_trapdoor", {"facing": "west", "half": "bottom", "open": "false"})
    g.set(12, 4, 19, "minecraft:iron_trapdoor", {"facing": "east", "half": "bottom", "open": "false"})
    # Вертикальный киль (x = 9, y = 4..8, z = 18..21)
    g.fill(9, 4, 18, 9, 5, 21, ARMOR)
    g.fill(9, 6, 19, 9, 7, 21, DARK)
    g.set(9, 7, 20, STRIPE)
    g.set(9, 8, 20, "minecraft:polished_blackstone_slab", {"type": "bottom"})
    g.set(9, 8, 21, "minecraft:lightning_rod", {"facing": "up"})

    # 11. Детализация интерьера (кабина, десант, машинное)
    # Кабина: подиум и кресло пилота + панель приборов + табличка
    g.set(9, 2, 6, METAL)
    g.set(9, 3, 6, "minecraft:polished_blackstone_stairs", {"facing": "north"})
    g.set(9, 3, 5, "minecraft:observer", {"facing": "south"})
    g.set(8, 3, 5, "minecraft:redstone_lamp", {"lit": "true"})
    g.set(10, 3, 5, "minecraft:lever", {"face": "floor", "facing": "south"})
    g.set(
        8,
        2,
        5,
        "minecraft:dark_oak_wall_sign",
        {"facing": "south"},
        _sign_nbt(["БОРТ КОВЧЕГ-07", "КОНТУР: АВАРИЯ", "VS2: ГОТОВ", ""]),
    )

    # Десантный отсек (z = 6..12, x = 7..11, проход по центру x = 8..10 высотой 2..3)
    for z in (7, 9, 10):
        g.set(7, 1, z, "minecraft:dark_oak_stairs", {"facing": "east"})
        g.set(11, 1, z, "minecraft:dark_oak_stairs", {"facing": "west"})
    g.set(7, 1, 6, "minecraft:barrel", {"facing": "east"})
    g.set(11, 1, 6, "minecraft:barrel", {"facing": "west"})
    g.set(9, 3, 8, "minecraft:soul_lantern", {"hanging": "true"})
    g.set(9, 3, 11, "minecraft:lantern", {"hanging": "true"})
    g.set(7, 3, 12, "minecraft:chain", {"axis": "z"})
    g.set(11, 3, 12, "minecraft:chain", {"axis": "z"})

    # Машинное отделение (z = 14..17, x = 7..11)
    g.fill(8, 1, 16, 10, 2, 17, COPPER)
    g.set(9, 2, 16, "minecraft:shroomlight")
    g.set(8, 1, 16, "minecraft:blast_furnace", {"facing": "north"})
    g.set(10, 1, 16, "minecraft:blast_furnace", {"facing": "north"})
    g.set(9, 1, 15, "minecraft:observer", {"facing": "south"})
    g.set(7, 2, 15, "minecraft:chain", {"axis": "y"})
    g.set(11, 2, 15, "minecraft:chain", {"axis": "y"})
    g.set(9, 3, 15, "minecraft:soul_lantern", {"hanging": "true"})
    g.set(
        7,
        2,
        14,
        "minecraft:dark_oak_wall_sign",
        {"facing": "east"},
        _sign_nbt(["РЕАКТОР VS2", "ТЯГА: 0%", "УСТАНОВИТЕ", "ДВИГАТЕЛЬ"]),
    )

    # 12. Два сундука с квестовым комплектом и аварийным БК
    chest1_items = [
        _item_nbt(0, "vs_eureka:oak_ship_helm", 1),
        _item_nbt(1, "vs_eureka:engine", 1),
        _item_nbt(2, "vs_eureka:white_balloon", 4),
        _item_nbt(3, "minecraft:coal", 16),
        _item_nbt(4, "minecraft:iron_ingot", 8),
        _item_nbt(5, "minecraft:deepslate_tiles", 16),
    ]
    g.set(
        7,
        1,
        8,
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
        11,
        1,
        11,
        "minecraft:chest",
        {"facing": "west", "type": "single"},
        {"Items": (TAG_LIST, (TAG_COMPOUND, chest2_items))},
    )

    # 13. Детерминированные следы боя и аварии
    # Рваная пробоина в левом борту (x=6, z=10..11, y=2..3)
    g.clear(6, 2, 10)
    g.clear(6, 3, 10)
    g.set(6, 1, 10, CRACKED)
    g.set(6, 1, 11, CHARRED)
    g.set(6, 2, 11, "minecraft:iron_bars")
    g.set(6, 4, 10, CRACKED_BRICK)

    # Повреждённая левая гондола + дым 1
    g.clear(4, 4, 13)
    g.set(4, 3, 13, CHARRED)
    g.set(4, 4, 14, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})

    # Вырванная панель правого крыла + копоть
    g.clear(15, 3, 12)
    g.clear(16, 3, 13)
    g.set(15, 3, 13, "minecraft:iron_bars")
    g.set(16, 3, 12, EXP_COPPER)
    g.set(14, 3, 12, CRACKED)

    # Вторая точка дыма у правого борта (x=12, y=2, z=9)
    g.set(12, 1, 9, CHARRED)
    g.set(12, 2, 9, CRACKED_BRICK)
    g.set(13, 1, 9, CHARRED)
    g.set(13, 2, 9, "minecraft:campfire", {"lit": "true", "facing": "east", "signal_fire": "true"})

    # Скол на законцовке левого крыла и киле
    g.clear(0, 2, 14)
    g.set(0, 2, 15, CRACKED_BRICK)
    g.clear(9, 7, 21)

    return g


def export_nbt(g: ShipGrid, out_path: Path) -> None:
    validate_palette(g.blocks)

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

    print(f"Generated: {out_path}")
    print(f"Dimensions: {g.sx} x {g.sy} x {g.sz} (X x Y x Z)")
    print(f"Blocks: {len(block_entries)}, Palette states: {len(palette_list)}, File bytes: {out_path.stat().st_size}")

    print("\n--- Top-down silhouette (Z=0..21 top->bottom, X=0..18 left->right) ---")
    for z in range(g.sz):
        row = ["#" if any((x, y, z) in g.blocks for y in range(g.sy)) else "." for x in range(g.sx)]
        print(f"z={z:2d} " + "".join(row))

    print("\n--- Side silhouette (Y=8..0 top->bottom, Z=0..21 left->right) ---")
    for y in range(g.sy - 1, -1, -1):
        row = ["#" if any((x, y, z) in g.blocks for x in range(g.sx)) else "." for z in range(g.sz)]
        print(f"y={y:2d} " + "".join(row))


if __name__ == "__main__":
    grid = build_thunderhawk()
    export_nbt(grid, OUT_NBT)
