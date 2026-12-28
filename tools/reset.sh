( . /c/demo/env.sh
timeout 20 antctl daemon stop </dev/null; sleep 1
git reset -q --hard && git clean -fdq
rm -rf /c/demo/nest && mkdir /c/demo/nest
timeout 40 antctl doctor </dev/null >/dev/null 2>&1
sed -i 's/^runtime = .*/runtime = "native"/; s/^ui_auto_open = .*/ui_auto_open = false/' /c/demo/nest/colonies/main/antctl.toml
sed -i 's/^# own_setup = .*/own_setup = "project"/' /c/demo/nest/colonies/main/antctl.toml
antctl create flow fix-and-review -f - < /c/demo/fix-and-review.toml
timeout 20 antctl sync --setup-answer no </dev/null >/dev/null 2>&1
timeout 20 antctl daemon --detach </dev/null )
