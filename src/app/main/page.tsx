'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { History } from 'lucide-react';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { ContentRouter } from '@/components/layout/ContentRouter';
import { HistoryDrawer } from '@/components/history/HistoryDrawer';
import { WelcomeGuide } from '@/components/onboarding/WelcomeGuide';
import { getActivities, addActivity } from '@/lib/activity-store';
import { recordVisit, getStreak } from '@/lib/streak-store';
import { checkAndUnlock, collectContext } from '@/lib/achievement-store';

const TAB_LABELS: Record<string, string> = {
  coach: '决策教练',
  profile: '个人画像',
  resources: '资源库',
  routes: '成就图鉴',
  journal: '决策日志',
  explore: '数据对比',
  sim: '路径模拟',
  careers: '路径探索',
};

function MainContent() {
  const [historyOpen, setHistoryOpen] = useState(false);
  const params = useSearchParams();
  const tab = params.get('tab') || 'coach';
  const label = TAB_LABELS[tab] || TAB_LABELS.coach;

  useEffect(() => {
    recordVisit();
    const activities = getActivities();
    if (activities.length === 0) {
      addActivity({ type: 'first_visit', title: '首次使用歧点', detail: '开启职业探索之旅' });
    }

    const hour = new Date().getHours();
    const isNight = hour >= 22 || hour < 5;
    if (isNight) {
      try {
        const nightCount = parseInt(localStorage.getItem('career-compass-night-visits') || '0', 10) + 1;
        localStorage.setItem('career-compass-night-visits', String(nightCount));
      } catch { /* ignore */ }
    }

    const nightVisits = (() => {
      try { return parseInt(localStorage.getItem('career-compass-night-visits') || '0', 10); }
      catch { return 0; }
    })();

    const streak = getStreak();
    const ctx = collectContext(streak, {}, 0, [], false, 0, false, false, nightVisits);
    const newBadges = checkAndUnlock(ctx);
    if (newBadges.length > 0) {
      window.dispatchEvent(new CustomEvent('badges-unlocked', { detail: newBadges }));
    }
  }, []);

  return (
    <div className="d-shell cc-shell h-screen overflow-hidden bg-background">
      <AppSidebar onOpenHistory={() => setHistoryOpen(true)} />
      <div className="d-stage min-h-0 min-w-0">
        <header className="d-top">
          <div className="d-crumb min-w-0">
            <span className="hidden sm:inline">工作台</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <b className="truncate">{label}</b>
            <span className="hidden md:inline text-muted-foreground">· DNDL 2.0</span>
          </div>
          <div className="d-topact">
            <span className="d-mini hidden lg:inline-flex" aria-hidden="true">LAB</span>
            <Link href="/" className="d-mini hidden sm:inline-flex">首页</Link>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="d-mini"
              aria-label="打开历史记录"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">历史</span>
            </button>
          </div>
        </header>
        <ContentRouter />
      </div>
      <HistoryDrawer open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <WelcomeGuide />
    </div>
  );
}

export default function MainPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-background px-4">
          <div className="w-full max-w-[420px] border border-[var(--sys-line-strong)] bg-[var(--sys-surface)] p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center bg-[var(--cc-ink)] text-sm font-black text-[var(--cc-on-ink)]" aria-hidden="true">
                歧
              </span>
              <div>
                <p className="cc-kicker">工作台</p>
                <p className="mt-1 text-sm font-black">正在准备</p>
              </div>
            </div>
            <div className="space-y-2" aria-hidden="true">
              <span className="block h-2 w-[78%] bg-[var(--sys-line)]" />
              <span className="block h-2 w-[56%] bg-[var(--sys-line)]" />
              <span className="block h-2 w-[35%] bg-[var(--sys-line)]" />
            </div>
            <p className="mt-5 font-mono text-[10px] tracking-[0.14em] text-muted-foreground">加载中…</p>
          </div>
        </div>
      }
    >
      <MainContent />
    </Suspense>
  );
}
