# bash try.sh <antctl arguments> : runs the antctl of this folder's node_modules with an antctl folder of its own (nest/)
# in the sample project (shop/), so what a guide shows comes from a real run and your own antctl is never touched.
# First time, in an empty folder:  npm i --prefix . antctl@latest ; bash <website repo>/tools/demo/try.sh --setup
here=$(pwd -W 2>/dev/null || pwd)
for v in $(env | grep -oE '^(CLAUDE[A-Z_]*|HC_[A-Z_]*|ANTCTL_[A-Z_]*|AI_AGENT)='); do unset "${v%=}"; done
export ANTCTL_HOME="$here/nest" NO_UPDATE_NOTIFIER=1; bin="$here/node_modules/antctl/dist/bin.js"
[ -f "$bin" ] || { echo "no antctl in $here/node_modules; run npm i --prefix . antctl@latest first"; exit 1; }
if [ "$1" = --setup ]; then
  [ ! -e shop ] || { echo "shop/ is there already"; exit 1; }
  cp -r "$(dirname "$0")/tiny-shop" shop && cd shop && git init -q -b main && git config user.name demo && git config user.email demo@example.com && git add -A && git commit -q -m tiny-shop
  node "$bin" doctor < /dev/null
  # No windows of Herdr or the UI: the runs stay inside.
  sed -i 's/^runtime = .*/runtime = "native"/; s/^ui_auto_open = .*/ui_auto_open = false/' ../nest/colonies/main/antctl.toml
  node "$bin" daemon --detach < /dev/null; exit
fi
cd shop && exec timeout "${LONGEST:-110}" node "$bin" "$@"
