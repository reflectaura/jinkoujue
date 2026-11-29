#!/usr/bin/env node
/**
 * 换掉仓库里所有旧的 GitHub 用户名 / 组织名（默认 3604960352）。
 *
 *   node scripts/rename-owner.mjs --check           # 只统计，不改
 *   node scripts/rename-owner.mjs reflectaura       # 全部换成 reflectaura
 *   node scripts/rename-owner.mjs --from oldname --to newname
 *
 * 只改文本文件（md / yml / mjs / html / json），不动 .git。
 * 换完记得：1) 在 GitHub 改用户名或把仓库转给组织 2) 重新推一次 3) 重开 Pages。
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP_DIRS = new Set([".git", "node_modules", "coverage"]);
const EXTS = [".md", ".yml", ".yaml", ".mjs", ".html", ".json"];
const SELF = join(ROOT, "scripts", "rename-owner.mjs");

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

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
let from = "3604960352";
let to = null;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--from") { from = args[i + 1]; i += 1; continue; }
  if (args[i] === "--to") { to = args[i + 1]; i += 1; continue; }
  if (args[i].startsWith("--")) continue;
  if (!to) to = args[i];
}

if (!checkOnly && !to) {
  console.error("用法：node scripts/rename-owner.mjs <新用户名或组织名>");
  console.error("      node scripts/rename-owner.mjs --check");
  process.exitCode = 2;
  process.exit();
}
if (to && !/^[A-Za-z0-9-]{1,39}$/.test(to)) {
  console.error("名字不合法：" + to + "（只允许字母、数字、连字符，1–39 位）");
  process.exitCode = 2;
  process.exit();
}

const hits = walk(ROOT, [])
  .map((p) => ({ p, text: readFileSync(p, "utf8") }))
  .map((f) => ({ p: f.p, text: f.text, n: f.text.split(from).length - 1 }))
  .filter((f) => f.n > 0);

if (hits.length === 0) {
  console.log("没有找到 " + from + "，无需改动。");
  process.exitCode = 0;
  process.exit();
}

let total = 0;
for (const f of hits) {
  total += f.n;
  const rel = relative(ROOT, f.p);
  if (checkOnly) {
    console.log("  " + String(f.n).padStart(2) + " 处  " + rel);
    continue;
  }
  writeFileSync(f.p, f.text.split(from).join(to), "utf8");
  console.log("  已改 " + String(f.n).padStart(2) + " 处  " + rel);
}

if (checkOnly) {
  console.log("\n共 " + total + " 处 " + from + "，分布在 " + hits.length + " 个文件。");
  console.log("运行 node scripts/rename-owner.mjs <新名字> 一次替换。");
  process.exitCode = 1;
} else {
  console.log("\n共替换 " + total + " 处：" + from + " → " + to);
  console.log("下一步：");
  console.log("  1) GitHub 上改用户名 / 把仓库转给组织（必须在网页里做，没有 API）");
  console.log("  2) git remote set-url origin https://github.com/" + to + "/jinkoujue.git");
  console.log("  3) node scripts/publish-api.mjs --token ghp_xxx   # 重新推公开页与 Pages");
}