# 从电脑到上线：一步一步做（中英对照）

> 写给**完全没接触过 GitHub** 的人。每一步都说明：在哪里点、点什么、**你应该看到什么**、错了怎么办。
> 全程约 30–40 分钟，可以分几次做，**每做完一步都可以停下来**，不会前功尽弃。
> 你的账号：`reflectaura` ｜ 仓库地址：`https://github.com/reflectaura/jinkoujue`

---

## 开始之前 · Before you start

| 需要什么 | 怎么确认 |
|---|---|
| 一个 GitHub 账号 | 能登录 https://github.com 就行 |
| 电脑上装了 Git | 开始菜单搜索 `Git Bash`，能打开就说明装了 |
| 你的 GitHub 登录名 | 本次用的是 `reflectaura`（右上角头像 → Settings 里能看到） |
| 约 30 分钟 | 中途可以关掉浏览器，进度不会丢 |

**一个通用小技巧**：在 Git Bash 窗口里，**复制**用鼠标选中后按 `Ctrl+Insert` 或右键 → Copy；**粘贴**用`鼠标右键 → Paste`（`Ctrl+V` 经常不管用）。

---

## 进度表 · Progress checklist

| # | 这一步做什么 | 预计 | 完成 |
|---|---|---|---|
| 0 | 打开终端进入文件夹 Open the terminal | 2 分钟 | ☐ |
| 1 | 建一个空仓库 Create an empty repository | 3 分钟 | ☐ |
| 2 | 把代码推上去 Push your code | 5 分钟 | ☐ |
| 3 | 开讨论区 Turn on Discussions | 2 分钟 | ☐ |
| 4 | 配类别 + 发置顶帖 Categories & pinned post | 5 分钟 | ☐ |
| 5 | 开网页托管 Turn on Pages | 3 分钟 | ☐ |
| 6 | 补仓库简介 Fill in About | 3 分钟 | ☐ |
| 7 | 发一个版本 Create a release | 3 分钟 | ☐ |
| 8 | 逐条验收 Verify everything | 5 分钟 | ☐ |

---

## 第 0 步：打开终端，进入项目文件夹
## Step 0: Open the terminal and go to the project folder

**做什么（What to do）**

1. 点屏幕左下角**开始菜单**（Start menu）。
2. 直接输入 `git bash`，出现 **Git Bash** 后按回车。会弹出一个黑底白字的窗口。
3. 在这个窗口里，一行一行粘贴下面三行命令，每行按一次**回车**：

```bash
cd "D:/个人/紫微斗数/抖音/jinkoujue"
pwd
git status
```

**你应该看到（What you should see）**

```text
D:/个人/紫微斗数/抖音/jinkoujue
On branch main
nothing to commit, working tree clean
```

- 第一行是文件夹路径，说明你进对地方了。
- `On branch main` 表示当前分支叫 main（主分支）。
- `nothing to commit, working tree clean` 表示没有未保存的改动——这是**好事**。

**English**: Open Git Bash from the Start menu, `cd` into the jinkoujue folder, then run `git status`. You should see “On branch main” and “nothing to commit, working tree clean”.

**出错怎么办（Troubleshooting）**

| 现象 | 原因 | 处理 |
|---|---|---|
| `No such file or directory` | 路径打错或文件夹名不同 | 先在窗口输入 `cd "D:/个人/紫微斗数/抖音"` 回车，再输入 `ls` 看有没有 `jinkoujue`，有就 `cd jinkoujue` |
| `git: command not found` | Git 没装 | 去 https://git-scm.com/download/win 下载安装，装完重开 Git Bash |

---

## 第 1 步：在 GitHub 上建一个空仓库
## Step 1: Create an empty repository on GitHub

**做什么（What to do）**

1. 浏览器打开 https://github.com/new
2. 按下面的表逐项填写：

