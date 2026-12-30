( . /c/demo/env.sh
now() { antctl status --lanes </dev/null 2>/dev/null | grep -oE "^$1" | head -1; } # the model a tool has now
luna=$(now "codex/gpt-[0-9.]+-luna"); hydrogen=$(now "antigravity/gemini-[0-9.]+-hydrogen")
while IFS='|' read n l b r; do l=$(echo "$l" | sed "s#LUNA#$luna#; s#HYDROGEN#$hydrogen#"); timeout 20 antctl create person $n --lane $l --about "$b" --rules "$r" </dev/null >/dev/null 2>&1; done <<'P'
reviewer|claude-code/sonnet|Finds bugs and says how bad each one is.|Report at most three findings, worst first.
tester|LUNA|Writes small, clear tests.|Run the tests before you report.
writer|HYDROGEN|Writes short, plain docs.|Keep a page under 30 lines.
P
)
