import { memo } from 'react';
import { Copy, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { ChatMessage, KnowledgeAtom, WebSource, ChatSource } from '@/types';
import { safeMarkdown } from '@/lib/utils';

interface MessageBubbleProps { message: ChatMessage }

function isKnowledgeAtom(s: ChatSource): s is KnowledgeAtom {
  return 'category' in s;
}

function getSourceInfo(s: ChatSource): { title: string; url: string; badge: string; badgeClass: string } {
  if (isKnowledgeAtom(s)) {
    const badge = s.trustLevel === 'official' ? '官方' : s.trustLevel === 'ai-inferred' ? 'AI 推断' : '社区';
    const badgeClass = s.trustLevel === 'official'
      ? 'bg-[var(--ref-mint)] text-[var(--ref-ink)]'
      : s.trustLevel === 'ai-inferred'
        ? 'bg-[var(--ref-acid)] text-[var(--ref-ink)]'
        : 'bg-[var(--ref-moe-cream)] text-[var(--ref-ink)]';
    return { title: s.title, url: s.sourceUrl, badge, badgeClass };
  }
  return { title: s.title, url: s.url, badge: '搜索', badgeClass: 'bg-[var(--ref-moe-sky)] text-[var(--ref-ink)]' };
}

function SourceLink({ source }: { source: ChatSource }) {
  const { title, url, badge, badgeClass } = getSourceInfo(source);
  if (!url?.startsWith('http')) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="dn-focus flex min-h-11 items-center gap-2 border-b border-border py-1.5 text-xs text-foreground transition-colors hover:bg-secondary"
    >
      <span className="truncate">{title}</span>
      <span className={`shrink-0 px-1.5 py-0.5 text-[10px] font-bold ${badgeClass}`}>{badge}</span>
      <span className="shrink-0 text-muted-foreground" aria-hidden="true">↗</span>
    </a>
  );
}

function MessageBubbleInner({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const html = safeMarkdown(message.content);

  const realSources = (message.sources || []).filter((s) => {
    const url = isKnowledgeAtom(s) ? s.sourceUrl : s.url;
    return url && url.startsWith('http');
  });

  return (
    <article className={`mb-6 flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      {isUser ? (
        <div
          className="max-w-[85%] bg-[var(--cc-ink)] px-4 py-3 text-[var(--cc-on-ink)]"
          style={{ ['--foreground' as string]: 'var(--cc-on-ink)' }}
        >
          <div className="whitespace-pre-wrap text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      ) : (
        <div className="max-w-[92%] border-l-2 border-[var(--sys-primary)] pl-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="cc-kicker text-foreground">歧点</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="whitespace-pre-wrap text-sm leading-[1.8] text-foreground" dangerouslySetInnerHTML={{ __html: html }} />
          {realSources.length > 0 && (
            <div className="mt-3 border-t border-border pt-2">
              <span className="cc-kicker text-muted-foreground">参考来源</span>
              <div className="mt-1">
                {realSources.slice(0, 5).map((s) => (
                  <SourceLink key={isKnowledgeAtom(s) ? s.id : s.url} source={s} />
                ))}
              </div>
            </div>
          )}
          {message.content.length > 0 && (
            <div className="mt-2 flex items-center gap-1 border-t border-border pt-1">
              <button
                type="button"
                onClick={() => {
                  import('@/lib/activity-store').then(({ addActivity }) => {
                    addActivity({ type: 'chat', title: '有用', detail: message.content.slice(0, 50) });
                  });
                }}
                className="btn-press dn-focus inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label="这条回复有用"
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-[11px]">有用</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  import('@/lib/activity-store').then(({ addActivity }) => {
                    addActivity({ type: 'chat', title: '没用', detail: message.content.slice(0, 50) });
                  });
                }}
                className="btn-press dn-focus inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label="这条回复没用"
              >
                <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-[11px]">没用</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(message.content).then(() => {
                    import('@/components/ui/toast').then(({ toast }) => toast('success', '已复制到剪贴板'));
                  }).catch(() => {});
                }}
                className="btn-press dn-focus ml-auto inline-flex min-h-11 items-center justify-center gap-1.5 px-2 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                aria-label="复制回复"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-[11px]">复制</span>
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export const MessageBubble = memo(MessageBubbleInner);
