'use client';
import { useState } from 'react';
import {
  Ban,
  BookOpen,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Leaf,
  MapPin,
  Pencil,
  School,
  Target,
  UserCircle,
  Wallet,
} from 'lucide-react';
import type { UserProfile } from '@/types';

interface ProfileCardProps { profile: Partial<UserProfile> }

export interface ProfileField {
  key: keyof UserProfile;
  label: string;
  icon: typeof GraduationCap;
  kind: 'text' | 'budget' | 'tags';
  format: (v: unknown) => string;
  question: string;
}

export const PROFILE_FIELDS: ProfileField[] = [
  { key: 'grade', label: '年级', icon: GraduationCap, kind: 'text', format: v => String(v), question: '你现在大几？' },
  { key: 'major', label: '专业', icon: BookOpen, kind: 'text', format: v => String(v), question: '你读什么专业？' },
  { key: 'universityTier', label: '学校', icon: School, kind: 'text', format: v => String(v), question: '学校属于哪一档？' },
  { key: 'targetCity', label: '城市', icon: MapPin, kind: 'text', format: v => String(v), question: '毕业后想去哪座城市？' },
  { key: 'householdBudget', label: '预算', icon: Wallet, kind: 'budget', format: v => `${(Number(v) / 10000).toFixed(0)}万`, question: '家庭能承受的试错预算大概多少？' },
  { key: 'interests', label: '兴趣', icon: Target, kind: 'tags', format: v => Array.isArray(v) ? (v as string[]).join('、') : String(v), question: '哪些事让你愿意持续投入？' },
  { key: 'lifestyle', label: '方式', icon: Leaf, kind: 'tags', format: v => Array.isArray(v) ? (v as string[]).join('、') : String(v), question: '你更看重稳定、自由还是成长？' },
  { key: 'redLines', label: '底线', icon: Ban, kind: 'tags', format: v => Array.isArray(v) ? (v as string[]).join('、') : String(v), question: '哪些条件是绝对不能接受的？' },
];

export function isFilledValue(v: unknown): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (typeof v === 'number') return true;
  if (Array.isArray(v)) return v.length > 0;
  return false;
}

export function countFilled(profile: Partial<UserProfile>): number {
  return PROFILE_FIELDS.filter(f => isFilledValue(profile[f.key])).length;
}

/** 以 localStorage 现值为基底合并，避免连续编辑时旧 prop 覆盖上一次修改 */
function saveField(profile: Partial<UserProfile>, field: ProfileField, rawValue: string): void {
  let base: Partial<UserProfile> = profile;
  try {
    const stored = JSON.parse(localStorage.getItem('career-compass-profile') || '{}');
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      base = { ...profile, ...stored };
    }
  } catch { /* ignore */ }

  let value: unknown;
  const trimmed = rawValue.trim();
  if (field.kind === 'budget') {
    const num = parseFloat(trimmed);
    value = isNaN(num) || num < 0 ? undefined : Math.round(num * 10000);
  } else if (field.kind === 'tags') {
    const tags = trimmed.split(/[、，,\s]+/).map(s => s.trim()).filter(Boolean);
    value = tags.length > 0 ? tags : undefined;
  } else {
    value = trimmed.length > 0 ? trimmed : undefined;
  }
  const updated = { ...base } as Record<string, unknown>;
  if (value === undefined) delete updated[field.key];
  else updated[field.key] = value;
  try {
    localStorage.setItem('career-compass-profile', JSON.stringify(updated));
    window.dispatchEvent(new Event('profile-updated'));
  } catch {
    // 配额满或隐私模式时 localStorage 不可写；本次编辑只保留在内存中，并在控制台留痕
    console.warn('[ProfileCard] localStorage.setItem failed — edit held in memory only');
  }
}

function EditableCell({ field, profile }: { field: ProfileField; profile: Partial<UserProfile> }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const v = profile[field.key];
  const filled = isFilledValue(v);
  const Icon = field.icon;

  const startEdit = () => {
    if (field.kind === 'budget') setDraft(filled ? String(Number(v) / 10000) : '');
    else if (field.kind === 'tags') setDraft(filled ? (v as string[]).join('、') : '');
    else setDraft(filled ? String(v) : '');
    setEditing(true);
  };

  const commit = () => {
    saveField(profile, field, draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="bg-[var(--d3-surface-sunken)] px-2.5 py-2 ring-1 ring-[var(--d3-signal)]">
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{field.label}</span>
        </div>
        <input
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => {
            if ((e.nativeEvent as KeyboardEvent).isComposing) return;
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') setEditing(false);
          }}
          placeholder={field.kind === 'budget' ? '万元，如 20' : field.kind === 'tags' ? '用、分隔' : ''}
          aria-label={`编辑${field.label}`}
          className="mt-1 min-h-8 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={startEdit}
      className="group h-12 bg-[var(--d3-surface)] px-2.5 py-0 text-left transition-colors hover:bg-[var(--d3-surface-sunken)]"
      aria-label={`${field.label}：${filled ? field.format(v) : '未填写'}，点击编辑`}
    >
      <div className="flex items-center justify-between gap-1.5 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{field.label}</span>
        </span>
        <Pencil className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
      </div>
      <div className={`mt-1 truncate text-sm ${filled ? 'text-foreground' : 'text-muted-foreground'}`}>
        {filled ? field.format(v) : '未填写'}
      </div>
    </button>
  );
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const filled = countFilled(profile);
  const total = PROFILE_FIELDS.length;
  const pct = Math.round((filled / total) * 100);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="dn-focus flex min-h-10 w-full items-center gap-2.5 border border-[var(--d3-line-strong)] bg-[var(--d3-surface)] px-3 py-2.5 text-left text-sm transition-colors hover:bg-[var(--d3-surface-sunken)]"
      >
        <UserCircle className="h-4 w-4" aria-hidden="true" />
        <span className="text-foreground">角色卡</span>
        <span className="cc-num text-foreground">{filled}<span className="text-muted-foreground">/{total}</span></span>
        <ChevronDown className="ml-auto h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="border border-[var(--d3-line-strong)] bg-[var(--d3-surface)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--d3-line)] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <UserCircle className="h-4 w-4" aria-hidden="true" />
          <span className="cc-h2 text-foreground">角色卡</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="cc-num text-xl text-foreground">{filled}<span className="cc-num text-sm text-muted-foreground">/{total}</span></span>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="dn-focus inline-flex min-h-10 min-w-9 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            aria-label="收起角色卡"
          >
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px bg-[var(--d3-line)]">
        {PROFILE_FIELDS.map(f => <EditableCell key={f.key} field={f} profile={profile} />)}
      </div>

      <div className="border-t border-[var(--d3-line)] px-3 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="cc-kicker text-muted-foreground">了解程度</span>
          <span className="cc-num text-lg text-foreground">{pct}%</span>
        </div>
        <div
          className="mt-2 h-1.5 w-full bg-[var(--d3-surface-sunken)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="角色卡填写进度"
        >
          <div
            className={`h-full transition-all duration-500 ${filled >= 6 ? 'bg-[var(--d3-accent-1)]' : filled >= 4 ? 'bg-[var(--d3-accent-5)]' : 'bg-[var(--d3-accent-2)]'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {filled >= 6
            ? '可以开始路径分析。仍由你决定采用哪条。'
            : filled >= 4
              ? `还差 ${6 - filled} 项，达到 6/8 后再看路径方案。`
              : '点击任意格子直接补充；不满 6 项不做推荐。'}
        </div>
      </div>
    </div>
  );
}
