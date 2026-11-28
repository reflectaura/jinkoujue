# 能用在哪些地方 · 怎么接入 · 怎么测

## 一句话说清能力边界

本仓库是**纯 JavaScript 库 + 静态网页 + 一个 Node 小服务**，零依赖、不联网、不需要数据库。
所以：

- **能跑 JS 的地方**（浏览器、Node、Deno、Bun、Electron、Tauri、小程序打包后）→ 直接 `import` 就能算
- **能发 HTTP 请求的地方**（任何后端、任何支持「工具调用」的 AI 平台）→ 调 `/api/chart` 就能算
- **只能发文字的地方**（微信、抖音评论、任何聊天框）→ 用 `node cli.mjs` 生成本地课盘，复制粘贴

**关键认知：AI 平台不会自动会算。** DeepSeek、豆包、Kimi 这些模型本身不知道金口诀算法，它们要么调用你部署的接口（工具调用），要么你先把算好的课盘文本贴给它，让它做解读。**绝不要让模型「心算」起课**——它一定会编。

---

## 三类使用场景

| 场景 | 你需要什么 | 本项目提供的 |
| --- | --- | --- |
| **① 人工起课 + AI 解读**（最快上手，零部署） | 只装 Node.js | `node cli.mjs -a "2024-06-01 14:30" -d 午` 生成课盘文本 → 贴进任何 AI 对话框 |
| **② 做网页 / 小程序 / App 的一个功能** | 前端工程 | `src/index.mjs` 一个入口，77 个导出；或直接抄 `web/app.js` 的渲染逻辑 |
| **③ 让 AI 自动调用（工具/插件）** | 一台公网可访问的服务器 | `serve.mjs` 的 `/api/chart` + 下面的工具定义 JSON |

---

## 各平台支持情况

> 下表是「接入方式」的对照，**平台政策会变，以官方文档为准**；标 ✅ 的都需要你自己把接口部署到公网。
>
> 控制台按钮名称均为 **English（中文）** 形式：装了汉化插件或浏览器翻译时显示中文，位置不变；本节末尾附平台术语对照表。

| 平台（Platform） | 能否接入实时计算 | 具体路径（控制台位置中英对照） |
| --- | --- | --- |
| **DeepSeek**（API · 开放平台） | ✅ 支持 OpenAI 兼容的 `tools` / function calling（函数调用） | 部署 `serve.mjs` → 请求里带工具定义（见 2.2）→ 模型返回 tool call（工具调用）→ 你执行并回传结果。控制台：`API keys`（API 密钥）→ 新建 Key |
| **DeepSeek**（网页版 / App） | ❌ 不能装插件（no plugins） | 用场景 ①：贴课盘文本让它解读 |
| **豆包 / 火山方舟**（Volcengine Ark） | ✅ 方舟 API 支持 function calling（函数调用）；**扣子 Coze** 支持「插件 Plugins」 | Coze：`Plugins`（插件）→ `Create plugin`（创建插件）→ `API plugin`（API 插件）→ `Import`（导入）OpenAPI 描述 → 填接口地址指向你的 `/api/chart` |
| **通义千问 / 百炼**（Alibaba Bailian） | ✅ function calling（函数调用）+ 插件市场（Plugin market） | 百炼控制台 → `My applications`（我的应用）→ `Plugin`（插件）→ 新建自定义插件，填 `/api/chart` 的 OpenAPI 描述 |
| **Kimi**（月之暗面开放平台） | ✅ API 支持 `tools`（工具调用） | 同 DeepSeek 路径 |
| **ChatGPT** | ✅ GPTs 用 `Actions`（动作，需 OpenAPI 3 schema）；ChatGPT 桌面版支持 MCP | GPT 编辑器 → `Configure`（配置）→ `Actions`（动作）→ `Create new action`（新建动作）→ `Import from URL`（从网址导入）或粘 Schema |
| **Claude** | ✅ Claude Desktop / Code 支持 MCP（模型上下文协议）；`Projects`（项目）可放说明文档 | 写 MCP server（`stdio` 或 `http`）包住 `castChart`，登记到 `claude_desktop_config.json` 的 `mcpServers` |
| **微信 / QQ / 抖音机器人** | ✅ 通过 webhook（回调地址） | 机器人收到消息 → 你的服务调 `castChart` → 回复文本 |
| **微信小程序**（WeChat Mini Program） | ⚠️ 需改造（needs porting） | 小程序不支持 `.mjs` 的 `import` 与 Node API：转成 CommonJS / 打包后放 `miniprogram` 目录（算法层只用 `Math`，可整体拷贝，仅改 `export` 语法），页面写 WXML |

