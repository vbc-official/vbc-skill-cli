# VBC Skill CLI (`vbc-skill-cli`)

Unified, zero-dependency CLI and offline catalog search tool for all **1,142** `vbc-official` AI Skills (11 Flagship Suites, 116 AI Skill Suites, and 1,015 Standalone Skills).

## Features

- **Offline Catalog (`data/catalog.json`)**: Instant search across slug, name, description, category, and topics without network calls.
- **Zero External Dependencies**: Runs directly on Node.js (`scripts/vbc-skill.js`), Python 3.12 (`scripts/vbc_skill.py`), native TypeScript (`scripts/vbc_catalog.ts`), POSIX Bash (`scripts/vbc-skill.sh`), or Windows PowerShell (`scripts/Invoke-VbcSkill.ps1`).
- **One-Command Install**: Clones any `vbc-official/<slug>` skill repository directly into Antigravity (`~/.agents/skills`), Claude Code (`~/.claude/skills`), Gemini CLI (`~/.gemini/skills`), or Codex (`~/.codex/skills`).

## Quick Start

```bash
# Show catalog statistics (1,142 total skills)
node scripts/vbc-skill.js stats

# Search skills by keyword
node scripts/vbc-skill.js search "nd30"

# Inspect a specific skill
node scripts/vbc-skill.js info vn-tmdt-compliance

# List skills by category or limit
node scripts/vbc-skill.js list --limit 10

# Install a skill into Antigravity or a custom directory
node scripts/vbc-skill.js install vn-tmdt-compliance --target ~/.agents/skills
```

You can also run the Python, TypeScript, Bash, or PowerShell entrypoints:

```bash
python scripts/vbc_skill.py stats
node scripts/vbc_catalog.ts --stats
bash scripts/vbc-skill.sh stats
pwsh -File scripts/Invoke-VbcSkill.ps1 stats
```

## Documentation

- [SKILL.md](./SKILL.md) - Agent skill instructions and command reference
- [references/catalog-schema.md](./references/catalog-schema.md) - Structure of `data/catalog.json`
- [references/agent-install-paths.md](./references/agent-install-paths.md) - Supported agent skill directories
- [templates/install-preset.json](./templates/install-preset.json) - Starter preset for flagship suites

## License

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
