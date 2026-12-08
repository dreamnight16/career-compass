'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitBranch,
  History,
  Library,
  Map,
  MoreHorizontal,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProgressRing } from '@/components/ui/progress-ring';
import { getAchievementCount, TOTAL_ACHIEVEMENTS } from '@/lib/achievement-store';

interface NavItem {
  id: string;
  icon: typeof Sparkles;
  label: string;
  hint: string;
}

interface NavStage {
  key: string;
  index: string;
  title: string;
  marker: string;
  activeField: string;
  items: NavItem[];
}

const COACH: NavItem = {
  id: 'coach',
  icon: Sparkles,
  label: '决策教练',
  hint: '可选 · 摊开取舍',
};

const STAGES: NavStage[] = [
  {
    key: 'self',
    index: '一',
    title: '看清自己',
    marker: 'bg-[var(--ref-moe-sky)]',
    activeField: 'bg-[var(--ref-moe-sky)] text-[var(--ref-ink)]',
    items: [{ id: 'profile', icon: UserCircle, label: '个人画像', hint: '角色卡 · 能力诊断' }],
  },
  {
    key: 'paths',
    index: '二',
    title: '看清路',
    marker: 'bg-[var(--ref-mint)]',
    activeField: 'bg-[var(--ref-mint)] text-[var(--ref-ink)]',
    items: [
      { id: 'careers', icon: Compass, label: '路径探索', hint: '职业条目' },
      { id: 'explore', icon: BarChart3, label: '数据对比', hint: '薪资 · 城市 · 行业' },
      { id: 'resources', icon: Library, label: '资源库', hint: '策展链接索引' },
    ],
  },
  {
    key: 'decide',
    index: '三',
    title: '做决定',
    marker: 'bg-[var(--ref-lilac)]',
    activeField: 'bg-[var(--ref-lilac)] text-[var(--ref-ink)]',
    items: [
      { id: 'sim', icon: GitBranch, label: '路径模拟', hint: '三步路线框架' },
      { id: 'journal', icon: BookOpen, label: '决策日志', hint: '权衡与放弃理由' },
    ],
  },
  {
    key: 'keep',
    index: '四',
    title: '走下去',
    marker: 'bg-[var(--ref-acid)]',
    activeField: 'bg-[var(--ref-acid)] text-[var(--ref-ink)]',
    items: [{ id: 'routes', icon: Map, label: '成就图鉴', hint: '徽章 · 连续打卡' }],
  },
];

const ALL_ITEMS: NavItem[] = [COACH, ...STAGES.flatMap((s) => s.items)];
const MOBILE_PRIMARY = ['coach', 'profile', 'careers'];

