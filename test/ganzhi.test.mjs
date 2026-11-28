import test from "node:test";
import assert from "node:assert/strict";
import {
  pillarFromIndex, dayPillarFromJdn, dayPillarOfDate, ganZhiIndex,
  wuShuDun, wuHuDun, hourZhiFromHour, xunKong,
} from "../src/core/ganzhi.mjs";
import { julianDayNumber } from "../src/astro/julian.mjs";

test("六十甲子序号", () => {
  assert.equal(pillarFromIndex(0).name, "甲子");
  assert.equal(pillarFromIndex(59).name, "癸亥");
  assert.equal(ganZhiIndex(0, 0), 0);
  assert.equal(ganZhiIndex(1, 1), 1);
  assert.equal(ganZhiIndex(0, 1), -1); // 甲丑为非法组合
});

test("日柱锚点", () => {
  // 1900-01-01 甲戌日
  assert.equal(dayPillarOfDate(1900, 1, 1).name, "甲戌");
  // 1949-10-01 开国大典 甲子日
  assert.equal(dayPillarOfDate(1949, 10, 1).name, "甲子");
  // 2000-01-01 戊午日
  assert.equal(dayPillarOfDate(2000, 1, 1).name, "戊午");
  // 2003-12-30 丁丑日（金口诀课例）
  assert.equal(dayPillarOfDate(2003, 12, 30).name, "丁丑");
  // 2003-12-31 戊寅日
  assert.equal(dayPillarOfDate(2003, 12, 31).name, "戊寅");
});

test("儒略日数连续", () => {
  const a = julianDayNumber(2024, 3, 1);
  const b = julianDayNumber(2024, 3, 2);
  assert.equal(b - a, 1);
  // 2000-01-01 0h UT 的儒略日数（JDN 整数）
  assert.equal(julianDayNumber(2000, 1, 1), 2451545);
});

test("五鼠遁（日干起时干）", () => {
  // 甲己还加甲：甲日子时 甲子、己日子时 甲子
  assert.equal(pillarFromIndex(ganZhiIndex(wuShuDun(0, 0), 0)).name, "甲子");
  assert.equal(pillarFromIndex(ganZhiIndex(wuShuDun(5, 0), 0)).name, "甲子");
  // 丁壬庚子居：丁日午时 丙午
  assert.equal(pillarFromIndex(ganZhiIndex(wuShuDun(3, 6), 6)).name, "丙午");
  // 戊癸壬子：癸日亥时
  assert.equal(pillarFromIndex(ganZhiIndex(wuShuDun(9, 11), 11)).name, "癸亥");
});

test("五虎遁（年干起月干）", () => {
  // 甲己之年丙作首：甲年寅月 丙寅
  assert.equal(pillarFromIndex(ganZhiIndex(wuHuDun(0, 2), 2)).name, "丙寅");
  // 癸年子月 甲子（2003 年课例）
  assert.equal(pillarFromIndex(ganZhiIndex(wuHuDun(9, 0), 0)).name, "甲子");
  // 戊癸之年甲寅
  assert.equal(pillarFromIndex(ganZhiIndex(wuHuDun(4, 2), 2)).name, "甲寅");
});

test("时辰与旬空", () => {
  assert.equal(hourZhiFromHour(23), 0); // 子初
  assert.equal(hourZhiFromHour(0), 0);
  assert.equal(hourZhiFromHour(1), 1);
  assert.equal(hourZhiFromHour(11), 6); // 午
  assert.equal(hourZhiFromHour(22), 11); // 亥
  // 丁丑日属甲戌旬，空申酉
  assert.deepEqual(xunKong(13).map((z) => ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"][z]), ["申", "酉"]);
  // 甲子日旬空戌亥
  assert.deepEqual(xunKong(0).map((z) => ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"][z]), ["戌", "亥"]);
});
