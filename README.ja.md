**言語 / Language:** [English](README.en.md) | [简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md)

# 歧点（Divergence）— それぞれの道の姿を見る

> どの道を選ぶべきかを教えるのではなく、それぞれの道が実際にどのようなものかを見せる——そしてあなた自身が決める。

[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-orange)](https://ui.shadcn.com/)

---

## スクリーンショット

現在の本番ビルド（`npm run build` + `npm start`）から撮影した6枚で、paper / terminal の両テーマと 390px の1列レイアウトを網羅する。設計稿や旧版の画像ではない。

| ホーム · 1440×900 · paper | コーチングワークベンチ · 1440×900 · paper |
| --- | --- |
| ![ホーム：巨大なタイトル、2つの入口、181専攻の初任給サンプルを示すインクのデータ面](docs/screenshots/home-1440.png) | ![ワークベンチ：左のナビゲーションレール、コーチング会話、ロールカード、任意の補助パネル](docs/screenshots/main-1440.png) |
| 巨大な「歧点」と181専攻の初任給サンプル。データ面は静的でリアルタイムではないと明記。 | 56px のレールが 01–08 の実モジュールを保持。8次元ロールカードは 6/8 未満では情報を並べるだけで推薦しない。 |

| ホーム · 1440×900 · terminal | ワークベンチ · 1440×900 · terminal |
| --- | --- |
| ![ターミナルテーマのホーム：暗いキャンバス、同じ切り替えボタンとデータ面](docs/screenshots/home-terminal-1440.png) | ![ターミナルテーマのワークベンチ：暗いキャンバス、レールと会話パネル](docs/screenshots/main-terminal-1440.png) |
| トップバーの `data-theme-toggle` が paper / terminal を切り替え、選択を localStorage に保存する。 | 両テーマは同じセマンティック Token を消費し、第2の配色を持たない。 |

| ホーム · 390×844 | ワークベンチ · 390×844 |
| --- | --- |
| ![モバイルのホーム：1列のタイトル、2つの入口、インクのデータ面](docs/screenshots/home-390.png) | ![モバイルのワークベンチ：トップバーの横ナビゲーション、1列の会話と入力欄](docs/screenshots/main-390.png) |
| モバイルでは1列にし、操作領域の後にデータ面を置く。横スクロールはない。 | レールはトップバーの横ナビゲーション（01–08）になり、ハンバーガーは使わない。会話と入力欄は1列のまま。 |

---

## なぜこれを作ったのか

多くの大学生は三年生になるまで「自分は何をしたいのか」を考え始めません。大学院？就職？公務員？留学？どの道にも賛成派と反対派がいて、誰の言うことが正しいのかわかりません。

小紅書や知乎には「非エリート校から一流大学院へ逆転合格」や「○○専攻は終わった」といった極端な事例ばかり。投稿するのは極端なケースで、沈黙する大多数の声は見えてきません。

このプロジェクトがやることはシンプルです：**それぞれの道の本当の姿を見せること**——判断を下したり、標準的な答えを出したりはしません。

---

## コア原則

| 原則 | 意味 |
|------|------|
| **H-I-P（人間主導の計画）** | アシスタントは各ルートの利点と負担を並べます。決めるのはあなたです |
| **ロールカード** | 8次元の段階的な情報収集。6/8次元が埋まるまでは推奨しません |
| **意思決定フレームワーク** | 次に同じような選択に直面したときに自分で分析する方法を教えます |
| **データ追跡可能性** | 引用したデータには知識エントリIDがあり、元の情報を確認できます |
| **生存者バイアス対策** | データが極端な例外である場合は明示的に指摘します |

---

## クイックスタート

### 必要条件

- Node.js ≥ 18
- npm ≥ 9

### インストールと実行

```bash
git clone https://github.com/dreamnight16/career-compass.git
cd career-compass

npm install

cp .env.example .env
# AI は任意です。キーがなくてもプロフィール、リソース、比較、診断、経路シミュレーションは利用できます

npm run dev
```

[http://localhost:3000](http://localhost:3000) を開いて開始。

### 開発コマンド

```bash
npm run dev        # 開発モード
npm run build      # 本番ビルド
npm run start      # 本番サーバー
npm run typecheck  # TypeScript型チェック
npm run lint       # typecheck と同じ（tsc --noEmit）
npm run test       # Vitest ユニットテスト
```

### API 認証

`API_AUTH_TOKEN` を設定すると、`/api/chat`、`/api/plan`、`/api/competency` は `Authorization: Bearer <token>` を要求し、欠落または不一致なら 401 を返します。ブラウザ側のトークンはビルド成果物に含めません。最初の 401 でデプロイ時に設定したトークンの入力を求め、現在のタブの `sessionStorage` にのみ保存します（タブを閉じると消えます）。すべてのリクエストは `src/lib/api-client.ts` がヘッダーを付与します。トークンは大文字小文字を区別し、`Bearer` スキーム名は区別しません。

**本番環境（`NODE_ENV=production`）ではこの変数の設定が必須です。** 未設定の場合、`/api/chat`、`/api/plan`、`/api/competency` は 503（サーバー未設定）を返し、サーバーはエラーログを 1 回だけ記録します。これにより有料 AI ルートが公開状態になることを防ぎます。ローカル開発（`NODE_ENV` が `production` 以外）ではトークンなしでも利用できますが、明示的な警告を 1 回出力します。

トークンを `NEXT_PUBLIC_*`、`.env.example`、その他のコミット対象ファイルに書かないでください。Vercel などではサーバー側の環境変数として設定します。この仕組みは API ルートのみを保護し、プラットフォームのアクセス制御や HTTPS の代わりにはなりません。タブを読めるスクリプトはトークンを読めるため、低機密の個人デプロイ向けです。

レート制限はプロセス内のスライディングウィンドウ（送信元 IP あたり毎分 30 回）で、単一インスタンス内でのみ有効です。複数インスタンスやサーバーレスでは別々にカウントされ、コールドスタートでリセットされます。全体の制限が必要な場合はプラットフォームまたはゲートウェイ側で実装してください。`X-Forwarded-For` は信頼できるリバースプロキシ経由の場合のみ信頼でき、直接接続ではクライアントが偽装できます。信頼できないネットワークではゲートウェイ側で制限してください。

---

## 技術スタック

| 技術 | 用途 |
|------|------|
| [Next.js 14](https://nextjs.org/) | フルスタックフレームワーク (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | 型安全性 |
| [shadcn/ui](https://ui.shadcn.com/) | UIコンポーネントライブラリ |
| [Tailwind CSS](https://tailwindcss.com/) | スタイリングシステム |
| [DNDL 3.0 · Precision Paper](https://github.com/dreamnight16/dreamnight-design) | UI文法、セマンティック token、マテリアル、モーション。固定層を `public/vendor/dndl3` にバイト単位で vendored |
| [Claude API](https://docs.anthropic.com/) | 任意のAIチャット／計画支援 |
| [lucide-react](https://lucide.dev/) | アイコンライブラリ |
| ブラウザ localStorage + 静的 JSON | チャット（直近 50 件）、プロフィール、意思決定ログ、実績などのローカル状態。コンテンツデータは `public/data/*.json` から取得し、サーバー側 DB はありません |

---

## プロジェクト構成

```
career-compass/
├── src/
│   ├── app/
│   │   ├── api/{chat,plan,competency}/  # サーバールート（認証 + レート制限）
│   │   ├── main/page.tsx                # ワークベンチ外殻：d3-rail + d3-topbar + コンテンツルーター
│   │   ├── layout.tsx                   # ルートレイアウト：tokens.css / dndl.css を読み込み、data-theme=paper
│   │   ├── page.tsx                     # ホーム
│   │   └── globals.css                  # shadcn -> --d3-* マッピング、.cc-* 製品レイヤー
│   ├── components/
│   │   ├── landing/                     # HeroSection、FeatureGrid
│   │   ├── layout/                      # AppSidebar、ContentRouter
│   │   ├── chat/                        # ChatInterface、MessageBubble、ProfileCard、CoachWorkspace
│   │   ├── onboarding/                  # WelcomeGuide
│   │   ├── explore/ · profile/ · routes/ · decisions/ · history/
│   │   └── ui/                          # 共通部品と DNDL アダプター
│   ├── data/
│   │   ├── resources.ts                 # リソース索引（310+ のキュレーションリンク）
│   │   └── knowledge/                    # 原子的な知識ベース（7次元）
│   ├── lib/                              # ai、rag、planner、data-store、achievement…
│   └── types/
├── public/
│   ├── vendor/dndl3/                     # DNDL 3.0 固定層：tokens.css、dndl.css、js/dndl.js、assets/fonts
│   └── data/*.json                       # 給与・都市・業界などの静的データ
├── docs/
│   ├── screenshots/                      # README 用スクリーンショット（本番ビルド）
│   ├── design-process/                   # DNDL 導入と情報アーキテクチャ
│   └── superpowers/                      # 製品・知識ベース・MVP の設計資料
├── knowledge-crawler/                    # 知識ベースクローラー（Python）
├── .github/                              # CI、Issue/PR テンプレート
├── README.md / README.en.md / README.zh-Hant.md / README.ja.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

---

## リソースインデックス

**310以上のキュレーションリンク**を内蔵：
- 13の教育部学科分野
- 84の教育部認定コンテスト
- 45の業界別求人プラットフォーム
- 研究インターンシップ、学会、論文発表
- GitHub Awesomeコレクション（30以上のリポジトリ）

**設計原則：データをコピーせず、「どこで見つけられるか」を索引する。**

---

## ナレッジクローラー

```bash
cd knowledge-crawler
pip install -r requirements.txt
export DEEPSEEK_API_KEY=sk-...

# ユーザープロファイルによる動的検索
python main.py --profile '{"major":"金融学","targetCity":"上海","budget":200000}'

# バッチプリセット検索
python main.py
```

---

## 制限と既知の境界

- **キーボードとオーバーレイ**：ウェルカムガイド、履歴ドロワー、バッジダイアログは Esc で閉じ、フォーカスをトリガーへ戻す。Tab はダイアログ内に留まる。固定層のメニューも Esc に対応。テーマ切り替えは `dndl-theme` を localStorage に保存する。
- **静的データ**：ホームの数値と「静的データ・非リアルタイム」表示はビルド時の定数（`src/data/catalog.ts`）であり、ライブ状態ではない。サーバー側データベースはない。
- **検証範囲**：ビルド、型チェック、121 個のユニットテスト、Edge 監査（1440×900 / 390×844、paper / terminal、9 ルート）が通過。Safari、Firefox、実機のスクリーンリーダーは未検証。
- **AI は任意**：本番環境で `API_AUTH_TOKEN` 未設定の場合、`/api/chat`、`/api/plan`、`/api/competency` は 503 を返す。プロフィール、リソース、比較、テスト、ルートシミュレーションは AI なしで動作する。

## コントリビューション

貢献を歓迎します！詳細は [CONTRIBUTING.md](./CONTRIBUTING.md) をご覧ください。

貢献方法：
- リソースリンクの追加・修正
- 知識ベースの原子データの改善
- AIプロンプトの改良
- バグ報告や機能リクエスト

---

## 設計ドキュメント

- [DNDL 3.0 の導入と情報アーキテクチャ](docs/design-process/dndl-adoption.md)
- [DNDL 3.0 逸脱記録](docs/DNDL-DECISIONS.md)
- [設計の導出：CIP CASVE から四段階の進路盤へ](docs/design-process/design-derivation.md)
- [製品設計ドキュメント](docs/superpowers/specs/2026-07-16-college-career-maze-design.md)
- [知識ベース設計ドキュメント](docs/superpowers/specs/2026-07-16-knowledge-base-redesign.md)
- [MVP 実装計画](docs/superpowers/plans/2026-07-16-college-career-maze-mvp.md)

---

## ライセンス

[MIT](./LICENSE)
