# 部署与上架 GitHub

从「刚注册的 GitHub 账号」到「别人能打开你的网页」，一共四步：**建仓库 → 传代码 → 开 Pages → 补门面**。
全程不需要买服务器，也不需要会 Linux。

---

## 0. 先确认三件事

| 检查项 | 说明 |
| --- | --- |
| 仓库必须是 **Public** | 免费账号的 GitHub Pages 只对公开仓库开放。私有仓库要开 Pages 得升级 GitHub Pro。本仓库不含任何密钥，可以放心公开。 |
| 根目录有 `index.html` | Pages 会把它当作首页。本仓库的 `index.html` 就在根目录，直接可用。 |
| 不要用 `file://` 打开 | 页面用 ES 模块（`import`），浏览器禁止 `file://` 加载模块，必须通过 HTTP 访问（本地用 `node serve.mjs`，线上用 Pages）。 |

---

## 1. 建仓库

网页右上角 **+** → **New repository**：

- **Repository name**：`jinkoujue`（也可用 `daliuren-jinkoujue`，纯小写加连字符最保险）
- **Description**：`大六壬金口诀起盘 · 四柱/月将/贵神/将神/人元 全自动推算`
- 选 **Public**
- **不要**勾 Add a README / .gitignore / license（本地已经有了，勾了会冲突）
- 点 **Create repository**

创建后页面会显示一串命令，先别管，按下面任选一种方式上传。

---

## 2. 上传代码（三选一）

### 方式 A：网页拖拽（最简单，不用装任何软件）

适合第一次用 GitHub、只想先看到网页的人。缺点：以后每次改代码都要重新拖。

1. 在仓库页点 **Add file** → **Upload files**
2. 打开本地 `D:\个人\紫微斗数\抖音\jinkoujue` 文件夹，**全选里面的内容**（不是选文件夹本身），拖进浏览器
3. 等进度条走完，底部填提交信息：`feat: 大六壬金口诀起盘 v1.0.0`
4. 点 **Commit changes**

> 注意：拖拽上传**不会**带上以点开头的文件（如 `.gitignore`、`.github/`）。要补的话，用方式 B，或在网页上手动 **Add file → Create new file**，文件名输入 `.gitignore` 再粘内容。

### 方式 B：命令行推送（推荐，后续迭代最省事）

本机已经装好 Git（`git --version` 有输出即可）。在 `jinkoujue` 目录里执行：

```bash
git remote add origin https://github.com/<你的用户名>/jinkoujue.git
git branch -M main
git push -u origin main
```

第一次推送会要求登录。**GitHub 从 2021 年起不接受账号密码**，必须用 Personal Access Token：

1. GitHub 右上角头像 → **Settings** → 左侧最下 **Developer settings**
2. **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**
3. Note 填 `jinkoujue-push`，Expiration 选 90 days，勾选 **repo** 这一整项
4. 生成后**立刻复制**那串 `ghp_...`（页面关掉就再也看不到）
5. 回到终端，用户名填 GitHub 用户名，**密码处粘贴这个 token**

Windows 上 Git 会把凭据存进「凭据管理器」，之后就不用再输了。

### 方式 C：GitHub Desktop（图形界面）

1. 下载安装 [GitHub Desktop](https://desktop.github.com/)，登录账号
2. **File → Add local repository** → 选 `D:\个人\紫微斗数\抖音\jinkoujue`
3. 点右上 **Publish repository**，**取消勾选** Keep this code private
4. 之后每次改动：左下角写 summary → **Commit to main** → **Push origin**

---

## 3. 开启 GitHub Pages（把网页放到公网）

1. 仓库页 → **Settings**（顶部标签）→ 左侧 **Pages**
2. **Source** 选 **Deploy from a branch**
3. **Branch** 选 `main`，目录选 **/ (root)**，点 **Save**
4. 等 1–2 分钟，刷新页面，顶部会出现绿色提示：
   `Your site is live at https://<用户名>.github.io/jinkoujue/`
5. 打开这个网址，应该直接看到课盘界面，首屏自动演示一课

以后每次 `git push`，Pages 会在 1 分钟左右自动重建，不用手动操作。

### 如果页面 404 或白屏

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 404 | Pages 还没构建完 / 分支或目录选错 | 等 2 分钟；确认分支是 `main`、目录是 `/ (root)`；Actions 标签里看 `pages build and deployment` 是否成功 |
| 页面能开但样式全丢、按钮没反应 | `web/` 或 `src/` 没上传成功 | 仓库首页确认目录树里有 `web/style.css`、`src/index.mjs` |
| 控制台报 `Failed to load module script` | 路径大小写不一致（Linux 区分大小写，Windows 不区分） | 统一用小写目录名 `src` `web` |
| 一片空白，控制台 404 `src/index.mjs` | 只上传了 `index.html` | 补传 `src/` 和 `web/` 整个目录 |

> 可选：在根目录建一个空文件 `.nojekyll`，告诉 Pages 跳过 Jekyll 处理。本仓库文件名都不以下划线开头，一般不需要；遇到莫名 404 可以加上试试。

### 绑定自己的域名（可选）

1. 域名商处加一条 CNAME 记录：主机记录 `jinkoujue`，值 `<用户名>.github.io`
2. 仓库 **Settings → Pages → Custom domain** 填 `jinkoujue.你的域名`，保存
3. 勾上 **Enforce HTTPS**（证书签发要几分钟到几小时）

---

## 4. 补门面（让它看起来像个正经项目）

- **About**（仓库首页右侧齿轮）：填描述，Website 填 Pages 地址，Topics 加
  `liuren` `jinkoujue` `divination` `chinese-astrology` `bazi` `typescript` `javascript` `zero-dependency`
- **Releases → Draft a new release**：Tag 填 `v1.0.0`，标题 `v1.0.0 首个版本`，把 `CHANGELOG.md` 里那段粘进说明，发布
- **README 顶部**加一行徽章和在线演示链接（已经内置，把 `<你的用户名>` 换成实际用户名即可）：

```markdown
[![CI](https://github.com/<你的用户名>/jinkoujue/actions/workflows/ci.yml/badge.svg)](https://github.com/<你的用户名>/jinkoujue/actions)
[在线演示](https://<你的用户名>.github.io/jinkoujue/)
```

- 首次推送后，Actions 里的 CI 会自动跑三个 Node 版本，绿勾就是「代码没坏」的公开证明。

---

## 5. 如果已经有自己的网站

三种放法，按需求选：

| 需求 | 做法 |
| --- | --- |
| 只是想在现有站点里嵌一个起课工具 | 把 `index.html` `web/` `src/` 拷到站点某个子目录（如 `/tools/jinkoujue/`），访问该目录即可；或在页面里用 `<iframe src="...">` 嵌入 |
| 想把本仓库的 Pages 挂到自己的域名下 | 见上一节「绑定自己的域名」 |
| 现有站点是静态托管（Vercel / Netlify / 对象存储） | 把仓库根目录的 `index.html` + `web` + `src` 一起上传即可，无需构建步骤 |

> 若现有站点用的是 jQuery/PHP 那套老结构，注意本页面是原生 ES 模块，不要和老的打包脚本混在一个 `<script>` 里。

---

## 6. 日常迭代流程

```bash
cd D:\个人\紫微斗数\抖音\jinkoujue
node scripts/selfcheck.mjs        # 改完先自检
git add -A
git commit -m "fix: 修正某处月将边界判断"
git push
```

推送 → CI 跑测试 → Pages 自动重建，全自动。

---

返回 [README](../README.md) · 见 [接入与平台支持](integration.md)
