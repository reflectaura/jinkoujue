#!/usr/bin/env node
/**
 * 一键自检：不依赖任何外部服务，逐项验证起课与天文计算是否正常。
 *
 *   node scripts/selfcheck.mjs
 *
 * 退出码 0 表示全部通过；非 0 时打印失败项，可直接用于 CI 或部署后验收。
 */
import { castChart } from "../src/core/chart.mjs";
import { formatText } from "../src/core/format.mjs";
import { solveTerm } from "../src/astro/terms.mjs";
import { sunApparent, equationOfTime } from "../src/astro/sun.mjs";
import { jdFromMs } from "../src/astro/julian.mjs";
import { dayPillarOfDate } from "../src/core/ganzhi.mjs";
import { BRAND } from "../src/core/branding.mjs";
import { shareCardOps, SHARE_WIDTH, SHARE_HEIGHT } from "../web/share.js";

const bj = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h - 8, mi);
const results = [];
let failed = 0;

function check(name, fn) {
  try {
    const detail = fn();
    results.push({ ok: true, name, detail: detail ?? "" });
  } catch (err) {
    failed += 1;
    results.push({ ok: false, name, detail: err.message });
  }
}

function eq(actual, expected, label) {
  if (String(actual) !== String(expected)) {
    throw new Error((label ? label + "：" : "") + "期望 " + expected + "，实际 " + actual);
  }
  return String(actual);
}

function near(actual, expected, tolerance, label) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(label + "：期望 " + expected + "±" + tolerance + "，实际 " + actual);
  }
  return actual.toFixed(2);
}

// ── 运行环境 ────────────────────────────────────────────────
check("运行环境", () => {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 18) throw new Error("需要 Node.js >= 18，当前 " + process.versions.node);
  return "Node " + process.versions.node;
});

// ── 日柱锚点 ────────────────────────────────────────────────
check("日柱锚点", () => {
  eq(dayPillarOfDate(1900, 1, 1).name, "甲戌", "1900-01-01");
  eq(dayPillarOfDate(1949, 10, 1).name, "甲子", "1949-10-01");
  eq(dayPillarOfDate(2003, 12, 30).name, "丁丑", "2003-12-30");
  return "甲戌 / 甲子 / 丁丑";
});

// ── 天文：节气时刻 ──────────────────────────────────────────
check("2024 立春", () => {
  const at = solveTerm(315, bj(2024, 2, 4, 12, 0));
  return near((at - bj(2024, 2, 4, 16, 26, 53)) / 1000, 0, 120, "相对年历偏差(秒)") + " 秒";
});

check("2024 冬至", () => {
  const at = solveTerm(270, bj(2024, 12, 21, 12, 0));
  return near((at - bj(2024, 12, 21, 17, 20, 20)) / 1000, 0, 120, "相对年历偏差(秒)") + " 秒";
});

check("春分瞬时黄经", () => {
  const at = solveTerm(0, bj(2024, 3, 20, 12, 0));
  const lon = sunApparent(jdFromMs(at)).longitude;
  return near(Math.min(lon, 360 - lon), 0, 0.02, "黄经残差") + "°";
});

check("均时差", () => {
  const v = equationOfTime(jdFromMs(bj(2024, 11, 3, 12, 0)));
  return near(v, 16.46, 0.2, "EoT") + " 分";
});

// ── 课例 ────────────────────────────────────────────────────
check("课例 2003-12-30 11:20 地分酉", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  eq([c.pillars.year, c.pillars.month, c.pillars.day, c.pillars.hour].map((p) => p.name).join(" "), "癸未 甲子 丁丑 丙午", "四柱");
  eq(c.four.renYuan.gan, "己", "人元");
  eq(c.four.guiShen.ganZhi, "己酉", "贵神");
  eq(c.four.jiangShen.ganZhi, "甲辰", "将神");
  eq(c.four.diFen.zhi, "酉", "地分");
  return "己 / 太阴己酉 / 天罡甲辰 / 酉";
});

check("口诀 月将加时", () => {
  const a = castChart({ at: "2024-06-01 16:00", difeng: "戌", monthGeneral: "戌" });
  eq(a.four.jiangShen.zhi, "子", "月将戌加申时地分戌");
  const b = castChart({ at: "2024-06-01 10:00", difeng: "子", monthGeneral: "酉" });
  eq(b.four.jiangShen.zhi, "辰", "月将酉加巳时地分子");
  return "子 / 辰";
});

