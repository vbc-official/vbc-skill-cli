# Catalog Schema (`data/catalog.json`)

`data/catalog.json` is the single-file offline index for all 1,142 `vbc-official` AI Skills.

## Top-Level Fields

- `version` (string): Catalog schema version (`"1.0.0"`).
- `total` (number): Total indexed skills (`1142`).
- `generatedAt` (string): ISO date string (`"2026-12-18"`).
- `repository` (string): Canonical repository URL (`"https://github.com/vbc-official/vbc-skill-cli"`).
- `skills` (array): Array of skill objects.

## Skill Entry Fields

- `slug` (string): Unique repository slug on GitHub under `vbc-official`.
- `name` (string): Human-readable title.
- `type` (string): One of `"flagship"` (11), `"ai-suite"` (116), or `"standalone"` (1015).
- `lang` (string): `"vi"`, `"en"`, or `"bilingual"`.
- `category` (string): Domain or suite category.
- `description` (string): Plain-text summary sanitized of Unicode long dashes.
- `topics` (string[]): Searchable topic tags.
- `repo` (string): Full GitHub URL (`https://github.com/vbc-official/<slug>`).
