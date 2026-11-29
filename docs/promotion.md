# 推广流程：讨论区 · 联系区 · 署名

> 这是一份**操作手册**，不是说明书。每条命令可直接复制；每个「改这里」都标了文件位置。
> 你只需要改三样东西：用户名、站点网址、想不想留署名。其余照做即可。

---

## 0. 一页总览

```text
① 填用户名 → ② 推送到 GitHub → ③ 开讨论区 → ④ 开 Pages → ⑤ 核对 README 联系区
                                              ↓
                        ⑥ 署名（已默认开启）→ ⑦ 验收 → ⑧ 日常维护
```

| 步骤 | 耗时 | 在哪做 | 产物 |
|---|---|---|---|
| ① 填用户名 | 1 分钟 | 本地终端 | 文档里的链接全部可用 |
| ② 推送 | 5 分钟 | 本地终端 | GitHub 上出现仓库 |
| ③ 开讨论区 | 3 分钟 | 仓库 Settings | Discussions 标签页 |
| ④ 开 Pages | 2 分钟 | 仓库 Settings | 一个能打开的网址 |
| ⑤ README 联系区 | 已写好 | README.md | 首屏可见的联系方式 |
| ⑥ 署名 | 已写好 | src/core/branding.mjs | 课盘末尾的出品方行 |
| ⑦ 验收 | 10 分钟 | 浏览器 + 终端 | 全部打勾 |

---

## 1. 第一次上架（一次性，约 15 分钟）

### 1.1 填 GitHub 用户名

仓库里的 `reflectaura` 是占位符，还没填就推送，README 里的讨论区链接会 404。

```bash
node scripts/setup-repo.mjs 你的用户名
node scripts/setup-repo.mjs --check      # 复查，应输出「没有需要替换的占位符」
```

它会扫描 README、docs、.github 下的 .md/.yml/.html/.json/.mjs 并把占位符换成你的名字，替换完打印下一步命令。

### 1.2 推送到 GitHub

先在网页上建一个空仓库（**不要**勾选 Add a README / .gitignore / license），名字用 `jinkoujue`，然后：

```bash
git remote add origin https://github.com/你的用户名/jinkoujue.git
git branch -M main
git push -u origin main
```

已加过 remote 的用 `git remote set-url origin https://github.com/你的用户名/jinkoujue.git`。
推送要 token：Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token，勾 `repo`。

### 1.3 开 Pages

Settings（设置）→ Pages（页面）→ Source（来源）`Deploy from a branch`（从分支部署）→ Branch `main` + `/ (root)` → Save（保存）。
约 1 分钟后得到 `https://你的用户名.github.io/jinkoujue/`。

排错与界面中英对照见 [deploy.md](./deploy.md)。

### 1.4 开讨论区

见下一节。

---

## 2. 开通讨论区（GitHub Discussions）

前置条件：仓库必须是 **Public**（私有仓库没有 Discussions）。

### 2.1 三种开法，选一种

**A. 网页（推荐，最直观）**

```text
仓库页 → Settings（设置） → General（通用） → 页面拉到底 Features（功能）
→ 勾选 Discussions（讨论） → 点 Set up discussions（设置讨论）
→ 会自动生成一条欢迎帖，可编辑，也可删除后自己发
```

**B. GitHub CLI**

```bash
gh api -X PATCH repos/你的用户名/jinkoujue -f has_discussions=true
```

**C. curl（没有 gh 时）**

```bash
curl -X PATCH \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  https://api.github.com/repos/你的用户名/jinkoujue \
  -d '{"has_discussions":true}'
```

验证：仓库顶部标签栏出现 **Discussions（讨论）**，能点开「New discussion（新讨论）」。

### 2.2 类别（Categories）配置

开出来默认有六个类别。删掉不用的（`Polls` 投票可以留，`Announcements` 留着发版本），推荐保留这四个：

| 类别（英文默认名） | 中文 | 用途 | 对应模板 |
|---|---|---|---|
| Announcements | 公告 | 版本更新、计划 | 无（纯文字） |
| Q&A | 问答 | 起课结果怎么看、报错 | `.github/DISCUSSION_TEMPLATE/qa.yml` |
| Ideas | 想法 | 功能建议、流派差异 | `ideas.yml` |
| Show and tell | 分享 | 排盘实例、应验记录 | `showcase.yml` |

两个注意点：

1. **模板只有在合并到 main 之后才会出现在「New discussion」里**，本地改了没 push 是看不到的。
2. 模板里的 `labels` 必须和类别**英文原名**一致；如果你把类别改成了中文名，要把 yml 里的 `labels` 也改成中文，否则模板对不上类别。

改类别名：讨论区页 → 该类别旁的 `⋯` → Edit（编辑）。

### 2.3 置顶欢迎帖（可直接抄）

