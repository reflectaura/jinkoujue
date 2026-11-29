import test from "node:test";
import assert from "node:assert/strict";

import { castChart } from "../src/index.mjs";
import { BRAND } from "../src/core/branding.mjs";
import { shareCardOps, wrapByWidth, SHARE_WIDTH, SHARE_HEIGHT } from "../web/share.js";

const chart = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
const ops = shareCardOps(chart);
const texts = ops.filter((op) => op.type === "text").map((op) => op.text);

function widthOf(value, size) {
  let w = 0;
  for (const ch of Array.from(value)) w += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1 : 0.55;
  return w * size;
}

test("分享图包含四柱与四位", () => {
  for (const label of ["年", "月", "日", "时"]) assert.ok(texts.includes(label), "缺少柱位 " + label);
  for (const label of ["人元", "贵神", "将神", "地分"]) assert.ok(texts.includes(label), "缺少四位 " + label);
  assert.ok(texts.includes("大六壬金口诀"));
  assert.ok(texts.some((v) => v === chart.pillars.day.gan), "缺少日干");
  assert.ok(texts.some((v) => v === chart.four.guiShen.name), "缺少贵神名");
  assert.ok(texts.some((v) => v === chart.four.jiangShen.ganZhi), "缺少将神干支");
});

test("分享图带署名与免责声明", () => {
  assert.ok(texts.some((v) => v.includes(BRAND.display)), "缺少署名");
  assert.ok(texts.some((v) => v.includes("仅供参考")), "缺少免责声明");
  assert.equal(texts[texts.length - 1].includes("仅供参考"), true, "免责声明必须压轴");
});

test("分享图坐标全部落在画布内", () => {
  for (const op of ops) {
    if (op.type === "rect") {
      assert.ok(op.x >= 0 && op.y >= 0, "矩形起点越界");
      assert.ok(op.x + op.w <= SHARE_WIDTH && op.y + op.h <= SHARE_HEIGHT, "矩形越界");
    } else if (op.type === "line") {
      for (const v of [op.x1, op.x2]) assert.ok(v >= 0 && v <= SHARE_WIDTH, "线越界");
      for (const v of [op.y1, op.y2]) assert.ok(v >= 0 && v <= SHARE_HEIGHT, "线越界");
    } else if (op.type === "text") {
      assert.ok(op.x >= 0 && op.x <= SHARE_WIDTH, "文字越界");
      assert.ok(op.y >= 0 && op.y <= SHARE_HEIGHT, "文字越界");
    }
  }
});

test("要点折行后不超宽、不超过四行", () => {
  const start = texts.indexOf("要 点");
  assert.ok(start >= 0, "缺少要点区");
  const rows = texts.slice(start + 1).filter((v) => !v.includes(BRAND.display) && !v.includes("仅供参考"));
  assert.ok(rows.length <= 4, "要点超过四行");
  for (const row of rows) assert.ok(widthOf(row, 26) <= 860, "要点行超宽: " + row);
});

test("wrapByWidth 按显示宽度折行", () => {
  assert.deepEqual(wrapByWidth("短句", 26, 260), ["短句"]);
  const rows = wrapByWidth("日干丁（火）生于子月，日干对月令为「死」，主泄气", 26, 260);
  assert.ok(rows.length > 1, "长句未折行");
  assert.equal(rows.join(""), "日干丁（火）生于子月，日干对月令为「死」，主泄气");
  for (const row of rows) assert.ok(widthOf(row, 26) <= 260, "折行后仍超宽");
  assert.equal(wrapByWidth("", 26, 260).length, 0);
});