### 平台术语中英对照

| 英文 | 中文 | 说明 |
| --- | --- | --- |
| function calling / tools | 函数调用 / 工具调用 | 让模型返回「我要调用某函数 + 参数」，由你的代码执行 |
| tool call | 工具调用（返回体里的调用请求） | 模型输出的一种特殊消息，不是它自己执行 |
| tool result | 工具结果 | 你执行完回传给模型的消息（`role: "tool"`） |
| plugin | 插件 | 平台侧的封装，本质仍是一次 API 调用 |
| action | 动作（GPTs） | ChatGPT 对「外部 API」的叫法 |
| schema / OpenAPI schema | 接口描述文件 | 告诉平台你的接口有哪些参数，JSON / YAML |
| endpoint / base URL | 接口地址 / 基础地址 | 你部署后的公网 URL，如 `https://api.example.com` |
| API key | API 密钥 | 调用平台模型时用的凭证，**不要提交进仓库** |
| MCP (Model Context Protocol) | 模型上下文协议 | 本地给桌面版模型挂工具的标准协议 |
| webhook / callback URL | 回调地址 | 平台把消息推给你的服务时用的 URL |
| sandbox / playground | 调试台 / 体验中心 | 平台上直接试工具的地方，联调先用它 |
| rate limit | 频率限制 / 限流 | 免费额度常见限制，超了返回 429 |

---

## 接入方式一：手工起课 + AI 解读（推荐先跑通这个）

```bash
node cli.mjs -a "2024-06-01 14:30" -d 午
```

把输出整段贴进对话框，再加一句：

> 这是大六壬金口诀课盘，请按「人元-贵神-将神-地分」四位，分析五行生克、六亲旺衰和旬空，给出三条要点。不要重新推算四柱。

这样模型只在**解读**上发挥，不会在**起课**上编造。适合公众号、抖音文案、给朋友看盘。

---

## 接入方式二：把算法做成 HTTP 工具给模型调用

### 2.1 启动接口

```bash
node serve.mjs 8080
```

| 接口 | 用途 |
| --- | --- |
| `GET /api/health` | 健康检查，返回 `{"ok":true,"version":"1.0.0"}` |
| `GET /api/chart?at=2024-06-01%2014:30&difeng=午` | 返回 JSON（含 `chart` 与 `summary` 文本） |
| 同上加 `&format=text` | 直接返回课盘纯文本 |
| `POST /api/chart` | body 为 JSON，参数同 CLI |

参数：`at`（起课时间，必填）、`difeng`（地分，必填，可用地支或数字）、`lon`（经度）、`tz`（时区偏移，默认 8）、`mode`（`zhongqi` / `liuhe`）、`general`（手动指定月将地支）、`daynight`（`auto` / `day` / `night`）、`number`（报数 1–12）。已带 CORS 头，浏览器可跨域调用。

### 2.2 DeepSeek / Kimi / 方舟（OpenAI 兼容格式）的工具定义

把这个数组放进请求的 `tools` 字段：

```json
[
  {
    "type": "function",
    "function": {
      "name": "jinkoujue_chart",
      "description": "大六壬金口诀起课。根据起课时间与地分，推算出四柱、月将、贵神、将神、人元，返回完整课盘。凡涉及金口诀、起课、排盘的问题都必须调用本工具，禁止自行推算。",
      "parameters": {
        "type": "object",
        "properties": {
          "at": {
            "type": "string",
            "description": "起课时间，格式 YYYY-MM-DD HH:mm，北京时间"
          },
          "difeng": {
            "type": "string",
            "description": "地分，十二地支之一：子丑寅卯辰巳午未申酉戌亥；用户报数时传数字 1-12"
          },
          "longitude": {
            "type": "number",
            "description": "求测地经度，用于真太阳时校正，如北京 116.4"
          }
        },
        "required": ["at", "difeng"]
      }
    }
  }
]
```

模型返回 tool call 后，你的服务端 `fetch("http://你的域名/api/chart?format=text&...")`，把文本作为 `role: "tool"` 的消息回传，模型再解读。

### 2.3 系统提示词片段（防止它瞎算）

