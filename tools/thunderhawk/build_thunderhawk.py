import gzip
import json
import struct
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUT_NBT = ROOT / "pack" / "kubejs" / "data" / "kovcheg" / "structures" / "thunderhawk_wreck.nbt"
EUREKA_JAR = ROOT / "tools" / "stage8-server" / "mods" / "eureka-1201-1.6.4.jar"

DATA_VERSION = 3465  # Minecraft 1.20.1
SIZE_X, SIZE_Y, SIZE_Z = 27, 12, 32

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
    "minecraft:dirt",
    "minecraft:grass_block",
    "minecraft:coarse_dirt",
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
    cx = 13

    HULL = "minecraft:deepslate_tiles"
    ARMOR = "minecraft:polished_deepslate"
    TRIM = "minecraft:polished_blackstone_bricks"
    DARK = "minecraft:polished_blackstone"
    STRIPE = "minecraft:yellow_concrete"
    METAL = "minecraft:iron_block"
    COPPER = "minecraft:copper_block"
    CRACKED = "minecraft:cracked_deepslate_tiles"
    CRACKED_BRICK = "minecraft:cracked_polished_blackstone_bricks"
    CHARRED = "minecraft:coal_block"

    # 1. Главный корпус (десантный отсек + машинное отделение), z = 8..25, x = 8..18, y = 0..6
    g.fill(8, 0, 8, 18, 5, 22, HULL)
    g.fill(9, 6, 9, 17, 6, 22, ARMOR)
    # Нижняя броня/лыжи
    g.fill(9, 0, 4, 17, 0, 26, DARK)
    # Вырезка внутреннего пространства десантного отсека (x=10..16, y=1..4, z=8..19)
    g.carve(10, 1, 8, 16, 4, 19)
    # Вырезка машинного отделения (x=10..16, y=1..4, z=21..25) и проём 3x3 в переборке z=20
    g.fill(9, 0, 23, 17, 5, 26, HULL)
    g.fill(10, 6, 23, 16, 6, 26, ARMOR)
    g.carve(10, 1, 21, 16, 4, 25)
    g.carve(12, 1, 20, 14, 3, 20)

    # Внешние рёбра жёсткости и жёлтая маркировка бортов
    for z in (9, 13, 17, 21, 25):
        for x in (8, 18):
            g.fill(x, 1, z, x, 5, z, TRIM)
    g.fill(8, 3, 10, 8, 3, 12, STRIPE)
    g.fill(18, 3, 10, 18, 3, 12, STRIPE)

    # 2. Нос и приоткрытая/повреждённая аппарель (z = 0..7)
    # Клиновидное сужение к носу
    g.fill(9, 0, 4, 17, 4, 7, HULL)
    g.fill(10, 0, 2, 16, 3, 3, HULL)
    g.fill(11, 0, 0, 15, 2, 1, ARMOR)
    g.fill(10, 4, 5, 16, 4, 7, ARMOR)
    # Внутренний проход от носовой рампы в десантный отсек (высота >= 2..3 блока)
    g.carve(11, 1, 0, 15, 3, 7)
    # Повреждённая опущенная рампа (вход пешком с земли)
    g.fill(12, 0, 0, 14, 0, 2, DARK)
    g.set(11, 1, 0, "minecraft:polished_blackstone_stairs", {"facing": "south"})
    g.set(15, 1, 0, "minecraft:polished_blackstone_stairs", {"facing": "south"})
    # Носовые маркировочные полосы и курсовые пушки
    g.set(10, 2, 2, STRIPE)
    g.set(16, 2, 2, STRIPE)
    g.fill(9, 2, 2, 9, 2, 4, "minecraft:iron_bars")
    g.fill(17, 2, 2, 17, 2, 4, "minecraft:iron_bars")
    g.set(9, 2, 5, METAL)
    g.set(17, 2, 5, METAL)

    # 3. Бронекабина («козырёк» пилота) z = 7..11, y = 4..7
    g.fill(10, 5, 7, 16, 7, 11, ARMOR)
    g.carve(11, 4, 8, 15, 6, 10)
    # Остекление-визор кабины
    g.fill(11, 5, 7, 15, 6, 7, "minecraft:cyan_stained_glass")
    g.set(10, 5, 8, "minecraft:light_blue_stained_glass")
    g.set(16, 5, 8, "minecraft:light_blue_stained_glass")
    # Козырёк над стеклом
    g.fill(10, 7, 6, 16, 7, 7, DARK)
    # Интерьер кабины: кресло пилота и приборы (доступно через проход z=8..10)
    g.set(13, 3, 9, METAL)  # приподнятый пол-подиум мостика
    g.fill(12, 3, 8, 14, 3, 9, DARK)
    g.set(13, 4, 9, "minecraft:polished_blackstone_stairs", {"facing": "north"})
    g.set(13, 4, 8, "minecraft:observer", {"facing": "south"})
    g.set(12, 4, 8, "minecraft:redstone_lamp", {"lit": "true"})
    g.set(14, 4, 8, "minecraft:lever", {"face": "floor", "facing": "south"})
    g.set(11, 4, 8, "minecraft:stone_button", {"face": "floor", "facing": "south"})

    # 4. «Горб» и верхняя башня-орудие (Thunderhawk Battle Cannon)
    g.fill(11, 7, 11, 15, 9, 19, ARMOR)
    g.fill(12, 10, 12, 14, 10, 18, DARK)
    g.set(12, 8, 11, STRIPE)
    g.set(14, 8, 11, STRIPE)
    # Длинный ствол над кабиной (z = 4..11, x = 13, y = 8..9)
    g.fill(13, 8, 6, 13, 9, 11, DARK)
    g.set(13, 8, 5, "minecraft:anvil", {"facing": "north"})
    g.set(13, 8, 4, "minecraft:dispenser", {"facing": "north"})
    g.set(13, 9, 5, "minecraft:iron_bars")
    g.set(13, 8, 10, "minecraft:grindstone", {"face": "floor", "facing": "north"})

    # 5. Передние канард-крылья (z = 7..10, x = 5..8 и 18..21, y = 5)
    g.fill(6, 5, 8, 9, 5, 10, ARMOR)
    g.fill(17, 5, 8, 20, 5, 10, ARMOR)
    g.set(5, 5, 9, DARK)
    g.set(5, 5, 10, DARK)
    g.set(21, 5, 9, DARK)
    g.set(21, 5, 10, DARK)

    # 6. Бортовые спонсоны тяжёлых болтеров (z = 11..14, x = 6..7 и 19..20, y = 2..3)
    for sx in (7, 19):
        g.fill(sx, 2, 12, sx, 3, 14, TRIM)
    g.set(6, 2, 12, METAL)
    g.set(6, 2, 11, "minecraft:iron_bars")
    g.set(20, 2, 12, METAL)
    g.set(20, 2, 11, "minecraft:iron_bars")

    # 7. Основные крылья (x = 0..8 и 18..26, z = 15..22, y = 4..5)
    # Левое крыло
    g.fill(4, 4, 15, 8, 5, 21, HULL)
    g.fill(2, 4, 17, 3, 5, 22, ARMOR)
    g.fill(0, 3, 18, 1, 4, 22, DARK)  # опущенная законцовка
    # Правое крыло
    g.fill(18, 4, 15, 22, 5, 21, HULL)
    g.fill(23, 4, 17, 24, 5, 22, ARMOR)
    g.fill(25, 3, 18, 26, 4, 22, DARK)  # опущенная законцовка
    # Жёлтая маркировка на крыльях
    g.fill(3, 5, 18, 3, 5, 20, STRIPE)
    g.fill(23, 5, 18, 23, 5, 20, STRIPE)

    # 8. Три двигателя: 2 боковые гондолы + 1 верхняя центральная турбина
    for gx in (6, 18):
        g.fill(gx, 3, 14, gx + 2, 6, 23, ARMOR)
        g.carve(gx + 1, 4, 15, gx + 1, 5, 22)
        g.set(gx + 1, 4, 14, "minecraft:iron_bars")
        g.set(gx + 1, 5, 14, "minecraft:iron_bars")
        # Сопло сзади (z = 23..24)
        g.set(gx + 1, 4, 23, "minecraft:magma_block")
        g.set(gx + 1, 5, 23, "minecraft:shroomlight")
        g.fill(gx, 3, 24, gx + 2, 6, 24, DARK)
        g.carve(gx + 1, 4, 24, gx + 1, 5, 24)

    # Верхняя центральная турбина (x = 11..15, y = 6..8, z = 20..26)
    g.fill(11, 6, 20, 15, 8, 25, DARK)
    g.carve(12, 7, 21, 14, 7, 24)
    g.fill(12, 7, 20, 14, 7, 20, "minecraft:iron_bars")
    g.set(13, 7, 25, "minecraft:shroomlight")
    g.fill(12, 6, 26, 14, 8, 26, TRIM)
    g.clear(13, 7, 26)

    # 9. Хвост и высокий киль (z = 25..31)
    g.fill(11, 1, 27, 15, 4, 29, HULL)
    g.fill(12, 2, 30, 14, 4, 31, DARK)
    # Горизонтальные стабилизаторы
    g.fill(8, 5, 27, 18, 5, 30, ARMOR)
    g.carve(8, 5, 27, 9, 5, 27)
    g.carve(17, 5, 27, 18, 5, 27)
    # Вертикальный киль (x = 13, y = 5..11, z = 26..31)
    for step, y in enumerate(range(6, 12)):
        z_start = 26 + min(step, 3)
        g.fill(13, y, z_start, 13, y, 31, DARK if y >= 10 else ARMOR)
    g.set(13, 9, 30, STRIPE)

    # 10. Интерьер десантного и машинного отсеков
    # Скамьи десанта вдоль бортов (проход по центру x=11..15 остаётся 5 блоков шириной и 4 высотой)
    for z in (12, 13, 14, 15, 17, 18):
        g.set(10, 1, z, "minecraft:oak_stairs", {"facing": "east"})
        g.set(16, 1, z, "minecraft:oak_stairs", {"facing": "west"})
    # Аварийное освещение внутри
    g.set(13, 4, 12, "minecraft:soul_lantern", {"hanging": "true"})
    g.set(13, 4, 17, "minecraft:lantern", {"hanging": "true"})
    g.set(13, 4, 23, "minecraft:soul_lantern", {"hanging": "true"})
    # Имитация реактора в машинном отделении (z = 22..25)
    g.fill(12, 1, 24, 14, 3, 25, COPPER)
    g.set(13, 2, 24, "minecraft:shroomlight")
    g.set(12, 2, 24, "minecraft:blast_furnace", {"facing": "north"})
    g.set(14, 2, 24, "minecraft:blast_furnace", {"facing": "north"})
    g.set(13, 1, 23, "minecraft:observer", {"facing": "south"})
    g.set(11, 2, 22, "minecraft:iron_bars")
    g.set(15, 2, 22, "minecraft:iron_bars")
    g.set(11, 3, 23, "minecraft:chain", {"axis": "y"})
    g.set(15, 3, 23, "minecraft:chain", {"axis": "y"})

    # 11. Два сундука с квестовым комплектом реставрации и аварийным БК
    chest1_items = [
        _item_nbt(0, "vs_eureka:oak_ship_helm", 1),
        _item_nbt(1, "vs_eureka:engine", 1),
        _item_nbt(2, "vs_eureka:white_balloon", 4),
        _item_nbt(3, "minecraft:coal", 16),
        _item_nbt(4, "minecraft:iron_ingot", 8),
        _item_nbt(5, "minecraft:deepslate_tiles", 16),
    ]
    g.set(
        10,
        1,
        11,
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
        16,
        1,
        16,
        "minecraft:chest",
        {"facing": "west", "type": "single"},
        {"Items": (TAG_LIST, (TAG_COMPOUND, chest2_items))},
    )

    # 12. Детерминированные следы аварии (пробоины, оплавление, вырванные панели, 2 дыма)
    # Пробоина в левом борту (x=8..9, z=14..16, y=2..4)
    g.carve(8, 2, 14, 9, 4, 15)
    g.set(8, 1, 14, CRACKED)
    g.set(8, 1, 15, CHARRED)
    g.set(8, 5, 14, CRACKED_BRICK)
    g.set(8, 2, 16, CRACKED)
    g.set(9, 1, 15, "minecraft:magma_block")

    # Повреждённая левая гондола + дымящийся костёр
    g.carve(6, 5, 18, 7, 6, 20)
    g.set(6, 4, 19, CHARRED)
    g.set(7, 4, 19, "minecraft:campfire", {"lit": "true", "facing": "north", "signal_fire": "true"})

    # Вырванная панель на правом крыле (x=20..22, z=17..19)
    g.carve(20, 4, 17, 22, 5, 19)
    g.set(20, 4, 18, "minecraft:iron_bars")
    g.set(21, 4, 18, "minecraft:exposed_copper")
    g.set(19, 5, 17, CRACKED)

    # Надломанная законцовка левого крыла (x=0..1, z=18..19)
    g.carve(0, 3, 18, 1, 4, 19)
    g.set(1, 3, 20, CRACKED_BRICK)

    # Вторая точка дыма у правого спонсона/борта (x=17, y=2, z=13)
    g.set(18, 2, 13, CRACKED)
    g.set(18, 3, 13, CHARRED)
    g.set(17, 1, 13, CHARRED)
    g.set(17, 2, 13, "minecraft:campfire", {"lit": "true", "facing": "west", "signal_fire": "true"})

    # Сколотый фрагмент верхнего киля
    g.clear(13, 11, 29)
    g.clear(13, 11, 30)
    g.set(13, 10, 29, CRACKED_BRICK)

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

    print("\n--- Top-down silhouette (Z=0..31 top->bottom, X=0..26 left->right) ---")
    for z in range(g.sz):
        row = []
        for x in range(g.sx):
            has = any((x, y, z) in g.blocks for y in range(g.sy))
            row.append("#" if has else ".")
        print(f"z={z:2d} " + "".join(row))


if __name__ == "__main__":
    grid = build_thunderhawk()
    export_nbt(grid, OUT_NBT)
