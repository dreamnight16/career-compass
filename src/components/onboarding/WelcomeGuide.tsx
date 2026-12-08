'use client';

import { useState, useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { ArrowRight, Check, Map, Sparkles, UserCircle, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

const STEPS = [
  { icon: Sparkles, title: '整理你的情况（可选对话）', desc: '可以用对话整理专业、年级和想法，也可以直接编辑画像' },
  { icon: UserCircle, title: '完善个人画像', desc: '做性格测试、兴趣测评，让后面的讨论更有依据' },
  { icon: Map, title: '获取路线图', desc: '可以让助手整理职业路线，也可以先用本地路径模拟' },
];

export function WelcomeGuide() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dismissed = localStorage.getItem('career-compass-welcome-dismissed');
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem('career-compass-welcome-dismissed', 'true');
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    restoreRef.current = (document.activeElement as HTMLElement | null) ?? null;
    panelRef.current?.focus();
    return () => {
      const back = restoreRef.current;
      if (back && document.contains(back)) back.focus();
    };
  }, [visible]);

  const trapFocus = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!nodes || nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'color-mix(in srgb, var(--d3-ink) 80%, transparent)' }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-guide-title"
        tabIndex={-1}
        onKeyDown={trapFocus}
        className="w-full max-w-[520px] border-[1.5px] border-[var(--d3-ink)] bg-[var(--d3-surface)] p-6 shadow-[var(--d3-shadow-3)] outline-none sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="cc-kicker text-muted-foreground">四段路 / 第一次来</p>
            <h2 id="welcome-guide-title" className="cc-h2 mt-2 text-foreground">先看清楚，再决定</h2>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="关闭欢迎引导"
            className="dn-focus -mr-2 -mt-2 inline-flex min-h-10 min-w-11 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-5 text-sm leading-relaxed text-muted-foreground">
          歧点不替你选路。它把每条路的薪资、时间、自由度和代价摆出来，决定仍由你做。
        </p>

        <div className="mb-6 space-y-2">
          {STEPS.map((s, i) => {
            const active = i === step;
            const done = i < step;
            const onField = active || done;
            return (
              <button
                key={s.title}
                type="button"
                onClick={() => setStep(i)}
                aria-current={active ? 'step' : undefined}
                className={`dn-focus flex min-h-12 w-full items-center gap-4 border px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-[var(--d3-accent-2)] bg-[var(--d3-accent-2)] text-[var(--d3-on-signal)]'
                    : done
                      ? 'border-[var(--d3-accent-1)] bg-[var(--d3-accent-1)] text-[var(--d3-on-signal)]'
                      : 'border-[var(--d3-line-strong)] bg-[var(--d3-surface-sunken)] text-foreground'
                }`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center ${onField ? 'bg-[var(--cc-ink)] text-[var(--cc-on-ink)]' : 'bg-[var(--d3-line)] text-muted-foreground'}`}>
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{s.title}</span>
                  <span className={`mt-0.5 block text-xs leading-relaxed ${onField ? 'text-[var(--d3-on-signal)]' : 'text-muted-foreground'}`}>{s.desc}</span>
                </span>
                {done && <Check className="ml-auto h-4 w-4 shrink-0" aria-label="已完成" />}
                {active && <span className="cc-kicker ml-auto shrink-0 text-[var(--d3-on-signal)]">当前</span>}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => { dismiss(); router.push('/main?tab=coach'); }}
          className="d3-btn d3-btn--primary d3-btn--block"
        >
          开始探索 <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="dn-focus mt-2 flex h-10 w-full items-center justify-center text-sm text-muted-foreground underline decoration-1 underline-offset-4 hover:text-foreground"
        >
          跳过，直接进入
        </button>
      </div>
    </div>
  );
}