| 页面上的字段（中/英） | 填什么 |
|---|---|
| Repository name / 仓库名称 | `jinkoujue` |
| Description / 描述（可选） | 大六壬金口诀起盘工具 |
| Public / 公开 　 Private / 私有 | **选 Public（公开）** |
| Add a README file / 添加 README 文件 | **不勾** |
| Add .gitignore / 添加 .gitignore | **不勾** |
| Choose a license / 选择许可证 | **None（不选）** |

3. 点页面最下面的绿色按钮 **Create repository / 创建仓库**。

> 为什么三个勾都不能勾：你本地已经有这些文件了，勾了会和本地冲突，小白最容易卡在这一步。

**你应该看到（What you should see）**

页面跳到一个新页面，标题是 `reflectaura/jinkoujue`，中间有一段 `Quick setup`，下面有一行命令 `git remote add origin https://github.com/reflectaura/jinkoujue.git`。

**English**: Go to github.com/new, name it `jinkoujue`, choose Public, leave README/.gitignore/license unchecked, then click “Create repository”.

**出错怎么办**

| 现象 | 处理 |
|---|---|
| 提示 `name already exists` | 这个名字被你占用过。把名字改成 `jinkoujue-app`，然后告诉我，我改 11 处链接 |
| 看不到 Public/Private 选项 | 账号可能被限制，先随便建一个私有仓库再说，或换个浏览器 |

---

## 第 2 步：把代码推上去
## Step 2: Push your code to GitHub

**做什么（What to do）**

回到 Git Bash 窗口，粘贴这一行并回车：

```bash
git push -u origin main
```

第一次推送会要求登录，二选一：

**情况 A：弹出一个小窗口（最常见）**

1. 窗口标题类似 **Git Credential Manager**，点 **Sign in with your browser / 使用浏览器登录**。
2. 浏览器打开 GitHub 授权页，点绿色的 **Authorize / 授权**。
3. 回到 Git Bash，命令会自己继续跑。

**情况 B：终端里让你输入 Username / Password**

1. `Username`：输入 `reflectaura`，回车。
2. `Password`：**不能填登录密码**，要填一串 token（见下面「怎么生成 token」）。粘贴后屏幕**不显示任何字符**，这是正常的，直接回车。

### 怎么生成 token（只有在情况 B 才需要）

| 页面位置（中/英） | 操作 |
|---|---|
| 右上角头像 → **Settings / 设置** | 点进去 |
| 左侧最下面 → **Developer settings / 开发者设置** | 点进去 |
| **Personal access tokens / 个人访问令牌** → **Tokens (classic) / 经典令牌** | 点进去 |
| 右上 **Generate new token / 生成新令牌** → **Generate new token (classic)** | 点进去 |
| Note / 备注 | 填 `jinkoujue` |
| Expiration / 有效期 | 选 `90 days` 就行 |
| Select scopes / 选择权限 | 只勾 **repo**（第一个大勾） |
| 最下面 **Generate token / 生成令牌** | 点它 |
| 生成的 `ghp_` 开头的一长串 | **立刻复制**，关掉页面就再也看不到 |

**你应该看到（What you should see）**

```text
Enumerating objects: 60, done.
Writing objects: 100% (60/60), 120.5 KiB | 1.2 MiB/s, done.
To https://github.com/reflectaura/jinkoujue.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

然后刷新仓库网页，能看到 36 个文件和 README 内容。

**English**: Run `git push -u origin main`. Sign in through the browser popup, or paste a personal access token when asked for a password. Success shows “main -> main” and your files appear on the repository page.

**出错怎么办**

| 现象 | 原因 | 处理 |
|---|---|---|
| `remote: Repository not found` | 仓库名或用户名写错、仓库没建 | 执行 `git remote -v` 看地址，错了用 `git remote set-url origin https://github.com/reflectaura/jinkoujue.git` |
| `Authentication failed` | token 错了或过期 | 重新生成 token，或者按情况 A 用浏览器登录 |
| `Support for password authentication was removed` | 你填了登录密码 | 改成 token（见上表） |
| `src refspec main does not match any` | 本地没有 main 分支 | 先 `git branch -M main` 再推 |
| 一直卡着没反应 | 网络问题 | 按 `Ctrl+C` 中断，重试；公司网络可能需要代理 |

