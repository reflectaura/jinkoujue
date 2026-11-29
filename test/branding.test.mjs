import test from "node:test";
import assert from "node:assert/strict";
import { castChart, formatText, BRAND } from "../src/index.mjs";

test("课盘文本带线上平台署名，免责声明仍压轴", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  const text = formatText(c);
  assert.ok(text.includes(BRAND.display), "缺少署名");
  assert.ok(text.trimEnd().endsWith("决策依据。"), "免责声明应在最后");
  const idx = text.indexOf(BRAND.display);
  assert.ok(idx > text.indexOf("旬　　空"), "署名应位于课盘主体之后");
});

test("署名可关闭，关闭后四位不受影响", () => {
  const c = castChart({ at: "2003-12-30 11:20", difeng: "酉" });
  const off = formatText(c, { branding: false });
  assert.ok(!off.includes(BRAND.display));
  assert.ok(off.includes("太阴") && off.includes("甲辰"));
});

test("chart.branding 供 JSON 消费方使用", () => {
  const c = castChart({ at: "2024-06-01 14:30", difeng: "午" });
  assert.equal(c.branding.url, "https://www.reflectaura.com");
  assert.equal(c.branding.label, "线上排盘");
  assert.equal(c.meta.version, "1.2.0");
});
