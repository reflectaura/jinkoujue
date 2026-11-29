/**
 * 起课：大六壬金口诀四课（人元、贵神、将神、地分）。
 *
 * 六步：起四柱 → 起地分 → 起将神 → 起贵神 → 起人元 → 起天干。
 * 口诀依据与推导见 docs/algorithm.md。
 */
import { GAN, ZHI, GAN_WUXING, ZHI_WUXING, JIANG_SHEN, GUI_SHEN, TIAN_YI, LIU_HE } from "./constants.mjs";
import { sunLongitudeAt, equationOfTime, deltaTSeconds } from "../astro/sun.mjs";
import { previousTerm, nextTerm, previousMajorTerm, nextMajorTerm, solveTerm } from "../astro/terms.mjs";
import { julianDayNumber, jdFromMs, wallClock, formatWallClock } from "../astro/julian.mjs";
import {
  pillarFromIndex, dayPillarFromJdn, wuShuDun, wuHuDun, hourZhiFromHour, xunKong, mod,
} from "./ganzhi.mjs";
import { analyze } from "./analyze.mjs";
import { brandMeta } from "./branding.mjs";

const DAY_MS = 86400000;

/** 解析 "2024-06-01 14:30[:ss]" 或 Date / 毫秒 */
function parseInstant(at, tzOffset) {
  if (at instanceof Date) return at.getTime();
  if (typeof at === "number") return at;
  const m = String(at).trim().match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/
  );
  if (!m) throw new Error("时间格式无法识别：" + at + "（示例：2024-06-01 14:30）");
  const [, y, mo, d, h = "0", mi = "0", s = "0"] = m;
  return Date.UTC(+y, +mo - 1, +d, +h, +mi, +s) - tzOffset * 3600000;
}

function zhiIndexFromToken(token) {
  if (typeof token === "number") return mod(token, 12);
  const i = ZHI.indexOf(String(token).trim());
  if (i < 0) throw new Error("地支无法识别：" + token);
  return i;
}

/** 报数取地分：1=子 … 12=亥，余数 0 作 12 */
export function diFenFromNumber(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v) || v <= 0) throw new Error("报数须为正整数");
  return mod(v - 1, 12);
}

/**
 * 起课主函数。
 *
 * @param {object} input
 * @param {string|Date|number} input.at  起课时刻，如 "2024-06-01 14:30"
 * @param {number} [input.tzOffset=8]    时区偏移（小时），默认北京时间
 * @param {number} [input.longitude]     东经度数；给定则换算真太阳时定时辰
 * @param {string|number} [input.difeng] 地分：地支名（"午"）或报数（1–12）
 * @param {"auto"|"day"|"night"} [input.dayNight="auto"] 昼夜贵
 * @param {"zhongqi"|"liuhe"} [input.monthGeneralMode="zhongqi"] 月将取法
 * @param {string} [input.monthGeneral]  手动指定月将地支，覆盖自动推演
 */
