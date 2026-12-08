'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { History } from 'lucide-react';
import { APP_TABS, AppSidebar } from '@/components/layout/AppSidebar';
import { ContentRouter } from '@/components/layout/ContentRouter';
import { HistoryDrawer } from '@/components/history/HistoryDrawer';
import { WelcomeGuide } from '@/components/onboarding/WelcomeGuide';
import { getActivities, addActivity } from '@/lib/activity-store';
import { recordVisit, getStreak } from '@/lib/streak-store';
import { checkAndUnlock, collectContext } from '@/lib/achievement-store';

const TAB_LABELS: Record<string, string> = Object.fromEntries(
  APP_TABS.map((tab) => [tab.key, tab.label]),
);

function MainContent() {
  const [historyOpen, setHistoryOpen] = useState(false);
  const params = useSearchParams();
  const tab = params.get('tab') || 'coach';
  const current = APP_TABS.find((item) => item.key === tab) || APP_TABS[0];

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
    <div className="d3-app cc-app">
      <AppSidebar />
      <div className="d3-frame cc-frame">
        <header className="d3-topbar">
          <a className="d3-topbar__brand" href="/">
            歧点 <span>CAREER / FORK</span>
          </a>
          <nav className="d3-topbar__nav cc-topbar__nav" aria-label="工作台模块">
            {APP_TABS.map((item) => (
              <Link
                key={item.key}
                href={`/main?tab=${item.key}`}
                className="d3-topbar__link cc-topbar__link"
                aria-current={tab === item.key ? 'page' : undefined}
              >
                {item.index} {item.short}
              </Link>
            ))}
          </nav>
          <span className="d3-topbar__spacer" />
          <span className="d3-topbar__meta">
            LAB · {current.index} / {current.label}
          </span>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="d3-btn d3-btn--ghost d3-btn--sm d3-btn--icon"
            aria-label="打开决策历史"
          >
            <History className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            data-theme-toggle
            className="d3-btn d3-btn--ghost d3-btn--sm d3-btn--icon"
            aria-label="切换主题"
          >
            ◐
          </button>
        </header>
        <main id="main" tabIndex={-1} className="d3-page cc-workspace">
          <div className="cc-workspace__body">
            <ContentRouter />
          </div>
        </main>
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
        <div className="d3-app cc-app">
          <div className="d3-frame cc-frame">
            <div className="cc-loading">
              <span className="d3-rail__mark" aria-hidden="true">歧</span>
              <p className="d3-kicker">工作台 / 正在准备</p>
              <span className="cc-loading__bar" aria-hidden="true" />
              <span className="cc-loading__bar cc-loading__bar--short" aria-hidden="true" />
              <p className="d3-caption">加载中…</p>
            </div>
          </div>
        </div>
      }
    >
      <MainContent />
    </Suspense>
  );
}
