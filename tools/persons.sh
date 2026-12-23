( . /c/demo/env.sh
while IFS='|' read n l b r; do timeout 20 antctl create person $n --lane $l --about "$b" --rules "$r" </dev/null >/dev/null 2>&1; done <<'P'
reviewer|claude-code/sonnet|Finds bugs and says how bad each one is.|Report at most three findings, worst first.
tester|codex/gpt-6-luna|Writes small, clear tests.|Run the tests before you report.
writer|antigravity/gemini-4-hydrogen|Writes short, plain docs.|Keep a page under 30 lines.
P
)