---

## 第 3 步：打开讨论区
## Step 3: Turn on Discussions

**做什么（What to do）**

1. 在仓库页面，点顶部标签栏最右边的 **Settings / 设置**。
2. 左侧菜单默认停在 **General / 通用**，把页面**向下滚**，找到 **Features / 功能** 区域。
3. 勾选 **Discussions / 讨论** 前面的方框。
4. 下面会冒出一个按钮 **Set up discussions / 设置讨论**，点它。

**你应该看到（What you should see）**

- 仓库顶部标签栏多出一个 **Discussions** 标签。
- 页面提示 `Welcome to the jinkoujue discussions!` 并自动生成一条欢迎帖。

**English**: Repository → Settings → General → scroll to Features → tick Discussions → click “Set up discussions”.

**出错怎么办**

| 现象 | 原因 | 处理 |
|---|---|---|
| Features 里根本没有 Discussions | 仓库是私有的 | Settings → 拉到最下面 **Danger Zone** → **Change visibility** → 改成 Public |
| 勾了没反应 | 浏览器缓存 | 按 `F5` 刷新再点 |

---

## 第 4 步：配置类别，发一条置顶帖
## Step 4: Categories and a pinned post

**做什么（What to do）**

1. 点顶部 **Discussions** 标签，左侧会列出类别（Categories）。默认有六个。
2. 保留这四个，**名字一个字都不要改**（改了模板就对不上）：

| 类别名 | 中文意思 | 用途 |
|---|---|---|
| `Announcements` | 公告 | 发版本更新 |
| `Q&A` | 问答 | 提问（会自动带提问模板） |
| `Ideas` | 想法 | 功能建议 |
| `Show and tell` | 分享 | 排盘实例、截图 |

3. 多余的（比如 `Polls` 投票）删掉：点类别右边的 `⋯` → **Delete / 删除**。
4. 点右上角 **New discussion / 新建讨论** → 选 **Q&A** → 标题填 `提问前请看这里（Start here）` → 正文粘贴下面这段：

```text
欢迎来到 Discussions 👋

- 提问请用「问答 / Q&A」，按模板填：起课时间（含时区）、地分、完整课盘输出、你想问哪一位；
- 提建议请用「想法 / Ideas」，附上书本或课例出处更容易被采纳；
- 排盘实例请用「分享 / Show and tell」，可以事后回来补应验结果；
- 提问前先跑 `node scripts/selfcheck.mjs`，全绿说明是用法问题，把输出贴上来即可。

本仓库是传统术数排演工具，结论仅供参考，不构成任何决策依据。
线上排盘：https://www.reflectaura.com
```

5. 点绿色按钮 **Start discussion / 开始讨论** 发布。
6. 发布后，在帖子右上角点 `⋯` → **Pin discussion / 置顶讨论**。

**你应该看到**：帖子固定在 Q&A 顶部，标题旁有一个 📌 图钉标记。

**English**: Keep the four default categories with their English names, delete the rest. Post a welcome thread in Q&A and pin it.

---

## 第 5 步：打开网页托管（让它在互联网上有一个网址）
## Step 5: Turn on GitHub Pages

**做什么（What to do）**

1. 仓库页面 → **Settings / 设置**。
2. 左侧菜单往下找，点 **Pages**。
3. 在 **Build and deployment / 构建与部署** 下面：

| 字段 | 选什么 |
|---|---|
| Source / 来源 | **Deploy from a branch / 从分支部署** |
| Branch / 分支 | **main** ｜ 右边的文件夹选 **/ (root) / 根目录** |

