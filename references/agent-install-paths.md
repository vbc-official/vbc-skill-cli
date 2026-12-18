# Agent Skill Install Paths

When running `vbc-skill install <slug> [--target <dir>]`, the CLI clones `https://github.com/vbc-official/<slug>.git` into the target skills directory.

## Default Target Resolution

1. If `--target <dir>` (or `-Target <dir>`) is passed, install into `<dir>/<slug>`.
2. Otherwise, check the first existing directory or default to Antigravity:
   - Antigravity: `~/.agents/skills/<slug>`
   - Claude Code: `~/.claude/skills/<slug>`
   - Gemini CLI: `~/.gemini/skills/<slug>`
   - Codex CLI: `~/.codex/skills/<slug>`

## Shortcut Target Aliases

The CLI also accepts `--target antigravity`, `--target claude`, `--target gemini`, or `--target codex` as shorthand for the paths above.