check("真太阳时与子初换日", () => {
  const c = castChart({ at: "2024-06-01 14:30", longitude: 116.4, difeng: "午" });
  if (!c.time.meanSolar.text.startsWith("2024-06-01 14:15")) throw new Error("平太阳时 " + c.time.meanSolar.text);
  const a = castChart({ at: "2003-12-30 22:30", difeng: "子" });
  const b = castChart({ at: "2003-12-30 23:30", difeng: "子" });
  eq(a.pillars.day.name, "丁丑", "22:30 日柱");
  eq(b.pillars.day.name, "戊寅", "23:30 日柱");
  return "14:15 / 丁丑→戊寅";
});

check("课盘文本输出", () => {
  const text = formatText(castChart({ at: "2003-12-30 11:20", difeng: "酉" }));
  for (const key of ["人元", "贵神", "将神", "地分", "仅供", "旬"]) {
    if (!text.includes(key)) throw new Error("缺少「" + key + "」");
  }
  return text.split("\n").length + " 行";
})

check("线上平台署名", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  if (!formatText(c).includes(BRAND.display)) throw new Error("课盘文本缺少 " + BRAND.display);
  if (!c.branding || c.branding.url !== BRAND.url) throw new Error("chart.branding 缺失");
  if (formatText(c, { branding: false }).includes(BRAND.display)) throw new Error("branding:false 未生效");
  return BRAND.display + "（可关闭）";
});

check("分享图版式", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  const ops = shareCardOps(c);
  const texts = ops.filter((op) => op.type === "text").map((op) => op.text);
  for (const key of ["大六壬金口诀", "年", "月", "日", "时", "人元", "贵神", "将神", "地分"]) {
    if (!texts.includes(key)) throw new Error("缺少「" + key + "」");
  }
  if (!texts.some((v) => v.includes(BRAND.display))) throw new Error("缺少署名");
  for (const op of ops) {
    const pts = op.type === "rect" ? [op.x, op.y, op.x + op.w, op.y + op.h] : op.type === "line" ? [op.x1, op.y1, op.x2, op.y2] : [op.x, op.y];
    for (let i = 0; i < pts.length; i += 2) {
      if (pts[i] < 0 || pts[i] > SHARE_WIDTH || pts[i + 1] < 0 || pts[i + 1] > SHARE_HEIGHT) throw new Error("绘制指令越界");
    }
  }
  return ops.length + " 条指令 / " + SHARE_WIDTH + "×" + SHARE_HEIGHT;
});
async function checkServer() {
  const { spawn } = await import("node:child_process");
  const { createServer } = await import("node:net");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const root = dirname(dirname(fileURLToPath(import.meta.url)));
  const port = await new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const picked = probe.address().port;
      probe.close(() => resolve(picked));
    });
  });
  const child = spawn(process.execPath, [join(root, "serve.mjs"), String(port)], { cwd: root });
  let output = "";
  child.stdout.on("data", (d) => { output += d; });
  child.stderr.on("data", (d) => { output += d; });
  try {
    const deadline = Date.now() + 8000;
    while (!output.includes("http://") && Date.now() < deadline) await new Promise((r) => setTimeout(r, 100));
    if (!output.includes("http://")) throw new Error("服务未启动：" + output.trim());
    const base = "http://127.0.0.1:" + port;
    const health = await fetch(base + "/api/health").then((r) => r.json());
    if (!health.ok) throw new Error("/api/health 异常");
    const page = await fetch(base + "/").then((r) => r.text());
    if (!page.includes("金口诀")) throw new Error("首页内容异常");
    const chart = await fetch(base + "/api/chart?at=2024-06-01%2014:30&difeng=午").then((r) => r.json());
    if (!chart.ok) throw new Error("/api/chart 异常：" + JSON.stringify(chart).slice(0, 80));
    return "端口 " + port + " · 首页与接口正常（v" + health.version + "）";
  } finally {
    child.kill();
  }
}

try {
  results.push({ ok: true, name: "本地服务启停", detail: await checkServer() });
} catch (err) {
  failed += 1;
  results.push({ ok: false, name: "本地服务启停", detail: err.message });
}

// ── 报告 ────────────────────────────────────────────────────
const pad = (s, n) => {
  let w = 0;
  for (const ch of s) w += /[\u4e00-\u9fff]/.test(ch) ? 2 : 1;
  return s + " ".repeat(Math.max(0, n - w));
};

console.log("大六壬金口诀 · 自检\n");
for (const r of results) {
  console.log((r.ok ? "  ✔ " : "  ✘ ") + pad(r.name, 34) + r.detail);
}
console.log("");
if (failed === 0) {
  console.log("全部 " + results.length + " 项通过，可以正常使用。");
  process.exitCode = 0;
} else {
  console.log(failed + " / " + results.length + " 项失败，请检查 Node 版本或源码是否完整。");
  process.exitCode = 1;
}
