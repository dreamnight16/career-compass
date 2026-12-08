import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Compass,
  GitBranch,
  Library,
  Map,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import {
  ACHIEVEMENT_COUNT,
  CAREER_ENTRY_COUNT,
  CITY_COUNT,
  INDUSTRY_COUNT,
  KNOWLEDGE_ATOM_COUNT,
  RESOURCE_CATEGORY_COUNT,
  RESOURCE_LINK_COUNT,
  SALARY_SAMPLE_COUNT,
} from '@/data/catalog';

interface ModuleLink {
  tab: string;
  label: string;
  icon: typeof Sparkles;
  detail: string;
}

interface Stage {
  index: string;
  title: string;
  premise: string;
  fieldClass: string;
  spanClass: string;
  modules: ModuleLink[];
}

const STAGES: Stage[] = [
  {
    index: '一',
    title: '看清自己',
    premise: '先知道自己站在哪，才有比较的基准。',
    fieldClass: 'border-t-4 border-[var(--d3-accent-2)] bg-[var(--d3-surface)]',
    spanClass: 'lg:col-span-5',
    modules: [
      {
        tab: 'profile',
        label: '个人画像',
        icon: UserCircle,
        detail: '8 维角色卡 + 能力诊断；填满 6 维之前不给推荐',
      },
    ],
  },
  {
    index: '二',
    title: '看清路',
    premise: '每条路的门槛、代价和去向，都摆在同一张桌上。',
    fieldClass: 'border-t-4 border-[var(--d3-accent-1)] bg-[var(--d3-surface)]',
    spanClass: 'lg:col-span-7',
    modules: [
      {
        tab: 'careers',
        label: '路径探索',
        icon: Compass,
        detail: `${CAREER_ENTRY_COUNT} 个职业条目：技能树、晋升路径、行业方向`,
      },
      {
        tab: 'explore',
        label: '数据对比',
        icon: BarChart3,
        detail: `${SALARY_SAMPLE_COUNT} 个专业起薪 · ${CITY_COUNT} 个城市生活成本 · ${INDUSTRY_COUNT} 个行业平均工资`,
      },
      {
        tab: 'resources',
        label: '资源库',
        icon: Library,
        detail: `${RESOURCE_CATEGORY_COUNT} 个分类 / ${RESOURCE_LINK_COUNT} 条策展链接，只索引「去哪找」`,
      },
    ],
  },
  {
    index: '三',
    title: '做决定',
    premise: '把取舍写下来，回头才能看见自己是怎么变的。',
    fieldClass: 'border-t-4 border-[var(--d3-accent-4)] bg-[var(--d3-surface)]',
    spanClass: 'lg:col-span-7',
    modules: [
      {
        tab: 'sim',
        label: '路径模拟',
        icon: GitBranch,
        detail: '三步选择生成路线框架，不做推荐',
      },
      {
        tab: 'journal',
        label: '决策日志',
        icon: BookOpen,
        detail: '记下每次权衡、信心和放弃的理由，日后回看',
      },
    ],
  },
  {
    index: '四',
    title: '走下去',
    premise: '进度、连续天数和里程碑都在本地留下痕迹。',
    fieldClass: 'border-t-4 border-[var(--d3-accent-5)] bg-[var(--d3-surface)]',
    spanClass: 'lg:col-span-5',
    modules: [
      {
        tab: 'routes',
        label: '成就图鉴',
        icon: Map,
        detail: `${ACHIEVEMENT_COUNT} 枚徽章 · 连续打卡 · 成长报告`,
      },
    ],
  },
];

const MODULE_COUNT = STAGES.reduce((n, stage) => n + stage.modules.length, 0);

function ModuleRow({ module }: { module: ModuleLink }) {
  const Icon = module.icon;
  return (
    <a
      href={`/main?tab=${module.tab}`}
      className="cc-stage-row dn-focus group flex min-h-12 items-start gap-3 py-4"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-black leading-tight tracking-[-0.02em]">{module.label}</span>
        <span className="mt-1 text-sm leading-relaxed text-muted-foreground">{module.detail}</span>
      </span>
      <ArrowRight className="cc-row-arrow mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
    </a>
  );
}

