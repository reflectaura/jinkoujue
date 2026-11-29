/**
 * 分享图：把课盘渲染成 1080×1440 的竖版图，方便发朋友圈 / 抖音 / 小红书。
 *
 * 分两层：
 *   shareCardOps(chart)     纯函数，只产出「画什么」的指令数组 —— 可在 Node 里断言，不需要 canvas
 *   renderShareCard(ctx, ops) / downloadShareCard(chart)   浏览器里把指令画到 canvas 并触发下载
 */
import { BRAND } from "../src/core/branding.mjs";
import { ZHI } from "../src/core/constants.mjs";

export const SHARE_WIDTH = 1080;
export const SHARE_HEIGHT = 1440;

const INK = "#2b2620";
const MUTED = "#7a6f60";
const LINE = "#dfd5c4";
const PAPER = "#fffdf8";
const BG = "#f6f2e9";
const ACCENT = "#8c2f1f";
const WX_COLOR = { 木: "#2f7a4d", 火: "#c0392b", 土: "#8a6d3b", 金: "#6f6f80", 水: "#1f4e79" };
const FONT = '"Noto Serif SC", "Songti SC", "Source Han Serif SC", "SimSun", serif';

function text(value, x, y, size, color, extra) {
  return Object.assign({ type: "text", text: value, x: x, y: y, size: size, color: color || INK, align: "center", weight: 400 }, extra || {});
}
function line(x1, y1, x2, y2) {
  return { type: "line", x1: x1, y1: y1, x2: x2, y2: y2, color: LINE, width: 1 };
}
function rect(x, y, w, h, fill, stroke) {
  return { type: "rect", x: x, y: y, w: w, h: h, fill: fill, stroke: stroke || null };
}

/* 按显示宽度折行：汉字算 1 个字宽，数字/字母算 0.55 个字宽 */
export function wrapByWidth(value, size, maxWidth) {
  const chars = Array.from(String(value));
  const out = [];
  let row = "";
  let used = 0;
  for (const ch of chars) {
    const wgt = /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1 : 0.55;
    if (used + wgt > maxWidth / size && row) {
      out.push(row);
      row = "";
      used = 0;
    }
    row += ch;
    used += wgt;
  }
  if (row) out.push(row);
  return out;
}

