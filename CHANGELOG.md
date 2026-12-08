# Changelog

## [Unreleased]

### Changed
- 视觉语言迁移到 DNDL 3.0（Precision Paper，`dreamnight-design` tag `dndl-3.0.0-rc.1`）：
  `tokens.css`、`dndl.css`、`js/dndl.js` 与四套字体逐字节 vendored 到 `public/vendor/dndl3/`，
  旧 `public/vendor/dndl/**` 移除；页面变量由 2.0 的 `--sys/--ref/--type/--shape/--elev`
  映射到 `--d3-*`，并替代未发布的 2.0.1 更新
- 外壳改为固定层 `d3-app` / `d3-rail` / `d3-frame` / `d3-topbar` / `d3-page`；
  8 个 `?tab=` 模块、路由与业务流程不变
- 组件改用组件页结构（`d3-btn` / `d3-field` / `d3-table` / `d3-dialog` 等），
  控件高度归一到 28/32/40/48，导航命中区 ≥44；页面自有布局保留 `.cc-*` 前缀
- 全部路由支持 paper / terminal 双主题（`[data-theme-toggle]`，持久化键 `dndl-theme`）；
  390px 下 topbar 双行、模块导航与成就子视图横向滚动
- README 四语言改用当前生产构建的六张截图；移除 2.0 的加载态与失败态旧截图

### Added
- `src/app/icon.svg` — 直角品牌标记 favicon，消除 `/favicon.ico` 404
- `docs/DNDL-DECISIONS.md` — 固定层哈希与 D-01…D-08 偏移记录

### Removed
- `public/vendor/dndl/**`（DNDL 2.0.1 固定层）
- `docs/screenshots/loading-1440.png`、`docs/screenshots/failure-1440.png`（2.0 旧图）

## [0.3.0] - 2026-12-07

### Changed
- 视觉语言迁移到 DNDL 2.0（实现 2.0.0，来源 `dreamnight16/dreamnight-design @ 72b8eb4`）：
  以 `tokens.json` 为单一事实源，使用 2.0 的 shape / type / colour / material / motion / space
  token 与 `data-product="lab"` 浅色语义场
- DNDL 以确定版本引入到 `public/vendor/dndl/`，包含 `css/dndl.css`、`js/dndl.js`、
  `tokens.json`、字体与 `VERSION`；文件与上游逐字节一致，layout 通过 `<link>` 加载 CSS，
  客户端 `DndlRuntime` 只负责 reveal / stagger / 空间运动
- 信息架构保留四段推进（看清自己 / 看清路 / 做决定 / 走下去）+ 可选辅助（决策教练）；
  8 个模块、`?tab=` 取值、路由与数据流不改
- 首页保留不对称构图：排版 + 一块 Ink 实色场承载真实起薪分布与数据来源；第二屏为
  四块 2.0 色场的「四段路」歧路板
- 工作台改为 `d-shell`：84px 收起 / 248px 展开的侧栏、`d-top` 顶栏、`d-page` 内容列；
  教练页拆成非对称两栏，左对话、右角色卡与下一步提示，移动端角色卡收为顶部入口
- 全局变量从 1.0 的 `--dn-*` 改为 `--sys-*` / `--ref-*` / `--cc-*` 三层；
  旧 `tokens.css`、`materials.css`、`motion.css` 与 Acrylic 样式移除

### Removed
- 移除了 1.0 的半透明覆盖层与「覆盖层不透明」手动开关（`data-dn-transparency`）：
  2.0 浮层改为实色 `--sys-surface` 面板，用边线和位移表达层级，不再需要该开关

### Fixed
- Tailwind v3 无法给 `var(--x)` 颜色应用透明度修饰符，旧版 `bg-primary/10` 等类
  从未生成 CSS；已全部改为实色 token 或 `.cc-tint-*`
- 次要文字改用 `--sys-muted`，不再用降低透明度的小字
- 移除循环脉冲、流光、骨架微光等持续运动；入场只播放一次，并尊重 reduced-motion
- 修正 `AGENTS.md` / `CLAUDE.md` 与实现不一致的 1.0 设计系统说明

### Added
- `docs/design-process/dndl-adoption.md` — DNDL 2.0 接入方式、信息架构推导与已知边界
- `docs/screenshots/` — 生产构建的首页、工作台、加载态与失败态截图
- 工作台首屏加载态改为 DNDL 面板，不再只显示一行文字

## [0.1.0] - 2026-07-16

### Added
- AI 决策教练对话界面（基于 Claude API + RAG）
- 角色卡系统 — 8 维度渐进式信息收集
- 资源索引库 — 29 分类 / 310+ 策展链接
- 用户画像提取引擎
- 知识库爬虫系统（画像驱动搜索 + 权威源抓取 + 质量验证）
- shadcn/ui 组件库 + terracotta 暖调配色
- 顶栏切换：对话 / 资源库
- README / CONTRIBUTING / CODE_OF_CONDUCT / SECURITY
- MIT License

### Changed
- 知识库从路径匹配架构重构为原子事实架构
- AI 角色从"规划助手"重定位为"决策教练"

### Removed
- 预存职业路径（30 条）— 替换为原子知识库
