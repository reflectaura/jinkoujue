# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.3.2] - 2026-11-29

### 新增

- 自检 12 项 → 13 项：新增「本地服务启停」——自动挑一个空闲端口拉起 `serve.mjs`，校验首页、`/api/health`、`/api/chart` 后退出，等于每次自检都把一句话安装的链路走一遍。

### 变更

- 一句话安装补前提与实测：网页 hero 第二格与 README 均注明「需要 Node.js 18+、零依赖、不需要 `npm install`」，并写出 AI 实际执行的三步与耗时（clone 约 2 秒 / 630 KB / 48 个文件，启动约 1 秒）。
- `serve.mjs` 端口被占用时打印中文提示与换端口命令（`node serve.mjs 8081`）后以退出码 1 结束，不再输出堆栈。
- 版本号 1.3.1 → 1.3.2。
## [1.3.1] - 2026-11-29

### 变更

- 作者与仓库地址改为 **reflectaura**：`github.com/reflectaura/jinkoujue`，Pages 变为 `reflectaura.github.io/jinkoujue`；旧的 `3604960352` 地址由 GitHub 自动 301 跳转。
- 提交作者统一为 `ReflectAura <362329406+reflectaura@users.noreply.github.com>`（保留原始提交时间）。
- 文档、网页、脚本里的 49 处旧用户名全部替换；新增 `scripts/rename-owner.mjs`，以后换名字一条命令搞定（`--check` 只统计）。
- 版本号 1.3.0 → 1.3.1。

## [1.3.0] - 2026-11-29

### 新增

- 分享图：`web/share.js` 把课盘渲染成 1080×1440 竖版 PNG（标题、四柱、四位、月将贵人旬空、三条要点、署名与免责声明），网页操作区一键下载。版式为纯函数 `shareCardOps(chart)`，可在 Node 里断言。
- `test/share.test.mjs`：五项断言（四柱四位齐全、署名与免责压轴、全部坐标在画布内、要点折行不超宽、`wrapByWidth` 折行）。
- `README.zh-Hant.md`：繁体中文说明，与简体同构。
- README 首屏重排：标语「起课算法应该能被验证、被复算、被任何人拿走用」、四枚徽章、简繁切换、网页/下载/讨论区/线上平台四个入口、「三种打开方式」与「为什么不是又一个排盘网页」对照表。
- 一句话安装：网页 hero 提供可复制指令，交给扣子「搭子」、Claude 或本机终端助手即可自动 clone 并启动。
- 链接埋点：网页、README、页脚的线上平台链接带 `?from=gh-readme` / `?from=gh-about` / `?from=pages` / `?from=zip`，便于区分来源。

### 变更

- 版本号 1.2.0 → 1.3.0（`package.json`、`meta.version`、`VERSION`、`docs/openapi.yaml`）。
- 自检 11 项 → 12 项（新增「分享图版式」）。
- 网页四位卡片副标题由重复的「人元 / 地分」改为「日干遁得 / 问事落位」。
## [1.2.0] - 2026-11-29

### 新增

- `src/api/handler.mjs`：把接口参数校验与返回格式抽成纯函数，本地 `serve.mjs` 与无服务器函数共用。
- `api/chart.js`、`api/health.js`：Vercel 无服务器函数，部署后即得公网 `/api/chart` 与 `/api/health`（零依赖、无需构建）。
- `docs/openapi.yaml`：OpenAPI 3.0.3 描述文件，可直接导入扣子（Coze）插件、GPTs Actions 或其它工具调用平台。
- `docs/ai-platforms.md`：三条交付路线（网页 / 下载 / AI 平台）、下载与装 Node 的三步说明、Vercel 部署、Coze 插件与 Bot 发布、DeepSeek 工具调用示例、费用与合规。
- 网页新增「下载与接入」区块与页脚「下载」入口，链接到 Releases 与接入文档。

### 变更

- 版本号 1.1.0 → 1.2.0（`package.json`、`meta.version`、`VERSION`、`/api/health`）。
- `serve.mjs` 改为复用 `src/api/handler.mjs`，行为不变（保留 400 / 405 / CORS 与 64KB 请求体上限）。
- `package.json` 的 `files` 增加 `api`。

## [1.1.0] - 2026-11-28

### 新增

- 线上平台署名「· 线上排盘 www.reflectaura.com」：出现于课盘文本末尾、网页结果卡片、网页页脚、浏览器控制台、JSON 的 `branding` 字段，统一由 `src/core/branding.mjs` 配置。
- 关闭开关：`formatText(chart, { branding: false })` 与命令行 `-b` / `--no-brand`。
- `.github/DISCUSSION_TEMPLATE/`：问答（qa）、建议（ideas）、排盘实例（showcase）三个讨论区发帖模板。
- `.github/ISSUE_TEMPLATE/config.yml`：新建 Issue 时引导到 Discussions 与线上平台。
- `scripts/setup-repo.mjs`：把文档与 .github 里的 `reflectaura` 一次性换成你的用户名，`--check` 只检查不修改。
- `docs/promotion.md`：讨论区开通三种方法、类别配置、署名五个位置、换网址改动点、验收清单、运营节奏与合规边界。
- `test/branding.test.mjs`：署名可见、可关闭、JSON 字段三项测试。
- README 增加「联系与交流」小节与 `-b` 用法示例。

### 变更

- `scripts/selfcheck.mjs` 增至 11 项，新增「线上平台署名」检查。
- 版本号 1.0.0 → 1.1.0（`package.json`、`meta.version`、`VERSION`、`/api/health`）。

## [1.0.0] - 2026-11-28

### 新增

- 金口诀六步起课：起四柱 → 起地分 → 起将神 → 起贵神 → 起人元 → 起天干。
- 四柱：立春换年、节气换月（五虎遁）、23:00 子初换日、五鼠遁起时。
- 真太阳时换算：经度时差 + 由太阳视黄经导出的均时差。
- 太阳视黄经：VSOP87D 截断级数 + 章动 + 光行差 + FK5 改正，节气反解误差 < 10 秒。
- 月将两种取法：太阳过宫（默认）、月建六合；支持手动指定。
- 十二贵神顺逆推演、天乙贵人昼夜贵、十二贵神本位干支。
- 课体分析：六亲、旺相休囚死、六合六冲相刑六害相破、三合三会、旬空、神煞、要点。
- 输出：结构化 JSON、中文课盘文本、可复制的四句课体。
- 命令行 `cli.mjs`、网页演示（`index.html`，可直接 GitHub Pages 发布）。
- `node:test` 单元测试 21 项，覆盖课例与天文锚点。
- `docs/algorithm.md`：每步推演依据、公式、课例逐条对照。
- `serve.mjs` 增加 JSON 接口：`/api/health`、`GET|POST /api/chart`（`format=text` 可返回课盘文本），带 CORS 头，可作 AI 平台的工具端点。
- `scripts/selfcheck.mjs`：一键自检 10 项（环境、日柱锚点、节气时刻、均时差、课例、口诀、真太阳时、文本输出），退出码即结果。
- `docs/deploy.md`：从注册账号到 Pages 上线的完整步骤（三种上传方式、token 推送、排错表、自定义域名）。
- `docs/integration.md`：平台能力对照（DeepSeek / 豆包·扣子 / 通义 / Kimi / ChatGPT / Claude / 小程序）、工具定义 JSON、五层联调清单。

[1.3.2]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.3.2
[1.3.1]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.3.1
[1.3.0]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.3.0
[1.2.0]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.2.0
[1.1.0]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.1.0
[1.0.0]: https://github.com/reflectaura/jinkoujue/releases/tag/v1.0.0