export function shareCardOps(chart) {
  const o = [];
  const W = SHARE_WIDTH;
  const H = SHARE_HEIGHT;
  const cx = W / 2;

  o.push(rect(0, 0, W, H, BG));
  o.push(rect(48, 48, W - 96, H - 96, PAPER, LINE));

  o.push(text("大六壬金口诀", cx, 158, 66, INK, { weight: 600, spacing: 8 }));
  o.push(text("起 课 盘", cx, 226, 26, MUTED, { spacing: 12 }));

  const clock = chart && chart.time && chart.time.clock ? chart.time.clock.text : "";
  o.push(text(clock + "（" + ((chart && chart.time && chart.time.timeStandard) || "北京时间") + "）", cx, 286, 24, MUTED));

  o.push(line(140, 322, W - 140, 322));

  /* 四柱 */
  o.push(text("四 柱", cx, 372, 22, MUTED, { spacing: 8 }));
  const pillars = chart.pillars;
  const labels = [["年", pillars.year], ["月", pillars.month], ["日", pillars.day], ["时", pillars.hour]];
  labels.forEach((pair, i) => {
    const x = 210 + i * 220;
    o.push(text(pair[0], x, 430, 20, MUTED, { spacing: 4 }));
    o.push(text(pair[1].gan, x, 498, 64, WX_COLOR[pair[1].ganWuxing] || INK, { weight: 600 }));
    o.push(text(pair[1].zhi, x, 572, 64, WX_COLOR[pair[1].zhiWuxing] || INK, { weight: 600 }));
    o.push(text(pair[1].naYin, x, 626, 20, MUTED));
  });

  o.push(line(140, 672, W - 140, 672));

  /* 四位 */
  o.push(text("四 位", cx, 722, 22, MUTED, { spacing: 8 }));
  const f = chart.four;
  const four = [
    ["人元", f.renYuan.gan, "日干遁得", WX_COLOR[f.renYuan.wuxing] || INK],
    ["贵神", f.guiShen.name, f.guiShen.ganZhi, WX_COLOR[f.guiShen.wuxing] || INK],
    ["将神", f.jiangShen.name, f.jiangShen.ganZhi, WX_COLOR[f.jiangShen.wuxing] || INK],
    ["地分", f.diFen.zhi, "问事落位", WX_COLOR[f.diFen.wuxing] || INK],
  ];
  four.forEach((item, i) => {
    const x = 210 + i * 220;
    o.push(rect(x - 96, 760, 192, 168, "#fbf7ee", LINE));
    o.push(text(item[0], x, 796, 20, MUTED, { spacing: 4 }));
    o.push(text(item[1], x, 850, 40, item[3], { weight: 600 }));
    o.push(text(item[2], x, 900, 20, MUTED));
  });

  /* 关键信息 */
  const gen = chart.monthGeneral || {};
  const gui = chart.guiRen || {};
  o.push(text(
    "月建 " + (chart.monthCommand && chart.monthCommand.text ? chart.monthCommand.text : "") +
    "　月将 " + (gen.zhi !== undefined ? ZHI[gen.zhi] : "") +
    "（" + (gen.name || "") + "）",
    cx, 1000, 22, MUTED));
  o.push(text(
    "天乙贵人 " + (gui.text || "") + "（" + (gui.direction || "") + "）　旬空 " + ((chart.xunKong || []).join("、") || "无"),
    cx, 1042, 22, MUTED));

  o.push(line(140, 1086, W - 140, 1086));

  /* 要点：先折行、再按行数排版，避免压到下面的分隔线 */
  o.push(text("要 点", cx, 1126, 22, MUTED, { spacing: 8 }));
  const points = (chart.analysis && chart.analysis.points) || [];
  const rows = [];
  points.slice(0, 3).forEach((pt) => {
    wrapByWidth(pt, 26, 860).forEach((row) => rows.push(row));
  });
  const capped = rows.slice(0, 4);
  const size = capped.length > 3 ? 24 : 26;
  const step = capped.length > 3 ? 38 : 42;
  const startY = 1174;
  capped.forEach((row, i) => o.push(text(row, cx, startY + i * step, size, INK)));

  const dividerY = startY + Math.max(capped.length, 1) * step + 4;
  o.push(line(140, dividerY, W - 140, dividerY));
  o.push(text(BRAND.label + " · " + BRAND.display, cx, dividerY + 40, 24, ACCENT, { spacing: 2 }));
  o.push(text("传统术数排演，结论仅供参考，不构成任何决策依据", cx, dividerY + 76, 19, MUTED));
  return o;
}

export function renderShareCard(ctx, ops) {
  for (const op of ops) {
    if (op.type === "rect") {
      ctx.fillStyle = op.fill;
      ctx.fillRect(op.x, op.y, op.w, op.h);
      if (op.stroke) {
        ctx.strokeStyle = op.stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(op.x + 0.5, op.y + 0.5, op.w - 1, op.h - 1);
      }
    } else if (op.type === "line") {
      ctx.strokeStyle = op.color;
      ctx.lineWidth = op.width || 1;
      ctx.beginPath();
      ctx.moveTo(op.x1, op.y1);
      ctx.lineTo(op.x2, op.y2);
      ctx.stroke();
    } else if (op.type === "text") {
      ctx.save();
      ctx.fillStyle = op.color;
      ctx.font = op.weight + " " + op.size + "px " + FONT;
      ctx.textAlign = op.align || "center";
      ctx.textBaseline = "middle";
      try { ctx.letterSpacing = (op.spacing || 0) + "px"; } catch { /* 旧浏览器忽略 */ }
      ctx.fillText(op.text, op.x, op.y);
      ctx.restore();
    }
  }
}

/* 浏览器里生成 PNG 并触发下载 */
export function downloadShareCard(chart, filename) {
  const canvas = document.createElement("canvas");
  canvas.width = SHARE_WIDTH;
  canvas.height = SHARE_HEIGHT;
  const ctx = canvas.getContext("2d");
  renderShareCard(ctx, shareCardOps(chart));
  const name = filename || "jinkoujue-" + String(chart.time.clock.text).replace(/[^0-9]/g, "").slice(0, 12) + ".png";
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}
