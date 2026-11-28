# 部署与上架 GitHub（中英对照）

> **关于中文界面**：GitHub 官方界面是英文的。如果你装了汉化插件（如「GitHub 中文化插件」「沉浸式翻译」）或浏览器自动翻译，按钮会显示成中文，位置不变。
> 本文每处按钮都写成 **English（中文）** 形式，插件译名可能略有出入，按位置或英文原文找即可。文末附**术语对照表**与**常见英文报错原文**。
>
> 全文四步：**建仓库 → 传代码 → 开 Pages → 补门面**。不需要买服务器，也不需要会 Linux。

---

## 0. 先确认三件事

| 检查项 | 说明 |
| --- | --- |
| 仓库必须是 **Public（公开）** | 免费账号的 GitHub Pages 只对公开仓库开放。私有仓库（Private）要开 Pages 得升级 GitHub Pro。本仓库不含任何密钥，可以放心公开。 |
| 根目录有 `index.html` | Pages 会把它当作首页（homepage）。本仓库的 `index.html` 就在根目录，直接可用。 |
| 不要用 `file://` 打开页面 | 页面用 ES 模块（`import`），浏览器禁止 `file://` 加载模块，必须通过 HTTP 访问：本地用 `node serve.mjs`，线上用 Pages。 |

---

## 1. 建仓库（Create repository）

网页右上角 **+** → **New repository（新建仓库）**：

| 字段（英文原样） | 中文含义 | 填什么 |
| --- | --- | --- |
| **Repository name** | 仓库名称 | `jinkoujue`（全小写 + 连字符最保险，也可用 `daliuren-jinkoujue`） |
| **Description** | 描述（可选） | `大六壬金口诀起盘 · 四柱/月将/贵神/将神/人元 全自动推算` |
| **Public / Private** | 公开 / 私有 | 选 **Public** |
| **Add a README file** | 添加 README | **不要勾** |
| **Add .gitignore** | 添加 .gitignore | **不要勾** |
| **Choose a license** | 选择许可证 | **不要勾** |

> 后三项如果勾了会和本地已有文件冲突。勾着也没大碍，只是推送时需要先 `git pull` 合并。

点 **Create repository（创建仓库）**。成功后页面会出现一串命令，先别管，按下面任选一种方式上传。

---

## 2. 上传代码（三选一）

### 方式 A：网页拖拽（最简单，不用装任何软件）

适合第一次用 GitHub、只想先看到网页的人。缺点：以后每次改代码都要重新拖，且点开头的文件传不上去。

1. 仓库页点 **Add file（添加文件）** → **Upload files（上传文件）**
2. 打开本地 `D:\个人\紫微斗数\抖音\jinkoujue` 文件夹，**全选里面的内容**（不是选文件夹本身），拖进浏览器
3. 等进度条走完，底部 **Commit changes（提交更改）** 区域填：`feat: 大六壬金口诀起盘 v1.0.0`
4. 点绿色按钮 **Commit changes（提交更改）**

> 拖拽**不会**带上以点开头的文件（`.gitignore`、`.github/` 目录）。补救办法：**Add file（添加文件）→ Create new file（新建文件）**，文件名输入 `.gitignore` 再粘内容；`.github/workflows/ci.yml` 同理，文件名要写全路径。

### 方式 B：命令行推送（推荐，后续迭代最省事）

本机已装 Git（`git --version` 有输出即可）。在 `jinkoujue` 目录里执行：

```bash
git remote add origin https://github.com/<你的用户名>/jinkoujue.git
git branch -M main
git push -u origin main
```

第一次推送会要求登录。**GitHub 从 2021 年起不接受账号密码**（输入密码会报 `Support for password authentication was removed`），必须用 Personal Access Token（个人访问令牌）：

1. 头像 → **Settings（设置）**
2. 左侧最下方 **Developer settings（开发者设置）**
3. **Personal access tokens（个人访问令牌）** → **Tokens (classic)（经典令牌）**
4. 右上 **Generate new token（生成新令牌）** → **Generate new token (classic)**
5. **Note（备注）** 填 `jinkoujue-push`；**Expiration（有效期）** 选 90 days；**Scopes（权限范围）** 只勾最上面的 **repo**（勾了它，下面 5 个子项会自动全选）
6. 页面底部 **Generate token（生成令牌）**
7. **立刻复制**那串 `ghp_...`——关掉页面就再也看不到，只能重新生成

回到终端：`Username` 填 GitHub 用户名，**`Password` 处粘贴 token**（粘贴时屏幕不显示字符，是正常的）。

