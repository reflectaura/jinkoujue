/**
 * 二十四节气与月将。
 *
 * 关键判据全部落在「太阳视黄经」上，不依赖任何查表：
 *   节气：黄经 315° 为立春，每隔 15° 一个节气（节与中气交替）。
 *   月建：以「节」为界，黄经 315° 起为寅月。
 *   月将：以「中气」为界，太阳过宫，黄经 270° 起为丑将（星纪）。
 */
import { sunLongitudeAt } from "./sun.mjs";

export const DEG_PER_TERM = 15;
const DAY_MS = 86400000;

/** 24 节气，按黄经 0° 起排 */
export const SOLAR_TERMS = [
  { name: "春分", angle: 0, type: "中气" },
  { name: "清明", angle: 15, type: "节" },
  { name: "谷雨", angle: 30, type: "中气" },
  { name: "立夏", angle: 45, type: "节" },
  { name: "小满", angle: 60, type: "中气" },
  { name: "芒种", angle: 75, type: "节" },
  { name: "夏至", angle: 90, type: "中气" },
  { name: "小暑", angle: 105, type: "节" },
  { name: "大暑", angle: 120, type: "中气" },
  { name: "立秋", angle: 135, type: "节" },
  { name: "处暑", angle: 150, type: "中气" },
  { name: "白露", angle: 165, type: "节" },
  { name: "秋分", angle: 180, type: "中气" },
  { name: "寒露", angle: 195, type: "节" },
  { name: "霜降", angle: 210, type: "中气" },
  { name: "立冬", angle: 225, type: "节" },
  { name: "小雪", angle: 240, type: "中气" },
  { name: "大雪", angle: 255, type: "节" },
  { name: "冬至", angle: 270, type: "中气" },
  { name: "小寒", angle: 285, type: "节" },
  { name: "大寒", angle: 300, type: "中气" },
  { name: "立春", angle: 315, type: "节" },
  { name: "雨水", angle: 330, type: "中气" },
  { name: "惊蛰", angle: 345, type: "节" },
];

export const TERM_BY_ANGLE = new Map(SOLAR_TERMS.map((t) => [t.angle, t]));

/** 黄经 → 所在节气区间的起点角度 */
export function termFloor(angle) {
  return ((Math.floor(angle / DEG_PER_TERM) * DEG_PER_TERM) % 360 + 360) % 360;
}

/** 黄经 → 所在节气区间的终点角度 */
export function termCeil(angle) {
  return ((Math.ceil(angle / DEG_PER_TERM) * DEG_PER_TERM) % 360 + 360) % 360;
}

function lonDiff(lon, target) {
  return (((lon - target) % 360) + 540) % 360 - 180;
}

/**
 * 求太阳视黄经正好等于 angle 的时刻（UTC 毫秒）。
 * 以 guessMs 附近 ±25 天为搜索区间做二分，收敛到毫秒级。
 */
export function solveTerm(angle, guessMs) {
  const f = (ms) => lonDiff(sunLongitudeAt(ms), angle);
  let lo = guessMs - 25 * DAY_MS;
  let hi = guessMs + 25 * DAY_MS;
  let flo = f(lo);
  let fhi = f(hi);
  let guard = 0;
  while (!(flo < 0 && fhi > 0) && guard++ < 8) {
    lo -= 10 * DAY_MS;
    hi += 10 * DAY_MS;
    flo = f(lo);
    fhi = f(hi);
  }
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return Math.round((lo + hi) / 2);
}

/** 某时刻最近的「上一个节气」（任意节气，含中气） */
export function previousTerm(utcMs) {
  const lon = sunLongitudeAt(utcMs);
  const angle = termFloor(lon);
  const ms = solveTerm(angle, utcMs - 7 * DAY_MS);
  return { ...TERM_BY_ANGLE.get(angle), at: ms, daysAgo: (utcMs - ms) / DAY_MS };
}

/** 某时刻的「下一个节气」 */
export function nextTerm(utcMs) {
  const lon = sunLongitudeAt(utcMs);
  const angle = termCeil(lon);
  const ms = solveTerm(angle, utcMs + 7 * DAY_MS);
  return { ...TERM_BY_ANGLE.get(angle), at: ms, daysAhead: (ms - utcMs) / DAY_MS };
}

/** 某时刻「上一个中气」——月将的交界 */
export function previousMajorTerm(utcMs) {
  const lon = sunLongitudeAt(utcMs);
  // 中气角度为 0, 30, 60, ... 300
  const angle = ((Math.floor(lon / 30) * 30) % 360 + 360) % 360;
  const ms = solveTerm(angle, utcMs - 15 * DAY_MS);
  return { ...TERM_BY_ANGLE.get(angle), at: ms, daysAgo: (utcMs - ms) / DAY_MS };
}

/** 某时刻「下一个中气」 */
export function nextMajorTerm(utcMs) {
  const lon = sunLongitudeAt(utcMs);
  const angle = ((Math.ceil(lon / 30) * 30) % 360 + 360) % 360;
  const ms = solveTerm(angle, utcMs + 15 * DAY_MS);
  return { ...TERM_BY_ANGLE.get(angle), at: ms, daysAhead: (ms - utcMs) / DAY_MS };
}

/**
 * 一个「干支年」的二十四节气：从该年立春起，到大寒止（立春 → 次年立春之间）。
 * 干支年的月建、月将都以这张表为准。
 */
export function termsOfGanzhiYear(year) {
  const t0 = solveTerm(315, Date.UTC(year, 1, 4, 12));
  const out = [];
  for (let k = 0; k < 24; k++) {
    const angle = (315 + k * DEG_PER_TERM) % 360;
    const guess = t0 + k * 15.2184 * DAY_MS;
    out.push({ ...TERM_BY_ANGLE.get(angle), at: solveTerm(angle, guess) });
  }
  return out;
}
