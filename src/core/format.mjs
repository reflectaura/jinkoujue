/**
 * 课盘文本化：纯文本便于复制到微信、抖音、论坛。
 */
import { ZHI } from "./constants.mjs";
import { brandLine } from "./branding.mjs";

const PAD = (s, width) => {
  // 中文字符按 2 列宽计算
  let w = 0;
  for (const ch of s) w += /[\u4e00-\u9fff\u3000-\u303f]/.test(ch) ? 2 : 1;
  return s + " ".repeat(Math.max(0, width - w));
};

function fmtTime(t) {
  return t ? t.text : "—";
}

function pillarLine(p) {
  return p.name;
}

/** 四位主体：人元 / 贵神 / 将神 / 地分 */
function fourTable(chart) {
  const rows = [
    ["人元", chart.four.renYuan.gan, chart.four.renYuan.wuxing],
    ["贵神", chart.four.guiShen.name, chart.four.guiShen.ganZhi],
    ["将神", chart.four.jiangShen.name, chart.four.jiangShen.ganZhi],
    ["地分", chart.four.diFen.zhi, chart.four.diFen.wuxing],
  ];
  return rows.map(([a, b, c]) => PAD(a, 6) + PAD(b, 10) + c).join("\n");
}

/** 四句口诀式课体（金口诀传统写法：人元—贵神—将神—地分） */
export function formatFourLines(chart) {
  return [
    chart.four.renYuan.gan,
    chart.four.guiShen.name + "（" + chart.four.guiShen.ganZhi + "）",
    chart.four.jiangShen.name + "（" + chart.four.jiangShen.ganZhi + "）",
    chart.four.diFen.zhi,
  ].join(" / ");
}

export function formatText(chart, options = {}) {
  // options.branding === false 时不输出线上平台署名
  const p = chart.pillars;
  const a = chart.analysis;
  const lines = [];

  lines.push("大六壬金口诀课盘");
  lines.push("起课时间：" + chart.time.clock.text + "（" + chart.time.timeStandard + "）");
  if (chart.time.meanSolar) lines.push("平太阳时：" + chart.time.meanSolar.text);
  lines.push("四　　柱：" + [p.year, p.month, p.day, p.hour].map(pillarLine).join(" "));
  lines.push("月　　建：" + ZHI[chart.monthCommand.zhi] + "　月将：" + ZHI[chart.monthGeneral.zhi] + "（" + chart.monthGeneral.name + "，" + (chart.input.monthGeneralMode === "liuhe" ? "月建六合" : "太阳过宫") + "）");
  lines.push("昼　　夜：" + (chart.dayNight === "day" ? "昼（卯至申）" : "夜（酉至寅）") + "　天乙贵人：" + ZHI[chart.guiRen.zhi] + "（" + chart.guiRen.direction + "）");
  lines.push("旬　　空：" + chart.xunKong.join("、"));
  lines.push("");
  lines.push("── 四位 ──");
  lines.push(fourTable(chart));
  lines.push("");
  lines.push("── 分析 ──");
  for (const pos of a.positions) {
    lines.push(PAD(pos.role, 6) + PAD(pos.label, 10) + PAD(pos.wuxing, 6) + PAD(pos.liuQin, 8) + pos.wangShuai + (pos.kong ? "　空" : ""));
  }
  if (a.groups.length) {
    lines.push("");
    lines.push("局：" + a.groups.map((g) => g.type + g.name + "（" + g.wuxing + "）").join("；"));
  }
  if (a.relations.length) {
    lines.push("关系：" + a.relations.map((r) => r.pair[0] + "-" + r.pair[1] + r.type).join("；"));
  }
  if (a.shenSha.length) {
    lines.push("神煞：" + a.shenSha.map((s) => s.name + "(" + s.roles.join("/") + ")").join("；"));
  }
  lines.push("");
  for (const pt of a.points) lines.push("· " + pt);
  if (options.branding !== false) {
    lines.push("");
    lines.push(brandLine());
  }
  lines.push("");
  lines.push(a.disclaimer);
  return lines.join("\n");
}
