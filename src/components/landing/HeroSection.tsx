import { ArrowUpRight } from 'lucide-react';
import {
  BOTTOM_MAJORS,
  SALARY_NATIONAL_AVG,
  SALARY_RECORDED_AT,
  SALARY_SAMPLE_COUNT,
  SALARY_SOURCE,
  SALARY_SPREAD,
  TOP_MAJORS,
  formatRecordedAt,
} from '@/data/catalog';

const yuan = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

export function HeroSection() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between px-5 pb-10 pt-10 sm:px-6 lg:col-span-7 lg:px-14 lg:pb-14 lg:pt-16">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="cc-kicker text-muted-foreground">DreamNight</p>
              <span className="h-px w-8 bg-[var(--d3-signal)]" aria-hidden="true" />
              <p className="cc-kicker text-muted-foreground">决策辅助 / 非推荐</p>
            </div>

            <h1 className="mt-7 text-[clamp(7.5rem,20vw,17rem)] font-black leading-[0.78] tracking-[-0.08em] text-foreground">
              歧点
            </h1>

            <p className="mt-7 max-w-[13ch] text-[clamp(1.9rem,4.4vw,3.6rem)] font-black leading-[1.02] tracking-[-0.035em] text-foreground">
              为你探明前路
            </p>

            <div className="cc-body mt-7 max-w-[34rem] space-y-1 text-muted-foreground">
              <p>不是告诉你该选哪条路</p>
              <p>而是把每条路的代价与去处摊开</p>
              <p>由你自己决定</p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="/main" className="d3-btn d3-btn--primary">
                开始探索
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="#board" className="d3-btn d3-btn--outline">
                先看四段路
              </a>
            </div>
          </div>

          <div className="mt-10 max-w-[36rem] border-t border-border pt-4">
            <p className="cc-body text-muted-foreground">
              AI 助手是可选的。没有配置密钥时，角色卡、资源库、数据对比、路径模拟与决策日志照常可用。
            </p>
          </div>
        </div>

        <aside className="cc-ink flex flex-col px-5 py-10 sm:px-8 lg:col-span-5 lg:px-10 lg:py-12">
          <div className="flex items-center justify-between gap-4">
            <p className="cc-kicker">静态数据 · 非实时</p>
            <span className="h-2 w-2 bg-[var(--cc-on-ink)]" aria-hidden="true" />
          </div>

          <p className="cc-num mt-8 text-[clamp(4.5rem,9vw,7rem)]">{SALARY_SAMPLE_COUNT}</p>
          <p className="cc-body cc-on-ink-dim">个本科专业的毕业起薪样本</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[var(--cc-on-ink-rule)] pt-6">
            <div>
              <dt className="cc-kicker cc-on-ink-dim">平均月收入</dt>
              <dd className="cc-num mt-2 text-[clamp(1.5rem,2.2vw,2rem)]">{yuan(SALARY_NATIONAL_AVG)}</dd>
            </div>
            <div>
              <dt className="cc-kicker cc-on-ink-dim">最高最低差额</dt>
              <dd className="cc-num mt-2 text-[clamp(1.5rem,2.2vw,2rem)]">{yuan(SALARY_SPREAD)}</dd>
            </div>
          </dl>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[var(--cc-on-ink-rule)] pt-6 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <h2 className="cc-kicker cc-on-ink-dim">起薪最高 / 5</h2>
              <ul className="mt-3">
                {TOP_MAJORS.map((m, i) => (
                  <li key={m.name} className="flex items-baseline justify-between gap-4 border-t border-[var(--cc-on-ink-rule)] py-2 first:border-t-0">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="cc-kicker text-[length:var(--d3-fs-2xs)]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="truncate text-sm">{m.name}</span>
                    </span>
                    <span className="cc-num shrink-0 text-sm">{yuan(m.salary)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="cc-kicker cc-on-ink-dim">起薪最低 / 5</h2>
              <ul className="mt-3">
                {BOTTOM_MAJORS.map((m, i) => (
                  <li key={m.name} className="flex items-baseline justify-between gap-4 border-t border-[var(--cc-on-ink-rule)] py-2 first:border-t-0">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="cc-kicker text-[length:var(--d3-fs-2xs)]">{String(i + 1).padStart(2, '0')}</span>
                      <span className="truncate text-sm">{m.name}</span>
                    </span>
                    <span className="cc-num shrink-0 text-sm">{yuan(m.salary)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-auto pt-8 text-xs leading-relaxed text-[var(--cc-on-ink-dim)]">
            来源：{SALARY_SOURCE}。数据文件记录时间 {formatRecordedAt(SALARY_RECORDED_AT)}，静态数据，不自动刷新。
          </p>
        </aside>
      </div>
    </section>
  );
}
