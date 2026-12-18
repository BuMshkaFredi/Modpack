import argparse
import hashlib
import shutil
import subprocess
import sys
import tomllib
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PACK_DIR = ROOT / "pack"
SERVER_TEMPLATES_DIR = ROOT / "server"
USER_AGENT = "KovchegServerBuilder/1.0"

CLIENT_ONLY_CONFIGS = {
    "config/oculus.properties",
    "config/darkness.properties",
}

SYNC_DIRS = ("config", "defaultconfigs", "kubejs", "tacz")


def calc_hash(path: Path, alg: str) -> str:
    h = hashlib.new(alg)
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def download_file(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=120) as resp:
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("wb") as out:
            shutil.copyfileobj(resp, out)


def git_short_head() -> str:
    try:
        out = subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=str(ROOT),
            stderr=subprocess.DEVNULL,
            text=True,
        )
        return out.strip()
    except Exception:
        return "unknown"


def verify_pack() -> tuple[dict, list[Path]]:
    pack_toml = tomllib.loads((PACK_DIR / "pack.toml").read_text(encoding="utf-8"))
    idx_meta = pack_toml["index"]
    index_path = PACK_DIR / idx_meta["file"]
    actual_idx_hash = calc_hash(index_path, idx_meta["hash-format"])
    if actual_idx_hash.lower() != idx_meta["hash"].lower():
        raise RuntimeError(
            f"index.toml {idx_meta['hash-format']} mismatch: expected {idx_meta['hash']}, got {actual_idx_hash}"
        )

    index_toml = tomllib.loads(index_path.read_text(encoding="utf-8"))
    alg = index_toml["hash-format"]
    mod_tomls: list[Path] = []
    for entry in index_toml["files"]:
        rel = entry["file"]
        target = PACK_DIR / rel
        if not target.exists():
            raise FileNotFoundError(f"Missing indexed pack file: {target}")
        actual = calc_hash(target, alg)
        if actual.lower() != entry["hash"].lower():
            raise RuntimeError(f"{rel} {alg} mismatch: expected {entry['hash']}, got {actual}")
        if rel.startswith("mods/") and rel.endswith(".pw.toml"):
            mod_tomls.append(target)

    return pack_toml, mod_tomls


def sync_server_mods(
    mod_tomls: list[Path],
    mods_dir: Path,
    cache_dir: Path | None,
    clean_mods: bool,
) -> tuple[int, int]:
    mods_dir.mkdir(parents=True, exist_ok=True)
    expected_jars: set[str] = set()
    server_count = 0
    skipped_client = 0

    for mod_path in mod_tomls:
        data = tomllib.loads(mod_path.read_text(encoding="utf-8"))
        side = data.get("side", "both")
        name = data["name"]
        filename = data["filename"]

        if side == "client":
            skipped_client += 1
            continue
        if side not in ("both", "server"):
            raise ValueError(f"Unexpected side={side!r} in {mod_path}")

        server_count += 1
        expected_jars.add(filename)
        url = data["download"]["url"]
        alg = data["download"]["hash-format"]
        expected_hash = data["download"]["hash"]
        dest = mods_dir / filename

        need_download = True
        if dest.exists() and calc_hash(dest, alg).lower() == expected_hash.lower():
            need_download = False
        elif cache_dir is not None and (cache_dir / filename).exists():
            cand = cache_dir / filename
            if calc_hash(cand, alg).lower() == expected_hash.lower():
                shutil.copy2(cand, dest)
                need_download = False
                print(f"[CACHE] {name} -> {filename}")

        if need_download:
            print(f"[DL] {name} -> {filename}")
            download_file(url, dest)

        actual_hash = calc_hash(dest, alg)
        if actual_hash.lower() != expected_hash.lower():
            raise RuntimeError(f"{filename} {alg} mismatch: expected {expected_hash}, got {actual_hash}")

    extra_jars = sorted(p for p in mods_dir.glob("*.jar") if p.name not in expected_jars)
    for extra in extra_jars:
        if clean_mods:
            extra.unlink()
            print(f"[CLEAN] Removed extra JAR: {extra.name}")
        else:
            print(f"[WARN] Extra JAR in mods/ (use --clean-mods to remove): {extra.name}")

    return server_count, skipped_client


def sync_pack_dirs(target: Path) -> None:
    for rel_dir in SYNC_DIRS:
        src_root = PACK_DIR / rel_dir
        if not src_root.exists():
            continue
        dst_root = target / rel_dir
        copied = 0
        for src_file in sorted(src_root.rglob("*")):
            if not src_file.is_file():
                continue
            rel_from_pack = src_file.relative_to(PACK_DIR).as_posix()
            if src_file.name.endswith(".pw.toml") or rel_from_pack in CLIENT_ONLY_CONFIGS:
                continue
            dst_file = target / src_file.relative_to(PACK_DIR)
            dst_file.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_file, dst_file)
            copied += 1
        print(f"[SYNC] {rel_dir}/ -> {copied} files")


def copy_server_templates(target: Path, overwrite_config: bool) -> None:
    for name in ("eula.txt", "run.bat", "run.sh"):
        shutil.copy2(SERVER_TEMPLATES_DIR / name, target / name)

    for name in ("server.properties", "user_jvm_args.txt", "whitelist.json"):
        dst = target / name
        if overwrite_config or not dst.exists():
            shutil.copy2(SERVER_TEMPLATES_DIR / name, dst)
            print(f"[CFG] Wrote {name}")
        else:
            print(f"[CFG] Kept existing {name} (use --overwrite-config to replace)")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build dedicated Forge 1.20.1-47.4.0 server from pack/.")
    parser.add_argument("--target", required=True, type=Path, help="Target server directory.")
    parser.add_argument("--cache-dir", type=Path, default=None, help="Optional mods/ cache directory.")
    parser.add_argument(
        "--overwrite-config",
        action="store_true",
        help="Overwrite existing server.properties, user_jvm_args.txt, and whitelist.json.",
    )
    parser.add_argument(
        "--clean-mods",
        action="store_true",
        help="Delete JARs in target/mods/ that are not in the server manifest.",
    )
    args = parser.parse_args()

    target = args.target.resolve()
    target.mkdir(parents=True, exist_ok=True)

    pack_toml, mod_tomls = verify_pack()
    server_count, skipped_client = sync_server_mods(
        mod_tomls,
        target / "mods",
        args.cache_dir.resolve() if args.cache_dir else None,
        args.clean_mods,
    )
    sync_pack_dirs(target)
    copy_server_templates(target, args.overwrite_config)

    forge_ver = pack_toml["versions"]["forge"]
    mc_ver = pack_toml["versions"]["minecraft"]
    forge_lib = target / "libraries" / "net" / "minecraftforge" / "forge" / f"{mc_ver}-{forge_ver}"
    if not (forge_lib / "win_args.txt").exists() and not (forge_lib / "unix_args.txt").exists():
        print(
            f"[HINT] Forge {mc_ver}-{forge_ver} server libraries not found in {forge_lib}.\n"
            f"       Run: java -jar forge-{mc_ver}-{forge_ver}-installer.jar --installServer"
        )

    print(
        f"\n[OK] Built server at {target}\n"
        f"     commit={git_short_head()} version={pack_toml['version']} "
        f"server_mods={server_count} skipped_client={skipped_client}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