export function castChart(input = {}) {
  const tzOffset = input.tzOffset ?? 8;
  const utcMs = parseInstant(input.at ?? Date.now(), tzOffset);

  // ── 时间标准 ────────────────────────────────────────────────
  const eotMinutes = equationOfTime(jdFromMs(utcMs) + deltaTSeconds(utcMs) / 86400);
  const hasLongitude = typeof input.longitude === "number" && Number.isFinite(input.longitude);
  const effectiveMs = hasLongitude
    ? utcMs + (input.longitude * 4 + eotMinutes) * 60000
    : utcMs + tzOffset * 3600000;
  const wall = wallClock(effectiveMs, 0);
  const clockWall = wallClock(utcMs, tzOffset * 60);
  const meanSolarWall = wallClock(utcMs + input.longitude * 4 * 60000, 0);

  const timeStandard = hasLongitude ? "真太阳时" : (tzOffset === 8 ? "北京时间" : "UTC" + (tzOffset >= 0 ? "+" : "") + tzOffset);

  // ── 四柱 ────────────────────────────────────────────────────
  const hourZhi = hourZhiFromHour(wall.hour);
  const dayJdnBase = julianDayNumber(wall.year, wall.month, wall.day);
  const dayJdn = wall.hour >= 23 ? dayJdnBase + 1 : dayJdnBase; // 子初换日
  const day = dayPillarFromJdn(dayJdn, "日");

  const lichun = solveTerm(315, Date.UTC(wall.year, 1, 4, 12));
  const ganzhiYear = utcMs < lichun ? wall.year - 1 : wall.year;
  const year = pillarFromIndex(ganzhiYear - 4, "年");

  const longitude = sunLongitudeAt(utcMs);
  const monthOffset = Math.floor(mod(longitude - 315, 360) / 30); // 0 = 寅月
  const monthZhi = (2 + monthOffset) % 12;
  const month = pillarFromIndex(
    (() => {
      // 由干、支反查六十甲子
      const g = wuHuDun(year.ganIndex, monthZhi);
      for (let i = 0; i < 60; i++) if (i % 10 === g && i % 12 === monthZhi) return i;
      return 0;
    })(),
    "月"
  );

  const hourGan = wuShuDun(day.ganIndex, hourZhi);
  const hour = pillarFromIndex(
    (() => {
      for (let i = 0; i < 60; i++) if (i % 10 === hourGan && i % 12 === hourZhi) return i;
      return 0;
    })(),
    "时"
  );

  // ── 月将 ────────────────────────────────────────────────────
  const mode = input.monthGeneralMode ?? "zhongqi";
  const majorTerm = previousMajorTerm(utcMs);
  const nextMajor = nextMajorTerm(utcMs);
  const seg = Math.floor(mod(longitude - 330, 360) / 30); // 0 = 亥将（雨水后）
  let monthGeneralZhi = mod(11 - seg, 12);
  if (mode === "liuhe") monthGeneralZhi = LIU_HE[monthZhi];
  if (input.monthGeneral) monthGeneralZhi = zhiIndexFromToken(input.monthGeneral);

  // ── 地分 ────────────────────────────────────────────────────
  let diFen;
  if (input.difeng === undefined || input.difeng === null) {
    throw new Error("请指定地分（地支名或 1–12 报数）");
  }
  if (typeof input.difeng === "number") {
    diFen = input.difeng >= 1 && input.difeng <= 12
      ? mod(input.difeng - 1, 12)
      : zhiIndexFromToken(input.difeng);
  } else {
    diFen = zhiIndexFromToken(input.difeng);
  }

  // ── 昼夜与贵人 ──────────────────────────────────────────────
  const autoDay = hourZhi >= 3 && hourZhi <= 8; // 卯至申为昼
  const dayNight = input.dayNight === "day" || input.dayNight === "night"
    ? input.dayNight
    : (autoDay ? "day" : "night");
  const guiZhi = TIAN_YI[day.ganIndex][dayNight === "day" ? "day" : "night"];
  const shun = [11, 0, 1, 2, 3, 4].includes(guiZhi); // 贵人临亥子丑寅卯辰顺行
  const guiShenIndex = shun ? mod(diFen - guiZhi, 12) : mod(guiZhi - diFen, 12);
  const guiShen = GUI_SHEN[guiShenIndex];

  // ── 将神 ────────────────────────────────────────────────────
  const jiangZhi = mod(monthGeneralZhi + diFen - hourZhi, 12);
  const jiangShen = JIANG_SHEN[jiangZhi];

  // ── 人元与遁干 ──────────────────────────────────────────────
  const renYuanGan = wuShuDun(day.ganIndex, diFen);
  const jiangGan = wuShuDun(day.ganIndex, jiangZhi);
  const guiGan = wuShuDun(day.ganIndex, guiShen.zhi);

  const chart = {
    meta: {
      system: "大六壬金口诀",
      version: "1.2.0",
      generatedAt: new Date().toISOString(),
    },
    branding: brandMeta(),
    input: {
      at: input.at ?? null,
      tzOffset,
      longitude: hasLongitude ? input.longitude : null,
      difeng: input.difeng,
      dayNight: input.dayNight ?? "auto",
      monthGeneralMode: mode,
    },
    time: {
      utcMs,
      timeStandard,
      clock: { ...clockWall, text: formatWallClock(clockWall) },
      wall: { ...wall, text: formatWallClock(wall) },
      meanSolar: hasLongitude ? { ...meanSolarWall, text: formatWallClock(meanSolarWall) } : null,
      equationOfTimeMinutes: Number(eotMinutes.toFixed(2)),
      hourZhi,
      hourZhiName: ZHI[hourZhi],
    },
    pillars: { year, month, day, hour },
    monthGeneral: {
      zhi: monthGeneralZhi,
      name: JIANG_SHEN[monthGeneralZhi].name,
      text: ZHI[monthGeneralZhi] + monthGeneralZhi_name(monthGeneralZhi),
      mode,
      term: { name: majorTerm.name, at: majorTerm.at, daysAgo: Number(majorTerm.daysAgo.toFixed(2)) },
      nextTerm: { name: nextMajor.name, at: nextMajor.at, daysAhead: Number(nextMajor.daysAhead.toFixed(2)) },
      boundaryHint: nextMajor.daysAhead < 0.5 ? "距下一中气不足半日，月将处在交界" : null,
    },
    monthCommand: { zhi: monthZhi, name: ZHI[monthZhi] + "月", text: ZHI[monthZhi] },
    solarTerm: (() => {
      const prev = previousTerm(utcMs);
      const next = nextTerm(utcMs);
      return {
        prev: { name: prev.name, at: prev.at, daysAgo: Number(prev.daysAgo.toFixed(2)) },
        next: { name: next.name, at: next.at, daysAhead: Number(next.daysAhead.toFixed(2)) },
      };
    })(),
    solarLongitude: Number(longitude.toFixed(4)),
    dayNight,
    guiRen: { zhi: guiZhi, text: ZHI[guiZhi], shun, direction: shun ? "顺行" : "逆行" },
    xunKong: xunKong(day.index).map((z) => ZHI[z]),
    four: {
      renYuan: {
        role: "人元",
        gan: GAN[renYuanGan],
        wuxing: GAN_WUXING[renYuanGan],
        ganIndex: renYuanGan,
      },
      guiShen: {
        role: "贵神",
        name: guiShen.name,
        zhi: ZHI[guiShen.zhi],
        zhiIndex: guiShen.zhi,
        gan: GAN[guiGan],
        ganIndex: guiGan,
        ganZhi: GAN[guiGan] + ZHI[guiShen.zhi],
        wuxing: guiShen.wuxing,
        xiang: guiShen.xiang,
      },
      jiangShen: {
        role: "将神",
        name: jiangShen.name,
        zhi: ZHI[jiangZhi],
        zhiIndex: jiangZhi,
        gan: GAN[jiangGan],
        ganIndex: jiangGan,
        ganZhi: GAN[jiangGan] + ZHI[jiangZhi],
        wuxing: jiangShen.wuxing,
        xiang: jiangShen.xiang,
      },
      diFen: {
        role: "地分",
        zhi: ZHI[diFen],
        zhiIndex: diFen,
        wuxing: ZHI_WUXING[diFen],
      },
    },
  };

  chart.analysis = analyze(chart);
  return chart;
}

function monthGeneralZhi_name(zhi) {
  return JIANG_SHEN[zhi]?.name ?? "";
}

export default castChart;
