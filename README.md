<div align="center">

# 大六壬金口诀 · 起盘

### 起课算法应该能被验证、被复算、被任何人拿走用

[![CI](https://github.com/reflectaura/jinkoujue/actions/workflows/ci.yml/badge.svg)](https://github.com/reflectaura/jinkoujue/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![零依赖](https://img.shields.io/badge/dependencies-0-success.svg)](./package.json)

**简体中文** · [繁體中文](./README.zh-Hant.md)

[网页起课](https://reflectaura.github.io/jinkoujue/) · [下载离线包](https://github.com/reflectaura/jinkoujue/releases/latest) · [讨论区](https://github.com/reflectaura/jinkoujue/discussions) · [线上平台](https://www.reflectaura.com/?from=gh-readme)

</div>

输入时间、经度与地分，输出**四柱、地分、将神、贵神、人元**构成的四课，并给出六亲、旺衰、支间关系、神煞与要点。

太阳视黄经由 **VSOP87D 截断级数**实时计算：节气、月建、月将、真太阳时都不查表、不联网、不依赖任何星历文件，**零依赖**，可离线运行、可逐年复算。

## 三种打开方式

| 方式 | 适合 | 怎么做 |
|---|---|---|
| **网页** | 大多数人 | 打开 [在线起课](https://reflectaura.github.io/jinkoujue/)，填时间与地分 |
| **一句话** | 不想碰命令行 | 把下面的指令发给任何能操作电脑的 AI（扣子、Claude、本机终端里的助手） |
| **下载 / 命令行** | 要离线、要批量 | 解压 zip 后 `node serve.mjs`，或 `node cli.mjs -a "2024-06-01 14:30" -d 午` |

```text
帮我从 GitHub 安装 reflectaura/jinkoujue，在本地启动，并把页面打开（http://127.0.0.1:8080）
```

> 收到这句的 AI 会自行 clone 仓库、检查 Node 版本、启动本地服务，不需要使用者懂 git。手动安装步骤见下面「快速开始」。
>
> **它实际会做的事**：`git clone --depth 1`（约 630 KB、48 个文件，约 2 秒）→ `node serve.mjs 8080`（约 1 秒）→ 浏览器打开 `http://127.0.0.1:8080`。前提只有一条：电脑装好 **Node.js 18+**；项目零依赖，**不需要 `npm install`**。
>
> 已实测：首页、`/src/index.mjs`、`/web/share.js`、`/api/health`、`/api/chart` 全部 200，课盘与命令行输出一致。端口 8080 被占用时服务会直接提示换端口（`node serve.mjs 8081`），不再抛一堆堆栈。

## 为什么不是又一个排盘网页

|  | 本项目 | 常见在线排盘 |
|---|---|---|
| 运行方式 | 纯前端 ESM，可离线 | 依赖服务器、常需登录 |
| 第三方依赖 | **0** | 通常几十个包 |
| 节气与月将 | VSOP87D 视黄经实时推算，误差 ±6 秒 | 查表，节气交界易错 |
| 真太阳时 | 经度时差 + 均时差 | 多数不提供 |
| 可复算 | 同输入永远同输出，课例由测试锁定 | 算法不公开 |
| 可编程 | 库 / CLI / HTTP / JSON 四种入口 | 只能点按钮 |
| 分享 | 一键生成 1080×1440 课盘图 | 截图 |
| 许可 | MIT | 闭源 |

## 特性

| | |
|---|---|
| **四柱** | 立春换年、节气换月（五虎遁）、23:00 子初换日、五鼠遁起时 |
| **真太阳时** | 经度时差 + 均时差，均时差由太阳视黄经导出 |
| **节气/月将** | 黄经 315° 起立春，270° 起丑将（太阳过宫），可切换「月建六合」 |
| **四位** | 人元、贵神、将神、地分，四者均带遁干与五行 |
| **贵神** | 日干起天乙贵人（昼贵/夜贵），按贵人落宫定顺逆布十二贵神 |
| **分析** | 六亲、旺衰、六合六冲六害相破相刑、三合三会、旬空、神煞 |
| **输出** | 结构化 JSON + 中文课盘文本（可直接复制到微信/抖音） |
| **分享图** | 一键生成 1080×1440 竖版课盘图（canvas 绘制，无依赖） |
| **运行环境** | 浏览器原生 ESM + Node.js ≥ 18，无构建、无依赖 |

## 联系与交流

- **线上平台**：<https://www.reflectaura.com/?from=gh-readme> —— 在线排盘与更多课例
- **讨论区**：[Discussions](https://github.com/reflectaura/jinkoujue/discussions) —— 提问、排盘实例、报错、功能建议，优先在这里发
- **问题追踪**：[Issues](https://github.com/reflectaura/jinkoujue/issues)

> 课盘文本末尾的「· 线上排盘 www.reflectaura.com」是本项目的出品方署名，可以关闭；换成自己的站点只需改一个文件，见 [docs/promotion.md](./docs/promotion.md)。
>
> README 与网页里的外链都带 `?from=` 参数（`gh-readme` / `gh-about` / `pages` / `zip`），用来区分来源；自己投放时沿用同一套约定即可。

## 快速开始

### 1. 网页

浏览器不允许 `file://` 页面加载 ES 模块，所以需要一个本地静态服务器（仓库自带零依赖版）：

```bash
node serve.mjs          # 打开 http://localhost:8080
node serve.mjs 3000     # 指定端口
```

也可用任一静态服务器，如 `python -m http.server 8080`、`npx serve`。

`serve.mjs` 同时提供 JSON 接口（见下文「HTTP 接口」），并带 CORS 头，可供 AI 平台当工具调用。

发布到 GitHub Pages：仓库 **Settings → Pages → Source: Deploy from a branch → main / (root)**。
由于页面用相对路径引用 `./src/`、`./web/`，从仓库根发布后可正常工作。
完全没接触过 GitHub？照 **[docs/step-by-step.md](./docs/step-by-step.md)** 做：9 个步骤、每个按钮中英对照、每步都写「你应该看到什么」和出错怎么办。
从注册账号到自定义域名的完整细节见 [docs/deploy.md](./docs/deploy.md)。

### 2. 命令行

```bash
node cli.mjs -a "2024-06-01 14:30" -l 116.4 -d 午
node cli.mjs -a "2003-12-30 11:20" -d 酉            # 金口诀课例
node cli.mjs -a "2024-06-01 14:30" -d 3 --json      # 报数取地分，输出 JSON
node cli.mjs -a "2024-06-01 14:30" -d 午 -b         # -b 不输出末尾署名
node cli.mjs -h
```

全局安装后可直接用 `jinkoujue` 命令：

```bash
npm install -g .
jinkoujue -a "2024-06-01 14:30" -d 午
```

### 3. 作为库

```js
import { castChart, formatText } from "./src/index.mjs";

const chart = castChart({
  at: "2024-06-01 14:30",   // 起课时刻（本地钟表时间）
  tzOffset: 8,               // 时区，默认 8（北京时间）
  longitude: 116.4,          // 给定则换算真太阳时定时辰
  difeng: "午",              // 地分：地支名或 1–12 报数
  monthGeneralMode: "zhongqi", // zhongqi（太阳过宫）| liuhe（月建六合）
  dayNight: "auto",          // auto | day | night
});

console.log(chart.pillars.day.name);     // 日柱
console.log(chart.four.jiangShen.name);  // 将神
console.log(formatText(chart));          // 中文课盘
```

`castChart` 返回的 `chart` 包含 `time`、`pillars`、`monthGeneral`、`guiRen`、`four`、`xunKong`、`analysis` 等字段，全部可 JSON 序列化。

### 4. HTTP 接口

```bash
node serve.mjs 8080
```

| 接口 | 说明 |
|---|---|
| `GET /api/health` | 健康检查，返回 `{"ok":true,"version":"1.3.2"}` |
| `GET /api/chart?at=2024-06-01%2014:30&difeng=午` | 返回 JSON：`{ok, chart, summary}` |
| 同上加 `&format=text` | 直接返回课盘纯文本 |
| `POST /api/chart` | JSON body，字段同 CLI 参数 |

参数：`at`、`difeng`（必填），`lon`、`tz`、`mode`、`general`、`daynight`、`number` 可选。缺参返回 400 与中文错误信息。

**默认只监听 `127.0.0.1`**，其他设备与平台插件都连不上；确需对外才用 `node serve.mjs 8080 0.0.0.0`（会打印警告）。不想开接口也有替代路径，见 [docs/integration.md](./docs/integration.md) 的「不想开公网 API？完全可以」。

```bash
curl "http://127.0.0.1:8080/api/chart?at=2003-12-30%2011:20&difeng=酉&format=text"
```

把它接到 DeepSeek / 豆包（扣子）/ 通义 / Kimi / ChatGPT 的工具调用，以及各平台能力对照与联调清单，见 **[docs/integration.md](./docs/integration.md)**。

### 5. 下载与接入 AI 平台

- **下载离线包**：<https://github.com/reflectaura/jinkoujue/releases/latest>（`jinkoujue-v1.3.2.zip`），解压后 `node serve.mjs`，浏览 <http://127.0.0.1:8080>
- **部署公网接口**：仓库自带 `api/` 目录，Vercel 导入即可，得到 `/api/chart` 与 `/api/health`
- **装进豆包（扣子 Coze）**：把 `docs/openapi.yaml` 导入 Coze 插件 → 建 Bot → 发布到豆包
- **接进 DeepSeek**：开放平台 API 工具调用可以；网页版 / App 不支持装插件
- **能力对照与逐步操作**：[docs/ai-platforms.md](./docs/ai-platforms.md)

## 分享图

网页点「保存分享图」，直接得到 1080×1440 的竖版 PNG：标题、四柱、四位、月将贵人旬空、三条要点、署名与免责声明，发朋友圈 / 抖音 / 小红书不用再截图拼图。

- 版式是纯函数：`web/share.js` 的 `shareCardOps(chart)` 只产出「画什么」的指令数组，可在 Node 里断言（见 `test/share.test.mjs`），不依赖浏览器
- 改配色、字号、加二维码只改 `web/share.js` 一处；`renderShareCard(ctx, ops)` 负责把指令画到 canvas，`downloadShareCard(chart)` 负责导出 PNG
## 起课示例

```bash
$ node cli.mjs -a "2003-12-30 11:20" -d 酉
```

```text
大六壬金口诀课盘
起课时间：2003-12-30 11:20:00（北京时间）
四　　柱：癸未 甲子 丁丑 丙午
月　　建：子　月将：丑（大吉，太阳过宫）
昼　　夜：昼（卯至申）　天乙贵人：亥（顺行）
旬　　空：申、酉

── 四位 ──
人元  己        土
贵神  太阴      己酉
将神  天罡      甲辰
地分  酉        金

── 分析 ──
人元  己        土    子孙    囚
贵神  太阴酉    金    妻财    休　空
将神  天罡辰    土    子孙    囚
地分  酉        金    妻财    休　空

关系：贵神-将神六合；贵神-地分同支；将神-地分六合
神煞：将星(贵神/地分)

· 日干 丁（火）生于 子 月，日干对月令为「死」。
· 四位五行：木0 火0 土2 金2 水0。
· 落旬空者：贵神、地分（旬空主虚、主迟，须待出空）。

· 线上排盘 www.reflectaura.com

本盘为传统术数排演，结论仅供参考，不构成任何决策依据。
```

此例即《六壬金口诀》通行课例（癸未年 甲子月 丁丑日 丙午时，月将丑、地分酉），人元己、贵神太阴己酉、将神天罡甲辰与本项目输出逐字一致，见 [test/chart.test.mjs](./test/chart.test.mjs)。

## 参数

| 参数 | 说明 |
|---|---|
| `at` | 起课时刻，`"YYYY-MM-DD HH:mm"`；也接受 `Date` 或毫秒时间戳 |
| `tzOffset` | 时区偏移（小时），默认 `8` |
| `longitude` | 东经度数；给定则用真太阳时定时辰，否则直接用钟表时间 |
| `difeng` | 地分：地支名（`"午"`）或 1–12 报数 |
| `monthGeneralMode` | `zhongqi` 太阳过宫（默认，中气换将） / `liuhe` 月建六合 |
| `monthGeneral` | 手动指定月将地支，覆盖自动推演 |
| `dayNight` | `auto`（卯至申为昼）/ `day` / `night` |

## 起课六步

1. **起四柱** —— 真太阳时定时辰；立春换年、节气换月、子初换日。
2. **起地分** —— 由问事所落方位或报数取一支。
3. **起将神** —— `将神 = (月将 + 地分 − 时支) mod 12`，即「月将加时方上传」。
4. **起贵神** —— 日干起天乙贵人，贵人临亥子丑寅卯辰顺布、临巳午未申酉戌逆布。
5. **起人元** —— 五鼠遁：`人元 = 五鼠遁(日干, 地分)`。
6. **起天干** —— 将神、贵神同样以五鼠遁遁出其干，得「甲辰」「己酉」之类。

顺逆与贵人表、十二贵神本位干支、月将换将表、六亲旺衰与神煞取法，全部推导与出处见 **[docs/algorithm.md](./docs/algorithm.md)**。

## 天文精度

节气与月将由太阳视黄经判定，采用 VSOP87D 地球黄经级数（截断）+ 章动 + 光行差 + FK5 改正：

| 项目 | 本项目 | 天文年历 | 差 |
|---|---|---|---|
| 2024 立春（315°） | 2024-02-04 16:26:59 | 16:26:53 | +6 s |
| 2024 冬至（270°） | 2024-12-21 17:20:26 | 17:20:20 | +6 s |
| 均时差 2024-11-03 | +16.46 min | +16.4 min | — |
| 均时差 2024-02-11 | −14.18 min | −14.2 min | — |

精度足以保证节气交界前后数分钟内的换月、换将判断正确（边界 ±6 秒，传统排盘远不需要）。

## 目录结构

```text
.
├── index.html              # 网页演示（GitHub Pages 入口）
├── cli.mjs                 # 命令行
├── serve.mjs               # 零依赖静态服务器 + JSON 接口（含 CORS）
├── README.zh-Hant.md       # 繁體中文说明
├── src
│   ├── index.mjs           # 公共入口
│   ├── core
│   │   ├── branding.mjs    # 线上平台署名（唯一配置点）
│   │   ├── constants.mjs   # 干支、五行、将神、贵神、神煞等常量表
│   │   ├── ganzhi.mjs      # 四柱、五鼠遁、五虎遁、旬空
│   │   ├── chart.mjs       # 起课主流程
│   │   ├── analyze.mjs     # 六亲、旺衰、关系、神煞、要点
│   │   └── format.mjs      # 中文课盘文本
│   └── astro
│       ├── julian.mjs      # 儒略日、时区换算
│       ├── sun.mjs         # 太阳视黄经、均时差、ΔT
│       ├── terms.mjs       # 二十四节气、中气、月将
│       └── vsop87d-earth.mjs # VSOP87D 截断系数
├── web
│   ├── style.css
│   ├── app.js              # 表单 → 起课 → 渲染
│   └── share.js            # 分享图版式（纯函数）+ canvas 绘制
├── scripts
│   ├── selfcheck.mjs       # 一键自检（13 项，含本地服务启停）
│   └── setup-repo.mjs      # 把占位用户名换成你自己的
├── test                    # node:test 单元测试（含分享图版式断言）
├── docs
│   ├── algorithm.md        # 算法与出处
│   ├── step-by-step.md     # 小白的 9 步上架手册（中英对照）
│   ├── deploy.md           # 上架 GitHub 与 Pages 发布
│   ├── integration.md      # 平台接入与联调清单
│   └── promotion.md        # 讨论区开通与署名植入流程
└── .github
    ├── ISSUE_TEMPLATE/config.yml
    ├── DISCUSSION_TEMPLATE   # 讨论区发帖模板（问答/建议/实例）
    └── workflows/ci.yml
```

## 自检与测试

部署或改动后先跑一键自检（打印 ✔/✘ 清单，全绿即可用，退出码即结果）：

```bash
node scripts/selfcheck.mjs
```

覆盖运行环境、日柱锚点、节气时刻、均时差、经典课例、口诀两例、真太阳时、子初换日、文本输出、线上平台署名、分享图排版、本地服务启停，共 13 项。

单元测试：

```bash
node --test
# 或逐个运行（不经测试运行器，任何环境都可用）
node test/ganzhi.test.mjs
node test/astro.test.mjs
node test/chart.test.mjs
node test/branding.test.mjs
node test/share.test.mjs
```

覆盖：六十甲子锚点（1900-01-01 甲戌、1949-10-01 甲子）、五鼠遁/五虎遁、旬空、立春与冬至时刻、均时差、口诀「月将加时」三例、课例四位、真太阳时、子初换日、昼夜贵人、月将两法差异、文本输出、线上平台署名开关、分享图版式。

## 已知约定与局限

- **月将两法**：默认「太阳过宫」（中气换将，正统六壬）；「月建六合」在节后至中气前约半月内会差一位（如大雪后、冬至前：过宫为寅将，六合为丑将）。两种取法都能在参数里切换，README 不替读者做取舍。
- **贵神遁干**：本实现按「以日干五鼠遁至该神本位支」取干（课例中贵神太阴临酉得己酉）。部分流派改用神之本位干（太阴即辛酉），如需严格遵循某派，可自行在 `src/core/chart.mjs` 中替换 `guiGan` 的取法。
- **地分**：地分由问事方位或报数决定，带主观性，程序只负责换算，不判断取用是否得当。
- **真太阳时**：不提供经度时按钟表时间（默认北京时间）计算；经度取东经为正。
- **流年/大运**：本项目只做「起课」，不排大运流年，也不做吉凶断语。
- **线上平台署名**：课盘文本末尾、网页结果卡片、JSON 的 `branding` 字段会带上 `www.reflectaura.com`，用于标注出品方。关闭方式：`formatText(chart, { branding: false })` 或 `node cli.mjs … --no-brand`；换成自己的站点只改 `src/core/branding.mjs` 里的一个常量，步骤见 [docs/promotion.md](./docs/promotion.md)。

## 常见问题

**网页打开是空白 / 控制台报 `Failed to load module script`？**
浏览器禁止 `file://` 加载 ES 模块，必须用 `node serve.mjs`（或任意静态服务器）通过 HTTP 访问；部署到 Pages 时确认 `src/`、`web/` 目录都已上传，且路径大小写与仓库一致。

**能不能直接上架到手机应用商店或微信小程序？**
需要改造：小程序要把 `.mjs` 的 `export` 改成 CommonJS 并写 WXML 页面（算法层只用到 `Math`，可整体搬运）；想要「装到桌面」则可加 `manifest.json` + Service Worker 做成 PWA。

**AI 平台能自己起课吗？**
不能。模型不知道这套算法，必须调用你部署的 `/api/chart`（工具调用），或由你本地 `node cli.mjs` 生成课盘文本再贴给它。详见 [docs/integration.md](./docs/integration.md)。

## 免责声明

本工具以传统术数规则排演课盘，属文化研习与技术演示，**不构成任何医疗、法律、投资或其他决策依据**。使用者据此作出的任何判断与行为，与本项目作者无关。

## License

[MIT](./LICENSE)