export function AppSidebar({ onOpenHistory }: { onOpenHistory: () => void }) {
  const router = useRouter();
  const params = useSearchParams();
  const activeTab = params.get('tab') || 'coach';
  const [collapsed, setCollapsed] = useState(true);
  const [badgeCount, setBadgeCount] = useState(0);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const morePanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('career-compass-sidebar-collapsed');
      if (saved !== null) setCollapsed(saved === 'true');
      else setCollapsed(window.innerWidth < 1024);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    setBadgeCount(getAchievementCount());
    const refresh = () => setBadgeCount(getAchievementCount());
    window.addEventListener('badges-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('badges-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  useEffect(() => {
    if (!mobileMoreOpen) return;
    const panel = morePanelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>('button:not([disabled])');
    focusables?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMoreOpen(false);
        moreButtonRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMoreOpen]);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('career-compass-sidebar-collapsed', String(next)); }
    catch { /* ignore */ }
  };

  const closeMoreAndGo = (tabId: string) => {
    setMobileMoreOpen(false);
    navigate(tabId, router);
  };

  return (
    <aside
      data-expanded={!collapsed}
      className="cc-rail fixed inset-x-0 bottom-0 z-40 flex h-16 w-full border-t border-[var(--sys-line)] bg-[var(--sys-surface)] text-foreground lg:sticky lg:inset-auto lg:top-0 lg:h-screen lg:shrink-0 lg:flex-col lg:border-r lg:border-t-0"
    >
      <div className="hidden h-[62px] shrink-0 items-center gap-2 border-b border-[var(--sys-line)] px-3 lg:flex">
        <Link
          href="/"
          aria-label="返回歧点首页"
          className="dn-focus grid h-10 w-10 shrink-0 place-items-center bg-[var(--cc-ink)] text-sm font-black text-[var(--cc-on-ink)]"
        >
          歧
        </Link>
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 truncate text-sm font-black tracking-[0.2em]">歧点</span>
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label="收起导航"
              aria-expanded="true"
              className="dn-focus grid h-9 w-9 place-items-center text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <nav aria-label="主导航" className="hidden min-w-0 flex-1 flex-col overflow-y-auto px-2 py-3 lg:flex">
        <CoachRow
          active={activeTab === COACH.id}
          collapsed={collapsed}
          onSelect={() => navigate(COACH.id, router)}
        />

        <div className="mt-4 flex flex-1 flex-col gap-3">
          {STAGES.map((stage) => (
            <div key={stage.key} className="flex flex-col">
              <p
                className={cn(
                  'flex items-center gap-2 px-2 pb-1 font-mono text-[length:var(--text-label)] uppercase tracking-[0.18em] text-muted-foreground',
                  collapsed && 'justify-center px-0',
                )}
              >
                <span className={cn('h-2 w-2 shrink-0', stage.marker)} aria-hidden="true" />
                {!collapsed ? `${stage.index} / ${stage.title}` : <span className="sr-only">{`${stage.index} / ${stage.title}`}</span>}
              </p>
              <div className="flex flex-col gap-0.5">
                {stage.items.map((item) => (
                  <NavRow
                    key={item.id}
                    item={item}
                    active={activeTab === item.id}
                    collapsed={collapsed}
                    activeField={stage.activeField}
                    marker={stage.marker}
                    onSelect={() => navigate(item.id, router)}
                    showBadge={item.id === 'routes'}
                    badgeCount={badgeCount}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <nav aria-label="主要导航" className="flex min-w-0 flex-1 items-stretch lg:hidden">
        {ALL_ITEMS.filter((i) => MOBILE_PRIMARY.includes(i.id)).map((item) => {
          const isActive = activeTab === item.id;
          const stage = STAGES.find((s) => s.items.some((i) => i.id === item.id));
          const activeField = item.id === COACH.id
            ? 'bg-[var(--sys-primary)] text-[var(--sys-on-primary)]'
            : stage?.activeField;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => closeMoreAndGo(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'dn-focus flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors',
                isActive ? activeField : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        <button
          ref={moreButtonRef}
          type="button"
          onClick={() => setMobileMoreOpen((open) => !open)}
          aria-label="更多入口"
          aria-expanded={mobileMoreOpen}
          aria-controls="mobile-more-navigation"
          className={cn(
            'dn-focus flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors',
            mobileMoreOpen ? 'bg-[var(--cc-ink)] text-[var(--cc-on-ink)]' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
          )}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          <span className="truncate">更多</span>
        </button>
      </nav>

      {mobileMoreOpen && (
        <div
          ref={morePanelRef}
          id="mobile-more-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="更多模块"
          className="absolute bottom-[calc(100%+0.5rem)] right-2 z-50 w-80 max-w-[calc(100vw-1rem)] border-[1.5px] border-[var(--sys-line-strong)] bg-[var(--sys-surface)] p-4 text-foreground shadow-[var(--elev-2)] lg:hidden"
        >
          <p className="cc-kicker text-muted-foreground">四段路 / 全部模块</p>
          {STAGES.map((stage) => (
            <div key={stage.key} className="mt-4">
              <p className="flex items-center gap-2 pb-2 font-mono text-[length:var(--text-label)] uppercase tracking-[0.18em] text-muted-foreground">
                <span className={cn('h-2 w-2 shrink-0', stage.marker)} aria-hidden="true" />
                {stage.index} / {stage.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {stage.items.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => closeMoreAndGo(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'dn-focus flex min-h-11 min-w-0 items-center gap-3 px-3 py-2 text-left text-sm transition-colors',
                        isActive ? stage.activeField : 'text-foreground hover:bg-secondary',
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => { setMobileMoreOpen(false); onOpenHistory(); }}
            className="dn-focus mt-4 flex min-h-11 min-w-0 items-center gap-3 border-t border-[var(--sys-line)] px-3 py-2 text-left text-sm text-foreground hover:bg-secondary"
          >
            <History className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">历史记录</span>
          </button>
        </div>
      )}

      <div className="hidden shrink-0 flex-col gap-0.5 border-t border-[var(--sys-line)] px-2 py-3 lg:flex">
        <button
          type="button"
          onClick={onOpenHistory}
          className={cn(
            'dn-focus flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
            collapsed && 'justify-center px-0',
          )}
          aria-label="历史记录"
          title={collapsed ? '历史记录' : undefined}
        >
          <History className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span className="truncate">历史记录</span>}
        </button>
        <button
          type="button"
          onClick={toggleCollapse}
          className={cn(
            'dn-focus flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground',
            collapsed && 'justify-center px-0',
          )}
          aria-label={collapsed ? '展开导航' : '收起导航'}
          aria-expanded={!collapsed}
          title={collapsed ? '展开导航' : undefined}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" aria-hidden="true" /> : <ChevronLeft className="h-4 w-4" aria-hidden="true" />}
          {!collapsed && <span className="truncate">收起导航</span>}
        </button>
      </div>
    </aside>
  );
}

function CoachRow({ active, collapsed, onSelect }: { active: boolean; collapsed: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={COACH.label}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? COACH.label : undefined}
      className={cn(
        'dn-focus flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left transition-colors',
        active
          ? 'bg-[var(--sys-primary)] text-[var(--sys-on-primary)]'
          : 'text-foreground hover:bg-secondary',
        collapsed && 'justify-center px-0',
      )}
    >
      <COACH.icon className={cn('h-5 w-5 shrink-0', active ? '' : 'text-[var(--sys-primary)]')} aria-hidden="true" />
      {!collapsed && (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-black">{COACH.label}</span>
          <span className={cn('truncate text-[10px]', active ? 'opacity-80' : 'text-muted-foreground')}>{COACH.hint}</span>
        </span>
      )}
    </button>
  );
}

function NavRow({
  item,
  active,
  collapsed,
  activeField,
  marker,
  onSelect,
  showBadge,
  badgeCount,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  activeField: string;
  marker: string;
  onSelect: () => void;
  showBadge?: boolean;
  badgeCount: number;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={item.label}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        'dn-focus relative flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left transition-colors',
        active ? activeField : 'text-foreground hover:bg-secondary',
        collapsed && 'justify-center px-0',
      )}
    >
      {!active && <span className={cn('absolute left-0 h-3 w-[3px]', marker)} aria-hidden="true" />}
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {!collapsed && (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{item.label}</span>
          <span className={cn('truncate text-[10px]', active ? 'opacity-80' : 'text-muted-foreground')}>{item.hint}</span>
        </span>
      )}
      {showBadge && (
        <span className={cn(collapsed && 'absolute right-1 top-1')}>
          <ProgressRing value={badgeCount} total={TOTAL_ACHIEVEMENTS} size={20} strokeWidth={2} />
        </span>
      )}
    </button>
  );
}

function navigate(tabId: string, router: ReturnType<typeof useRouter>) {
  router.push(`/main?tab=${tabId}`);
}
