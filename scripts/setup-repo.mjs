#!/usr/bin/env node
/**
 * 把仓库里的占位符 YOUR_GITHUB_NAME 换成你的 GitHub 用户名（或组织名）。
 *
 *   node scripts/setup-repo.mjs yourname
 *   node scripts/setup-repo.mjs --check        # 只检查还剩几处未填
 *
 * 只改文档与 .github 里的链接；线上平台网址在 src/core/branding.mjs。
 * 用户名要求：字母、数字、连字符，1–39 位。
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PLACEHOLDER = "YOUR_GITHUB_NAME";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set([".git", "node_modules", "coverage"]);
const EXTS = [".md", ".yml", ".yaml", ".mjs", ".html", ".json"];
const SELF = join(ROOT, "scripts", "setup-repo.mjs");

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(p, out);
      continue;
    }
    if (p === SELF) continue;
    if (EXTS.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}

function count(text) {
  return text.split(PLACEHOLDER).length - 1;
}

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const name = args.find((a) => !a.startsWith("--"));

if (!checkOnly && !name) {
  console.error("用法：node scripts/setup-repo.mjs <你的GitHub用户名>");
  console.error("      node scripts/setup-repo.mjs --check");
  process.exitCode = 2;
  process.exit();
}
if (name && !/^[A-Za-z0-9-]{1,39}$/.test(name)) {
  console.error("用户名不合法：" + name + "（只允许字母、数字、连字符，1–39 位）");
  process.exitCode = 2;
  process.exit();
}

const files = walk(ROOT, []).filter((p) => {
  try { return count(readFileSync(p, "utf8")) > 0; } catch { return false; }
});

if (files.length === 0) {
  console.log("没有需要替换的占位符（已填过，或改成了别的写法）。");
  process.exitCode = 0;
  process.exit();
}

let total = 0;
for (const p of files) {
  const text = readFileSync(p, "utf8");
  const n = count(text);
  total += n;
  const rel = relative(ROOT, p);
  if (checkOnly) {
    console.log("  待填 " + String(n).padStart(2) + " 处  " + rel);
    continue;
  }
  writeFileSync(p, text.split(PLACEHOLDER).join(name), "utf8");
  console.log("  已改 " + String(n).padStart(2) + " 处  " + rel);
}

if (checkOnly) {
  console.log("\n共 " + total + " 处占位符待填。运行 node scripts/setup-repo.mjs <用户名> 一次替换。");
  process.exitCode = 1;
} else {
  console.log("\n共替换 " + total + " 处 → " + name + "。");
  console.log("下一步：");
  console.log("  git remote add origin https://github.com/" + name + "/jinkoujue.git");
  console.log("  git branch -M main");
  console.log("  git push -u origin main");
}
