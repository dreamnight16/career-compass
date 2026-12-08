'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { UserProfile } from '@/types';
import { ChatInterface } from './ChatInterface';
import { ProfileCard, PROFILE_FIELDS, countFilled, isFilledValue } from './ProfileCard';

export function CoachWorkspace() {
  const [profile, setProfile] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    const load = () => {
      try {
        const saved = localStorage.getItem('career-compass-profile');
        setProfile(saved ? JSON.parse(saved) : {});
      } catch { setProfile({}); }
    };
    load();
    window.addEventListener('profile-updated', load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener('profile-updated', load);
      window.removeEventListener('storage', load);
    };
  }, []);

  const filled = countFilled(profile);
  const next = PROFILE_FIELDS.find(f => !isFilledValue(profile[f.key]));

  return (
    <div className="grid h-full min-h-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className="flex min-h-0 flex-col" aria-label="决策教练">
        <div className="shrink-0 border-b border-[var(--sys-line)] px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="cc-kicker">可选辅助 · 不替你做决定</p>
              <h1 className="cc-h2 mt-2 text-foreground">决策教练</h1>
            </div>
            <Link
              href="/main?tab=profile"
              className="dn-focus inline-flex min-h-9 items-center gap-2 border border-[var(--sys-line-strong)] px-2.5 text-[11px] text-muted-foreground transition-colors hover:border-[var(--sys-ink)] hover:text-foreground"
            >
              角色卡 <span className="cc-num text-foreground">{filled}/8</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
            把 A 与 B 的薪资、时间、自由度和代价摆在一起。信息不足时先补角色卡，满 6/8 才进入路径对照。
          </p>
        </div>
        <div className="min-h-0 flex-1">
          <ChatInterface />
        </div>
      </section>

      <aside className="hidden min-h-0 flex-col border-l border-[var(--sys-line)] lg:flex" aria-label="角色卡与下一步">
        <div className="shrink-0 border-b border-[var(--sys-line)] p-4">
          <p className="cc-kicker">下一步</p>
          {next ? (
            <>
              <p className="mt-2 text-sm font-bold leading-relaxed text-foreground">{next.question}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                也可以直接在对话里说，教练会从原话里提取，不要求按表格填空。
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-foreground">
              8 项都齐了。现在去看路径对照，重点比较代价而不是排名。
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ProfileCard profile={profile} />
          <div className="mt-4 border border-[var(--sys-line)] p-3">
            <p className="cc-kicker">H-I-P</p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              只呈现取舍，不给“你应该选 X”。每条判断带来源；来源缺失时明确写未知。
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-[var(--sys-line)] p-4">
          <Link href="/main?tab=profile" className="dn-focus inline-flex min-h-6 items-center gap-2 text-xs text-foreground">
            打开完整画像与能力诊断
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
