'use client';

import Script from 'next/script';

/** 3.0 固定层脚本自行初始化；App Router 只需要注入一次。 */
export function DndlRuntime() {
  return <Script src="/vendor/dndl3/js/dndl.js" strategy="afterInteractive" />;
}
