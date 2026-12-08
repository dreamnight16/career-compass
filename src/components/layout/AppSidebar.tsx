'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export interface AppTab {
  key: string;
  index: string;
  label: string;
  short: string;
}

/** 工作台八个真实路由，rail 与 topbar 共用同一份索引。 */
export const APP_TABS: AppTab[] = [
  { key: 'coach', index: '01', label: '决策教练', short: '教练' },
  { key: 'profile', index: '02', label: '个人画像', short: '画像' },
  { key: 'resources', index: '03', label: '资源库', short: '资源' },
  { key: 'routes', index: '04', label: '成就图鉴', short: '图鉴' },
  { key: 'journal', index: '05', label: '决策日志', short: '日志' },
  { key: 'explore', index: '06', label: '数据对比', short: '对比' },
  { key: 'sim', index: '07', label: '路径模拟', short: '模拟' },
  { key: 'careers', index: '08', label: '路径探索', short: '探索' },
];

export function AppSidebar() {
  const params = useSearchParams();
  const current = params.get('tab') || 'coach';

  return (
    <aside className="d3-rail" aria-label="工作台导航">
      <a className="d3-rail__mark" href="/" aria-label="歧点首页">
        歧
      </a>
      <span className="d3-rail__label" aria-hidden="true">
        CAREER / FORK
      </span>
      <nav className="d3-rail__index cc-rail__index" aria-label="工作台模块">
        {APP_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/main?tab=${tab.key}`}
            title={tab.label}
            aria-current={current === tab.key ? 'page' : undefined}
          >
            <span>{tab.index}</span>
            <span className="d3-sr-only">{tab.label}</span>
          </Link>
        ))}
      </nav>
      <span className="d3-rail__status" aria-hidden="true" />
    </aside>
  );
}
