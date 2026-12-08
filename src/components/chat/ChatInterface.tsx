'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import type { ChatMessage, UserProfile } from '@/types';
import { MessageBubble } from './MessageBubble';
import { extractProfile } from '@/lib/profile-extractor';
import { addActivity } from '@/lib/activity-store';
import { hasRoutes as clientHasRoutes } from '@/lib/route-store';
import { parseSourcesLine, stripDoneMarker } from '@/lib/stream-protocol';
import { apiFetch } from '@/lib/api-client';

const WELCOME_MESSAGE: ChatMessage = {
  role: 'assistant', timestamp: new Date().toISOString(),
  content: `嗨，我是歧点里的决策助手。\n\n我不会替你选路，但可以陪你把信息、代价和顾虑摊开来看。\n\n先从眼前的情况开始：\n\n**你现在大几，读什么专业？**`,
};

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved) as T;
  } catch { /* ignore */ }
  return fallback;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = readStored<unknown>('career-compass-messages', null);
    if (Array.isArray(saved) && saved.length > 0) return saved as ChatMessage[];
    return [WELCOME_MESSAGE];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Partial<UserProfile>>(
    () => readStored<Partial<UserProfile>>('career-compass-profile', {})
  );
  const chatEndRef = useRef<HTMLDivElement>(null);
  const streamingRef = useRef<string>('');

  useEffect(() => {
    const load = () => {
      try {
        const saved = localStorage.getItem('career-compass-profile');
        if (saved) setProfile(JSON.parse(saved));
      } catch { /* ignore */ }
    };
    window.addEventListener('profile-updated', load);
    return () => window.removeEventListener('profile-updated', load);
  }, []);

  const persistMessages = useCallback((msgs: ChatMessage[]) => {
    try { localStorage.setItem('career-compass-messages', JSON.stringify(msgs.slice(-50))); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    chatEndRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim(); if (!text || loading) return;
    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: new Date().toISOString() };
    const filtered = messages.filter(m => m.content.length > 0);
    const newMessages = [...filtered, userMsg];
    setMessages(newMessages); setInput(''); setLoading(true);

    const assistantMsg: ChatMessage = { role: 'assistant', content: '', timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, assistantMsg]);
    streamingRef.current = '';

    try {
      const res = await apiFetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, hasRoutes: clientHasRoutes() }),
      });

      if (!res.ok || !res.body) {
        const payload = await res.json().catch(() => ({} as { error?: string }));
        throw new Error(payload.error || '这次没接上对话服务');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let sources: ChatMessage['sources'] = [];
      let pending = '';
      let sourcesParsed = false;
      let raw = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        if (!sourcesParsed) {
          pending += text;
          const parsed = parseSourcesLine(pending);
          if (!parsed.complete) continue;
          if (parsed.meta) {
            sources = (parsed.meta.sources || []) as ChatMessage['sources'];
            const p = parsed.meta.profile;
            if (p && Object.keys(p).length > 0) {
              setProfile(prev => mergeProfile(prev, p as Partial<UserProfile>));
            }
          }
          raw = parsed.rest;
          sourcesParsed = true;
          pending = '';
        } else {
          raw += text;
        }

        streamingRef.current = stripDoneMarker(raw, false);
        setMessages(prev => {
          const updated = [...prev];
          const lastIdx = updated.length - 1;
          if (lastIdx >= 0 && updated[lastIdx].role === 'assistant') {
            updated[lastIdx] = { ...updated[lastIdx], content: streamingRef.current, sources };
          }
          return updated;
        });
      }

      raw += decoder.decode();
      if (!sourcesParsed) raw = pending;
      const finalContent = stripDoneMarker(raw, true);
      const finalMessages = [...newMessages, {
        role: 'assistant' as const,
        content: finalContent || '收到你的消息，但我暂时无法给出完整的回复。请重试。',
        timestamp: new Date().toISOString(),
        sources,
      }];
      setMessages(finalMessages);
      persistMessages(finalMessages);

      const extractedProfile = extractProfile(finalMessages);
      let merged: Partial<UserProfile>;
      try {
        const stored = JSON.parse(localStorage.getItem('career-compass-profile') || '{}');
        merged = mergeProfile(stored, extractedProfile);
      } catch { merged = mergeProfile(profile, extractedProfile); }
      setProfile(merged);
      localStorage.setItem('career-compass-profile', JSON.stringify(merged));
      window.dispatchEvent(new Event('profile-updated'));

      addActivity({ type: 'chat', title: userMsg.content.slice(0, 30), detail: finalContent.slice(0, 60) });

    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : '这次没接上对话服务';
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        const fallback = `${message}\n\n聊天先停一下。个人画像、资源库、数据对比、路径模拟和决策日志仍然可以继续用。`;
        if (last.role === 'assistant' && last.content === '') {
          updated[updated.length - 1] = { ...last, content: fallback, timestamp: new Date().toISOString() };
        } else {
          updated.push({ role: 'assistant', content: fallback, timestamp: new Date().toISOString() });
        }
        return updated;
      });
    }
    finally { setLoading(false); }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || (e as unknown as { keyCode: number }).keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const visibleCount = messages.filter(m => m.content.trim().length > 0).length;
  const showSuggestion = !loading
    && messages.length > 0
    && messages[messages.length - 1].role === 'assistant'
    && messages[messages.length - 1].content.length > 20;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <div className="chat-scroll flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[880px] px-4 py-5 sm:px-6">
          <div className="mb-5 flex items-center justify-between border-b border-border pb-2">
            <span className="cc-kicker">对话记录</span>
            <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
              {visibleCount} 条 · 不排名不评分
            </span>
          </div>

          <div role="log" aria-live="polite" aria-relevant="additions text">
            {messages.map((msg, i) => (
              <div key={i}>
                <MessageBubble message={msg} />
                {showSuggestion && i === messages.length - 1 && (
                  <div className="mb-6 pl-4">
                    <button
                      type="button"
                      onClick={() => setInput('能再详细解释一下吗？')}
                      className="dn-focus min-h-10 border-b border-border py-1 text-left text-xs text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                    >
                      还想继续的话，可以问：“能再详细解释一下吗？”
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {loading && messages[messages.length - 1]?.content === '' && (
            <div className="mb-6 border-l-2 border-[var(--d3-signal)] pl-4" role="status" aria-live="polite">
              <div className="mb-3 flex items-center gap-2">
                <span className="cc-kicker text-foreground">歧点</span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground">正在整理</span>
              </div>
              <div className="max-w-[420px] space-y-2" aria-hidden="true">
                <span className="block h-2 w-[78%] bg-[var(--d3-line)] motion-safe:animate-pulse" />
                <span className="block h-2 w-[62%] bg-[var(--d3-line)] motion-safe:animate-pulse" />
                <span className="block h-2 w-[45%] bg-[var(--d3-line)] motion-safe:animate-pulse" />
              </div>
              <span className="sr-only">正在整理回复</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-[var(--d3-line-strong)] bg-[var(--d3-surface)]">
        <div className="mx-auto w-full max-w-[880px] px-4 py-3 sm:px-6">
          <div className="flex items-end border-[1.5px] border-[var(--d3-line-strong)] bg-background focus-within:border-[var(--d3-signal)]">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="说说你现在在纠结什么..."
              rows={2}
              className="min-h-[56px] flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:text-muted-foreground"
              disabled={loading}
              aria-label="聊天输入"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="d3-btn d3-btn--primary m-1.5 shrink-0 px-4"
            >
              发送
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
            <span>Enter 发送 · Shift + Enter 换行</span>
            <span className="hidden sm:inline">决定权在你</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function mergeProfile(old: Partial<UserProfile>, incoming: Partial<UserProfile>): Partial<UserProfile> {
  const merged = { ...old };
  for (const key of Object.keys(incoming) as (keyof UserProfile)[]) {
    const newVal = incoming[key]; if (newVal === undefined || newVal === null) continue;
    if (Array.isArray(newVal) && Array.isArray(merged[key])) {
      const combined = [...(merged[key] as string[])];
      for (const item of newVal as string[]) { if (!combined.includes(item)) combined.push(item); }
      (merged as Record<string, unknown>)[key] = combined;
    } else if (Array.isArray(newVal)) { (merged as Record<string, unknown>)[key] = [...(newVal as string[])]; }
    else { (merged as Record<string, unknown>)[key] = newVal; }
  }
  return merged;
}
