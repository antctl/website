# Works with

antctl runs coding agents that have a command line. Four are built in. For nine more there is a ready adapter, and any other tool can be added.

## Built in

- Antigravity CLI
- Claude Code
- Codex
- OpenCode

Install one and log in to it. `antctl doctor --verbose` then says which models are ready.

## Ready adapters

These are filled in from each tool's official docs. **We haven't run these tools ourselves**, so check yours before you give it work.

| Tool | Create it | Made for version | From |
|---|---|---|---|
| GitHub Copilot CLI | `antctl create tool copilot` | 1.0.129 | [its docs](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference), read 2026-12-29 |
| Factory Droid | `antctl create tool droid` | 1.42.0 | [its docs](https://docs.factory.ai/droid-exec/overview), read 2026-12-29 |
| Kimi Code | `antctl create tool kimi` | 2.11.1 | [its docs](https://moonshotai.github.io/kimi-code/en/reference/kimi-command), read 2026-12-29 |
| Pi | `antctl create tool pi` | 1.12.0 | [its docs](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/cli.md), read 2026-12-29 |
| Mistral Vibe | `antctl create tool vibe` | 3.2.9 | [its docs](https://docs.mistral.ai/vibe/code/cli/work-with-cli), read 2026-12-29 |
| Qwen Code | `antctl create tool qwen-code` | 0.33.1 | [its docs](https://qwenlm.github.io/qwen-code-docs/en/users/features/headless), read 2026-12-29 |
| Grok Build | `antctl create tool grok-build` | 1.0.121 | [its docs](https://docs.x.ai/build/cli/headless-scripting), read 2026-12-29 |
| Goose | `antctl create tool goose` | 1.64.0 | [its docs](https://goose-docs.ai/docs/guides/goose-cli-commands), read 2026-12-29 |
| Gemini CLI | `antctl create tool gemini-cli` | 0.74.1 | [its docs](https://geminicli.com/docs/cli/headless/), read 2026-12-29 |

Two commands make one yours, here for GitHub Copilot CLI:

```sh
antctl create tool copilot
antctl check --tool copilot
```

The first writes the adapter to your own antctl folder. The second runs the tool step by step and says what works and what to fix. If something doesn't fit your version, you or your agent can change it: it is one small file.

Did it work, or did you have to fix it? [Tell us, or send us the fix](https://github.com/antctl/antctl/issues/new?template=adapter.yml), so the next person has it easier.

Whether your plan may be used through another program is up to each tool's terms.

## Known, without a ready adapter

The docs of these tools leave out something antctl needs. `antctl create tool <name>` gives you an adapter to fill in.

| Tool | Name | What is missing |
|---|---|---|
| [Kiro CLI](https://kiro.dev/docs/cli/headless/) | `kiro-cli` | its docs don't say how a run that went well tells its session id, which --resume-id needs |
| [Cline CLI](https://docs.cline.bot/cline-cli/cli-reference) | `cline` | its docs don't say whether its last line, run_result, holds the session id, which --id needs |
| [Auggie CLI](https://docs.augmentcode.com/cli/reference) | `auggie` | its docs don't say how a run tells its session id, and what --print does with a tool that needs approval |
| [Crush](https://github.com/charmbracelet/crush/blob/main/internal/cmd/run.go) | `crush` | its docs don't say how a run tells its session id, which --session needs |
| [Amp](https://ampcode.com/docs/cli/execute-mode) | `amp` | its docs name no "don't ask" flag, only your own setting amp.dangerouslyAllowAll |

## Any other tool

A tool works with antctl when its command line takes a prompt, does the work and ends. [Add your own agent tool](https://antctl.com/docs/guides/add-your-own-agent-tool.md) goes from nothing to a flow, and an agent can follow it for you.

---

This page: https://antctl.com/works-with/
