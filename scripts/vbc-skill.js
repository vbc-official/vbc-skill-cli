#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATALOG_PATH = path.resolve(__dirname, "..", "data", "catalog.json");

function loadCatalog() {
  const raw = fs.readFileSync(CATALOG_PATH, "utf8");
  return JSON.parse(raw);
}

function resolveTargetDir(targetArg) {
  const home = os.homedir();
  const aliases = {
    antigravity: path.join(home, ".agents", "skills"),
    claude: path.join(home, ".claude", "skills"),
    gemini: path.join(home, ".gemini", "skills"),
    codex: path.join(home, ".codex", "skills"),
  };
  if (!targetArg) {
    return aliases.antigravity;
  }
  const key = targetArg.toLowerCase();
  if (aliases[key]) {
    return aliases[key];
  }
  if (targetArg.startsWith("~/") || targetArg.startsWith("~\\")) {
    return path.join(home, targetArg.slice(2));
  }
  return path.resolve(targetArg);
}

function truncate(text, maxLen = 110) {
  if (!text) return "";
  return text.length > maxLen ? `${text.slice(0, maxLen - 3)}...` : text;
}

function cmdStats(catalog) {
  const skills = catalog.skills || [];
  const byType = {};
  const byLang = {};
  const byCat = {};
  for (const s of skills) {
    byType[s.type] = (byType[s.type] || 0) + 1;
    byLang[s.lang] = (byLang[s.lang] || 0) + 1;
    byCat[s.category] = (byCat[s.category] || 0) + 1;
  }

  console.log(`VBC Skill Catalog v${catalog.version} (Total: ${skills.length})`);
  console.log("\nBy Type:");
  for (const [k, v] of Object.entries(byType).sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${k}: ${v}`);
  }
  console.log("\nBy Language:");
  for (const [k, v] of Object.entries(byLang).sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${k}: ${v}`);
  }
  console.log("\nTop Categories:");
  for (const [k, v] of Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 12)) {
    console.log(`  - ${k}: ${v}`);
  }
}

function cmdSearch(catalog, keyword) {
  if (!keyword) {
    console.error("Usage: vbc-skill search <keyword>");
    process.exit(1);
  }
  const q = keyword.toLowerCase();
  const matches = catalog.skills.filter((s) => {
    const haystack = [
      s.slug,
      s.name,
      s.description,
      s.category,
      ...(s.topics || []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  console.log(`Found ${matches.length} skill(s) matching "${keyword}":`);
  for (const s of matches.slice(0, 25)) {
    console.log(`- ${s.slug} [${s.type}/${s.lang}] (${s.category})`);
    console.log(`  ${truncate(s.description)}`);
  }
  if (matches.length > 25) {
    console.log(`... and ${matches.length - 25} more.`);
  }
}

function cmdInfo(catalog, slug) {
  if (!slug) {
    console.error("Usage: vbc-skill info <slug>");
    process.exit(1);
  }
  const skill = catalog.skills.find((s) => s.slug === slug);
  if (!skill) {
    console.error(`Skill not found: ${slug}`);
    process.exit(1);
  }
  console.log(`Slug:        ${skill.slug}`);
  console.log(`Name:        ${skill.name}`);
  console.log(`Type:        ${skill.type}`);
  console.log(`Language:    ${skill.lang}`);
  console.log(`Category:    ${skill.category}`);
  console.log(`Repository:  ${skill.repo}`);
  console.log(`Clone:       git clone ${skill.repo}.git`);
  console.log(`Topics:      ${(skill.topics || []).join(", ")}`);
  console.log(`Description: ${skill.description}`);
}

function cmdList(catalog, args) {
  let category = "";
  let limit = 20;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--category" && args[i + 1]) {
      category = args[i + 1].toLowerCase();
      i += 1;
    } else if (args[i] === "--limit" && args[i + 1]) {
      limit = Number.parseInt(args[i + 1], 10);
      if (Number.isNaN(limit) || limit < 0) limit = 20;
      i += 1;
    }
  }
  let items = catalog.skills;
  if (category) {
    items = items.filter((s) => (s.category || "").toLowerCase().includes(category));
  }
  const shown = limit === 0 ? items : items.slice(0, limit);
  console.log(`Showing ${shown.length} of ${items.length} skill(s):`);
  for (const s of shown) {
    console.log(`- ${s.slug} [${s.type}/${s.lang}] - ${s.category}`);
  }
}

function cmdInstall(catalog, args) {
  const slug = args[0];
  if (!slug || slug.startsWith("--")) {
    console.error("Usage: vbc-skill install <slug> [--target <dir>]");
    process.exit(1);
  }
  const skill = catalog.skills.find((s) => s.slug === slug);
  if (!skill) {
    console.error(`Skill not found in catalog: ${slug}`);
    process.exit(1);
  }
  let targetArg = "";
  for (let i = 1; i < args.length; i += 1) {
    if (args[i] === "--target" && args[i + 1]) {
      targetArg = args[i + 1];
      i += 1;
    }
  }
  const targetRoot = resolveTargetDir(targetArg);
  const destDir = path.join(targetRoot, slug);
  if (fs.existsSync(destDir)) {
    console.error(`Target directory already exists: ${destDir}`);
    process.exit(1);
  }
  fs.mkdirSync(targetRoot, { recursive: true });
  const repoUrl = `${skill.repo}.git`;
  console.log(`Cloning ${repoUrl} -> ${destDir}`);
  execFileSync("git", ["clone", "--depth", "1", repoUrl, destDir], {
    stdio: "inherit",
  });
}

function printHelp() {
  console.log(`vbc-skill - VBC Official AI Skills CLI (1,142 skills)

Usage:
  vbc-skill search <keyword>
  vbc-skill info <slug>
  vbc-skill install <slug> [--target <dir|antigravity|claude|gemini|codex>]
  vbc-skill list [--category <cat>] [--limit <n>]
  vbc-skill stats`);
}

function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === "--help" || cmd === "-h" || cmd === "help") {
    printHelp();
    return;
  }
  const catalog = loadCatalog();
  switch (cmd) {
    case "stats":
      cmdStats(catalog);
      break;
    case "search":
      cmdSearch(catalog, args.slice(1).join(" "));
      break;
    case "info":
      cmdInfo(catalog, args[1]);
      break;
    case "list":
      cmdList(catalog, args.slice(1));
      break;
    case "install":
      cmdInstall(catalog, args.slice(1));
      break;
    default:
      console.error(`Unknown command: ${cmd}`);
      printHelp();
      process.exit(1);
  }
}

main();