Windows 上 Git 会把凭据存进「凭据管理器（Credential Manager）」，之后不必再输。

### 方式 C：GitHub Desktop（图形界面）

1. 下载安装 [GitHub Desktop](https://desktop.github.com/)，登录账号
2. 菜单 **File（文件）→ Add local repository（添加本地仓库）** → 选 `D:\个人\紫微斗数\抖音\jinkoujue`
3. 右上 **Publish repository（发布仓库）** 弹窗里，**取消勾选 Keep this code private（保持代码私有）**
4. 之后每次改动：左下角填 summary → **Commit to main（提交到 main）** → 右上 **Push origin（推送）**

---

## 3. 开启 GitHub Pages（把网页放到公网）

1. 仓库顶部标签 **Settings（设置）**
2. 左侧栏 **Pages（页面）**
3. **Source（来源）** 下拉选 **Deploy from a branch（从分支部署）**
4. **Branch（分支）** 选 `main`，右侧目录选 **/ (root)（根目录）**，点 **Save（保存）**
5. 等 1–2 分钟刷新，顶部出现绿条：
   `Your site is live at https://<用户名>.github.io/jinkoujue/`（站点已上线于……）
6. 打开这个网址，应直接看到课盘界面，首屏自动演示一课

以后每次 `git push`，Pages 约 1 分钟自动重建（**Actions（操作）** 标签里能看到构建记录），不用手动操作。

### 如果页面 404 或白屏

| 现象（含英文原文） | 原因 | 处理 |
| --- | --- | --- |
| `404` / `There isn't a GitHub Pages site here.` | Pages 还没构建完，或分支/目录选错 | 等 2 分钟；确认 **Branch** 是 `main`、目录是 `/ (root)`；**Actions** 里看 `pages build and deployment` 是否绿勾 |
| 页面能开但样式全丢、按钮没反应 | `web/` 或 `src/` 没上传成功 | 仓库首页确认目录树里有 `web/style.css`、`src/index.mjs` |
| 控制台 `Failed to load module script`（MIME type 不对） | 路径大小写不一致（Linux 区分大小写，Windows 不区分） | 统一用小写目录名 `src` `web`，文件名逐字核对 |
| 一片空白，控制台 404 `src/index.mjs` | 只传了 `index.html` | 补传 `src/`、`web/` 整个目录 |
| 改了代码但网页没变 | 浏览器缓存 / 构建未完成 | 强制刷新 `Ctrl+F5`；看 **Actions** 最后一条是否完成 |

> 可选：根目录建一个空文件 `.nojekyll`，让 Pages 跳过 Jekyll 处理。本仓库文件名都不以下划线开头，一般不需要；遇到莫名 404 可以加上试试。

### 绑定自己的域名（Custom domain，可选）

1. 域名商处加一条 **CNAME** 记录：主机记录 `jinkoujue`，值 `<用户名>.github.io`
2. **Settings（设置）→ Pages（页面）→ Custom domain（自定义域名）** 填 `jinkoujue.你的域名` → **Save**
3. 勾上 **Enforce HTTPS（强制 HTTPS）**（证书签发要几分钟到几小时）

---

## 4. 补门面（让它看起来像个正经项目）

| 位置（英文） | 中文 | 做什么 |
| --- | --- | --- |
| **About** 右侧齿轮 | 关于 | 填 **Description（描述）**；**Website（网站）** 填 Pages 地址；**Topics（主题）** 加 `liuren` `jinkoujue` `divination` `chinese-astrology` `bazi` `zero-dependency` |
| **Releases → Draft a new release** | 发行版 → 起草新版本 | **Tag（标签）** 填 `v1.0.0`，**Release title（标题）** 填 `v1.0.0 首个版本`，把 `CHANGELOG.md` 那段粘进说明，点 **Publish release（发布）** |
| **Actions** | 操作 / 工作流 | 首次推送后 CI 自动跑 Node 18/20/22 与 CLI 冒烟，绿勾就是「代码没坏」的公开证明 |

README 顶部已有徽章与在线演示链接，把 `<你的用户名>` 换成实际用户名即可：

```markdown
[![CI](https://github.com/<你的用户名>/jinkoujue/actions/workflows/ci.yml/badge.svg)](https://github.com/<你的用户名>/jinkoujue/actions)
[在线演示](https://<你的用户名>.github.io/jinkoujue/)
```

---

## 5. 如果已经有自己的网站

| 需求 | 做法 |
| --- | --- |
| 只是想在现有站点里嵌一个起课工具 | 把 `index.html` `web/` `src/` 拷到站点某个子目录（如 `/tools/jinkoujue/`），访问该目录即可；或页面里用 `<iframe src="...">` 嵌入 |
| 想把本仓库的 Pages 挂到自己的域名下 | 见上一节「Custom domain（自定义域名）」 |
| 现有站点是静态托管（Vercel / Netlify / 对象存储） | 把仓库根目录的 `index.html` + `web` + `src` 一起上传即可，无构建步骤 |

> 若现有站点用 jQuery/PHP 那套老结构，注意本页面是原生 ES 模块，不要和老的打包脚本塞进同一个 `<script>`。

---

## 6. 日常迭代流程

```bash
cd D:\个人\紫微斗数\抖音\jinkoujue
node scripts/selfcheck.mjs        # 改完先自检，全绿再推
git add -A
git commit -m "fix: 修正某处月将边界判断"
git push
```

推送 → CI 跑测试 → Pages 自动重建，全自动。

---

## 7. 术语对照表（GitHub 英文界面 ↔ 中文插件译名）

| 英文原文 | 中文插件常见译名 | 位置/用途 |
| --- | --- | --- |
| New repository | 新建仓库 | 右上 + 菜单 |
| Repository name | 仓库名称 | 建库表单 |
| Description | 描述 | 建库表单 / About |
| Public / Private | 公开 / 私有 | 建库表单 |
| Create repository | 创建仓库 | 建库表单底部 |
| Add file | 添加文件 | 仓库页文件区 |
| Upload files | 上传文件 | Add file 下拉 |
| Create new file | 新建文件 | Add file 下拉 |
| Commit changes | 提交更改 | 上传/编辑后底部 |
| Commit message | 提交信息 | 提交框 |
| Settings | 设置 | 仓库顶部标签 |
| Pages | 页面 | 设置左侧栏 |
| Source | 来源 / 构建来源 | Pages 设置 |
| Deploy from a branch | 从分支部署 | Pages 来源选项 |
| Branch | 分支 | Pages 设置 |
| / (root) | 根目录 | Pages 目录选项 |
| Save | 保存 | 各处 |
| Custom domain | 自定义域名 | Pages 设置 |
| Enforce HTTPS | 强制 HTTPS | Pages 设置 |
| Developer settings | 开发者设置 | 个人设置左侧最下 |
| Personal access tokens | 个人访问令牌 | 开发者设置 |
| Tokens (classic) | 经典令牌 | 令牌页 |
| Generate new token | 生成新令牌 | 令牌页右上 |
| Note | 备注 | 令牌表单 |
| Expiration | 有效期 | 令牌表单 |
| Scopes | 权限范围 | 令牌表单 |
| repo | 仓库权限（全部） | 令牌权限勾选 |
| About | 关于 | 仓库首页右栏 |
| Website | 网站 | About |
| Topics | 主题 / 标签 | About |
| Releases | 发行版 / 版本发布 | 仓库右侧栏 |
| Draft a new release | 起草新版本 | Releases 页 |
| Tag | 标签 | 发布表单 |
| Publish release | 发布版本 | 发布表单底部 |
| Actions | 操作 / 工作流 | 仓库顶部标签 |
| Pull request | 拉取请求 / 合并请求 | 顶部标签 |
| Fork | 复刻 / 派生 | 仓库右上 |
| Star | 星标 / 收藏 | 仓库右上 |

### 常见英文报错原文

| 报错 | 含义 | 处理 |
| --- | --- | --- |
| `Support for password authentication was removed on August 13, 2021.` | 不能用账号密码推送 | 改用 Personal Access Token（见 2.B） |
| `remote: Permission to ... denied` | token 没勾 repo 权限，或用户名写错 | 重新生成 token 并勾 **repo** |
| `fatal: remote origin already exists` | 已经加过远程仓库 | `git remote set-url origin <新地址>` 或先 `git remote remove origin` |
| `src refspec main does not match any` | 当前分支不叫 main | 先 `git branch -M main` 再推 |
| `Updates were rejected because the remote contains work that you do not have locally` | 网页上建库时勾了 README，远端已有提交 | `git pull --rebase origin main` 后再推 |
| `Your site is live at ...` | 成功提示（不是报错） | 打开该地址 |
| `There isn't a GitHub Pages site here.` | Pages 未启用或构建失败 | 回到第 3 节检查 Branch/目录 |

---

返回 [README](../README.md) · 见 [接入与平台支持](integration.md)