4. 点 **Save / 保存**。

**你应该看到**

- 顶部出现绿色提示 `GitHub Pages source saved / 已保存`。
- 等 1–2 分钟，刷新这个页面，顶部会出现蓝色的一行：
  `Your site is live at https://reflectaura.github.io/jinkoujue/`
- 点右边的 **Visit site / 访问站点**，会打开你的课盘网页。

**English**: Settings → Pages → Source “Deploy from a branch” → branch `main`, folder `/ (root)` → Save. After a minute you get `https://reflectaura.github.io/jinkoujue/`.

**网页打开后自查三件事**

1. 页面上有「大六壬金口诀」标题，下面有课盘（人元、贵神、将神、地分）。
2. 点「复制文本」能复制出一段文字。
3. 拉到页面最底部，有 `线上平台：www.reflectaura.com` 链接。

**出错怎么办**

| 现象 | 原因 | 处理 |
|---|---|---|
| 打开是 404 | 刚开还没构建完 | 等 2 分钟再刷新，别急着改设置 |
| 打开是空白页 | `src/` 或 `web/` 目录没推上去 | 回仓库首页确认这两个文件夹存在 |
| 提示 `There isn't a GitHub Pages site here` | Source 没保存成功 | 回 Pages 页面重新选一遍并点 Save |

---

## 第 6 步：把仓库「门面」补上
## Step 6: Fill in the About section

**做什么（What to do）**

1. 回仓库首页（点左上角 `reflectaura / jinkoujue`）。
2. 右侧有一块 **About**，点它右上角的**小齿轮 ⚙️**。
3. 按下面填写：

| 字段（中/英） | 填什么 |
|---|---|
| Description / 描述 | 大六壬金口诀起盘：四柱、地分、将神、贵神、人元的零依赖实现 |
| Website / 网站 | `https://www.reflectaura.com` |
| Topics / 话题 | `jinkoujue` `liuren` `divination` `chinese-astrology` `金口诀` （每输入一个按回车变成标签） |

4. 点 **Save changes / 保存修改**。

**你应该看到**：右侧出现一段简介、一个可点的网址、几排话题标签。

**English**: Click the gear next to “About” on the repo home page; add description, website and topics; save.

---

## 第 7 步：发一个版本（Release）
## Step 7: Create a release

**做什么（What to do）**

1. 仓库首页右侧，点 **Releases**（没有的话点 `Create a new release`）。
2. 点 **Draft a new release / 起草新版本**。
3. **Choose a tag / 选择标签**：输入 `v1.1.0`，下面会出现 `Create new tag: v1.1.0 on publish`，点它。
4. **Release title / 版本标题**：`v1.1.0`
5. 描述框里粘贴下面这段：

```text
线上平台署名、讨论区模板与推广流程

- 课盘文本、网页卡片/页脚、JSON branding 统一带出「· 线上排盘 www.reflectaura.com」
- CLI -b / --no-brand 可关闭署名
- 讨论区问答/建议/实例三个发帖模板
- docs/promotion.md 推广流程手册，docs/step-by-step.md 上手手册
- 自检增至 11 项
```

6. 点 **Publish release / 发布版本**。

**你应该看到**：Releases 页面出现 `v1.1.0`，标题下面有源码下载链接。

---

## 第 8 步：逐条验收
## Step 8: Verify everything

一条一条打勾，全部打上才算完成：

- [ ] 仓库首页能看到 `src`、`web`、`docs`、`.github` 等文件夹
- [ ] README 在网页上排版正常，顶部「联系与交流」里的三个链接都能点开
- [ ] Discussions 标签能打开，能发新帖，下拉里有 `Q&A` / `Ideas` / `Show and tell` 三个模板
- [ ] 置顶帖在 Q&A 顶部，带 📌 标记
- [ ] 点 **New issue** 时，能看到「使用提问 / 排盘交流」的引导入口
- [ ] `https://reflectaura.github.io/jinkoujue/` 能打开，课盘正常显示
- [ ] 网页上点「复制文本」，最后几行是：`· 线上排盘 www.reflectaura.com` + 免责声明
- [ ] **手机关掉 WiFi、改用 4G**，打开 `https://www.reflectaura.com`，能正常显示、地址栏有锁 🔒
- [ ] Releases 页面有 `v1.1.0`

