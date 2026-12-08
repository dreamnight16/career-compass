**语言 / Language:** [English](README.en.md) | [简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md)

# 歧点 — 看清每条岔路的样子

> 不是告诉你该选哪条路，而是让你看清楚每条路的样子，然后自己决定。

[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-orange)](https://ui.shadcn.com/)

---

## 界面

六张截图来自当前生产构建（`npm run build` + `npm start`），覆盖 paper / terminal 两种主题与 390px 单列布局；未使用设计稿或旧版本截图。

| 首页 · 1440×900 · paper | 决策教练工作台 · 1440×900 · paper |
| --- | --- |
| ![歧点首页：巨字标题、双入口与 181 个专业起薪样本的 Ink 数据场](docs/screenshots/home-1440.png) | ![歧点工作台：左侧导航轨、决策教练对话、角色卡与可选辅助面板](docs/screenshots/main-1440.png) |
| 巨字「歧点」与 181 个本科专业的起薪样本，数据场标为静态、非实时。 | 56px 导航轨保留 01–08 真实模块入口；右侧 8 维角色卡在 6/8 前只摊开信息，不给推荐。 |

| 首页 · 1440×900 · terminal | 工作台 · 1440×900 · terminal |
| --- | --- |
| ![歧点首页终端主题：深色画布、同一切换按钮与数据场](docs/screenshots/home-terminal-1440.png) | ![歧点工作台终端主题：深色画布、rail 导航与对话面板](docs/screenshots/main-terminal-1440.png) |
| 顶栏 `data-theme-toggle` 切换 paper / terminal，选择写入 localStorage。 | 两种主题共用同一套语义 Token，不维护第二份配色。 |

| 首页 · 390×844 | 工作台 · 390×844 |
| --- | --- |
| ![歧点首页移动端：单列标题、双入口与 Ink 数据场](docs/screenshots/home-390.png) | ![歧点工作台移动端：顶栏横向导航、单列对话与输入区](docs/screenshots/main-390.png) |
| 移动端改为单列，操作区之后接数据场，没有横向滚动。 | 导航轨收起为顶栏横向导航（01–08），不写汉堡菜单；输入区与对话保持单列。 |

---

## 为什么要做这个

上大学的时候，很多人到大三才开始想"我到底要干嘛"。考研？工作？考公？出国？每条路都有人说好有人说坑，不知道谁说的是真的。

小红书和知乎上到处都是"双非逆袭985"和"XX专业已死"，发帖的都是极端案例，沉默的大多数根本看不到。

这个项目做的事很简单：**把每条路真实的样子展示出来** 不替你判断，也不会给出什么标准答案。

---

## 核心原则

| 原则 | 含义 |
|------|------|
| **H-I-P（人主导规划）** | 助手只把 A、B 两条路的优势和风险摆出来，决定由你做 |
| **角色卡机制** | 8 维度渐进式信息收集，信息不足 6 维度不推荐 |
| **教决策框架** | 教你下次遇到类似问题时自己分析 |
| **数据可追溯** | 每条引用都标注知识条目 ID，可以点开核对来源 |
| **反幸存者偏差** | 数据是极端个例时明确指出 |

---

## 快速开始

### 环境要求

- Node.js ≥ 18
- npm ≥ 9

### 安装与运行

```bash
# 克隆项目
git clone https://github.com/dreamnight16/career-compass.git
cd career-compass

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# AI 辅助是可选的；不填密钥也可以使用画像、资源库、数据对比、测评和路径模拟

# 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 开始使用。

### 开发命令

```bash
npm run dev        # 开发模式
npm run build      # 生产构建
npm run start      # 生产运行
npm run typecheck  # TypeScript 类型检查
npm run lint       # 与 typecheck 相同（tsc --noEmit）
npm run test       # Vitest 单元测试
```

### API 鉴权

设置 `API_AUTH_TOKEN` 后，`/api/chat`、`/api/plan`、`/api/competency` 要求 `Authorization: Bearer <token>`，缺失或错误返回 401。浏览器端不会把令牌打包进构建产物：首次收到 401 时，页面会要求输入部署时设置的令牌，令牌只写入当前标签页的 `sessionStorage`，关闭标签页即失效；所有请求由 `src/lib/api-client.ts` 统一附加请求头。令牌比对区分大小写，`Bearer` 方案名不区分大小写。

**生产环境（`NODE_ENV=production`）必须设置该变量。** 未设置时 `/api/chat`、`/api/plan`、`/api/competency` 返回 503（服务未配置鉴权），服务端只记录一次错误日志，避免付费 AI 路由在公网裸奔。本地开发（`NODE_ENV` 非 `production`）未设置时仍可免鉴权使用，但会输出一次明确警告。

不要把令牌写进 `NEXT_PUBLIC_*`、`.env.example` 或任何提交文件；在 Vercel 等平台通过服务端环境变量配置。该机制只保护 API 路由，不替代平台级访问控制或 HTTPS；能读取该标签页的脚本即可读到令牌，适合低敏感度的个人部署。

限流是进程内滑动窗口（每个来源 IP 每分钟 30 次），只在单实例内有效：多实例或 Serverless 部署各自计数、冷启动会重置；需要全局限流时请在平台或网关层实现。`X-Forwarded-For` 仅在可信反向代理后可信，直连时客户端可伪造该头，不可信网络应在网关层限流。

---

## 技术栈

| 技术 | 用途 |
|------|------|
| [Next.js 14](https://nextjs.org/) | 全栈框架 (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [shadcn/ui](https://ui.shadcn.com/) | UI 组件库 |
| [Tailwind CSS](https://tailwindcss.com/) | 样式系统 |
| [DNDL 3.0 · Precision Paper](https://github.com/dreamnight16/dreamnight-design) | UI 语法、语义 Token、材质与运动；固定层逐字节 vendored 到 `public/vendor/dndl3` |
| [Claude API](https://docs.anthropic.com/) | 可选的 AI 对话与规划辅助 |
| [lucide-react](https://lucide.dev/) | 图标库 |
| 浏览器 localStorage + 静态 JSON | 对话（最近 50 条）、画像、决策日志、成就等本地状态；内容数据来自 `public/data/*.json`，无服务端数据库 |

---

## 项目结构

```
career-compass/
├── src/
│   ├── app/
│   │   ├── api/{chat,plan,competency}/  # 服务端路由（鉴权 + 限流）
│   │   ├── main/page.tsx                # 工作台外壳：d3-rail + d3-topbar + 内容路由
│   │   ├── layout.tsx                   # 根布局：加载 tokens.css / dndl.css，data-theme=paper
│   │   ├── page.tsx                     # 首页
│   │   └── globals.css                  # shadcn → --d3-* 映射、.cc-* 产品层
│   ├── components/
│   │   ├── landing/                     # HeroSection、FeatureGrid
│   │   ├── layout/                      # AppSidebar、ContentRouter
│   │   ├── chat/                        # ChatInterface、MessageBubble、ProfileCard、CoachWorkspace
│   │   ├── onboarding/                  # WelcomeGuide
│   │   ├── explore/ · profile/ · routes/ · decisions/ · history/
│   │   └── ui/                          # 通用构件与 DNDL 适配
│   ├── data/
│   │   ├── resources.ts                 # 资源索引（310+ 策展链接）
│   │   └── knowledge/                    # 原子知识库（7 维度）
│   ├── lib/                              # ai、rag、planner、data-store、achievement…
│   └── types/
├── public/
│   ├── vendor/dndl3/                     # DNDL 3.0 固定层：tokens.css、dndl.css、js/dndl.js、assets/fonts
│   └── data/*.json                       # 薪资、城市、行业等静态数据
├── docs/
│   ├── screenshots/                      # README 截图（生产构建）
│   ├── design-process/                   # DNDL 接入与信息架构
│   └── superpowers/                      # 产品设计、知识库设计、MVP 计划
├── knowledge-crawler/                    # 知识库爬虫（Python）
├── .github/                              # CI、Issue/PR 模板
├── README.md / README.en.md / README.zh-Hant.md / README.ja.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```

---

## 资源索引

内置 **310+ 策展链接**，覆盖：
- 13 个教育部学科门类
- 84 项教育部白名单竞赛
- 45 个行业垂直招聘平台
- 科研暑研/学术会议/论文发表
- GitHub Awesome 系列（30+ 仓库）

**设计原则：不搬运数据，只索引「去哪找」。**

---

## 知识库爬虫

```bash
cd knowledge-crawler
pip install -r requirements.txt
export DEEPSEEK_API_KEY=sk-...

# 根据用户画像动态搜索
python main.py --profile '{"major":"金融学","targetCity":"上海","budget":200000}'

# 批量预置搜索
python main.py
```

---

## 限制与已知边界

- **键盘与覆盖层**：欢迎引导、历史抽屉、徽章解锁弹层都可用 Esc 关闭，关闭后焦点回到触发按钮，Tab 焦点圈定在弹层内；固定层菜单同样支持 Esc。顶部主题切换写入 localStorage 的 `dndl-theme`。
- **静态数据**：首页数字与「静态数据 · 非实时」标注来自构建期常量（`src/data/catalog.ts`），不是在线状态；产品没有服务端数据库。
- **验证范围**：构建、类型检查、121 个单元测试与 Edge 审计（1440×900 / 390×844，paper / terminal，9 条路由）通过；未覆盖 Safari、Firefox 与真机屏幕阅读器。
- **AI 可选**：生产环境未配置 `API_AUTH_TOKEN` 时，`/api/chat`、`/api/plan`、`/api/competency` 返回 503；画像、资源库、数据对比、测评与路径模拟不依赖 AI。

## 贡献

欢迎贡献！详见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

贡献方式：
- 新增/修正资源链接
- 完善知识库原子数据
- 改进 AI 提示词
- 报告 Bug 或提出功能请求

---

## 设计文档

- [DNDL 3.0 接入与信息架构](docs/design-process/dndl-adoption.md)
- [DNDL 3.0 偏移记录](docs/DNDL-DECISIONS.md)
- [设计推导：从 CIP CASVE 到四段路](docs/design-process/design-derivation.md)
- [产品设计文档](docs/superpowers/specs/2026-07-16-college-career-maze-design.md)
- [知识库设计文档](docs/superpowers/specs/2026-07-16-knowledge-base-redesign.md)
- [MVP 实现计划](docs/superpowers/plans/2026-07-16-college-career-maze-mvp.md)

---

## License

[MIT](./LICENSE)
