#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"

JAVA_BIN="${JAVA_BIN:-java}"
UNIX_ARGS="libraries/net/minecraftforge/forge/1.20.1-47.4.0/unix_args.txt"

if [ ! -f "$UNIX_ARGS" ]; then
    echo "[ERROR] Forge 1.20.1-47.4.0 server libraries not found: $UNIX_ARGS" >&2
    echo "Install Forge 1.20.1-47.4.0 server into this folder:" >&2
    echo "  \"$JAVA_BIN\" -jar forge-1.20.1-47.4.0-installer.jar --installServer" >&2
    exit 1
fi

exec "$JAVA_BIN" @user_jvm_args.txt "@$UNIX_ARGS" nogui "$@"
