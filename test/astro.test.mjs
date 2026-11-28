import test from "node:test";
import assert from "node:assert/strict";
import { sunApparent, equationOfTime, sunLongitudeAt } from "../src/astro/sun.mjs";
import { solveTerm, previousMajorTerm, nextMajorTerm } from "../src/astro/terms.mjs";
import { jdFromMs, msFromJd } from "../src/astro/julian.mjs";

const beijing = (y, m, d, h, mi) => Date.UTC(y, m - 1, d, h - 8, mi);
const fmt = (ms) => new Date(ms + 8 * 3600000).toISOString().slice(0, 19).replace("T", " ");

test("2024 年立春时刻（黄经 315°）", () => {
  const at = solveTerm(315, beijing(2024, 2, 4, 12, 0));
  // 天文年历：2024-02-04 16:26:53（北京时间）
  assert.ok(Math.abs(at - beijing(2024, 2, 4, 16, 26, 53)) < 120000, fmt(at));
});

test("2024 年冬至时刻（黄经 270°）", () => {
  const at = solveTerm(270, beijing(2024, 12, 21, 12, 0));
  // 天文年历：2024-12-21 17:20:20（北京时间）
  assert.ok(Math.abs(at - beijing(2024, 12, 21, 17, 20, 20)) < 120000, fmt(at));
});

test("春分瞬时太阳视黄经为 0°", () => {
  const at = solveTerm(0, beijing(2024, 3, 20, 12, 0));
  const lon = sunApparent(jdFromMs(at)).longitude;
  const diff = Math.min(lon, 360 - lon);
  assert.ok(diff < 0.02, "λ=" + lon.toFixed(4));
});

test("均时差（天文年历对照）", () => {
  const cases = [
    [beijing(2024, 11, 3, 12, 0), 16.46],
    [beijing(2024, 2, 11, 12, 0), -14.18],
    [beijing(2024, 7, 26, 12, 0), -6.54],
  ];
  for (const [ms, expect] of cases) {
    const got = equationOfTime(jdFromMs(ms));
    assert.ok(Math.abs(got - expect) < 0.15, fmt(ms) + " → " + got.toFixed(2) + " (期望 " + expect + ")");
  }
});

test("太阳黄经年内单调递增（除 360° 回绕）", () => {
  let prev = sunLongitudeAt(beijing(2024, 1, 1, 12, 0));
  for (let d = 2; d <= 365; d++) {
    const ms = beijing(2024, 1, 1, 12, 0) + d * 86400000;
    const lon = sunLongitudeAt(ms);
    assert.ok(lon > prev - 1e-6 || lon < 5, "第 " + d + " 天回退");
    prev = lon;
  }
});

test("中气区间与月将", () => {
  // 2024-06-10（芒种后，夏至前）：上一中气小满（60°），下一中气夏至（90°）
  const prev = previousMajorTerm(beijing(2024, 6, 10, 12, 0));
  assert.equal(prev.name, "小满");
  const next = nextMajorTerm(beijing(2024, 6, 10, 12, 0));
  assert.equal(next.name, "夏至");
});
