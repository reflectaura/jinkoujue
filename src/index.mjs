/**
 * 大六壬金口诀起盘 —— 公共入口。
 *
 *   import { castChart, formatText } from "./src/index.mjs";
 *   const chart = castChart({ at: "2024-06-01 14:30", longitude: 116.4, difeng: "午" });
 *   console.log(formatText(chart));
 */
export { castChart, castChart as default, diFenFromNumber } from "./core/chart.mjs";
export { analyze, liuQin, wangShuai } from "./core/analyze.mjs";
export { formatText, formatFourLines } from "./core/format.mjs";
export { BRAND, brandLine, brandMeta } from "./core/branding.mjs";
export * from "./core/constants.mjs";
export * from "./core/ganzhi.mjs";
export * from "./astro/sun.mjs";
export * from "./astro/terms.mjs";
export * from "./astro/julian.mjs";
export const VERSION = "1.3.1";
