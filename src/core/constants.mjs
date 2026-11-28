/**
 * 金口诀基础常量表。
 *
 * 所有表都按「地支序号」索引：子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11。
 * 十二将、十二贵神、神煞的取用依据见 docs/algorithm.md，与《大六壬神课金口诀》
 * 及《协纪辨方书》通行口诀一致。
 */

export const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

export const GAN_WUXING = ["木", "木", "火", "火", "土", "土", "金", "金", "水", "水"];
export const ZHI_WUXING = ["水", "土", "木", "木", "土", "火", "火", "土", "金", "金", "土", "水"];
export const WUXING = ["木", "火", "土", "金", "水"];
export const ZHI_SHENGXIAO = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
export const ZHI_DIRECTION = ["正北", "东北偏北", "东北偏东", "正东", "东南偏东", "东南偏南", "正南", "西南偏南", "西南偏西", "正西", "西北偏西", "西北偏北"];
export const ZHI_SEASON = ["冬", "冬", "春", "春", "春", "夏", "夏", "夏", "秋", "秋", "秋", "冬"];

/** 五行相生：木→火→土→金→水→木 */
export const SHENG = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
/** 五行相克：木克土、土克水、水克火、火克金、金克木 */
export const KE = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

export const isYangGan = (i) => i % 2 === 0;
export const isYangZhi = (i) => i % 2 === 0;

/** 十二将：将神名、五行（与地支五行同） */
export const JIANG_SHEN = [
  { name: "神后", wuxing: "水", xiang: "妇女、阴私、水路、暗昧" },
  { name: "大吉", wuxing: "土", xiang: "田土、房产、长者、迟滞" },
  { name: "功曹", wuxing: "木", xiang: "官吏、文书、道路、栋梁" },
  { name: "太冲", wuxing: "木", xiang: "门户、舟车、交易、雷动" },
  { name: "天罡", wuxing: "土", xiang: "争斗、牢狱、医药、坟茔" },
  { name: "太乙", wuxing: "火", xiang: "炉火、文书、惊怪、弓弩" },
  { name: "胜光", wuxing: "火", xiang: "光明、官禄、马匹、炎上" },
  { name: "小吉", wuxing: "土", xiang: "婚姻、酒食、园圃、妇人" },
  { name: "传送", wuxing: "金", xiang: "行人、道路、金铁、传递" },
  { name: "从魁", wuxing: "金", xiang: "金银、酒器、少女、口舌" },
  { name: "河魁", wuxing: "土", xiang: "印绶、坟墓、狱讼、犬马" },
  { name: "登明", wuxing: "水", xiang: "水厄、阴私、孩童、雨雪" },
];

/**
 * 十二贵神，按「起贵神」时的顺布次序排列：
 * 贵人→螣蛇→朱雀→六合→勾陈→青龙→天空→白虎→太常→玄武→太阴→天后。
 * zhi/gan 为该神的本位干支（贵人己丑、螣蛇丁巳……），五行取神之本属性。
 */
export const GUI_SHEN = [
  { name: "贵人", zhi: 1, gan: 5, wuxing: "土", xiang: "尊长、官贵、恩泽、和合" },
  { name: "螣蛇", zhi: 5, gan: 3, wuxing: "火", xiang: "惊恐、怪异、虚诈、缠绕" },
  { name: "朱雀", zhi: 6, gan: 2, wuxing: "火", xiang: "文书、口舌、信息、是非" },
  { name: "六合", zhi: 3, gan: 1, wuxing: "木", xiang: "婚姻、和合、交易、成事" },
  { name: "勾陈", zhi: 4, gan: 4, wuxing: "土", xiang: "田土、争讼、迟滞、勾连" },
  { name: "青龙", zhi: 2, gan: 0, wuxing: "木", xiang: "喜庆、财帛、迁升、生育" },
  { name: "天空", zhi: 10, gan: 4, wuxing: "土", xiang: "虚耗、欺诈、落空、欺瞒" },
  { name: "白虎", zhi: 8, gan: 6, wuxing: "金", xiang: "凶丧、道路、金伤、疾病" },
  { name: "太常", zhi: 7, gan: 5, wuxing: "土", xiang: "宴饮、衣食、礼仪、文书" },
  { name: "玄武", zhi: 0, gan: 8, wuxing: "水", xiang: "盗贼、暗昧、欺瞒、遗失" },
  { name: "太阴", zhi: 9, gan: 7, wuxing: "金", xiang: "阴私、妇女、暗中、密谋" },
  { name: "天后", zhi: 11, gan: 9, wuxing: "水", xiang: "妇女、恩泽、水事、阴柔" },
];

export const GUI_SHEN_INDEX = new Map(GUI_SHEN.map((g, i) => [g.name, i]));

/**
 * 天乙贵人（昼贵 / 夜贵），以日干取。
 * 口诀：甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸蛇兔藏，六辛逢马虎。
 */
export const TIAN_YI = [
  { day: 1, night: 7 },   // 甲：丑 / 未
  { day: 0, night: 8 },   // 乙：子 / 申
  { day: 11, night: 9 },  // 丙：亥 / 酉
  { day: 11, night: 9 },  // 丁：亥 / 酉
  { day: 1, night: 7 },   // 戊：丑 / 未
  { day: 0, night: 8 },   // 己：子 / 申
  { day: 1, night: 7 },   // 庚：丑 / 未
  { day: 6, night: 2 },   // 辛：午 / 寅
  { day: 5, night: 3 },   // 壬：巳 / 卯
  { day: 5, night: 3 },   // 癸：巳 / 卯
];

