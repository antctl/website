# bash tools/demo/setup.sh : makes the demo sandbox the recordings are taken in, C:\demo. Run it in the folder that has
# node_modules (see README.md). The sandbox has its own antctl folder (C:\demo\nest); yours is never used.
set -e
here=$(cd "$(dirname "$0")" && pwd); to=${DEMO:-/c/demo}; bin="$(pwd -W)/node_modules/antctl/dist/bin.js"
[ ! -e "$to" ] || { echo "$to is there already; look at it and delete it first"; exit 1; }
[ -f "$bin" ] || { echo "no antctl in $(pwd)/node_modules; run npm i first"; exit 1; }
mkdir -p "$to/bin" "$to/nest"
cp -r "$here/tiny-shop" "$here/fix-and-review.toml" "$to/"
printf '#!/bin/sh\nANTCTL_HOME="C:/demo/nest" exec node "%s" "$@"\n' "$bin" > "$to/bin/antctl"
printf '@echo off\r\nset ANTCTL_HOME=C:\\demo\\nest\r\nnode "%s" %%*\r\n' "$bin" > "$to/bin/antctl.cmd"
# PowerShell must not go through antctl.cmd: each command would show as a closed session of its own.
printf 'function antctl { & node "%s" @args }\nClear-Host\n' "$bin" > "$to/shell.ps1"
cat > "$to/env.sh" <<'E'
for v in $(env | grep -oE '^(CLAUDE[A-Z_]*|HC_[A-Z_]*|ANTCTL_[A-Z_]*)='); do unset "${v%=}"; done
export PATH="/c/demo/bin:$PATH" ANTCTL_HOME='C:\demo\nest' NO_UPDATE_NOTIFIER=1
cd /c/demo/tiny-shop; [ "$(command -v antctl)" = /c/demo/bin/antctl ] || { echo WRONG ANTCTL; exit 1; }
E
cd "$to/tiny-shop" && git init -q -b main && git add -A && git -c user.name=demo -c user.email=demo@example.com commit -q -m tiny-shop
echo "ready: $to"
