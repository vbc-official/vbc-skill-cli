#!/usr/bin/env python3
"""Zero-dependency Python CLI for the vbc-official AI Skills catalog."""

import argparse
import json
import os
import subprocess
import sys
from collections import Counter
from pathlib import Path

CATALOG_PATH = Path(__file__).resolve().parent.parent / "data" / "catalog.json"


def load_catalog() -> dict:
    with CATALOG_PATH.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def resolve_target_dir(target_arg: str | None) -> Path:
    home = Path.home()
    aliases = {
        "antigravity": home / ".agents" / "skills",
        "claude": home / ".claude" / "skills",
        "gemini": home / ".gemini" / "skills",
        "codex": home / ".codex" / "skills",
    }
    if not target_arg:
        return aliases["antigravity"]
    lower = target_arg.lower()
    if lower in aliases:
        return aliases[lower]
    return Path(os.path.expanduser(target_arg)).resolve()


def truncate(text: str, max_len: int = 110) -> str:
    if not text:
        return ""
    return f"{text[:max_len - 3]}..." if len(text) > max_len else text


def cmd_stats(catalog: dict) -> int:
    skills = catalog.get("skills", [])
    by_type = Counter(s.get("type", "unknown") for s in skills)
    by_lang = Counter(s.get("lang", "unknown") for s in skills)
    by_cat = Counter(s.get("category", "General") for s in skills)

    print(f"VBC Skill Catalog v{catalog.get('version', '1.0.0')} (Total: {len(skills)})")
    print("\nBy Type:")
    for k, v in by_type.most_common():
        print(f"  - {k}: {v}")
    print("\nBy Language:")
    for k, v in by_lang.most_common():
        print(f"  - {k}: {v}")
    print("\nTop Categories:")
    for k, v in by_cat.most_common(12):
        print(f"  - {k}: {v}")
    return 0


def cmd_search(catalog: dict, keyword: str) -> int:
    q = keyword.lower().strip()
    if not q:
        print("Usage: vbc_skill.py search <keyword>", file=sys.stderr)
        return 1
    matches = []
    for s in catalog.get("skills", []):
        haystack = " ".join([
            s.get("slug", ""),
            s.get("name", ""),
            s.get("description", ""),
            s.get("category", ""),
            " ".join(s.get("topics", [])),
        ]).lower()
        if q in haystack:
            matches.append(s)

    print(f'Found {len(matches)} skill(s) matching "{keyword}":')
    for s in matches[:25]:
        print(f"- {s['slug']} [{s['type']}/{s['lang']}] ({s['category']})")
        print(f"  {truncate(s.get('description', ''))}")
    if len(matches) > 25:
        print(f"... and {len(matches) - 25} more.")
    return 0


def cmd_info(catalog: dict, slug: str) -> int:
    skill = next((s for s in catalog.get("skills", []) if s.get("slug") == slug), None)
    if not skill:
        print(f"Skill not found: {slug}", file=sys.stderr)
        return 1
    print(f"Slug:        {skill['slug']}")
    print(f"Name:        {skill['name']}")
    print(f"Type:        {skill['type']}")
    print(f"Language:    {skill['lang']}")
    print(f"Category:    {skill['category']}")
    print(f"Repository:  {skill['repo']}")
    print(f"Clone:       git clone {skill['repo']}.git")
    print(f"Topics:      {', '.join(skill.get('topics', []))}")
    print(f"Description: {skill['description']}")
    return 0


def cmd_list(catalog: dict, category: str | None, limit: int) -> int:
    items = catalog.get("skills", [])
    if category:
        cat_q = category.lower()
        items = [s for s in items if cat_q in s.get("category", "").lower()]
    shown = items if limit == 0 else items[:limit]
    print(f"Showing {len(shown)} of {len(items)} skill(s):")
    for s in shown:
        print(f"- {s['slug']} [{s['type']}/{s['lang']}] - {s['category']}")
    return 0


def cmd_install(catalog: dict, slug: str, target: str | None) -> int:
    skill = next((s for s in catalog.get("skills", []) if s.get("slug") == slug), None)
    if not skill:
        print(f"Skill not found in catalog: {slug}", file=sys.stderr)
        return 1
    target_root = resolve_target_dir(target)
    dest_dir = target_root / slug
    if dest_dir.exists():
        print(f"Target directory already exists: {dest_dir}", file=sys.stderr)
        return 1
    target_root.mkdir(parents=True, exist_ok=True)
    repo_url = f"{skill['repo']}.git"
    print(f"Cloning {repo_url} -> {dest_dir}")
    proc = subprocess.run(["git", "clone", "--depth", "1", repo_url, str(dest_dir)], check=False)
    return proc.returncode


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="vbc-skill", description="VBC Official AI Skills CLI")
    sub = parser.add_subparsers(dest="command")

    sub.add_parser("stats", help="Show catalog statistics")

    p_search = sub.add_parser("search", help="Search skills by keyword")
    p_search.add_argument("keyword", nargs="+", help="Keyword to search")

    p_info = sub.add_parser("info", help="Show skill details")
    p_info.add_argument("slug", help="Skill slug")

    p_list = sub.add_parser("list", help="List skills")
    p_list.add_argument("--category", default=None, help="Filter by category substring")
    p_list.add_argument("--limit", type=int, default=20, help="Max results (0 for all)")

    p_install = sub.add_parser("install", help="Clone skill into agent skills directory")
    p_install.add_argument("slug", help="Skill slug")
    p_install.add_argument("--target", default=None, help="Target directory or alias (antigravity/claude/gemini/codex)")

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    if not args.command:
        parser.print_help()
        return 0

    catalog = load_catalog()
    if args.command == "stats":
        return cmd_stats(catalog)
    if args.command == "search":
        return cmd_search(catalog, " ".join(args.keyword))
    if args.command == "info":
        return cmd_info(catalog, args.slug)
    if args.command == "list":
        return cmd_list(catalog, args.category, args.limit)
    if args.command == "install":
        return cmd_install(catalog, args.slug, args.target)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
