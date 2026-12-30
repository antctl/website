( . /c/demo/env.sh
timeout 20 antctl daemon stop </dev/null; sleep 1
git reset -q --hard && git clean -fdq
rm -rf /c/demo/nest && mkdir /c/demo/nest
timeout 40 antctl doctor </dev/null >/dev/null 2>&1
sed -i 's/^runtime = .*/runtime = "native"/; s/^ui_auto_open = .*/ui_auto_open = false/' /c/demo/nest/colonies/main/antctl.toml
sed -i 's/^# own_setup = .*/own_setup = "project"/' /c/demo/nest/colonies/main/antctl.toml
now() { antctl status --lanes </dev/null 2>/dev/null | grep -oE "^$1" | head -1; } # the model a tool has now
luna=$(now "codex/gpt-[0-9.]+-luna"); hydrogen=$(now "antigravity/gemini-[0-9.]+-hydrogen")
sed "s#LUNA#$luna#; s#HYDROGEN#$hydrogen#" /c/demo/fix-and-review.toml | antctl create flow fix-and-review -f -
timeout 20 antctl sync --setup-answer no </dev/null >/dev/null 2>&1
timeout 20 antctl daemon --detach </dev/null )
