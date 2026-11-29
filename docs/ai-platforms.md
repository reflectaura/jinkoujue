# 让客户下载，也让 AI 用上

这份文档回答两个问题：**怎么让客户拿到这个程序**，以及**怎么让豆包、DeepSeek 这类 AI 调用它**。

## 0. 先说清楚一件事

很多人的第一反应是「把插件装进豆包 / DeepSeek 的聊天框」。目前的现实是：

| 平台 | 能不能装第三方插件 | 实际可用的办法 |
|---|---|---|
| DeepSeek 网页版 / App | ❌ 不开放插件安装 | 只能直接聊天；起课要你自己算或贴结果 |
| DeepSeek 开放平台（API） | ✅ 支持工具调用 function calling | 写代码调用，见第 5 节 |
| 豆包 App | ⚠️ 不能装插件，但能搜到「智能体」 | 智能体来自扣子 Coze，插件在扣子里建，见第 4 节 |
| 扣子 Coze | ✅ 支持 API 插件 | 导入 OpenAPI，见第 4 节 |
| ChatGPT（付费版） | ✅ GPTs Actions | 导入 OpenAPI，见第 6 节 |
| Claude 桌面版 | ✅ MCP | 本地起服务 + 配置，见第 6 节 |
| 通义 / 百炼、Kimi | 部分支持 | 同样走 OpenAPI / 工具调用 |

所以对客户最省事的方案永远是：**发一个网页链接**。插件和 Bot 是给「想在对话里直接起课」的人准备的进阶玩法。

## 1. 三条交付路线，选一条就够

| 路线 | 客户要做什么 | 你需要准备什么 | 适合谁 |
|---|---|---|---|
| A 网页零安装 | 打开链接，填时间地分 | 已有（GitHub Pages 已上线） | 99% 的客户，推荐 |
| B 下载到本地 | 解压 + 装 Node + 一条命令 | 一个 zip 包（Releases 已提供） | 想离线用、批量排盘、自己改代码 |
| C AI 平台调用 | 在豆包 / DeepSeek 里说话 | 一个公网接口 + 插件配置 | 想在对话里自动起课的客户 |

三条路线可以同时给，互不冲突。

## 2. 让客户下载（路线 B）

### 2.1 下载地址

固定用「最新版」这个链接，以后发新版本不用改文案：

```text
https://github.com/reflectaura/jinkoujue/releases/latest
```

页面底部 **Assets**（附件）里有：

- `jinkoujue-v1.3.2.zip`：完整离线包（推荐给客户）
- `Source code (zip)`：GitHub 自动生成的源码包，内容一样，只是多一层目录

### 2.2 客户拿到 zip 之后（三步）

1. 解压到一个没有中文和空格的目录，例如 `D:\jinkoujue`
2. 装 Node.js：打开 <https://nodejs.org>，下载 **LTS** 版本，一路 Next（装完要重新打开终端）
3. 在解压出来的文件夹里打开终端：

   - Windows：文件夹空白处右键 → **在终端中打开**（Open in Terminal）
   - macOS：右键文件夹 → **服务 → 新建位于文件夹位置的终端窗口**
   - 然后输入：

```bash
node serve.mjs
```

4. 浏览器打开 <http://127.0.0.1:8080> 就是完整界面；关掉终端即停止。

> 为什么不能直接双击 `index.html`：浏览器不允许 `file://` 加载 ES 模块，页面会白屏。必须走 `node serve.mjs`。

### 2.3 命令行用户（可选）

```bash
node cli.mjs -a "2026-06-01 14:30" -d 午 -l 116.4
node cli.mjs -a "2026-06-01 14:30" -d 午 --json > 课.json
```

也可以全局安装成命令（需要 Node 18+）：

```bash
npm install -g .
jinkoujue -a "2026-06-01 14:30" -d 午
```

## 3. 部署一个公网接口（路线 C 的前置条件）

扣子、GPTs 这类平台只能访问 **公网 https 地址**，`127.0.0.1` 它们连不上。仓库里已经带好了 `api/` 目录，用 Vercel 免费部署最省事。

### 3.1 Vercel 部署（约 3 分钟）

1. 打开 <https://vercel.com>，用 GitHub 账号登录（Sign up / Log in with GitHub）
2. 点 **Add New…（新建）→ Project（项目）**
3. 在列表里找到 `jinkoujue` → **Import（导入）**
4. 什么都不用改，直接 **Deploy（部署）**（框架选 Other，构建命令留空）
5. 完成后得到一个地址，形如 `https://jinkoujue-abc123.vercel.app`

验证两个接口：

```text
https://你的域名/api/health
https://你的域名/api/chart?at=2024-06-01%2014:30&difeng=午
```

第一个返回 `{"ok":true,...}`，第二个返回完整课盘 JSON，就说明接口通了。

### 3.2 其它部署方式

- **自己服务器**：`node serve.mjs 8080 0.0.0.0`，前面挂 Nginx 做 HTTPS
- **Cloudflare Workers**：需要把 `src/` 打包进去，一次性工作，适合有前端工程经验的人
- **只给本地 AI 用**：不用公网，见第 6 节的 Claude MCP 部分

> 免费额度：Vercel 个人版每月 100 GB 流量、函数调用有上限，个人起课完全够用。

## 4. 装进豆包（通过扣子 Coze）

豆包里的「智能体」来自扣子。做一次插件 + 一次 Bot，客户就能在豆包 App 里搜到并使用。

### 4.1 建插件（Plugins → Create plugin）

