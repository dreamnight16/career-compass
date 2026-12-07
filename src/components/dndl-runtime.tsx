'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

type DndlWindow = Window & {
  DNDL?: {
    reveal?: (root?: ParentNode) => void;
    motion?: { stagger?: (root?: ParentNode) => void };
  };
};

/**
 * DNDL 的 DOMContentLoaded 初始化只覆盖首屏；App Router 切换后需要重新观察
 * 新出现的 .reveal 节点。这里不重复调用 init()，避免反复注册 camera 监听。
 */
export function DndlRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    let retry = 0;
    let timer = 0;

    const apply = () => {
      const dndl = (window as DndlWindow).DNDL;
      if (!dndl) {
        if (retry++ < 40) timer = window.setTimeout(apply, 50);
        return;
      }
      dndl.reveal?.();
      dndl.motion?.stagger?.();
    };

    timer = window.setTimeout(apply, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return <Script src="/vendor/dndl/js/dndl.js" strategy="afterInteractive" />;
}
