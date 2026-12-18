#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface SkillEntry {
  slug: string;
  name: string;
  type: "flagship" | "ai-suite" | "standalone";
  lang: string;
  category: string;
  description: string;
  topics: string[];
  repo: string;
}

export interface SkillCatalog {
  version: string;
  total: number;
  generatedAt: string;
  repository: string;
  skills: SkillEntry[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_CATALOG_PATH = path.resolve(__dirname, "..", "data", "catalog.json");

export function loadCatalog(catalogPath: string = DEFAULT_CATALOG_PATH): SkillCatalog {
  const raw = fs.readFileSync(catalogPath, "utf8");
  return JSON.parse(raw) as SkillCatalog;
}

export function searchCatalog(catalog: SkillCatalog, keyword: string): SkillEntry[] {
  const q = keyword.toLowerCase().trim();
  if (!q) return [];
  return catalog.skills.filter((s) => {
    const text = [s.slug, s.name, s.description, s.category, ...s.topics].join(" ").toLowerCase();
    return text.includes(q);
  });
}

export function getSkillInfo(catalog: SkillCatalog, slug: string): SkillEntry | undefined {
  return catalog.skills.find((s) => s.slug === slug);
}

export function getCatalogStats(catalog: SkillCatalog): {
  total: number;
  byType: Record<string, number>;
  byLang: Record<string, number>;
} {
  const byType: Record<string, number> = {};
  const byLang: Record<string, number> = {};
  for (const s of catalog.skills) {
    byType[s.type] = (byType[s.type] ?? 0) + 1;
    byLang[s.lang] = (byLang[s.lang] ?? 0) + 1;
  }
  return { total: catalog.skills.length, byType, byLang };
}

function runCli(): void {
  const args = process.argv.slice(2);
  const catalog = loadCatalog();

  if (args.includes("--stats") || args[0] === "stats") {
    const stats = getCatalogStats(catalog);
    console.log(`VBC Skill Catalog v${catalog.version} (Total: ${stats.total})`);
    for (const [k, v] of Object.entries(stats.byType)) {
      console.log(`  type:${k} = ${v}`);
    }
    for (const [k, v] of Object.entries(stats.byLang)) {
      console.log(`  lang:${k} = ${v}`);
    }
    return;
  }

  const searchIdx = args.indexOf("--search");
  if (searchIdx !== -1 && args[searchIdx + 1]) {
    const kw = args[searchIdx + 1];
    const hits = searchCatalog(catalog, kw);
    console.log(`Found ${hits.length} skill(s) for "${kw}":`);
    for (const h of hits.slice(0, 20)) {
      console.log(`- ${h.slug} [${h.type}/${h.lang}]`);
    }
    return;
  }

  const infoIdx = args.indexOf("--info");
  if (infoIdx !== -1 && args[infoIdx + 1]) {
    const item = getSkillInfo(catalog, args[infoIdx + 1]);
    if (!item) {
      console.error(`Skill not found: ${args[infoIdx + 1]}`);
      process.exit(1);
    }
    console.log(JSON.stringify(item, null, 2));
    return;
  }

  console.log("Usage: node scripts/vbc_catalog.ts [--stats | --search <keyword> | --info <slug>]");
}

runCli();
