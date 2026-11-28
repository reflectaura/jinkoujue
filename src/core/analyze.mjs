/**
 * 课体分析：六亲、旺衰、支间关系、三合三会、空亡、神煞与要点。
 *
 * 金口诀以「日干为主、月令为纲」，四位（人元、贵神、将神、地分）
 * 通过与日干、月令的生克关系定吉凶趋向。本模块只陈述可复核的结构，
 * 不做吉凶断语，结论供研习参考。
 */
import {
  GAN, ZHI, SHENG, KE, LIU_HE, LIU_CHONG, LIU_HAI, XIANG_PO, XIANG_XING,
  SAN_HE, SAN_HUI, TIAN_DE, yueDeGan, tianXiZhi, yiMaZhi, sanHeShenSha,
} from "./constants.mjs";

/** 六亲（以日干五行为「我」） */
export function liuQin(me, other) {
  if (me === other) return "兄弟";
  if (SHENG[me] === other) return "子孙";
  if (SHENG[other] === me) return "父母";
  if (KE[me] === other) return "妻财";
  return "官鬼";
}

/** 旺相休囚死（以月令五行为纲） */
export function wangShuai(wx, monthWx) {
  if (wx === monthWx) return "旺";
  if (SHENG[monthWx] === wx) return "相";
  if (SHENG[wx] === monthWx) return "休";
  if (KE[wx] === monthWx) return "囚";
  return "死";
}

const RELATION_CHECKS = [
  { type: "六合", key: "合", test: (a, b) => LIU_HE[a] === b, note: "合主和合、牵连、事缓而成" },
  { type: "六冲", key: "冲", test: (a, b) => LIU_CHONG[a] === b, note: "冲主动摇、分离、快而不稳" },
  { type: "相刑", key: "刑", test: (a, b) => XIANG_XING[a] === b || XIANG_XING[b] === a, note: "刑主是非、纠缠、内耗" },
  { type: "六害", key: "害", test: (a, b) => LIU_HAI[a] === b, note: "害主暗损、隔阻、离心" },
  { type: "相破", key: "破", test: (a, b) => XIANG_PO[a] === b, note: "破主破损、中途生变" },
];

