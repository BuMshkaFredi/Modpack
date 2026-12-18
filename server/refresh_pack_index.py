import fnmatch
import hashlib
import re
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACK_DIR = ROOT / "pack"
PACK_TOML = PACK_DIR / "pack.toml"
INDEX_TOML = PACK_DIR / "index.toml"
IGNORE_FILE = PACK_DIR / ".packwizignore"

ALWAYS_EXCLUDED = {
    "pack.toml",
    "index.toml",
}


def load_ignore_patterns() -> list[str]:
    patterns: list[str] = []
    if IGNORE_FILE.exists():
        for raw in IGNORE_FILE.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            patterns.append(line)
    return patterns


def is_excluded(rel_posix: str, patterns: list[str]) -> bool:
    if rel_posix in ALWAYS_EXCLUDED:
        return True
    if rel_posix.startswith(".packwiz-cache/") or rel_posix == ".packwiz-cache":
        return True
    if rel_posix.startswith("mods/") and rel_posix.endswith(".jar"):
        return True
    name = Path(rel_posix).name
    for pat in patterns:
        if fnmatch.fnmatch(rel_posix, pat) or fnmatch.fnmatch(name, pat):
            return True
    return False


def normalize_lf(path: Path) -> bool:
    data = path.read_bytes()
    if b"\x00" in data:
        return False
    if b"\r\n" in data:
        path.write_bytes(data.replace(b"\r\n", b"\n"))
        return True
    return False


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    patterns = load_ignore_patterns()
    converted = 0
    for p in sorted(PACK_DIR.rglob("*")):
        if not p.is_file():
            continue
        rel_posix = p.relative_to(PACK_DIR).as_posix()
        if rel_posix.startswith(".packwiz-cache/") or (rel_posix.startswith("mods/") and rel_posix.endswith(".jar")):
            continue
        if normalize_lf(p):
            converted += 1

    entries: list[tuple[str, str, bool]] = []
    side_counts: dict[str, int] = {}
    for p in sorted(PACK_DIR.rglob("*")):
        if not p.is_file():
            continue
        rel_posix = p.relative_to(PACK_DIR).as_posix()
        if is_excluded(rel_posix, patterns):
            continue
        digest = sha256_file(p)
        is_meta = rel_posix.endswith(".pw.toml")
        entries.append((rel_posix, digest, is_meta))
        if rel_posix.startswith("mods/") and is_meta:
            data = tomllib.loads(p.read_text(encoding="utf-8"))
            side = data.get("side", "both")
            side_counts[side] = side_counts.get(side, 0) + 1

    entries.sort(key=lambda item: item[0])

    lines = ['hash-format = "sha256"', ""]
    for rel_posix, digest, is_meta in entries:
        lines.append("[[files]]")
        lines.append(f'file = "{rel_posix}"')
        lines.append(f'hash = "{digest}"')
        if is_meta:
            lines.append("metafile = true")
        lines.append("")

    INDEX_TOML.write_bytes(("\n".join(lines)).encode("utf-8"))
    index_hash = sha256_file(INDEX_TOML)

    pack_text = PACK_TOML.read_text(encoding="utf-8").replace("\r\n", "\n")
    new_pack_text, n_subs = re.subn(
        r'(\[index\][^\[]*?hash\s*=\s*)"[0-9a-fA-F]+"',
        rf'\1"{index_hash}"',
        pack_text,
        count=1,
        flags=re.DOTALL,
    )
    if n_subs != 1:
        raise RuntimeError(f"Failed to update [index].hash in {PACK_TOML}")
    PACK_TOML.write_bytes(new_pack_text.encode("utf-8"))

    print(f"Normalized LF: {converted} files")
    print(f"Indexed files: {len(entries)}")
    print(f"Mods by side: {side_counts} (total={sum(side_counts.values())})")
    print(f"pack/index.toml sha256: {index_hash}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
