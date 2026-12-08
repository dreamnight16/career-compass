# DNDL 接入与信息架构重设计

> 记录 DNDL 接入方式、信息架构推导与取舍。**§二–§六 是 DNDL 2.0 阶段的历史记录**
> （2.0.1，首次接入 2.0.0），不再作为当前实现依据；**§七 是本产品当前 DNDL 3.0
> （Precision Paper）的实现说明**。产品设计推导见 `design-derivation.md`，本文不修改其中任何产品原则。

## 一、为什么重做

重做前的界面存在三类可验证的问题：

1. **配色与文档互相矛盾**：`AGENTS.md` / `CLAUDE.md` 写的是 terracotta 暖调
   （`#C96442` / `#FDF9F4` / `#2C1A0E`），`tailwind.config.ts` 里还留着
   `espresso/cream/terracotta/sage` 四组旧色（全站 0 处使用），
   而 `globals.css` 实际已换成蓝灰调（`#4659B8` / `#F2F5F7`），
   焦点环又仍是旧的 `#C96442`。三份来源互不一致，无法判断哪个是品牌。
2. **样式静默失效**：Tailwind v3 无法给 `var(--x)` 颜色应用透明度修饰符。
   全站 224 处 `bg-primary/10`、`text-muted-foreground/40`、`border-border/30`
   等类**从未生成过 CSS**（在旧的生产构建产物中同样搜不到这些选择器）。
   其中 `text-muted-foreground/40` 一类直接把次要文字压到远低于 4.5:1。
3. **表达方式与产品主张不符**：产品主张「把每条路真实的样子摆出来」，
   界面却是等分的白色圆角卡片网格 + emoji 图标，信息密度低，
   真实数据（181 个专业起薪、48 个城市成本、310 条资源）在首页完全不可见。

## 二、DNDL 2.0 接入方式（历史）

- 以确定版本引入：`public/vendor/dndl/{css,js,tokens.json,assets,LICENSE,VERSION}`，
  来源仓库 `dreamnight16/dreamnight-design @ e5327c9`，实现版本 2.0.1
  （首次接入为 2.0.0 @ 72b8eb4）。
  文件逐字节与上游一致；`tokens.json` 是 CSS 自定义属性的唯一事实源，
  生成块以外的数值也不得就地改动。
- 在 `src/app/layout.tsx` 通过 `<link>` 加载 `css/dndl.css`，并在客户端挂载
  `DndlRuntime` 加载 `js/dndl.js`（只在浏览器执行 reveal / stagger / 空间运动）。
  不引用可变默认分支，不引入 CDN 或字体下载。
- 根节点使用 `data-product="lab"`，即 2.0 文档里已定义的浅色 lab 语义场；
  不新造主题。产品要的深色数据场、色块与强调色都通过 `--cc-*` 局部角色引用
  `--ref-*` / `--sys-*`，不复制色值。
- `src/app/globals.css` 只做**语义映射**：把 shadcn 的 `--background/--primary/...`
  指向 `--sys-*`，并定义产品局部的 `--cc-ink` / `--cc-on-ink` 与 `.cc-*` 类。
  不重新定义品牌原始色。
- 需要浅色调（选中/悬停等小面积状态）时用 `.cc-tint-*`，
  由 `color-mix()` 从 2.0 Token 派生。

## 三、信息架构改动

产品原有的 8 个模块与 `?tab=` 取值全部保留、路由不变。改动在于**分组与入口层级**：

| 段 | 主题 | 模块 | 标识色 |
| --- | --- | --- | --- |
| 辅助 | 可选的摊开取舍 | `coach` 决策教练 | Sky |
| 一 | 看清自己 | `profile` 个人画像 | Moe sky |
| 二 | 看清路 | `careers` 路径探索 · `explore` 数据对比 · `resources` 资源库 | Mint |
| 三 | 做决定 | `sim` 路径模拟 · `journal` 决策日志 | Lilac |
| 四 | 走下去 | `routes` 成就图鉴 | Acid |

- 四段推进直接来自产品自己的方法论（`design-derivation.md` 的 CIP CASVE 循环与
  「三层同心圆」不排优先级的结论）：先看清自己，再看清路，然后自己决定。
- 决策教练单独提出来而不是塞进某一段，因为它在产品定位里是**可选辅助**，
  不是流程的一环——这与「人主导规划」原则一致。
- 导航色只承担**分组识别**，不承担状态：阶段标题在 Ink 场上一律使用可读的
  中性色，色相只作为实色标记块出现；选中态才使用整块品牌实色场。
- 移动端底部只保留决策教练 / 个人画像 / 路径探索三个高频入口，
  其余 5 个模块按同样四段分组收进「更多」面板，全部入口仍可到达。

## 四、布局与表达

- 首页保留不对称构图：左侧 7 栏是排版（`--type-display` 的巨字「歧点」），
  右侧 5 栏是一块 Ink 实色场，直接展示真实的起薪分布（最高 5 / 最低 5 个专业）
  与数据来源、数据文件记录时间。移动端改为单列，数据场接在操作区之后。
- 第二屏是「四段路」歧路板：12 栏按内容分配 5+7 / 7+5，每段是一块 2.0 色场
  （Moe sky / Mint / Lilac / Acid），模块是场内的行式入口，字段之间用 1px 线分隔，
  不使用等分卡片网格。同屏只出现这四块色场，形状家族为直角与切角。
