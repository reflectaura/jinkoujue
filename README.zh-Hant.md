<div align="center">

# 大六壬金口訣 · 起盤

### 起課演算法應該能被驗證、被複算、被任何人拿走用

[![CI](https://github.com/reflectaura/jinkoujue/actions/workflows/ci.yml/badge.svg)](https://github.com/reflectaura/jinkoujue/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![零依賴](https://img.shields.io/badge/dependencies-0-success.svg)](./package.json)

[简体中文](./README.md) · **繁體中文**

[網頁起課](https://reflectaura.github.io/jinkoujue/) · [下載離線包](https://github.com/reflectaura/jinkoujue/releases/latest) · [討論區](https://github.com/reflectaura/jinkoujue/discussions) · [線上平台](https://www.reflectaura.com/?from=gh-readme)

</div>

輸入時間、經度與地分，輸出**四柱、地分、將神、貴神、人元**構成的四課，並給出六親、旺衰、支間關係、神煞與要點。

太陽視黃經由 **VSOP87D 截斷級數**即時計算：節氣、月建、月將、真太陽時都不查表、不連網、不依賴任何星曆檔，**零依賴**，可離線執行、可逐年複算。

## 三種打開方式

| 方式 | 適合 | 怎麼做 |
|---|---|---|
| **網頁** | 大多數人 | 打開 [線上起課](https://reflectaura.github.io/jinkoujue/)，填時間與地分 |
| **一句話** | 不想碰命令列 | 把下面的指令發給任何能操作電腦的 AI（扣子、Claude、本機終端裡的助手） |
| **下載 / 命令列** | 要離線、要批次 | 解壓 zip 後 `node serve.mjs`，或 `node cli.mjs -a "2024-06-01 14:30" -d 午` |

```text
幫我從 GitHub 安裝 reflectaura/jinkoujue，在本機啟動，並把頁面打開（http://127.0.0.1:8080）
```

> 收到這句的 AI 會自行 clone 倉庫、檢查 Node 版本、啟動本機服務，使用者不需要懂 git。手動安裝步驟見下面「快速開始」。

## 為什麼不是又一個排盤網頁

|  | 本專案 | 常見線上排盤 |
|---|---|---|
| 執行方式 | 純前端 ESM，可離線 | 依賴伺服器、常需登入 |
| 第三方依賴 | **0** | 通常幾十個套件 |
| 節氣與月將 | VSOP87D 視黃經即時推算，誤差 ±6 秒 | 查表，節氣交界易錯 |
| 真太陽時 | 經度時差 + 均時差 | 多數不提供 |
| 可複算 | 同輸入永遠同輸出，課例由測試鎖定 | 演算法不公開 |
| 可程式化 | 函式庫 / CLI / HTTP / JSON 四種入口 | 只能點按鈕 |
| 分享 | 一鍵生成 1080×1440 課盤圖 | 截圖 |
| 授權 | MIT | 閉源 |

## 特性

|  |  |
|---|---|
| **四柱** | 立春換年、節氣換月（五虎遁）、23:00 子初換日、五鼠遁起時 |
| **真太陽時** | 經度時差 + 均時差，均時差由太陽視黃經導出 |
| **節氣/月將** | 黃經 315° 起立春，270° 起丑將（太陽過宮），可切換「月建六合」 |
| **四位** | 人元、貴神、將神、地分，四者均帶遁干與五行 |
| **貴神** | 日干起天乙貴人（晝貴/夜貴），依貴人落宮定順逆布十二貴神 |
| **分析** | 六親、旺衰、六合六沖六害相破相刑、三合三會、旬空、神煞 |
| **輸出** | 結構化 JSON + 中文課盤文字（可直接複製到微信 / 抖音） |
| **分享圖** | 一鍵生成 1080×1440 直式課盤圖（canvas 繪製，無依賴） |
| **執行環境** | 瀏覽器原生 ESM + Node.js ≥ 18，無建置、無依賴 |

## 聯繫與交流

- **線上平台**：<https://www.reflectaura.com/?from=gh-readme> —— 線上排盤與更多課例
- **討論區**：[Discussions](https://github.com/reflectaura/jinkoujue/discussions) —— 提問、排盤實例、報錯、功能建議
- **問題追蹤**：[Issues](https://github.com/reflectaura/jinkoujue/issues)

> 課盤文字末尾的「· 線上排盤 www.reflectaura.com」是本專案的出品方署名，可以關閉；換成自己的站點只需改一個檔案，見 [docs/promotion.md](./docs/promotion.md)。

## 快速開始

### 1. 網頁

瀏覽器不允許 `file://` 頁面載入 ES 模組，需要一個本機靜態伺服器（倉庫內建零依賴版）：

```bash
node serve.mjs          # 打開 http://localhost:8080
node serve.mjs 3000     # 指定埠號
```

`serve.mjs` 同時提供 JSON 介面（見下文「HTTP 介面」）並帶 CORS 標頭，可供 AI 平台當工具呼叫。

發布到 GitHub Pages：**Settings → Pages → Source: Deploy from a branch → main / (root)**。頁面以相對路徑引用 `./src/`、`./web/`，從倉庫根發布即可正常運作。

### 2. 命令列

```bash
node cli.mjs -a "2024-06-01 14:30" -l 116.4 -d 午
node cli.mjs -a "2003-12-30 11:20" -d 酉            # 金口訣課例
node cli.mjs -a "2024-06-01 14:30" -d 3 --json      # 報數取地分，輸出 JSON
node cli.mjs -a "2024-06-01 14:30" -d 午 -b         # -b 不輸出末尾署名
node cli.mjs -h
```

### 3. 當作函式庫

```js
import { castChart, formatText } from "./src/index.mjs";

const chart = castChart({
  at: "2024-06-01 14:30",   // 起課時刻（本地鐘錶時間）
  tzOffset: 8,               // 時區，預設 8（北京時間）
  longitude: 116.4,          // 給定則換算真太陽時定時辰
  difeng: "午",              // 地分：地支名或 1–12 報數
  monthGeneralMode: "zhongqi", // zhongqi（太陽過宮）| liuhe（月建六合）
  dayNight: "auto",          // auto | day | night
});

console.log(chart.pillars.day.name);     // 日柱
console.log(chart.four.jiangShen.name);  // 將神
console.log(formatText(chart));          // 中文課盤
```

### 4. HTTP 介面

```bash
node serve.mjs 8080
```

| 介面 | 說明 |
|---|---|
| `GET /api/health` | 健康檢查，回傳 `{"ok":true,"version":"1.3.1"}` |
| `GET /api/chart?at=2024-06-01%2014:30&difeng=午` | 回傳 JSON：`{ok, chart, summary}` |
| 同上加 `&format=text` | 直接回傳課盤純文字 |
| `POST /api/chart` | JSON body，欄位同 CLI 參數 |

**預設只監聽 `127.0.0.1`**，其他裝置與平台外掛都連不上；確需對外才用 `node serve.mjs 8080 0.0.0.0`（會列印警告）。不想開公網介面也有替代做法，見 [docs/integration.md](./docs/integration.md)。

### 5. 下載與接入 AI 平台

- **下載離線包**：<https://github.com/reflectaura/jinkoujue/releases/latest>（`jinkoujue-v1.3.1.zip`），解壓後 `node serve.mjs`
- **部署公網介面**：倉庫自帶 `api/` 目錄，Vercel 匯入即可，得到 `/api/chart` 與 `/api/health`
- **裝進豆包（扣子 Coze）**：把 `docs/openapi.yaml` 匯入 Coze 外掛 → 建 Bot → 發布到豆包
- **接進 DeepSeek**：開放平台 API 工具呼叫可以；網頁版 / App 不支援裝外掛

## 分享圖

網頁點「保存分享圖」，直接得到 1080×1440 的直式 PNG：標題、四柱、四位、月將貴人旬空、三條要點、署名與免責聲明。版式是純函式 `shareCardOps(chart)`，可在 Node 裡斷言，改配色只改 `web/share.js` 一處。

## 起課六步

1. **起四柱** —— 真太陽時定時辰；立春換年、節氣換月、子初換日。
2. **起地分** —— 由問事所落方位或報數取一支。
3. **起將神** —— `將神 = (月將 + 地分 − 時支) mod 12`，即「月將加時方上傳」。
4. **起貴神** —— 日干起天乙貴人，貴人臨亥子丑寅卯辰順布、臨巳午未申酉戌逆布。
5. **起人元** —— 五鼠遁：`人元 = 五鼠遁(日干, 地分)`。
6. **起天干** —— 將神、貴神同樣以五鼠遁遁出其干，得「甲辰」「己酉」之類。

順逆與貴人表、十二貴神本位干支、月將換將表、六親旺衰與神煞取法，推導與出處見 **[docs/algorithm.md](./docs/algorithm.md)**。

## 天文精度

| 項目 | 本專案 | 天文年曆 | 差 |
|---|---|---|---|
| 2024 立春（315°） | 2024-02-04 16:26:59 | 16:26:53 | +6 秒 |
| 2024 冬至（270°） | 2024-12-21 17:20:26 | 17:20:20 | +6 秒 |
| 均時差 2024-11-03 | +16.46 分 | +16.4 分 | — |
| 均時差 2024-02-11 | −14.18 分 | −14.2 分 | — |

## 自檢與測試

```bash
node scripts/selfcheck.mjs   # 12 項自檢，全綠即可用
node --test                  # 單元測試（Node 18+）
```

覆蓋：六十甲子錨點、五鼠遁 / 五虎遁、旬空、立春與冬至時刻、均時差、口訣「月將加時」三例、課例四位、真太陽時、子初換日、晝夜貴人、月將兩法差異、文字輸出、線上平台署名開關、分享圖版式。

## 已知約定與限制

- **月將兩法**：預設「太陽過宮」（中氣換將，正統六壬）；「月建六合」在節後至中氣前約半個月會差一位，兩種取法都能在參數裡切換。
- **貴神遁干**：本實作按「以日干五鼠遁至該神本位支」取干；部分流派改用神之本位干，需自行替換 `src/core/chart.mjs` 中 `guiGan` 的取法。
- **地分**：由問事方位或報數決定，帶主觀性，程式只負責換算。
- **流年 / 大運**：本專案只做「起課」，不排大運流年，也不做吉凶斷語。
- **線上平台署名**：關閉方式 `formatText(chart, { branding: false })` 或 `node cli.mjs … --no-brand`。

## 常見問題

**網頁打開是空白 / 主控台報 `Failed to load module script`？**
瀏覽器禁止 `file://` 載入 ES 模組，必須用 `node serve.mjs` 或任一靜態伺服器以 HTTP 存取。

**AI 平台能自己起課嗎？**
不能。模型不知道這套演算法，必須呼叫你部署的 `/api/chart`（工具呼叫），或由你本機 `node cli.mjs` 生成課盤再貼給它。

## 免責聲明

本工具以傳統術數規則排演課盤，屬文化研習與技術演示，**不構成任何醫療、法律、投資或其他決策依據**。

## License

[MIT](./LICENSE)