> 第 8 条只有你能验：我这边网络受限，访问不到你的网站。如果打不开，先别推送宣传，把截图发我。

---

## 第 9 步：以后改了东西怎么更新
## Step 9: How to update later

**做什么**：改完文件后，在 Git Bash 里跑三行：

```bash
git add -A
git commit -m "说明你改了什么，比如：更新文案"
git push
```

**你应该看到**：最后一行出现 `main -> main`。等约 1 分钟，网页自动更新（Pages 会重新构建）。

**English**: `git add -A` → `git commit -m "message"` → `git push`. The live site refreshes in about a minute.

---

## 附录 A：常见英文按钮对照表

| 英文 | 中文 | 出现在哪 |
|---|---|---|
| Repository | 仓库 | 首页 |
| Branch | 分支 | 代码页左上角 |
| Commit | 提交（一次存档） | 提交记录 |
| Push | 推送（传到 GitHub） | 终端 |
| Settings | 设置 | 仓库顶部标签 |
| General | 通用 | 设置左侧 |
| Features | 功能 | 设置页中部 |
| Discussions | 讨论区 | 顶部标签 |
| Categories | 类别 | 讨论区左侧 |
| Pin discussion | 置顶讨论 | 帖子右上 ⋯ 菜单 |
| Pages | 页面（网页托管） | 设置左侧 |
| Deploy from a branch | 从分支部署 | Pages 里 |
| Save | 保存 | 各种设置页 |
| About | 关于（仓库简介） | 首页右侧 |
| Topics | 话题标签 | About 弹窗里 |
| Releases | 发行版 | 首页右侧 |
| Draft a new release | 起草新版本 | Releases 页 |
| Publish release | 发布版本 | 版本编辑页底部 |
| Issues | 问题单 | 顶部标签 |
| Personal access tokens | 个人访问令牌 | 账号设置左侧 |
| Generate new token | 生成新令牌 | 令牌页右上 |
| Authorize | 授权 | 浏览器登录弹窗 |

---

## 附录 B：故障速查

| 你看到的报错 / 现象 | 最可能的原因 | 一句话解决 |
|---|---|---|
| `Repository not found` | 地址或仓库名不对 | `git remote -v` 检查，用 `git remote set-url` 改 |
| `Authentication failed` | 用了登录密码 | 改用 token，或走浏览器登录 |
| `src refspec main does not match any` | 本地分支不叫 main | `git branch -M main` 再推 |
| `failed to push some refs` | 网页上建仓库时勾了 README | `git pull --rebase origin main` 再推 |
| Pages 一直 404 | 构建没完成 / 目录选错 | 等 2 分钟；确认 `main` + `/ (root)` |
| 网页空白 | 目录没传全 | 检查仓库里有没有 `src/` 和 `web/` |
| 没有 Discussions 选项 | 仓库是私有的 | 改成 Public |
| 提交作者不是你 | 邮箱没在 GitHub 验证 | Settings → Emails 里添加并确认 |

---

## 附录 C：如果你的登录名不是 reflectaura

告诉我正确的名字，我一条命令把 11 处链接改掉。你自己改也可以，在 Git Bash 里跑：

```bash
node scripts/setup-repo.mjs 你的正确用户名
git add -A && git commit -m "chore: 更正用户名"
git push
```

---

返回：[README](../README.md) · [部署细节](./deploy.md) · [推广流程](./promotion.md) · [接入说明](./integration.md)