- 工作台使用 DNDL 2.0 的 `d-shell`：84px 收起 / 248px 展开的侧栏、`d-top` 顶栏、
  `d-page` 内容列。教练页是两栏：左侧对话与输入，右侧角色卡与下一步提示；
  窄屏把角色卡收起为顶部入口，底部保留三个高频模块和「更多」。
- 排版承担层级：Ink 场上的正文用 `--cc-on-ink`，色块上的正文用 `--ref-ink`，
  通过字号/字重/间距区分主次；不用透明度压暗正文。
- 阴影只用于解释层级：主按钮 `--elev-1`，同屏最多一层浮起；不使用半透明材质。
  浮层是实色 `--sys-surface` 面板，靠边线和位移表达层级。
- 动效只解释状态：入场使用 DNDL reveal/stagger 一次性升入，不随数据刷新重播；
  没有循环脉冲、流光或骨架微光，移动端与 reduced-motion 下关闭位移。

## 五、与既有设计意图的关系

没有改动 `design-derivation.md` 中的任何产品原则：

- 「AI 辅助，人主导规划」→ 决策教练在版式与文案上都是可选入口，且明说不给答案；
- 「数据可追溯」→ 首页直接列出数据来源与来源文件名，知识条目保留可信度标记；
- 「不做推荐、不默认某条路」→ 四段板里没有任何"推荐"话术，只列路和代价；
- 「信息优先」→ 首页展示的是真实静态数据，并明确标注是静态数据、不自动刷新。

唯一被替换的是**视觉语言**：terracotta 暖调 + 蓝灰调两套并存的旧状态，
统一为 DNDL 品牌色板与直角几何。这属于品牌基准，不属于产品原则。

## 六、已知边界

- 视觉验收来自生产构建（`npm run build` + `next start`）的 Edge 无头截图：
  1440×900 与 390×844 的首页 / 工作台，以及加载态、空态、失败态；
  截图保存在 `docs/screenshots/`。真实触屏设备与人工读屏未测。
- 本仓库不声称整体通过 WCAG 认证。自动化检查遍历可见文本节点、逐层合成背景后
  计算对比度，首页 116 组、工作台桌面 71 组、工作台移动端 25 组均 ≥ 4.5:1；
  图片内文字与浏览器扩展不在检查范围内。
- `src/data/catalog.ts` 中的 `ACHIEVEMENT_COUNT` / `CAREER_ENTRY_COUNT`
  是两个无法在构建期从源文件读取的常量，已注明对应源文件，修改源文件时需同步。


## 七、DNDL 3.0（Precision Paper）迁移

3.0 用同一套信息架构替换视觉与外壳，业务逻辑、数据、API 与测试断言不变。

- **固定层**：`public/vendor/dndl3/` 逐字节复制上游 `dndl-3.0.0-rc.1` 的
  `tokens.css`、`dndl.css`、`js/dndl.js` 与 `assets/fonts`（四套可变字体子集），
  三文件 SHA256 固定在 `docs/DNDL-DECISIONS.md`。旧 `public/vendor/dndl/`（2.0）
  整目录删除，源码内不再有 `--sys-*` / `--ref-*` / `--type-*` / `--shape-*` /
  `--elev-*` 引用。
- **接入**：`src/app/layout.tsx` 依次加载 `tokens.css` 与 `dndl.css`，根节点
  `data-theme="paper"`；`DndlRuntime` 在客户端加载 `js/dndl.js`，由它接管
  `[data-theme-toggle]` 与 `localStorage` 的 `dndl-theme`。产品不再自写主题切换。
- **外壳**：复制参考页 `d3-app / d3-rail / d3-frame / d3-topbar / #main.d3-page`
  结构；工作台 8 个 `?tab=` 路由保留，rail 索引 01–08 与 topbar 共用一份
  `APP_TABS`。导航命中区由 `.cc-rail__index a` 的 44px 保证；≤900px 时固定层
  隐藏 rail，topbar 横向滚动，不自写汉堡。
- **组件**：按钮、字段、标签页、表格、菜单、状态、对话框全部从
  `pages/components.html` 复制结构；页面只写 `.cc-*` 布局类。控件高度收敛到
  28/32/40/48，圆角全部为 0。
- **语义 Token**：`globals.css` 把 shadcn 变量映射到 `--d3-*`；
  `tailwind.config.ts` 的 `dn-*` 别名指向 `--d3-accent-1..8`，颜色仍来自 Token。
  页面 CSS 无十六进制色值（图表分类色来自 Token）。
- **合规修正**：落地页收尾从「signal 铺底」改为 Ink field + 4px 信号边，
  避免单屏 signal 面积超过 10%（COL-02/COL-03）；标题在 base 层映射到宋体角色。
- **验证**：`npm run typecheck` / `npm run build` / `npm run test` 与
  `node F:\dev\audit\dndl3_audit.mjs`（Edge headless + CDP）覆盖 1440 paper、
  1440 terminal、390 paper 三档；截图在 `docs/screenshots/`，结果记入
  `docs/DNDL-DECISIONS.md` 与 README 的限制段。
