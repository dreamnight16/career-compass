import type { Metadata, Viewport } from 'next';
// DNDL 3.0 固定层：tokens.css / dndl.css / js/dndl.js 与 dreamnight-design main 逐字节一致。
// 版本与哈希见 public/vendor/dndl3 与 docs/DNDL-DECISIONS.md。
import './globals.css';
import { DndlRuntime } from '@/components/dndl-runtime';
import { Toaster } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: '歧点 — 看清每条岔路',
  description: '不是告诉你该选哪条路，而是让你看清每条路的样子，然后自己决定。',
};

export const viewport: Viewport = {
  themeColor: '#ecece6',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-theme="paper">
      <head>
        <link rel="stylesheet" href="/vendor/dndl3/tokens.css" />
        <link rel="stylesheet" href="/vendor/dndl3/dndl.css" />
      </head>
      <body className="min-h-screen antialiased">
        <a href="#main" className="d3-skip-link">
          跳到主要内容
        </a>
        {children}
        <Toaster />
        <DndlRuntime />
      </body>
    </html>
  );
}
