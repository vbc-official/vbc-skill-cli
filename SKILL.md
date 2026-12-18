---
name: vbc-skill-cli
description: >-
  Use when searching, inspecting, or installing any of the 1,168+ vbc-official AI Skill repositories
  using the zero-dependency offline catalog CLI. | Kích hoạt khi tìm kiếm, tra cứu thông số hoặc
  cài đặt nhanh 1.168+ kho AI Skill của vbc-official vào Antigravity, Claude Code, Gemini CLI, Codex.
---

# VBC Skill CLI (`vbc-skill-cli`)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.

## 1. When to Use / Khi nào kích hoạt

- Searching for a Vietnamese enterprise, tax, payroll, e-commerce, or universal engineering skill across the `vbc-official` catalog of 1,168+ repositories.
- Cần tra cứu nhanh thông tin, URL repository, danh mục hoặc câu lệnh `git clone` cho bất kỳ skill nào trong hệ sinh thái VBC.
- Installing one or more `vbc-official` skills directly into Antigravity (`~/.agents/skills`), Claude Code (`~/.claude/skills`), Gemini CLI (`~/.gemini/skills`), or Codex (`~/.codex/skills`).

## 2. Core Commands / Lệnh cốt lõi

- `node scripts/vbc-skill.js stats` (or `python scripts/vbc_skill.py stats`) - Summarize total skills (`1,168`), types, and languages.
- `node scripts/vbc-skill.js search "<keyword>"` - Search across slug, title, bilingual description, category, and topics.
- `node scripts/vbc-skill.js info <slug>` - Show repository URL, category, description, and install command.
- `node scripts/vbc-skill.js list [--category <cat>] [--limit <n>]` - Browse skills by category.
- `node scripts/vbc-skill.js install <slug> [--target <dir>]` - Clone `https://github.com/vbc-official/<slug>.git` locally.

## 3. References & Data / Tài liệu & Dữ liệu

- Offline catalog: `data/catalog.json` (1,168 indexed skills: 37 Flagship Suites, 116 `ai-*` Suites, 1,015 Standalone Skills).
- Schema & install paths: `references/catalog-schema.md`, `references/agent-install-paths.md`.
- Preset bundle: `templates/install-preset.json`.