/** 六合：子丑、寅亥、卯戌、辰酉、巳申、午未 */
export const LIU_HE = [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
/** 六冲 */
export const LIU_CHONG = ZHI.map((_, i) => (i + 6) % 12);
/** 六害：子未、丑午、寅巳、卯辰、申亥、酉戌 */
export const LIU_HAI = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8];
/** 相破：子酉、丑辰、寅亥、卯午、巳申、未戌 */
export const XIANG_PO = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2];
/** 相刑（单向表，自刑返回自身） */
export const XIANG_XING = [3, 10, 5, 0, 4, 8, 6, 1, 2, 9, 7, 11];
/** 三合局：[三支, 局五行] */
export const SAN_HE = [
  { zhi: [8, 0, 4], wuxing: "水", name: "申子辰" },
  { zhi: [11, 3, 7], wuxing: "木", name: "亥卯未" },
  { zhi: [2, 6, 10], wuxing: "火", name: "寅午戌" },
  { zhi: [5, 9, 1], wuxing: "金", name: "巳酉丑" },
];
/** 三会方局 */
export const SAN_HUI = [
  { zhi: [2, 3, 4], wuxing: "木", name: "寅卯辰" },
  { zhi: [5, 6, 7], wuxing: "火", name: "巳午未" },
  { zhi: [8, 9, 10], wuxing: "金", name: "申酉戌" },
  { zhi: [11, 0, 1], wuxing: "水", name: "亥子丑" },
];

/** 天德贵人（以月建取），值可为天干或地支 */
export const TIAN_DE = [
  { token: "巳", isGan: false }, // 子月
  { token: "庚", isGan: true },  // 丑月
  { token: "丁", isGan: true },  // 寅月
  { token: "申", isGan: false }, // 卯月
  { token: "壬", isGan: true },  // 辰月
  { token: "辛", isGan: true },  // 巳月
  { token: "亥", isGan: false }, // 午月
  { token: "甲", isGan: true },  // 未月
  { token: "癸", isGan: true },  // 申月
  { token: "寅", isGan: false }, // 酉月
  { token: "丙", isGan: true },  // 戌月
  { token: "乙", isGan: true },  // 亥月
];

/** 月德贵人：寅午戌月丙、申子辰月壬、亥卯未月甲、巳酉丑月庚 */
export function yueDeGan(monthZhi) {
  if ([2, 6, 10].includes(monthZhi)) return 2; // 寅午戌 → 丙
  if ([8, 0, 4].includes(monthZhi)) return 8;  // 申子辰 → 壬
  if ([11, 3, 7].includes(monthZhi)) return 0; // 亥卯未 → 甲
  return 6;                                     // 巳酉丑 → 庚
}

/** 天喜（以月建季取）：春戌、夏丑、秋辰、冬未 */
export function tianXiZhi(monthZhi) {
  if ([2, 3, 4].includes(monthZhi)) return 10;
  if ([5, 6, 7].includes(monthZhi)) return 1;
  if ([8, 9, 10].includes(monthZhi)) return 4;
  return 7;
}

/** 驿马：申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳 */
export function yiMaZhi(zhi) {
  if ([8, 0, 4].includes(zhi)) return 2;
  if ([2, 6, 10].includes(zhi)) return 8;
  if ([5, 9, 1].includes(zhi)) return 11;
  return 5;
}

/** 三合局的三个衍生神煞：将星（中神）、华盖（墓库）、劫煞、灾煞、亡神 */
export function sanHeShenSha(zhi) {
  const groups = [
    { base: [8, 0, 4], jiang: 0, hua: 4, jie: 5, zai: 6, wang: 11 }, // 申子辰
    { base: [11, 3, 7], jiang: 3, hua: 7, jie: 8, zai: 9, wang: 2 }, // 亥卯未
    { base: [2, 6, 10], jiang: 6, hua: 10, jie: 11, zai: 0, wang: 5 }, // 寅午戌
    { base: [5, 9, 1], jiang: 9, hua: 1, jie: 2, zai: 3, wang: 8 },  // 巳酉丑
  ];
  const g = groups.find((x) => x.base.includes(zhi));
  if (!g) return null;
  return { jiangXing: g.jiang, huaGai: g.hua, jieSha: g.jie, zaiSha: g.zai, wangShen: g.wang };
}

/** 天赦日：春戊寅、夏甲午、秋戊申、冬甲子 */
export function tianShe(monthZhi) {
  if ([2, 3, 4].includes(monthZhi)) return { gan: 4, zhi: 2 };
  if ([5, 6, 7].includes(monthZhi)) return { gan: 0, zhi: 6 };
  if ([8, 9, 10].includes(monthZhi)) return { gan: 4, zhi: 8 };
  return { gan: 0, zhi: 0 };
}

/** 六十甲子纳音（每两柱一名） */
export const NA_YIN = [
  "海中金", "炉中火", "大林木", "路旁土", "剑锋金", "山头火",
  "涧下水", "城头土", "白蜡金", "杨柳木", "泉中水", "屋上土",
  "霹雳火", "松柏木", "长流水", "沙中金", "山下火", "平地木",
  "壁上土", "金箔金", "覆灯火", "天河水", "大驿土", "钗钏金",
  "桑柘木", "大溪水", "沙中土", "天上火", "石榴木", "大海水",
];

/** 五行配色（供 Web 演示使用） */
export const WUXING_COLOR = {
  木: "#2f7a4d", 火: "#c0392b", 土: "#8a6d3b", 金: "#7d7d8a", 水: "#1f4e79",
};
