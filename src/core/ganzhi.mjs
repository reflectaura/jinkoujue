/**
 * 干支历：年柱（立春换年）、月柱（节气换月）、日柱（23:00 换日）、时柱（五鼠遁）。
 */
import { GAN, ZHI, GAN_WUXING, ZHI_WUXING, NA_YIN } from "./constants.mjs";
import { julianDayNumber } from "../astro/julian.mjs";

export const mod = (a, n) => ((a % n) + n) % n;

/** 六十甲子序号 → 柱 */
export function pillarFromIndex(index, label) {
  const i = mod(index, 60);
  const ganIndex = i % 10;
  const zhiIndex = i % 12;
  return {
    label,
    index: i,
    ganIndex,
    zhiIndex,
    gan: GAN[ganIndex],
    zhi: ZHI[zhiIndex],
    name: GAN[ganIndex] + ZHI[zhiIndex],
    ganWuxing: GAN_WUXING[ganIndex],
    zhiWuxing: ZHI_WUXING[zhiIndex],
    naYin: NA_YIN[Math.floor(i / 2)],
  };
}

export function pillarFromGanZhi(ganIndex, zhiIndex, label) {
  return pillarFromIndex(ganZhiIndex(ganIndex, zhiIndex), label);
}

/** 由干、支求六十甲子序号（非法组合返回 -1） */
export function ganZhiIndex(ganIndex, zhiIndex) {
  for (let i = 0; i < 60; i++) {
    if (i % 10 === ganIndex && i % 12 === zhiIndex) return i;
  }
  return -1;
}

/** 日柱：儒略日数 → 六十甲子（1900-01-01 为甲戌日，与万年历一致） */
export function dayPillarFromJdn(jdn, label = "日") {
  return pillarFromIndex(jdn + 49, label);
}

/**
 * 五鼠遁：日干 + 时（地分）支 → 天干。
 * 甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸何方发，壬子是真途。
 */
export function wuShuDun(dayGanIndex, zhiIndex) {
  return mod((dayGanIndex % 5) * 2 + zhiIndex, 10);
}

/**
 * 五虎遁：年干 + 月支 → 月干。
 * 甲己之年丙作首，乙庚之岁戊为头，丙辛必定寻庚起，丁壬壬位顺行流，戊癸甲寅好追求。
 */
export function wuHuDun(yearGanIndex, monthZhiIndex) {
  return mod((yearGanIndex % 5) * 2 + 2 + mod(monthZhiIndex - 2, 12), 10);
}

/** 年柱：以立春为界，立春前算上一年 */
export function yearPillar(ganzhiYear) {
  return pillarFromIndex(ganzhiYear - 4, "年");
}

/** 时支：23:00–01:00 为子时 */
export function hourZhiFromHour(hour) {
  return mod(Math.floor((hour + 1) / 2), 12);
}

/** 旬空（日柱所在旬的两个空亡支） */
export function xunKong(dayIndex) {
  const xunHead = dayIndex - (dayIndex % 10); // 旬首的六十甲子序号
  const headZhi = xunHead % 12;
  return [mod(headZhi + 10, 12), mod(headZhi + 11, 12)];
}

/** 公历日期 → 日柱（便捷函数，按 0 点计日） */
export function dayPillarOfDate(y, m, d) {
  return dayPillarFromJdn(julianDayNumber(y, m, d));
}