```text
你是金口诀解课助手。起课一律调用 jinkoujue_chart 工具获取课盘，不得自行推算四柱或贵神。
解课时依次说明：四位五行与六亲、月令旺衰、地支关系（合冲刑害）、旬空、三条要点。
最后必须注明「仅供传统文化研究参考」。
```

### 2.4 接口怎么放到公网

GitHub Pages **只能放静态文件，跑不了 Node**。二选一：

- **有服务器**：`node serve.mjs 8080` 常驻（Windows 可用 `pm2 start serve.mjs` 或做成计划任务），前面挂 Nginx 转发 + HTTPS
- **没有服务器**：把 `castChart` 包成 Vercel / Cloudflare Workers / Netlify Function 的一个函数（算法层零依赖、纯同步，改造成本很低），免费额度足够个人用

> 只是给自己或朋友用的话，**不必部署公网接口**——场景 ① 的复制粘贴方式完全够，省掉服务器和备案。

---

## 怎么测「能不能正常用」

分五层，从下往上，哪层挂了就修哪层：

### 第 1 层：算法层（10 秒）

```bash
node scripts/selfcheck.mjs
```

会逐项打印 ✔/✘：运行环境、日柱锚点、2024 立春/冬至时刻、春分黄经、均时差、经典课例（2003-12-30 11:20 地分酉 → 己 / 太阴己酉 / 天罡甲辰 / 酉）、口诀两例、真太阳时与子初换日、课盘文本。**全绿才继续往下测。**

### 第 2 层：命令行

```bash
node cli.mjs -a "2003-12-30 11:20" -d 酉
```

看四柱是不是「癸未 甲子 丁丑 丙午」，四位是不是 `己 / 太阴己酉 / 天罡甲辰 / 酉`。对得上说明算法链路没问题。

### 第 3 层：HTTP 接口

```bash
curl http://127.0.0.1:8080/api/health
curl "http://127.0.0.1:8080/api/chart?at=2003-12-30%2011:20&difeng=酉&format=text"
curl "http://127.0.0.1:8080/api/chart?at=2024-06-01%2014:30"   # 应返回 400 和中文错误
```

检查三点：正常请求 200、缺参数 400 且错误信息可读、`access-control-allow-origin: *` 存在。

### 第 4 层：网页

```bash
node serve.mjs
```

浏览器开 `http://localhost:8080`，逐项点：

- 首屏是否自动出现一课（不应空白）
- 改日期时间 → 四柱变化
- 改地分 → 贵神/将神/人元跟着变
- 点「复制文本」→ 粘贴出来是完整课盘
- 切系统深色模式 → 配色正常
- F12 Console 无红色报错

### 第 5 层：平台联调

1. 用平台自带的「工具测试」界面单独调一次工具，确认能拿到 `summary` 文本
2. 再发一句自然语言：`帮我起一课，2024年6月1日下午2点半，地分午`
3. 看模型是否**调用了工具**（多数平台会显示工具调用记录）；若它直接编四柱 → 说明工具描述不够强硬，把 `description` 里「必须调用、禁止自行推算」加粗强调，或在系统提示词里写死
4. 把模型最后给出的四位与本地 `node cli.mjs` 的结果对比，**必须逐字一致**；不一致就是它没调工具

### 第 6 层：部署后验收

Pages / 服务器上线后，用手机 4G 打开一次（排除内网缓存），确认：能打开、能起课、复制正常、深色模式正常。

---

## 不想开公网 API？完全可以

「让 AI 会算」不等于「必须把接口开到公网」。下面四种做法从最简单到最自动排列，**前两种完全不需要接口**，后两种只在本机通信：

| 做法 | 谁在算 | 你需要 | AI 侧要求 | 限制 |
| --- | --- | --- | --- | --- |
| **A. 手工起课 + 粘贴** | 你本机的 CLI | 装 Node | 无，任何聊天框都行 | 每次手动两步 |
| **B. 网页起课 + 复制按钮** | 浏览器（Pages 或本地页） | 无 | 无 | 同上，适合手机 |
| **C. 本地 MCP** | 你本机的 `mcp.mjs`，由 AI 客户端当子进程拉起 | 装 Node + 支持 MCP 的**桌面**客户端 | Claude Desktop / Claude Code / ChatGPT 桌面版 / Cherry Studio / Cursor | 网页版对话用不了 |
| **D. 本地 HTTP（127.0.0.1）** | `serve.mjs` | 装 Node | 支持自定义工具/HTTP 工具的客户端（Open WebUI、自托管 Dify、n8n、Cherry Studio） | 必须同一台机器，手机用不了 |

