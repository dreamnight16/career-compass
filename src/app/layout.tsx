import type { Metadata, Viewport } from 'next';
// DNDL 2.0 以固定上游提交引入；版本与文件清单见 public/vendor/dndl/VERSION。
// vendor 目录与上游逐字节一致，token 数值只能由上游 tokens.json 生成。
import './globals.css';
import { DndlRuntime } from '@/components/dndl-runtime';
import { Toaster } from '@/components/ui/toast';

export const metadata: Metadata = {
  title: '歧点 — 看清每条岔路',
  description: '不是告诉你该选哪条路，而是让你看清每条路的样子，然后自己决定。',
};

export const viewport: Viewport = {
  themeColor: '#EFEADC',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" data-product="lab">
      <head>
        <link rel="stylesheet" href="/vendor/dndl/css/dndl.css" />
      </head>
      <body className="min-h-screen antialiased">
        <a href="#cc-main" className="skip">
          跳到主要内容
        </a>
        {children}
        <Toaster />
        <DndlRuntime />
      </body>
    </html>
  );
}
