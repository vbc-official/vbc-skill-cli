---
name: vbc-skill-cli
description: >-
  Search, inspect, list, and install any of the 1,142+ vbc-official AI Skills
  from an offline catalog using zero-dependency CLI runners in Node.js, Python,
  TypeScript, Bash, and PowerShell. Use when discovering VBC skills by keyword,
  checking skill repository metadata, viewing catalog stats, or cloning a skill
  into Antigravity, Claude Code, Gemini CLI, or Codex skills directories.
---

# VBC Skill CLI (v1.0.0)

Unified zero-dependency CLI and catalog search tool for all 1,142 `vbc-official` AI Skills.

## Commands

- `search <keyword>`: Search across `slug`, `name`, `description`, `category`, and `topics`.
- `info <slug>`: Print repository URL, `git clone` command, type, language, category, and description.
- `install <slug> [--target <dir>]`: Clone `https://github.com/vbc-official/<slug>.git` into the target skills directory (default: `~/.agents/skills`, or alias `antigravity`, `claude`, `gemini`, `codex`).
- `list [--category <cat>] [--limit <n>]`: List skills filtered by category substring and optional limit.
- `stats`: Print counts grouped by type (`flagship`, `ai-suite`, `standalone`), language, and top categories, totaling 1,142.

## Runners

- Node.js: `node scripts/vbc-skill.js <command>`
- Python 3.12: `python scripts/vbc_skill.py <command>`
- TypeScript (Node 26+): `node scripts/vbc_catalog.ts --stats` (also supports `--search <kw>`, `--info <slug>`)
- Bash: `bash scripts/vbc-skill.sh <command>`
- PowerShell: `pwsh -File scripts/Invoke-VbcSkill.ps1 <command>`

## References

- [references/catalog-schema.md](./references/catalog-schema.md)
- [references/agent-install-paths.md](./references/agent-install-paths.md)
- [templates/install-preset.json](./templates/install-preset.json)