### A / B：不起接口，把课盘当文本喂给 AI

```bash
node cli.mjs -a "2024-06-01 14:30" -d 午
```

生成的文本整段贴进 DeepSeek / 豆包 / Kimi / 微信，模型只做解读。手机上用 Pages 页面起课，点「复制文本」同样可行。
**零部署、零费用、零网络请求**，缺点是每一步要手动。

### C：本地 MCP —— 让桌面 AI 自动调用，但不开任何端口

MCP（Model Context Protocol）的 stdio 模式是**客户端启动你的程序，用标准输入输出通信**：不开端口、不需要 IP、不需要域名、不需要备案，进程随客户端启停。

`claude_desktop_config.json`（macOS 在 `~/Library/Application Support/Claude/`，Windows 在 `%APPDATA%\Claude\`）里加：

```json
{
  "mcpServers": {
    "jinkoujue": {
      "command": "node",
      "args": ["D:\\个人\\紫微斗数\\抖音\\jinkoujue\\mcp.mjs"]
    }
  }
}
```

重启客户端后，对话框里会出现 `jinkoujue` 工具，模型可自行调用起课。
⚠️ 本仓库目前**还没有** `mcp.mjs`；需要的话说一声，二十来行、零依赖，`castChart` 直接包一层即可。

### D：本地 HTTP，只监听 127.0.0.1

`serve.mjs` **默认只绑定本机回环地址**，同网段的电脑、手机都连不上：

```bash
node serve.mjs                # http://127.0.0.1:8080，仅本机
node serve.mjs 8080 0.0.0.0   # 显式对外暴露（会打印警告）
```

这种「接口」没有公网入口，本质上仍是一个本地进程：不占域名、不用备案、防火墙默认也挡着。
适合给同一台机器上的 Open WebUI、自托管 Dify、n8n、Cherry Studio 之类挂自定义工具。

### 什么时候才真的需要公网 API

- 想在**手机**上随时让 AI 起课（手机连不到你电脑的 127.0.0.1）
- 多人共用一套服务
- 要做**平台插件**：扣子 Coze、ChatGPT GPTs 的 Actions 只能访问公网 URL，`http://127.0.0.1` 一定被拒
- 接微信 / QQ / 抖音机器人（平台要回调你的公网地址）

### 如果最终要开，最小暴露原则

1. 只提供 `/api/chart`，不要顺带把整个目录的静态文件也对外（公网部署时建议只反代 `/api/`）
2. 加一个固定 token 校验（`Authorization: Bearer ...`），拒绝匿名调用
3. 加限流（如每 IP 每分钟 30 次），避免被刷
4. 只读、无状态：本接口不写库、不落盘日志，天然安全
5. 国内服务器开 80/443 需要备案；Vercel / Cloudflare 这类境外 Serverless 不需要，但延迟与可达性自行评估

---

## 常见问题

**Q：能不能上架应用商店 / 微信小程序？**
需要单独改造：小程序要把 `.mjs` 的 `export` 改成 CommonJS、去掉 Node 内置模块引用（算法层其实只用到 `Math`，可直接搬），再写 WXML 页面。上架 App Store / 应用商店则建议用 Tauri/Electron 包一层，或直接做 PWA（本项目已是纯静态，加个 `manifest.json` + Service Worker 即可安装到桌面）。

**Q：模型说「我无法访问外部接口」怎么办？**
说明工具没注册成功，或平台不支持 function calling。退回场景 ①：本地生成文本再粘贴。

**Q：我把 serve.mjs 开在自己电脑上，别人能连吗？**
不能。它默认只监听 `127.0.0.1`（本机回环），同网段设备也访问不到。只有显式传第二个参数 `0.0.0.0` 才会对外，且会打印警告。

**Q：一定要部署公网接口才能让 AI 用吗？**
不必。见上文「不想开公网 API？完全可以」：手工粘贴（A/B）零接口，本地 MCP 与 127.0.0.1 服务（C/D）都不把端口开到公网。

**Q：数据存在哪？会上传吗？**
全部在本地计算，不发任何网络请求；`serve.mjs` 也没有日志落盘。起课时间、地分、经度都只在本机内存里过一遍。

**Q：能不能批量起课（比如做日历）？**
可以，直接循环调 `castChart`，纯同步函数，一秒可算上千课。

---

返回 [README](../README.md) · 见 [部署与上架](deploy.md)