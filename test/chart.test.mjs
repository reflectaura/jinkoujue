import test from "node:test";
import assert from "node:assert/strict";
import { castChart, diFenFromNumber } from "../src/core/chart.mjs";
import { formatText, formatFourLines } from "../src/core/format.mjs";

test("课例：2003-12-30 11:20 北京，地分酉", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  assert.equal(c.pillars.year.name, "癸未");
  assert.equal(c.pillars.month.name, "甲子");
  assert.equal(c.pillars.day.name, "丁丑");
  assert.equal(c.pillars.hour.name, "丙午");
  assert.equal(c.monthGeneral.zhi, 1, "月将丑");
  assert.equal(c.four.renYuan.gan, "己");
  assert.equal(c.four.guiShen.name, "太阴");
  assert.equal(c.four.guiShen.ganZhi, "己酉");
  assert.equal(c.four.jiangShen.name, "天罡");
  assert.equal(c.four.jiangShen.ganZhi, "甲辰");
  assert.equal(c.four.diFen.zhi, "酉");
  assert.deepEqual(c.xunKong, ["申", "酉"]);
  assert.ok(c.four.diFen.zhiIndex === 9);
});

test("口诀：月将加时方上传", () => {
  // 月将戌、申时、地分戌 → 神后子
  let c = castChart({ at: "2024-06-01 16:00", difeng: "戌", monthGeneral: "戌" });
  assert.equal(c.pillars.hour.zhi, "申");
  assert.equal(c.four.jiangShen.name, "神后");
  assert.equal(c.four.jiangShen.zhi, "子");

  // 月将酉、巳时、地分子 → 天罡辰
  c = castChart({ at: "2024-06-01 10:00", difeng: "子", monthGeneral: "酉" });
  assert.equal(c.pillars.hour.zhi, "巳");
  assert.equal(c.four.jiangShen.name, "天罡");
  assert.equal(c.four.jiangShen.zhi, "辰");
});

test("地分报数：1=子、12=亥、13=子", () => {
  assert.equal(diFenFromNumber(1), 0);
  assert.equal(diFenFromNumber(12), 11);
  assert.equal(diFenFromNumber(13), 0);
  const c = castChart({ at: "2024-06-01 12:00", difeng: 7 });
  assert.equal(c.four.diFen.zhi, "午");
});

test("昼夜贵人切换", () => {
  // 甲日：昼贵丑、夜贵未
  const day = castChart({ at: "2024-06-01 12:00", difeng: "子", dayNight: "day" });
  const night = castChart({ at: "2024-06-01 12:00", difeng: "子", dayNight: "night" });
  if (day.pillars.day.gan === "甲") {
    assert.equal(day.guiRen.zhi, 1);
    assert.equal(night.guiRen.zhi, 7);
  }
  assert.notEqual(day.dayNight, night.dayNight);
});

test("真太阳时换算", () => {
  const c = castChart({ at: "2024-06-01 14:30", longitude: 116.4, difeng: "午" });
  assert.equal(c.time.timeStandard, "真太阳时");
  // 东经 116.4°：平太阳时比北京时间慢 (120-116.4)*4 = 14.4 分钟
  assert.ok(c.time.meanSolar.text.startsWith("2024-06-01 14:15"));
  assert.ok(Math.abs(c.time.equationOfTimeMinutes) < 17);
});

test("卯至申为昼，酉至寅为夜", () => {
  assert.equal(castChart({ at: "2024-06-01 06:00", difeng: "子" }).dayNight, "day");
  assert.equal(castChart({ at: "2024-06-01 19:00", difeng: "子" }).dayNight, "night");
  assert.equal(castChart({ at: "2024-06-01 01:00", difeng: "子" }).dayNight, "night");
});

test("子初换日：23:00 起算次日", () => {
  const a = castChart({ at: "2003-12-30 22:30", difeng: "子" });
  const b = castChart({ at: "2003-12-30 23:30", difeng: "子" });
  assert.equal(a.pillars.day.name, "丁丑");
  assert.equal(b.pillars.day.name, "戊寅");
  assert.equal(b.pillars.hour.zhi, "子");
});

test("月将两法在节后中气前不同", () => {
  // 2024-12-10（大雪后、冬至前）：太阳过宫仍为寅将，月建六合为丑将
  const guoGong = castChart({ at: "2024-12-10 12:00", difeng: "子" });
  const liuHe = castChart({ at: "2024-12-10 12:00", difeng: "子", monthGeneralMode: "liuhe" });
  assert.equal(guoGong.monthGeneral.zhi, 2);
  assert.equal(liuHe.monthGeneral.zhi, 1);
});

test("输出格式包含四位与免责声明", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  const text = formatText(c);
  for (const key of ["人元", "贵神", "将神", "地分", "丁丑", "旬　　空"]) {
    assert.ok(text.includes(key), "缺少 " + key);
  }
  assert.ok(text.includes("仅供参考"));
  assert.ok(formatFourLines(c).includes("太阴"));
});
