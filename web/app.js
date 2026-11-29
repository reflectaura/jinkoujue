/**
 * 网页演示：表单 → 起课 → 渲染。
 * 直接复用 src/ 下的库代码（浏览器原生 ESM，无需打包）。
 */
import { castChart, formatText, BRAND, ZHI, JIANG_SHEN, GUI_SHEN } from "../src/index.mjs";
import { downloadShareCard } from "./share.js";

const $ = (sel) => document.querySelector(sel);
const form = $("#form");
const result = $("#result");
const errorBox = $("#error");
const copyBtn = $("#copy");
let latestText = "";
let latestChart = null;

const WX_CLASS = { 木: "mu", 火: "huo", 土: "tu", 金: "jin", 水: "shui" };

function zhiColor(wx) {
  return "var(--wx-" + (WX_CLASS[wx] ?? "tu") + ")";
}

/* 地分下拉：子…亥 */
const select = $("#difeng");
ZHI.forEach((z) => {
  const opt = document.createElement("option");
  opt.value = z;
  opt.textContent = z;
  select.appendChild(opt);
});
select.value = "午";

/* 默认当前时间（本地） */
function localNowInput() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
    "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
}
$("#at").value = localNowInput();

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function pillarCell(label, pillar) {
  return '<div class="pillar"><div class="role">' + label + '</div>' +
    '<div class="gz"><span class="gan" style="color:' + zhiColor(pillar.ganWuxing) + '">' +
    esc(pillar.gan) + '</span><span class="zhi" style="color:' + zhiColor(pillar.zhiWuxing) + '">' +
    esc(pillar.zhi) + "</span></div>" +
    '<div class="small" style="font-size:12px;color:var(--muted)">' + esc(pillar.naYin) + "</div></div>";
}

function posCard(pos, big, small) {
  const tags = [];
  tags.push('<span class="tag">' + esc(pos.liuQin) + "</span>");
  tags.push('<span class="tag plain">' + esc(pos.wangShuai) + "</span>");
  if (pos.kong) tags.push('<span class="tag kong">空亡</span>');
  return '<div class="pos"><div class="role">' + esc(pos.role) + "</div>" +
    '<div class="big" style="color:' + zhiColor(pos.wuxing) + '">' + esc(big) + "</div>" +
    '<div class="small">' + esc(small) + "</div>" +
    '<div class="tags">' + tags.join("") + "</div></div>";
}

