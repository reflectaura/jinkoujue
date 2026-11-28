# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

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

[1.0.0]: https://example.com/jinkoujue/releases/tag/v1.0.0
