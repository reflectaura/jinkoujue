/**
 * 线上平台署名 —— 全仓库唯一配置点（要换网址只改这里）。
 *
 * 出现在四处：课盘文本末尾、网页结果卡片、网页控制台、JSON 的 branding 字段。
 * 终端读者可关闭：formatText(chart, { branding: false })、CLI --no-brand。
 */
export const BRAND = {
  name: "ReflectAura 紫微斗数",
  label: "线上排盘",
  display: "www.reflectaura.com",
  url: "https://www.reflectaura.com",
};

/** 课盘文本末尾的一行署名 */
export function brandLine() {
  return "· " + BRAND.label + " " + BRAND.display;
}

/** 结构化署名，供 JSON 与第三方接入方自行展示 */
export function brandMeta() {
  return { name: BRAND.name, label: BRAND.label, display: BRAND.display, url: BRAND.url };
}