1. 打开 <https://www.coze.cn>，登录
2. 左侧 **工作空间（Workspace）→ 插件（Plugins）→ 创建插件（Create plugin）**
3. 名称填 `金口诀起盘`，描述填 `按时间与地分排出大六壬金口诀四课，禁止自行推算四柱`，可见范围选「公开」
4. 进入插件 → **创建工具（Create tool）→ 导入 OpenAPI（Import from OpenAPI）**
5. 打开仓库里的 `docs/openapi.yaml`，**先把 `servers.url` 改成你的 Vercel 域名**，然后整段粘贴进导入框 → 确认
6. 会看到两个工具：`castChartGet`（GET）与 `castChart`（POST）。保存并点 **测试（Test）**，传 `at=2024-06-01 14:30`、`difeng=午`，应返回 `ok: true`

### 4.2 建 Bot 并发布到豆包

1. 左侧 **Bot → 创建 Bot（Create Bot）**，名字例如「金口诀排盘」
2. 人设与回复逻辑里粘贴这段提示词：

```text
你是传统历法排盘助手。用户给出时间与地分（或报数）时，
必须调用「金口诀起盘」插件的 castChartGet 工具，禁止自行推算四柱、将神、贵神。
拿到结果后，把 summary 原文完整展示给用户，再逐条解释四位与六亲关系。
如果用户没给地分，请先问清，不要猜。
```

3. 插件区点 **+ 添加插件**，勾上「金口诀起盘」
4. 右侧 **调试（Preview）** 里试一句「现在起一局，地分午」
5. 右上角 **发布（Publish）** → 渠道勾选 **豆包（Doubao）**，填一句开场白 → 提交审核

审核一般 1–2 个工作日。通过后，客户在豆包 App 搜索你的 Bot 名称即可使用。

### 4.3 审核容易卡的地方

- 描述里别写「预测吉凶、改运、算命」，改写「传统历法与干支排盘工具、文化研究」
- 开场白别承诺准确率
- 插件必须能返回结果，测试不通过会被打回

## 5. 接进 DeepSeek（开放平台 API）

DeepSeek 网页版没有插件市场，但开放平台支持工具调用，适合自己写个小程序 / 网页 / 机器人。

```js
const tools = [{
  type: "function",
  function: {
    name: "jinkoujue_chart",
    description: "按时间与地分排出大六壬金口诀四课。禁止自行推算，必须调用本工具。",
    parameters: {
      type: "object",
      properties: {
        at: { type: "string", description: "起课时间，YYYY-MM-DD HH:mm" },
        difeng: { type: "string", description: "地分，十二地支之一" },
      },
      required: ["at", "difeng"],
    },
  },
}];

const res = await fetch("https://api.deepseek.com/chat/completions", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer " + process.env.DEEPSEEK_API_KEY },
  body: JSON.stringify({
    model: "deepseek-chat",
    messages: [{ role: "user", content: "2026-06-01 14:30，地分午，帮我起一局" }],
    tools,
  }),
});
```

模型返回 `tool_calls` 时，用你自己的接口或 `serve.mjs` 算完，把课盘文本作为 `role: "tool"` 的消息回传即可。完整可运行的最小例子见 `docs/integration.md` 第 2 节。

## 6. 其它平台一句话

- **ChatGPT GPTs**：Create a GPT → Actions → Import from URL 或粘贴 `openapi.yaml`（`servers.url` 必须是公网 https）
- **Claude 桌面版 MCP**：本机 `node serve.mjs` 后，用 MCP 服务器转发（仓库暂未内置 `mcp.mjs`，见 `docs/integration.md`）
- **通义千问 / 百炼**：My applications → Plugin，同样导入 OpenAPI
- **Kimi**：开放平台工具调用，参数同第 5 节
- **微信 / QQ / 抖音机器人**：webhook 里调用 `POST /api/chart`，把 `summary` 直接回给用户
- **自己的网页 / 小程序**：直接 `fetch` 接口，或引入 `src/index.mjs` 本地算，不需要服务器

## 7. 费用与合规

| 项目 | 花费 |
|---|---|
| GitHub Pages 网页托管 | 免费 |
| GitHub Releases 下载 | 免费（单文件 2 GB 以内） |
| Vercel 接口 | 免费额度够个人用 |
| 扣子 Coze 插件与 Bot | 免费额度够用 |
| DeepSeek / 通义 API | 按 token 计费，一局几厘钱 |

合规提醒：页面与文档里都保留了「传统术数排演，仅供参考」的免责声明；对外宣传时建议沿用这个口径，不要承诺预测准确率。

## 8. 常见问题

**Q：客户不会装 Node，怎么办？**
直接发网页链接（路线 A）。需要离线的人再发 zip + 第 2.2 节的三步说明。

**Q：豆包里搜不到我的 Bot？**
先确认发布审核已通过；审核通过后仍有几分钟延迟，搜索要用完整名称。

**Q：一定要公网接口吗？**
只有扣子 / GPTs 这类云端平台需要。自己网页、本地小程序、Claude MCP 都可以只在本机跑。

**Q：能不能做成 exe 或手机 App？**
可以。桌面端用 Electron 或 `pkg` 打包 `cli.mjs`；手机端把这个网页加进主屏幕即可（PWA 体验）。需要的话另开一个仓库做。

**Q：接口被人滥用怎么办？**
在 Vercel 前面加简单鉴权，或改用 Cloudflare 的 Rate Limiting；公开演示可以只暴露 `/api/chart?format=text`。

---

相关文档：[上架 9 步手册](./step-by-step.md) · [接入与联调](./integration.md) · [接口描述 openapi.yaml](./openapi.yaml) · [算法说明](./algorithm.md)