```text
欢迎来到 Discussions 👋

- 提问请用「问答 / Q&A」，按模板填：起课时间（含时区）、地分、完整课盘输出、你想问哪一位；
- 提建议请用「想法 / Ideas」，附上书本或课例出处更容易被采纳；
- 排盘实例请用「分享 / Show and tell」，可以事后回来补应验结果；
- 提问前先跑 `node scripts/selfcheck.mjs`，全绿说明是用法问题，把输出贴上来即可。

本仓库是传统术数排演工具，结论仅供参考，不构成任何决策依据。
线上排盘：https://www.reflectaura.com
```

发完点 **Pin（置顶）**，它会固定在该类别顶部。

### 2.4 让 Issue 也把人引到讨论区

已配好 `.github/ISSUE_TEMPLATE/config.yml`：点「New issue」会出现两个入口——「使用提问 / 排盘交流（Discussions）」和「线上平台」。
想改文案改那个文件即可，`contact_links` 数组加一项就多一个入口。

---

## 3. README 联系区

已在 README 顶部（简介之后、「特性」之前）加好：

```markdown
## 联系与交流

- **线上平台**：<https://www.reflectaura.com> —— 在线排盘与更多课例
- **讨论区**：[Discussions](https://github.com/reflectaura/jinkoujue/discussions) —— 提问、排盘实例、报错、功能建议，优先在这里发
- **问题追踪**：[Issues](https://github.com/reflectaura/jinkoujue/issues)
```

你只需要改的：

| 位置 | 现值 | 改成 |
|---|---|---|
| 讨论区链接 | `https://github.com/reflectaura/jinkoujue/discussions` | 你的仓库地址 |
| Issues 链接 | `https://github.com/reflectaura/jinkoujue/issues` | 你的仓库地址 |
| 线上平台 | `https://www.reflectaura.com` | 换站点时同步改（另一处在 `src/core/branding.mjs`） |

想加邮箱或公众号：「联系与交流」小节再加一行，例如 `- **邮箱**：you@example.com`。
不建议放微信二维码图片：仓库外链图片会失效，而且容易被判为广告。

---

## 4. 署名：已经放好的 5 个位置

署名文案统一是「· 线上排盘 www.reflectaura.com」，全部来自 `src/core/branding.mjs` 一处配置。

| # | 位置 | 文件 | 用户在哪看到 | 关闭方式 |
|---|---|---|---|---|
| 1 | 课盘文本最后一行（免责声明之前） | `src/core/format.mjs` → `branding.mjs` | 复制到微信、抖音、群里 | `formatText(chart, { branding: false })` 或 CLI 加 `-b` |
| 2 | 网页结果卡片底部（可点链接） | `web/app.js` | 截图分享、投屏 | 删掉 `.brand-line` 那个 `<p>` |
| 3 | 网页页脚 | `index.html` | 从搜索/分享进来翻到底 | 删掉 footer 里那一行 `<a>` |
| 4 | 浏览器控制台一行 | `web/app.js` 末尾 | 开发者、技术用户看源码 | 删掉那个 `console.log` |
| 5 | JSON 的 `chart.branding` 字段 | `src/core/chart.mjs` | 接入 DeepSeek/豆包的插件作者 | 让 `brandMeta()` 返回 `{}` 或删字段 |

### 4.1 三条原则（比位置更重要）

1. **可见、可关、不伪装**。不要写成「古籍原文」「师传秘本」，也不要在断语里插广告——术数圈对「夹带」极敏感，被发现一次信任就没了。
2. **免责声明永远压轴**，署名在它上面一行，与课盘主体空一行隔开，不进入四位和断语。
3. **文案要自然**。「· 线上排盘 www.reflectaura.com」比裸域名像人写的，也比「广告」二字得体。

### 4.2 想更显眼？（可选加码，按用户接受度排序）

| 方案 | 做法 | 风险 |
|---|---|---|
| 网页首屏加一行 | `index.html` 标题下加个链接 | 低 |
| 课盘首行水印 | `format.mjs` 顶部加一行 | 中（复制文本会带出去） |
| 导出图片角标 | 需 canvas 渲染，工作量大 | 低 |
| 二维码 | 生成 PNG 放 `web/` | 低 |
| 断语里提站点 | —— | 高，不建议 |

### 4.3 埋点参数约定

对外链接统一带 `?from=`，用来区分「哪批人从哪来」，改文案时别把参数丢了：

| 参数 | 出现位置 | 谁点的 |
|---|---|---|
| `gh-readme` | README 首屏四个入口、`联系与交流` 小节 | 从 GitHub 仓库页顺读下来的人 |
| `gh-about` | 仓库右侧 About 的 Website | 只看 About 就点站的人 |
| `pages` | 网页页脚、网页结果卡片署名、「保存分享图」上的署名 | 从 Pages 起课页点出去的人 |
| `zip` | Release 说明里的线上平台链接 | 下载离线包的人 |

