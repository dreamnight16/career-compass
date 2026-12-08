import { ArrowUpRight } from 'lucide-react';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeatureGrid } from '@/components/landing/FeatureGrid';
import {
  CITY_COUNT,
  CITY_RECORDED_AT,
  CITY_SOURCE,
  INDUSTRY_COUNT,
  INDUSTRY_RECORDED_AT,
  INDUSTRY_SOURCE,
  KNOWLEDGE_ATOM_COUNT,
  RESOURCE_LINK_COUNT,
  SALARY_RECORDED_AT,
  SALARY_SAMPLE_COUNT,
  SALARY_SOURCE,
  formatRecordedAt,
} from '@/data/catalog';

const SOURCES = [
  {
    title: '专业起薪',
    count: `${SALARY_SAMPLE_COUNT} 个本科专业`,
    source: SALARY_SOURCE,
    recordedAt: SALARY_RECORDED_AT,
  },
  {
    title: '城市生活成本',
    count: `${CITY_COUNT} 个城市`,
    source: CITY_SOURCE,
    recordedAt: CITY_RECORDED_AT,
  },
  {
    title: '行业平均工资',
    count: `${INDUSTRY_COUNT} 个行业门类`,
    source: INDUSTRY_SOURCE,
    recordedAt: INDUSTRY_RECORDED_AT,
  },
];

export default function LandingPage() {
  return (
    <div className="d3-app">
      <aside className="d3-rail" aria-label="品牌脊">
        <span className="d3-rail__mark" aria-hidden="true">歧</span>
        <span className="d3-rail__label">CAREER / FORK</span>
        <nav className="d3-rail__index cc-rail__index" aria-label="页面索引">
          <a href="/" aria-current="page" title="首页"><span>01</span><span className="d3-sr-only">首页</span></a>
          <a href="/main?tab=profile" title="工作台"><span>02</span><span className="d3-sr-only">工作台</span></a>
          <a href="#sources-heading" title="数据边界"><span>03</span><span className="d3-sr-only">数据边界</span></a>
        </nav>
        <span className="d3-rail__status" aria-hidden="true" />
      </aside>
      <div className="d3-frame">
        <header className="d3-topbar">
          <a className="d3-topbar__brand" href="/">歧点 <span>CAREER / FORK</span></a>
          <nav className="d3-topbar__nav" aria-label="主导航">
            <a className="d3-topbar__link cc-topbar__link" href="/" aria-current="page">01 首页</a>
            <a className="d3-topbar__link cc-topbar__link" href="/main?tab=profile">02 工作台</a>
            <a className="d3-topbar__link cc-topbar__link" href="/main?tab=resources">03 资源库</a>
            <a className="d3-topbar__link cc-topbar__link" href="/main?tab=careers">04 路径</a>
          </nav>
          <span className="d3-topbar__spacer" />
          <span className="d3-topbar__meta">静态数据 · 本地优先</span>
          <button className="d3-btn d3-btn--ghost d3-btn--sm d3-btn--icon" type="button" data-theme-toggle aria-label="切换主题">◐</button>
        </header>
        <main id="main" tabIndex={-1} className="d3-page d3-page--bleed">
          <HeroSection />
          <FeatureGrid />

          <section aria-labelledby="sources-heading" className="border-b border-border">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:px-14 lg:py-20">
              <div className="lg:col-span-4">
                <p className="cc-kicker text-muted-foreground">数据边界</p>
                <h2 id="sources-heading" className="mt-4 text-[clamp(2rem,3.4vw,3rem)] font-black leading-[1.04] tracking-[-0.035em] text-foreground">
                  能核对的地方才写进来
                </h2>
                <p className="cc-body mt-5 max-w-md text-muted-foreground">
                  资源库收录 {RESOURCE_LINK_COUNT} 条策展链接，只标注「去哪找」，不搬运数据本身；知识库{' '}
                  {KNOWLEDGE_ATOM_COUNT} 条原子条目，每条都带来源链接与可信度标记。
                </p>
              </div>

              <div className="lg:col-span-8">
                {SOURCES.map((s, i) => (
                  <div key={s.title} className="grid grid-cols-12 gap-4 border-t border-border py-6 first:border-t-0 first:pt-0">
                    <span className="cc-kicker col-span-2 text-muted-foreground sm:col-span-1">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="col-span-10 sm:col-span-4">
                      <h3 className="text-base font-black text-foreground">{s.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">数据文件记录时间 {formatRecordedAt(s.recordedAt)}</p>
                    </div>
                    <p className="col-span-12 text-xl font-black tracking-[-0.02em] text-foreground sm:col-span-3">
                      {s.count}
                    </p>
                    <p className="col-span-12 text-sm leading-relaxed text-muted-foreground sm:col-span-4">
                      {s.source}
                    </p>
                  </div>
                ))}

                <div className="mt-8 grid grid-cols-1 gap-5 border-t border-border pt-6 md:grid-cols-2">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    网站本身不收集账号信息，画像、路径、日志与徽章都存在你自己的浏览器里。页面上的所有数字都是静态数据文件的值，本页不展示实时在线状态。
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    官方来源标为「官方」，模型推断标为「AI 推断」，社区内容标为「社区未审核」。AI 的每句断言都可以点开核对；无法核验时不写进来。
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="closing-heading" className="cc-ink border-t-4 border-[var(--d3-signal)]">
            <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-5 py-14 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-14 lg:py-16">
              <div className="lg:col-span-8">
                <p className="cc-kicker">从角色卡的第一格开始</p>
                <h2 id="closing-heading" className="mt-4 max-w-[14ch] text-[clamp(2.4rem,5.4vw,5rem)] font-black leading-[0.96] tracking-[-0.05em]">
                  没有标准答案，只有你的取舍
                </h2>
                <p className="cc-body mt-5 max-w-[34rem] text-[var(--cc-on-ink-dim)]">
                  每条路的工资、工时、门槛与去处都摊在同一张桌上；我们不替你排序，只把取舍写清楚。
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
                <a href="/main?tab=profile" className="d3-btn d3-btn--signal">
                  打开角色卡
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <p className="max-w-[30ch] text-sm leading-relaxed text-[var(--cc-on-ink-dim)] lg:text-right">
                  填满 6 / 8 维之前，系统不会给出任何路径建议。
                </p>
              </div>
            </div>
          </section>

          <footer className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-14">
            <p>DreamNight · 歧点 · 决策辅助工具</p>
            <p>DNDL 3.0 · Precision Paper · 数据静态 · 本地优先</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