export function analyze(chart) {
  const dayGanIndex = chart.pillars.day.ganIndex;
  const dayWx = chart.pillars.day.ganWuxing;
  const monthZhi = chart.pillars.month.zhiIndex;
  const monthWx = chart.pillars.month.zhiWuxing;
  const kong = chart.xunKong.map((z) => ZHI.indexOf(z));

  const entries = [
    { role: "人元", kind: "gan", label: chart.four.renYuan.gan, name: chart.four.renYuan.gan, index: chart.four.renYuan.ganIndex, wuxing: chart.four.renYuan.wuxing },
    { role: "贵神", kind: "zhi", label: chart.four.guiShen.name + chart.four.guiShen.zhi, name: chart.four.guiShen.name, index: chart.four.guiShen.zhiIndex, wuxing: chart.four.guiShen.wuxing },
    { role: "将神", kind: "zhi", label: chart.four.jiangShen.name + chart.four.jiangShen.zhi, name: chart.four.jiangShen.name, index: chart.four.jiangShen.zhiIndex, wuxing: chart.four.jiangShen.wuxing },
    { role: "地分", kind: "zhi", label: chart.four.diFen.zhi, name: chart.four.diFen.zhi, index: chart.four.diFen.zhiIndex, wuxing: chart.four.diFen.wuxing },
  ];

  const positions = entries.map((e) => ({
    role: e.role,
    kind: e.kind,
    label: e.label,
    wuxing: e.wuxing,
    liuQin: liuQin(dayWx, e.wuxing),
    wangShuai: wangShuai(e.wuxing, monthWx),
    kong: e.kind === "zhi" ? kong.includes(e.index) : false,
    shengRiGan: SHENG[e.wuxing] === dayWx,
    keRiGan: KE[e.wuxing] === dayWx,
  }));

  // ── 支间关系 ────────────────────────────────────────────────
  const zhiEntries = entries.filter((e) => e.kind === "zhi");
  const relations = [];
  for (let i = 0; i < zhiEntries.length; i++) {
    for (let j = i + 1; j < zhiEntries.length; j++) {
      const a = zhiEntries[i];
      const b = zhiEntries[j];
      const pairName = ZHI[a.index] + ZHI[b.index];
      if (a.index === b.index) {
        relations.push({ type: "同支", pair: [a.role, b.role], detail: pairName + "伏吟", note: "同支叠见，事多重复、迟滞" });
        continue;
      }
      for (const check of RELATION_CHECKS) {
        if (check.test(a.index, b.index)) {
          relations.push({ type: check.type, pair: [a.role, b.role], detail: pairName + check.key, note: check.note });
        }
      }
    }
  }

  // ── 三合、三会 ──────────────────────────────────────────────
  const zhiSet = zhiEntries.map((e) => e.index);
  const groups = [];
  for (const g of SAN_HE) {
    const hit = g.zhi.filter((z) => zhiSet.includes(z));
    if (hit.length === 3) groups.push({ type: "三合局", name: g.name, wuxing: g.wuxing, members: g.zhi, full: true });
    else if (hit.length === 2) groups.push({ type: "半合", name: g.name, wuxing: g.wuxing, members: hit, full: false });
  }
  for (const g of SAN_HUI) {
    const hit = g.zhi.filter((z) => zhiSet.includes(z));
    if (hit.length === 3) groups.push({ type: "三会方", name: g.name, wuxing: g.wuxing, members: g.zhi, full: true });
    else if (hit.length === 2) groups.push({ type: "半会", name: g.name, wuxing: g.wuxing, members: hit, full: false });
  }

  // ── 五行统计 ────────────────────────────────────────────────
  const wuxingCount = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of positions) wuxingCount[p.wuxing] += 1;

  // ── 神煞 ────────────────────────────────────────────────────
  const shenSha = [];
  const push = (name, target, roles, note) => shenSha.push({ name, target, roles, note });

  const matchZhi = (z) => positions.filter((p) => p.kind === "zhi" && p.label.endsWith(ZHI[z])).map((p) => p.role);
  const dayZhi = chart.pillars.day.zhiIndex;

  const guiRoles = matchZhi(chart.guiRen.zhi);
  if (guiRoles.length) push("天乙贵人", ZHI[chart.guiRen.zhi], guiRoles, "贵人临位，主有扶助、得人提携");

  const de = TIAN_DE[monthZhi];
  if (de.isGan) {
    const hit = positions.filter((p) => p.kind === "gan" && p.name === de.token);
    if (hit.length) push("天德贵人", de.token, hit.map((p) => p.role), "以月建取，主解厄");
  } else {
    const hit = matchZhi(ZHI.indexOf(de.token));
    if (hit.length) push("天德贵人", de.token, hit, "以月建取，主解厄");
  }

  const yueDe = GAN[yueDeGan(monthZhi)];
  const yueDeHit = positions.filter((p) => p.kind === "gan" && p.name === yueDe);
  if (yueDeHit.length) push("月德贵人", yueDe, yueDeHit.map((p) => p.role), "以月建取，主转凶为吉");

  const xi = tianXiZhi(monthZhi);
  const xiHit = matchZhi(xi);
  if (xiHit.length) push("天喜", ZHI[xi], xiHit, "主喜庆、和合");

  for (const base of [{ name: "日支", zhi: dayZhi }, { name: "月建", zhi: monthZhi }]) {
    const ma = yiMaZhi(base.zhi);
    const maHit = matchZhi(ma);
    if (maHit.length) push("驿马", ZHI[ma], maHit, "以" + base.name + "取，主迁动、出行");
  }

  const ss = sanHeShenSha(dayZhi);
  if (ss) {
    const table = [
      ["将星", ss.jiangXing, "主执掌、居中调度"],
      ["华盖", ss.huaGai, "主孤高、艺业、宗教"],
      ["劫煞", ss.jieSha, "主争夺、破财"],
      ["灾煞", ss.zaiSha, "主灾病、意外"],
      ["亡神", ss.wangShen, "主失脱、暗昧"],
    ];
    for (const [name, z, note] of table) {
      const hit = matchZhi(z);
      if (hit.length) push(name, ZHI[z], hit, note);
    }
  }

  // ── 要点 ────────────────────────────────────────────────────
  const points = [];
  points.push(
    "日干 " + chart.pillars.day.gan + "（" + dayWx + "）生于 " + ZHI[monthZhi] + " 月，" +
    "日干对月令为「" + wangShuai(dayWx, monthWx) + "」。"
  );
  points.push(
    "四位五行：木" + wuxingCount.木 + " 火" + wuxingCount.火 + " 土" + wuxingCount.土 +
    " 金" + wuxingCount.金 + " 水" + wuxingCount.水 + "。"
  );

  const shengCount = positions.filter((p) => p.shengRiGan).length;
  const keCount = positions.filter((p) => p.keRiGan).length;
  if (shengCount) points.push("四位中生助日干者 " + shengCount + " 位（" + positions.filter((p) => p.shengRiGan).map((p) => p.role).join("、") + "）。");
  if (keCount) points.push("四位中克制日干者 " + keCount + " 位（" + positions.filter((p) => p.keRiGan).map((p) => p.role).join("、") + "）。");

  const kongRoles = positions.filter((p) => p.kong).map((p) => p.role);
  if (kongRoles.length) points.push("落旬空者：" + kongRoles.join("、") + "（旬空主虚、主迟，须待出空）。");

  for (const g of groups.filter((x) => x.full)) {
    points.push(g.type + "「" + g.name + "」成局，化 " + g.wuxing + " 气，事体牵连成势。");
  }
  for (const r of relations) {
    if (r.type === "六冲" || r.type === "相刑" || r.type === "六害") {
      points.push(r.pair[0] + "与" + r.pair[1] + r.type + "（" + r.detail + "），" + r.note + "。");
    }
  }
  if (chart.monthGeneral.boundaryHint) points.push(chart.monthGeneral.boundaryHint + "，月将取用宜复核。");

  return {
    dayMaster: { gan: chart.pillars.day.gan, wuxing: dayWx, wangShuai: wangShuai(dayWx, monthWx) },
    monthCommand: { zhi: ZHI[monthZhi], wuxing: monthWx },
    positions,
    wuxingCount,
    relations,
    groups,
    shenSha,
    kong: chart.xunKong,
    points,
    disclaimer: "本盘为传统术数排演，结论仅供参考，不构成任何决策依据。",
  };
}