约定：只用小写字母和连字符，不加空格；新增投放渠道就新增一个值（例如 `douyin`、`wechat`、`xiaohongshu`），**不要复用旧值**，否则数据混在一起看不出效果。站点侧在统计后台按 `from` 分组看来源即可，本仓库不需要额外代码。
---

## 5. 换网址 / 换品牌（一处改完）

编辑 `src/core/branding.mjs`：

```js
export const BRAND = {
  name: "ReflectAura 紫微斗数",        // 品牌全称，出现在 meta 与控制台
  label: "线上排盘",                   // 课盘里的前缀文案
  display: "www.reflectaura.com",      // 给人看的，不带 https://
  url: "https://www.reflectaura.com",  // 链接用，带协议
};
```

改完搜一遍还有没有硬编码：

```bash
grep -rn "reflectaura" --include=*.mjs --include=*.html --include=*.md .
```

目前仅有 `index.html` 页脚和 `README.md` 联系区是写死的，其余全走 `BRAND`。
然后验证（两行都必须绿）：

```bash
node scripts/selfcheck.mjs
node test/branding.test.mjs
```

---

## 6. 验收清单（逐条打勾）

- [ ] `node scripts/selfcheck.mjs` → 13 项全 ✔，退出码 0
- [ ] `node test/branding.test.mjs` → 3 项通过
- [ ] `https://你的用户名.github.io/jinkoujue/` 打开有课盘，页面底部有站点链接
- [ ] 网页「复制文本」最后一行是「· 线上排盘 www.reflectaura.com」，再下一行才是免责声明
- [ ] `node cli.mjs -a "2024-06-01 14:30" -d 午 -b` → 没有署名行
- [ ] 讨论区能发帖，三个模板都出现在「New discussion」的下拉里
- [ ] 新建 Issue 页面能看到「使用提问 / 排盘交流」入口
- [ ] 手机用 4G（关掉 WiFi）打开 `www.reflectaura.com`，HTTPS 正常
- [ ] README 在 GitHub 上渲染正常，联系区三个链接都点得通

---

## 7. 节奏（可删改）

| 时间 | 做什么 |
|---|---|
| 第 1 天 | 推送 + 开 Pages + 开讨论区 + 发置顶帖 |
| 第 1 周 | 自己发 3 条 Show and tell（起课 + 你的解读 + 截图），README 顶部考虑加一张课盘截图 |
| 第 2 周 | 把被问最多的问题补进 README「常见问题」 |
| 每月 | 版本号 +1、写 CHANGELOG、发 Release（Release 说明里带站点链接） |
| 长期 | 回复每条讨论；把「流派差异」类问题沉淀成 `docs/algorithm.md` 的补充 |

---

## 8. 合规与边界

- **署名透明**：README 明说、课盘可见、用户能关。不伪装成古籍内容。
- **免责声明不删**：课盘最后一行、网页卡片底部、README 三处都有，移除任何一处都要同步改测试。
- **MIT 协议**：别人可以改、可以商用，但 LICENSE 里的版权声明不能删。署名属于礼貌层，关闭开关是给用户的，不是给作者删的。
- **不要在别人的 issue / PR 里贴链接**，会被判 spam；放在自己仓库的描述、Release、置顶帖里是正常的项目行为。
- **医疗、投资、法律类问题**：只做排盘解读，不给具体建议，回复里也不要用「必应」「保证」这类词。

---

## 9. 常见问题

**Q：讨论区没人说话会不会很难看？**
A：先自己发 3 条实例帖（Show and tell），有内容比空着好。也可以在 README 里写「有问题请在 Discussions 提出」。

**Q：署名会不会干扰判读？**
A：它在免责声明之上、独立一行，与课盘之间空一行，不进入四位、关系和断语，判读时按「不存在」处理即可。

**Q：用户二次分发时把署名删了怎么办？**
A：允许。MIT 下删署名不违约。真正留住人的是课准不准、文档清不清楚，而不是一行字。

**Q：`www.reflectaura.com` 打不开怎么办？**
A：先自己用手机 4G（不走 WiFi）确认 HTTPS 正常，再推送。真打不开时，临时把 `branding` 关掉重新构建，或把 `display` 换成 GitHub Pages 地址。

**Q：想把讨论区换成 QQ 群 / 微信群？**
A：可以，README 联系区加一行即可。但建议保留 GitHub 讨论区——它会被搜索引擎收录，是长期流量来源。

**Q：以后想加「在线付费排盘」入口？**
A：在 README 与网页各加一处链接，并确认平台允许（支付宝/微信支付需资质）。这一步不影响本仓库，属于外部站点的事。

---

## 10. 这份文档怎么改

- 只换站点：改 `src/core/branding.mjs` + README 联系区，其余不用动。
- 改流程本身：直接编辑本文件，不需要动代码。
- 想让 AI 帮你改：把「第 4 节表格」整段贴给它，说「把第 2 项删掉」，比让它读全仓库更准。

---

返回：[README](../README.md) · [部署流程](./deploy.md) · [接入流程](./integration.md)