export function FeatureGrid() {
  return (
    <section id="board" aria-labelledby="board-heading" className="border-b border-border">
      <header className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 pb-10 pt-14 sm:px-6 lg:grid-cols-12 lg:px-14 lg:pt-20">
        <div className="lg:col-span-8">
          <p className="cc-kicker text-muted-foreground">四段路 · 一条循环</p>
          <h2 id="board-heading" className="mt-4 max-w-[18ch] text-[clamp(2.2rem,4.6vw,4rem)] font-black leading-[1.02] tracking-[-0.04em] text-foreground">
            先看清自己，再看清路，然后自己决定
          </h2>
        </div>
        <div className="flex flex-col justify-end gap-4 lg:col-span-4">
          <p className="cc-body text-muted-foreground">
            {MODULE_COUNT} 个模块分布在四段推进里。任何一段都可以单独使用，也可以随时回到上一段重看一遍。
          </p>
          <dl className="grid grid-cols-3 border-t border-border pt-4">
            <div>
              <dt className="cc-kicker text-muted-foreground">模块</dt>
              <dd className="cc-num mt-1 text-2xl text-foreground">{MODULE_COUNT}</dd>
            </div>
            <div>
              <dt className="cc-kicker text-muted-foreground">阶段</dt>
              <dd className="cc-num mt-1 text-2xl text-foreground">4</dd>
            </div>
            <div>
              <dt className="cc-kicker text-muted-foreground">推荐</dt>
              <dd className="cc-num mt-1 text-2xl text-foreground">0</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-0 lg:px-14">
        <div className="grid grid-cols-1 gap-px bg-[var(--d3-line)] lg:grid-cols-12">
          <a
            href="/main?tab=coach"
            className="cc-ink dn-focus group grid grid-cols-1 gap-6 px-5 py-8 sm:px-8 lg:col-span-12 lg:grid-cols-12 lg:items-end lg:px-10 lg:py-9"
          >
            <div className="lg:col-span-6">
              <p className="cc-kicker">可选辅助 · 不给答案</p>
              <h3 className="mt-3 flex items-center gap-3 text-[clamp(2rem,3.4vw,3.2rem)] font-black leading-none tracking-[-0.04em]">
                <Sparkles className="h-6 w-6" aria-hidden="true" />
                决策教练
              </h3>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[var(--cc-on-ink-dim)]">
                只把 A 与 B 的优势和风险摊开。每次引用都标注来源，可以点开核对；知识库包含{' '}
                {KNOWLEDGE_ATOM_COUNT} 条带来源与可信度标记的原子条目。
              </p>
            </div>
            <div className="flex lg:col-span-1 lg:justify-end">
              <span className="grid h-10 w-10 place-items-center border border-[var(--cc-on-ink-rule)]">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </div>
          </a>

          {STAGES.map((stage) => (
            <section
              key={stage.index}
              aria-labelledby={`stage-${stage.index}`}
              className={`${stage.fieldClass} ${stage.spanClass} flex flex-col px-5 py-7 text-foreground sm:px-8 lg:px-8 lg:py-9`}
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="cc-kicker">第 {stage.index} 段</p>
                <span className="cc-kicker text-muted-foreground">{stage.modules.length.toString().padStart(2, '0')} 模块</span>
              </div>
              <h3 id={`stage-${stage.index}`} className="mt-3 text-[clamp(1.9rem,3vw,3rem)] font-black leading-none tracking-[-0.04em]">
                {stage.title}
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">{stage.premise}</p>

              <div className="mt-7 flex flex-1 flex-col border-b border-border">
                {stage.modules.map((m) => (
                  <ModuleRow key={m.tab} module={m} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
