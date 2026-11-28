/**
 * 太阳视位置：VSOP87D 截断级数 + 章动 + 光行差 + FK5 改正。
 *
 * 精度：太阳视黄经约 0.3″，折合节气时刻约 10 秒，足以判定月将、
 * 月建与真太阳时（均时差）。
 */
import { EARTH_TERMS, SERIES_KEYS } from "./vsop87d-earth.mjs";
import { jdFromMs, J2000 } from "./julian.mjs";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const ARCSEC = 1 / 3600;

const norm360 = (x) => ((x % 360) + 360) % 360;

/** 某一条级数在 tau（儒略千年）处求和，返回弧度 */
function seriesSum(key, tau) {
  const terms = EARTH_TERMS[key];
  if (!terms) return 0;
  let s = 0;
  for (let i = 0; i < terms.length; i++) {
    const t = terms[i];
    s += t[0] * Math.cos(t[1] + t[2] * tau);
  }
  return s * 1e-8;
}

/** 地球日心黄道坐标（当日平春分点），L/B 为弧度，R 为 AU */
export function earthHeliocentric(jde) {
  const tau = (jde - J2000) / 365250;
  let L = 0, B = 0, R = 0;
  for (const n of [0, 1, 2, 3, 4, 5]) {
    const p = tau ** n;
    L += seriesSum("L" + n, tau) * p;
    B += seriesSum("B" + n, tau) * p;
    R += seriesSum("R" + n, tau) * p;
  }
  return { L: ((L % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), B, R };
}

/** 章动（弧秒）：IAU1980 主要四项，精度约 0.5″ */
export function nutation(T) {
  const omega = (125.04452 - 1934.136261 * T) * RAD;
  const Ls = (280.4665 + 36000.7698 * T) * RAD;
  const Lm = (218.3165 + 481267.8813 * T) * RAD;
  const dpsi =
    -17.2 * Math.sin(omega) -
    1.32 * Math.sin(2 * Ls) -
    0.23 * Math.sin(2 * Lm) +
    0.21 * Math.sin(2 * omega);
  const deps =
    9.2 * Math.cos(omega) +
    0.57 * Math.cos(2 * Ls) +
    0.1 * Math.cos(2 * Lm) -
    0.09 * Math.cos(2 * omega);
  return { dpsi, deps };
}

/** 平黄赤交角（度） */
export function meanObliquity(T) {
  return 23.439291111 - 0.0130041667 * T - 1.6389e-7 * T * T + 5.0361e-7 * T * T * T;
}

/** 太阳视黄经（度）、视黄纬、日地距离 */
export function sunApparent(jde) {
  const T = (jde - J2000) / 36525;
  const { L, B, R } = earthHeliocentric(jde);
  const { dpsi } = nutation(T);
  let longitude = L * DEG + 180;
  let latitude = -B * DEG;
  longitude += dpsi * ARCSEC;          // 章动
  longitude -= (20.4898 / R) * ARCSEC; // 周年光行差
  longitude -= 0.09033 * ARCSEC;       // 动力学黄道 → FK5
  latitude -= 0.03997 * ARCSEC;
  return { longitude: norm360(longitude), latitude, radius: R };
}

/** 均时差（分钟）：真太阳时 − 平太阳时 */
export function equationOfTime(jde) {
  const T = (jde - J2000) / 36525;
  const { longitude, latitude } = sunApparent(jde);
  const { dpsi } = nutation(T);
  const eps = (meanObliquity(T) + nutation(T).deps * ARCSEC) * RAD;
  const lam = longitude * RAD;
  const bet = latitude * RAD;
  const ra =
    Math.atan2(
      Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps),
      Math.cos(lam)
    ) * DEG;
  const L0 = norm360(
    280.4664567 +
      36000.76982779 * T +
      0.03032028 * T * T +
      (T ** 3) / 49931 -
      (T ** 4) / 15300 -
      (T ** 5) / 2000000
  );
  let E = L0 - 0.0057183 - ra + dpsi * Math.cos(eps) * ARCSEC;
  E = ((E + 180) % 360 + 360) % 360 - 180;
  return E * 4; // 度 → 分钟
}

/** ΔT（秒）：TT − UT，Espenak & Meeus 多项式 */
export function deltaTSeconds(utcMs) {
  const y = new Date(utcMs).getUTCFullYear() +
    (new Date(utcMs).getUTCMonth() + 0.5) / 12;
  if (y >= 2005 && y < 2050) {
    const t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (y >= 1986 && y < 2005) {
    const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t ** 3 +
      0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  if (y >= 1900 && y < 1986) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t ** 3 -
      0.000197 * t ** 4;
  }
  if (y >= 1800 && y < 1900) {
    const t = y - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t * t + 0.0041116 * t ** 3 -
      0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 +
      0.000000000875 * t ** 7;
  }
  return 69; // 兜底，够用
}

/** 便捷入口：UTC 毫秒 → 太阳视黄经（度） */
export function sunLongitudeAt(utcMs) {
  const jde = jdFromMs(utcMs) + deltaTSeconds(utcMs) / 86400;
  return sunApparent(jde).longitude;
}
