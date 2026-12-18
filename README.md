# VBC Skill CLI (`vbc-skill-cli`)

Unified, zero-dependency CLI and offline catalog search tool for all **1,169** `vbc-official` AI Skills (38 Flagship Suites, 116 AI Skill Suites, and 1,015 Standalone Skills).

Công cụ dòng lệnh (CLI) không phụ thuộc thư viện ngoài giúp tra cứu danh mục offline (`catalog.json`) và cài đặt nhanh toàn bộ **1.169** AI Skill của `vbc-official` cho Antigravity, Claude Code, Gemini CLI, Codex và Cursor.

---

## Features / Tính năng chính

- **Offline Catalog (`data/catalog.json`) / Danh mục offline:** Instant search across slug, name, description, category, and topics without network calls (Tìm kiếm tức thì theo từ khóa tiếng Anh và tiếng Việt có dấu).
- **Zero External Dependencies / Không cần cài thư viện ngoài:** Runs directly on Node.js (`scripts/vbc-skill.js`), Python 3.12 (`scripts/vbc_skill.py`), native TypeScript (`scripts/vbc_catalog.ts`), POSIX Bash (`scripts/vbc-skill.sh`), or Windows PowerShell (`scripts/Invoke-VbcSkill.ps1`).
- **One-Command Install / Cài đặt 1 lệnh:** Clones any `vbc-official/<slug>` skill repository directly into Antigravity (`~/.agents/skills`), Claude Code (`~/.claude/skills`), Gemini CLI (`~/.gemini/skills`), or Codex (`~/.codex/skills`).

## Quick Start / Hướng dẫn nhanh

```bash
# Show catalog statistics (1,169 total skills) / Thống kê danh mục
node scripts/vbc-skill.js stats

# Search skills by English or Vietnamese keyword / Tìm kiếm skill
node scripts/vbc-skill.js search "nd30"
node scripts/vbc-skill.js search "bảo hiểm"

# Inspect a specific skill / Xem chi tiết skill
node scripts/vbc-skill.js info vn-tmdt-compliance

# List skills by category or limit / Liệt kê theo danh mục
node scripts/vbc-skill.js list --limit 10

# Install a skill into Antigravity or a custom directory / Cài đặt skill
node scripts/vbc-skill.js install vn-tmdt-compliance --target ~/.agents/skills
```

Additional entrypoints / Các ngôn ngữ thực thi khác:

```bash
python scripts/vbc_skill.py stats
node scripts/vbc_catalog.ts --stats
bash scripts/vbc-skill.sh stats
pwsh -File scripts/Invoke-VbcSkill.ps1 stats
```

## Documentation / Tài liệu chi tiết

- [SKILL.md](./SKILL.md) - Bilingual EN/VI agent instructions and command reference
- [references/catalog-schema.md](./references/catalog-schema.md) - Structure of `data/catalog.json`
- [references/agent-install-paths.md](./references/agent-install-paths.md) - Supported agent skill directories
- [templates/install-preset.json](./templates/install-preset.json) - Starter preset for flagship suites

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