function render(chart) {
  const t = chart.time;
  const p = chart.pillars;
  const a = chart.analysis;
  const f = chart.four;

  const meta = [
    "<span><b>起课</b> " + esc(t.clock.text) + "（" + esc(t.timeStandard) + "）</span>",
    t.meanSolar ? "<span><b>平太阳时</b> " + esc(t.meanSolar.text) + "</span>" : "",
    "<span><b>均时差</b> " + esc(t.equationOfTimeMinutes) + " 分</span>",
    "<span><b>月建</b> " + esc(chart.monthCommand.text) + "　<b>月将</b> " +
      esc(ZHI[chart.monthGeneral.zhi]) + "（" + esc(chart.monthGeneral.name) + "，" +
      (chart.input.monthGeneralMode === "liuhe" ? "月建六合" : "太阳过宫") + "）</span>",
    "<span><b>昼夜</b> " + (chart.dayNight === "day" ? "昼" : "夜") +
      "　<b>天乙贵人</b> " + esc(chart.guiRen.text) + "（" + esc(chart.guiRen.direction) + "）</span>",
    "<span><b>旬空</b> " + esc(chart.xunKong.join("、")) + "</span>",
    "<span><b>节气</b> " + esc(chart.solarTerm.prev.name) + " 后 " +
      esc(chart.solarTerm.prev.daysAgo) + " 天，距 " + esc(chart.solarTerm.next.name) + " " +
      esc(chart.solarTerm.next.daysAhead) + " 天</span>",
  ].filter(Boolean).join("");

  const posByRole = Object.fromEntries(a.positions.map((x) => [x.role, x]));

  const fourHtml = [
    posCard(posByRole["人元"], f.renYuan.gan, "日干遁得"),
    posCard(posByRole["贵神"], f.guiShen.name, f.guiShen.ganZhi),
    posCard(posByRole["将神"], f.jiangShen.name, f.jiangShen.ganZhi),
    posCard(posByRole["地分"], f.diFen.zhi, "问事落位"),
  ].join("");

  const relationRows = a.relations.length
    ? a.relations.map((r) =>
        "<tr><td>" + esc(r.pair[0] + " · " + r.pair[1]) + "</td><td>" + esc(r.type) +
        "</td><td>" + esc(r.detail) + "</td><td>" + esc(r.note) + "</td></tr>").join("")
    : '<tr><td colspan="4" style="color:var(--muted)">四位之间无合冲刑害</td></tr>';

  const groupRows = a.groups.length
    ? a.groups.map((g) => "<tr><td>" + esc(g.type) + "</td><td>" + esc(g.name) +
        "</td><td>" + esc(g.wuxing) + "</td></tr>").join("")
    : "";

  const shenShaRows = a.shenSha.length
    ? a.shenSha.map((s) => "<tr><td>" + esc(s.name) + "</td><td>" + esc(s.target) +
        "</td><td>" + esc(s.roles.join("、")) + "</td><td>" + esc(s.note) + "</td></tr>").join("")
    : '<tr><td colspan="4" style="color:var(--muted)">无</td></tr>';

  result.innerHTML =
    '<div class="card"><h2>四 柱</h2>' +
      '<div class="meta">' + meta + "</div>" +
      '<div class="pillars" style="margin-top:14px">' +
        pillarCell("年", p.year) + pillarCell("月", p.month) +
        pillarCell("日", p.day) + pillarCell("时", p.hour) +
      "</div></div>" +
    '<div class="card"><h2>四 位</h2><div class="four">' + fourHtml + "</div></div>" +
    '<div class="card"><h2>分 析</h2>' +
      '<div class="grid2">' +
        "<div><table class=\"plain\"><thead><tr><th>四位</th><th>五行</th><th>六亲</th><th>旺衰</th></tr></thead><tbody>" +
          a.positions.map((x) => "<tr><td>" + esc(x.role) + " " + esc(x.label) + "</td><td>" +
            esc(x.wuxing) + "</td><td>" + esc(x.liuQin) + "</td><td>" + esc(x.wangShuai) +
            (x.kong ? " · 空" : "") + "</td></tr>").join("") +
        "</tbody></table>" +
        '<p style="font-size:13px;color:var(--muted);margin:8px 0 0">五行：木' +
          a.wuxingCount.木 + " 火" + a.wuxingCount.火 + " 土" + a.wuxingCount.土 +
          " 金" + a.wuxingCount.金 + " 水" + a.wuxingCount.水 + "</p></div>" +
        "<div><table class=\"plain\"><thead><tr><th>关系</th><th>类型</th><th>支</th><th>象意</th></tr></thead><tbody>" +
          relationRows + "</tbody></table>" +
          (groupRows
            ? '<table class="plain" style="margin-top:10px"><thead><tr><th>局</th><th>三支</th><th>五行</th></tr></thead><tbody>' +
              groupRows + "</tbody></table>"
            : "") +
        "</div>" +
      "</div>" +
      '<table class="plain" style="margin-top:14px"><thead><tr><th>神煞</th><th>所临</th><th>落位</th><th>象意</th></tr></thead><tbody>' +
        shenShaRows + "</tbody></table>" +
      '<ul class="points" style="margin-top:14px">' +
        a.points.map((pt) => "<li>" + esc(pt) + "</li>").join("") + "</ul>" +
      '<p class="disclaimer">' + esc(a.disclaimer) + "</p>" +
      '<p class="brand-line">' + esc(BRAND.label) + " · " +
        '<a href="' + esc(BRAND.url + "?from=pages") + '" target="_blank" rel="noopener">' + esc(BRAND.display) + "</a></p>" +
    "</div>";

  result.hidden = false;
  latestText = formatText(chart);
  latestChart = chart;
  errorBox.hidden = true;
}

function currentInput() {
  const data = new FormData(form);
  const at = String(data.get("at") || "").replace("T", " ");
  if (!at) throw new Error("请填写起课时间");
  const input = {
    at,
    difeng: String(data.get("difeng") || "子"),
    monthGeneralMode: String(data.get("mode") || "zhongqi"),
    dayNight: String(data.get("dayNight") || "auto"),
  };
  const lon = String(data.get("lon") || "").trim();
  if (lon !== "") input.longitude = Number(lon);
  const num = String(data.get("number") || "").trim();
  if (num !== "") input.difeng = Number(num);
  return input;
}

function run() {
  try {
    render(castChart(currentInput()));
  } catch (err) {
    errorBox.textContent = "起课失败：" + err.message;
    errorBox.hidden = false;
    result.hidden = true;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  run();
});

copyBtn.addEventListener("click", async () => {
  if (!latestText) return;
  try {
    await navigator.clipboard.writeText(latestText);
    copyBtn.textContent = "已复制";
    setTimeout(() => (copyBtn.textContent = "复制文本"), 1400);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = latestText;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    copyBtn.textContent = "已复制";
    setTimeout(() => (copyBtn.textContent = "复制文本"), 1400);
  }
});

/* 保存分享图：1080×1440 PNG，可直接发朋友圈 / 抖音 / 小红书 */
$("#share").addEventListener("click", () => {
  if (!latestChart) return;
  try {
    downloadShareCard(latestChart);
  } catch (err) {
    errorBox.textContent = "生成分享图失败：" + err.message;
    errorBox.hidden = false;
  }
});

/* 顶部「一句话装好」指令：复制到剪贴板 */
const promptBtn = $("#copy-prompt");
if (promptBtn) {
  promptBtn.addEventListener("click", async () => {
    const value = $("#prompt-text").textContent.trim();
    try {
      await navigator.clipboard.writeText(value);
      promptBtn.textContent = "已复制";
      setTimeout(() => (promptBtn.textContent = "复制指令"), 1400);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      promptBtn.textContent = "已复制";
      setTimeout(() => (promptBtn.textContent = "复制指令"), 1400);
    }
  });
}

console.log(
  "%c大六壬金口诀%c · " + BRAND.label + " " + BRAND.display,
  "font-weight:700;color:#8c2f1f",
  "color:#7a6f60"
);

/* 首次加载即演示一课 */
run();
