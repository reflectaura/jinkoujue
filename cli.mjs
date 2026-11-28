#!/usr/bin/env node
/**
 * 命令行起课。
 *
 *   node cli.mjs --at "2024-06-01 14:30" --lon 116.4 --difeng 午
 *   node cli.mjs --at "2024-06-01 14:30" --difeng 3 --mode liuhe --json
 */
import { castChart } from "./src/core/chart.mjs";
import { formatText } from "./src/core/format.mjs";
import { VERSION } from "./src/index.mjs";

const USAGE = [
  "大六壬金口诀起盘 v" + VERSION,
  "",
  "用法：",
  "  node cli.mjs [选项]",
  "",
  "选项：",
  "  -a, --at <时间>       起课时刻，\"2024-06-01 14:30\" 或 \"2024-06-01\"（默认当前）",
  "  -d, --difeng <地分>   地支名（子丑寅…）或报数 1-12（必填）",
  "  -l, --lon <经度>      东经度数，给定则换算真太阳时（如 116.4）",
  "  -t, --tz <时区>       时区偏移小时数（默认 8，即北京时间）",
  "  -m, --mode <模式>     月将取法：zhongqi（太阳过宫，默认）/ liuhe（月建六合）",
  "  -g, --general <地支>  手动指定月将",
  "  -n, --day-night <d/n> 昼夜：day / night（默认按时辰自动）",
  "  -b, --no-brand        不输出课盘末尾的线上平台署名",
  "  -j, --json            输出 JSON",
  "  -h, --help            显示帮助",
  "",
  "示例：",
  "  node cli.mjs -a \"2003-12-31 11:20\" -d 酉",
  "  node cli.mjs -a \"2024-06-01 14:30\" -l 116.4 -d 3",
].join("\n");

function parseArgs(argv) {
  const opts = {};
  const alias = {
    "-a": "at", "--at": "at",
    "-d": "difeng", "--difeng": "difeng",
    "-l": "longitude", "--lon": "longitude", "--longitude": "longitude",
    "-t": "tzOffset", "--tz": "tzOffset",
    "-m": "monthGeneralMode", "--mode": "monthGeneralMode",
    "-g": "monthGeneral", "--general": "monthGeneral",
    "-n": "dayNight", "--day-night": "dayNight",
    "-b": "noBrand", "--no-brand": "noBrand",
    "-j": "json", "--json": "json",
    "-h": "help", "--help": "help",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const key = alias[arg];
    if (!key) throw new Error("未知参数：" + arg);
    if (key === "json" || key === "help" || key === "noBrand") {
      opts[key] = true;
      continue;
    }
    const value = argv[++i];
    if (value === undefined) throw new Error("参数 " + arg + " 缺少取值");
    opts[key] = value;
  }
  return opts;
}

function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message + "\n");
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }
  if (opts.help) {
    console.log(USAGE);
    return;
  }
  if (!opts.difeng) {
    console.error("缺少 --difeng（地分）。\n");
    console.error(USAGE);
    process.exitCode = 2;
    return;
  }

  const input = { at: opts.at ?? new Date().toISOString(), difeng: opts.difeng };
  if (opts.longitude !== undefined) input.longitude = Number(opts.longitude);
  if (opts.tzOffset !== undefined) input.tzOffset = Number(opts.tzOffset);
  if (opts.monthGeneralMode) input.monthGeneralMode = opts.monthGeneralMode;
  if (opts.monthGeneral) input.monthGeneral = opts.monthGeneral;
  if (opts.dayNight) input.dayNight = opts.dayNight === "day" || opts.dayNight === "d" ? "day" : "night";

  try {
    const chart = castChart(input);
    const text = formatText(chart, { branding: !opts.noBrand });
    console.log(opts.json ? JSON.stringify(chart, null, 2) : text);
  } catch (err) {
    console.error("起课失败：" + err.message);
    process.exitCode = 1;
  }
}

main();
