# DNDL 3.0 偏移记录

本文件登记本产品相对 DNDL 3.0 固定层（`dreamnight-design` tag `dndl-3.0.0-rc.1`）
的所有偏离，按 SPEC 条款编号（SCOPE-03）。没有登记在这里的视觉决定，都应视为固定层原样执行。

固定层哈希（`public/vendor/dndl3`，SHA256）：

| 文件 | SHA256 |
| --- | --- |
| `tokens.css` | `4EF3408F9D963FAD079021F6390D08DB88DDE42802431A79C843B1D48679C087` |
| `dndl.css` | `0313E4BCD9BFA0AACF10AB3C6A98B552AA882D76197F404E6A707D3C534DEA70` |
| `js/dndl.js` | `8005C6BC55CF3697045D6C6D3EBCF8331351B33C98412F987BC7B9C6D48C76A6` |

## D-01 · 用语义变量局部反转 Ink 场（LAYER-04、COL-04）

- **条款**：LAYER-04（产品层不得修改语义色）、COL-04（对比度）。
- **做法**：`.cc-ink` 只把当前上下文的 `--background/--foreground/--card/--muted/--border`
  重新指向固定层的 inverse 角色（`--d3-inverse-surface` / `--d3-inverse-ink`），
  不新增色值；Ink 场内的次级文字用
  `color-mix(in srgb, var(--d3-inverse-ink) 66%, transparent)`，分隔线用
  `color-mix(in srgb, var(--d3-inverse-ink) 24%, transparent)`。terminal 主题下
  inverse 角色自动翻转为浅底深字，不会出现墨色场压深色画布的 1.71:1。品牌色块上的
  文字统一走 `--d3-on-signal`（`.cc-on-color` 与 Tailwind `dn.on-color` 均映射到此），
  不再用 `--d3-ink` 代替。
- **影响**：仅 Ink 场内部的次级文字；固定层 Token 未改。
- **截图**：`docs/screenshots/home-terminal-1440.png`、`main-terminal-1440.png`。

## D-02 · 页面样式保留 `.cc-*` 前缀类（LAYER-04）

- **条款**：LAYER-04 允许产品自有布局类；固定层的组件、圆角、字号、控件高度不被覆盖。
- **做法**：外壳几何（`.cc-app/.cc-frame/.cc-workspace`）、字体角色快捷类
  （`.cc-display/.cc-h1/.cc-kicker/.cc-num`）与 Ink 场都写在 `globals.css` 的
  product 层；组件一律复用 `d3-*` 结构，不 fork 组件 CSS。
- **影响**：无固定层改动。
- **截图**：四张桌面截图。

## D-03 · 标题字体按四角色映射到宋体（字体角色）

- **条款**：AGENTS.md 硬规则「四字体角色」，SPEC 09 字体章节。
- **做法**：`globals.css` 的 base 层把 `h1–h4` 的 `font-family` 指向
  `--d3-font-display`（Noto Serif SC），正文与控件继续用 `--d3-font-sans`，
  数字用 `.cc-num`（Oswald），技术信息用 `.cc-kicker`（IBM Plex Mono）。
  组件类（如 `.cc-kicker`）优先级高于 base 标题规则，不会被误改成宋体。
- **影响**：所有原生标题元素；标题字号与字重仍由页面类控制。
- **截图**：`home-1440.png`、`main-1440.png`。

## D-04 · 落地页收尾由 signal 铺底改为 Ink field（COL-02、COL-03）

- **条款**：COL-02（signal 单屏低于 10%）、COL-03（大面积色块只用 ink field 或 surface）。
- **原因**：迁移中途的收尾 section 用 `bg-[var(--d3-signal)]` 铺满整幅，
  1440×900 下约占 29% 屏幕面积，同时违反 COL-02 与 COL-03。
- **做法**：改为 `.cc-ink` 墨色场 + `border-t-4` 信号边（固定层 Ink field 的规范形态），
  CTA 改 `d3-btn--signal`，说明文字用 `.cc-on-ink-dim`。
- **影响**：仅落地页收尾区；signal 面积降到边框与单个按钮。
- **截图**：`home-1440.png`、`home-terminal-1440.png`。

## D-05 · 覆盖层用 React 托管的自定义 dialog 容器（PRI-07、Dialog 条款）

- **条款**：组件页 Dialog 使用原生 `<dialog>`；PRI-07 要求关闭回到原处。
- **做法**：`WelcomeGuide`、`HistoryDrawer`、`BadgeUnlock` 用
  `role="dialog"` + `aria-modal="true"` 的自定义容器，内部实现 Esc 关闭、
  Tab 焦点圈定、关闭后把焦点还给触发元素。原因：三个浮层的开关由 React 状态驱动，
  原生 `dialog.showModal()` 需要额外同步 `open` 属性与退出动画，收益不抵复杂度。
- **影响**：键盘行为与固定层一致；视觉（实色面板、直角、阴影层级）与 `d3-dialog` 对齐。
- **截图**：无独立截图；键盘验证见 README「限制」段。

## D-06 · 图表与分类色使用 `--d3-accent-1..8`（REF-03）

- **条款**：REF-03 允许 1.0 品牌色只做内容与图表分类色。
- **做法**：数据对比、路径模拟、成就图鉴的图表与分类标记使用
  `--d3-accent-*`；不用于按钮、状态与焦点。
