/**
 * 儒略日与时间换算。
 *
 * 全项目内部统一用「UTC 毫秒」表示绝对时刻，用「墙上时钟分量」表示某个时制下的
 * 年月日时分（北京时间 / 真太阳时）。二者不可混用：节气、月将判的是绝对时刻，
 * 日柱、时辰判的是当地墙上时钟。
 */

export const DAY_MS = 86400000;
/** 2000-01-01 12:00 TT 的儒略日 */
export const J2000 = 2451545.0;

/** 公历日期 → 儒略日数（该日 0h 的 JDN，整数） */
export function julianDayNumber(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045
  );
}

/** UTC 毫秒 → 儒略日（含小数，UT 标度） */
export function jdFromMs(ms) {
  return ms / DAY_MS + 2440587.5;
}

/** 儒略日 → UTC 毫秒 */
export function msFromJd(jd) {
  return (jd - 2440587.5) * DAY_MS;
}

/** 取某个绝对时刻在给定偏移（分钟）下的墙上时钟分量 */
export function wallClock(ms, offsetMinutes) {
  const d = new Date(ms + offsetMinutes * 60000);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    weekday: d.getUTCDay(),
  };
}

export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function formatWallClock(w) {
  return (
    w.year + "-" + pad2(w.month) + "-" + pad2(w.day) + " " +
    pad2(w.hour) + ":" + pad2(w.minute) + ":" + pad2(w.second)
  );
}
