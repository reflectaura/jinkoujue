# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.1.0] - 2026-11-28

### 新增

- 线上平台署名「· 线上排盘 www.reflectaura.com」：出现于课盘文本末尾、网页结果卡片、网页页脚、浏览器控制台、JSON 的 `branding` 字段，统一由 `src/core/branding.mjs` 配置。
- 关闭开关：`formatText(chart, { branding: false })` 与命令行 `-b` / `--no-brand`。
- `.github/DISCUSSION_TEMPLATE/`：问答（qa）、建议（ideas）、排盘实例（showcase）三个讨论区发帖模板。
- `.github/ISSUE_TEMPLATE/config.yml`：新建 Issue 时引导到 Discussions 与线上平台。
- `scripts/setup-repo.mjs`：把文档与 .github 里的 `YOUR_GITHUB_NAME` 一次性换成你的用户名，`--check` 只检查不修改。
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

[1.1.0]: https://github.com/YOUR_GITHUB_NAME/jinkoujue/releases/tag/v1.1.0
[1.0.0]: https://github.com/YOUR_GITHUB_NAME/jinkoujue/releases/tag/v1.0.0