- **影响**：仅图表与分类标记。
- **截图**：`main-1440.png`（路径模拟与数据对比模块）。

## D-07 · 移动端导航沿用固定层 topbar 横向滚动（GEO-05）

- **条款**：GEO-05（图标点击区 ≥44×44）、导航结构由固定层决定。
- **做法**：不自写汉堡或底部 tab bar；≤960px 时固定层隐藏 rail，
  topbar 导航横向滚动。工作台 rail 的索引链接用 `.cc-rail__index a` 的
  `min-height: var(--d3-target-min)`（44px）保证命中区。
- **影响**：移动端导航形式与参考页一致。
- **截图**：`home-390.png`、`main-390.png`。

## D-08 · favicon 品牌标记与 390 导航不压缩（品牌资产例外、GEO-05）

- **条款**：COL-02/COL-03（品牌色块与标记例外）、GEO-05（导航命中区 ≥44×44）。
- **favicon**：新增 `src/app/icon.svg`（64×64 直角标记：inverse-surface 底 +
  inverse-ink 分岔线与节点），只使用固定层已有的两个 inverse 值，属于品牌标记资产；
  Next 输出 `<link rel="icon">`，消除 `/favicon.ico` 404。
- **390 导航**：固定层在 ≤860px 把 topbar 改为品牌行 + 导航行两行；本产品
  `.cc-app` 是 100dvh + `overflow:hidden`、`.cc-frame` 是 column flex，header 会被
  flex 压回 56px，换行后的导航行溢出盖住页面内容。页面层加
  `.cc-frame > .d3-topbar { flex: 0 0 auto }` 让 header 保持自然高度。
  ≤520px 再让导航条目 `flex: 0 0 auto`、高 48px（≥44 命中区，且在 28/32/40/48
  控件高度白名单内）、横向滚动，避免中文被挤成竖排字列。
- **RouteBoard 子视图**：五个子视图按钮加 `shrink-0 whitespace-nowrap`，
  父 `nav` 保持 `overflow-x:auto` 横向滚动；只改页面布局类，不动组件 CSS。
- **影响**：390 下 topbar 为 56px 品牌行 + 48px 导航行，页面内容不再被覆盖；
  1440 桌面布局不变。
- **截图**：`home-390.png`、`main-390.png`。

## 未偏离但容易误判的点

- **状态不只靠颜色**：`.cc-status` 的完成/未完成/阻塞分别带 `—` / `◇` / `■` 字形，颜色只是辅助。
- **静态数据标注**：首页数字与时间来自 `src/data/catalog.ts` 的构建期常量，页面写明「静态数据 · 非实时」，不伪造在线状态。
- **动效**：入场只有一次 `cc-rise`（透明度），`prefers-reduced-motion` 下关闭；没有无限循环或滚动劫持。

## D-09 · 审计豁免与横向滚动条 chrome（AUDIT、GEO-05）

- **条款**：验收脚本 `F:\dev\audit\dndl3_audit.mjs` 与 SPEC GEO-05；不改变固定层。
- **滚动条**：≤860px topbar 导航与 RouteBoard 子导航保留横向滚动，但隐藏浏览器
  滚动条 chrome（`scrollbar-width:none`、`-ms-overflow-style:none`、
  `::-webkit-scrollbar{display:none}`），避免 Windows 灰色轨道压住 40/48px 导航行；
  不使用渐变遮罩（COL/动效条款）。
- **卡片式按钮**：徽章、模块入口等整块可点卡片在 DOM 里是 `button`，视觉上不是控件。
  审计把「宽 > 240 且高 > 56」或「宽 > 120 且高 > 72」的行按钮排除在 28/32/40/48
  控件高度检查之外；这不是放宽产品规则，卡片内部若含真实按钮仍按控件高度检查。
- **信息型行高**：统计卡的 `.cc-num` 用 0.95 行高只承载大数字，不按正文阅读行高判定。
- **影响**：仅审计口径与滚动条可见性；布局、命中区与语义未变。
- **截图**：`main-390.png`（无横向滚动条轨道）。

## D-10 · 欢迎引导选中步骤改用 on-signal 前景（COL-04）

- **条款**：COL-04（正文对比度 ≥ 4.5）、COL-03（品牌色块文字用 on-signal）。
- **问题**：首次进入的欢迎引导把选中/已完成步骤画成 `--d3-accent-2` 底色，却继续用
  `--d3-ink` 作前景；paper 下为 3.18:1，terminal 下为 2.02:1，12px 说明文字与
  「当前」标记最低到 1.18:1。Edge 审计因预设了 dismissed 标记未触发该弹层，Firefox
  首次访问才暴露。
- **做法**：选中/已完成步骤的前景（标题、说明、勾选与「当前」标记）统一改为
  `--d3-on-signal`；说明文字不再叠加 80% 透明度以免二次降低对比度。背景、边框、
  选中语义与图标方块不变。
- **影响**：只影响欢迎引导弹层的步骤按钮前景；固定层 Token 未改。
- **验证**：Firefox 157 与 WebKit 26.4 的 `/main?tab=coach|routes|profile` 在
  1440/390、paper/terminal 下复测；`dndl3-cross-*` 报告 failures=0。
- **截图**：`docs/screenshots/welcome-guide-1440.png`（首次访问弹层）。
