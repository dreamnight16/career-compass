**語言 / Language:** [English](README.en.md) | [简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md)

# 歧點 — 看清每條岔路的樣子

> 不是告訴你該選哪條路，而是讓你看清楚每條路的樣子，然後自己決定。

[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-orange)](https://ui.shadcn.com/)

---

## 介面

四張核心頁截圖來自目前的生產構建（`npm run build` + `npm start`），不是設計稿或舊版截圖。

| 首頁 · 1440×900 | 決策教練工作台 · 1440×900 |
| --- | --- |
| ![歧點首頁：巨字標題、雙入口與 181 個科系起薪樣本的 Ink 資料場](docs/screenshots/home-1440.png) | ![歧點工作台：決策教練對話、角色卡與可選輔助面板](docs/screenshots/main-1440.png) |
| 巨字「歧點」與 181 個大學部科系的起薪樣本；資料場標示為靜態、非即時。 | 左側對話、右側 8 維角色卡；6/8 之前只攤開資訊，不給推薦。 |

| 首頁 · 390×844 | 工作台 · 390×844 |
| --- | --- |
| ![歧點首頁行動版：單欄標題、雙入口與 Ink 資料場](docs/screenshots/home-390.png) | ![歧點工作台行動版：單欄對話、輸入區與底部導覽](docs/screenshots/main-390.png) |
| 行動版改為單欄，操作區之後接資料場，沒有橫向捲動。 | 角色卡收合為頂部入口，底部保留決策教練、個人畫像、路徑探索與「更多」。 |

| 載入態 · 1440×900 | 失敗態 · 1440×900 |
| --- | --- |
| ![工作台首屏載入態：實色面板、佔位線與載入提示](docs/screenshots/loading-1440.png) | ![對話失敗態：API 未設定提示與仍可使用的本機模組說明](docs/screenshots/failure-1440.png) |
| 生產構建預渲染的首屏等待狀態；佔位線不偽造資料。 | `/api/chat` 回傳 503 時，對話停止並明確列出仍可使用的本機模組。 |

---

## 為什麼要做這個

上大學的時候，很多人到大三才開始想「我到底要幹嘛」。考研？工作？考公？出國？每條路都有人說好有人說坑，不知道誰說的是真的。

小紅書和知乎上到處都是「雙非逆襲985」和「XX專業已死」，發帖的都是極端案例，沉默的大多數根本看不到。

這個項目做的事很簡單：**把每條路真實的樣子展示出來**——不替你判斷，也不會給出什麼標準答案。

---

## 核心原則

| 原則 | 含義 |
|------|------|
| **H-I-P（人主導規劃）** | 助手把每條路的好處和代價擺出來，最後由你決定 |
| **角色卡機制** | 8 維度漸進式資訊收集，資訊不足 6 維度不推薦 |
| **教決策框架** | 教你下次遇到類似問題時自己分析 |
| **數據可追溯** | 每條引用都標註知識條目 ID，可以點開核對來源 |
| **反倖存者偏差** | 數據是極端個例時明確指出 |

---

## 快速開始

### 環境要求

- Node.js ≥ 18
- npm ≥ 9

### 安裝與執行

```bash
git clone https://github.com/dreamnight16/career-compass.git
cd career-compass

npm install

cp .env.example .env
# AI 輔助是選用功能；不填金鑰也可以使用画像、資源庫、數據對比、測評和路徑模擬

npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 開始使用。

### 開發指令

```bash
npm run dev        # 開發模式
npm run build      # 生產構建
npm run start      # 生產執行
npm run typecheck  # TypeScript 類型檢查
npm run lint       # 與 typecheck 相同（tsc --noEmit）
npm run test       # Vitest 單元測試
```

### API 身分驗證

設定 `API_AUTH_TOKEN` 後，`/api/chat`、`/api/plan`、`/api/competency` 要求 `Authorization: Bearer <token>`，缺少或錯誤時回傳 401。瀏覽器端不會把權杖打包進建置產物：首次收到 401 時，頁面會要求輸入部署時設定的權杖，權杖只寫入目前分頁的 `sessionStorage`，關閉分頁即失效；所有請求由 `src/lib/api-client.ts` 統一附加標頭。權杖比對區分大小寫，`Bearer` 方案名不區分大小寫。

**生產環境（`NODE_ENV=production`）必須設定此變數。** 未設定時 `/api/chat`、`/api/plan`、`/api/competency` 回傳 503（服務未設定驗證），伺服器只記錄一次錯誤日誌，避免付費 AI 路由在公網裸奔。本機開發（`NODE_ENV` 非 `production`）未設定時仍可免驗證使用，但會輸出一次明確警告。

不要把權杖寫進 `NEXT_PUBLIC_*`、`.env.example` 或任何提交檔案；請在 Vercel 等平台以伺服器端環境變數設定。此機制只保護 API 路由，不取代平台存取控制或 HTTPS；能讀取該分頁的指令碼即可讀到權杖，適合低敏感度的個人部署。

限流是行程內滑動視窗（每個來源 IP 每分鐘 30 次），只在單一執行個體內有效：多執行個體或 Serverless 部署各自計數、冷啟動會重置；需要全域限流時請在平台或閘道層實作。`X-Forwarded-For` 僅在可信反向代理後可信，直連時用戶端可偽造，不可信網路應在閘道層限流。

---

## 技術棧

| 技術 | 用途 |
|------|------|
| [Next.js 14](https://nextjs.org/) | 全棧框架 (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | 類型安全 |
| [shadcn/ui](https://ui.shadcn.com/) | UI 組件庫 |
| [Tailwind CSS](https://tailwindcss.com/) | 樣式系統 |
| [DNDL 2.0](https://github.com/dreamnight16/dreamnight-design) | UI 語法、token、材質與動態；固定版本 vendored 到 `public/vendor/dndl` |
| [Claude API](https://docs.anthropic.com/) | 選用的 AI 對話與規劃輔助 |
| [lucide-react](https://lucide.dev/) | 圖標庫 |
| 瀏覽器 localStorage + 靜態 JSON | 對話（最近 50 條）、畫像、決策日誌、成就等本機狀態；內容資料來自 `public/data/*.json`，無伺服器端資料庫 |

---

## 專案結構

```
career-compass/
├── src/
│   ├── app/
│   │   ├── api/{chat,plan,competency}/  # 伺服器路由（驗證 + 限流）
│   │   ├── main/page.tsx                # 工作台外殼：DNDL rail + 內容路由
│   │   ├── layout.tsx                   # 根佈局：載入 DNDL、data-product=lab
│   │   ├── page.tsx                     # 首頁
│   │   └── globals.css                  # shadcn -> --sys-* 映射、.cc-* 產品層
│   ├── components/
│   │   ├── landing/                     # HeroSection、FeatureGrid
│   │   ├── layout/                      # AppSidebar、ContentRouter
│   │   ├── chat/                        # ChatInterface、MessageBubble、ProfileCard、CoachWorkspace
│   │   ├── onboarding/                  # WelcomeGuide
│   │   ├── explore/ · profile/ · routes/ · decisions/ · history/
│   │   └── ui/                          # 通用元件與 DNDL 適配
│   ├── data/
│   │   ├── resources.ts                 # 資源索引（310+ 策展連結）
│   │   └── knowledge/                    # 原子知識庫（7 維度）
│   ├── lib/                              # ai、rag、planner、data-store、achievement…
│   └── types/
├── public/
│   ├── vendor/dndl/                      # DNDL 2.0：css、js、tokens.json、fonts、VERSION
│   └── data/*.json                       # 薪資、城市、行業等靜態資料
├── docs/
│   ├── screenshots/                      # README 截圖（生產構建）
│   ├── design-process/                   # DNDL 接入與資訊架構
│   └── superpowers/                      # 產品設計、知識庫設計、MVP 計畫
├── knowledge-crawler/                    # 知識庫爬蟲（Python）
├── .github/                              # CI、Issue/PR 模板
├── README.md / README.en.md / README.zh-Hant.md / README.ja.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

---

## 資源索引

內建 **310+ 策展連結**，覆蓋：
- 13 個教育部學科門類
- 84 項教育部白名單競賽
- 45 個行業垂直招聘平台
- 科研暑研/學術會議/論文發表
- GitHub Awesome 系列（30+ 倉庫）

**設計原則：不搬運數據，只索引「去哪找」。**

---

## 知識庫爬蟲

```bash
cd knowledge-crawler
pip install -r requirements.txt
export DEEPSEEK_API_KEY=sk-...

# 根據用戶畫像動態搜索
python main.py --profile '{"major":"金融學","targetCity":"上海","budget":200000}'

# 批量預置搜索
python main.py
```

---

## 貢獻

歡迎貢獻！詳見 [CONTRIBUTING.md](./CONTRIBUTING.md)。

貢獻方式：
- 新增/修正資源連結
- 完善知識庫原子數據
- 改進 AI 提示詞
- 報告 Bug 或提出功能請求

---

## 設計文件

- [DNDL 2.0 接入與資訊架構](docs/design-process/dndl-adoption.md)
- [設計推導：從 CIP CASVE 到四段路](docs/design-process/design-derivation.md)
- [產品設計文件](docs/superpowers/specs/2026-07-16-college-career-maze-design.md)
- [知識庫設計文件](docs/superpowers/specs/2026-07-16-knowledge-base-redesign.md)
- [MVP 實作計畫](docs/superpowers/plans/2026-07-16-college-career-maze-mvp.md)

---

## License

[MIT](./LICENSE)
