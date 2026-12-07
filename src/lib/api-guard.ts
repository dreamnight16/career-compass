import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types';

/**
 * 轻量级 API 防护：Bearer token 鉴权 + 内存 IP 限流。
 *
 * - 鉴权：设置环境变量 `API_AUTH_TOKEN` 后，所有请求必须携带
 *   `Authorization: Bearer <token>`，否则返回 401。生产环境（NODE_ENV=production）
 *   未设置时返回 503，避免付费 AI 路由在公网裸奔；其他环境放行但输出一次明确警告，
 *   便于本地开发。浏览器端在首次 401 时提示用户输入该令牌，存于 sessionStorage
 *   （每个标签页独立），见 src/lib/api-client.ts。令牌不应通过 NEXT_PUBLIC_* 或提交的
 *   配置文件下发。
 * - 限流：同一 IP 在滑动窗口内超过上限返回 429。
 *
 * 注意：内存实现仅在单实例部署下有效；多实例/Serverless 场景各自计数、冷启动重置，
 * 需要全局限流时请在平台/网关层实现。x-forwarded-for 仅在可信反向代理后可信。
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 分钟滑动窗口
const RATE_LIMIT_MAX = 30; // 每窗口最多请求数
const MISSING_TOKEN_MESSAGE = '服务未配置 API 鉴权（API_AUTH_TOKEN 缺失），请检查服务端环境变量。';

// 缺配置告警只发一次，避免每个请求刷日志。
let missingTokenWarned = false;

function warnMissingToken(isProduction: boolean): void {
  if (missingTokenWarned) return;
  missingTokenWarned = true;
  const message = isProduction
    ? '[api-guard] API_AUTH_TOKEN 未配置：生产环境拒绝 API 请求（503）。请在部署平台配置服务端环境变量。'
    : '[api-guard] API_AUTH_TOKEN 未配置：仅本地开发放行鉴权；生产环境将返回 503。';
  if (isProduction) console.error(message);
  else console.warn(message);
}

// IP -> 该窗口内最近的请求时间戳（毫秒）
const requestTimestamps = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (requestTimestamps.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT_MAX) {
    requestTimestamps.set(ip, recent);
    return true;
  }

  recent.push(now);
  requestTimestamps.set(ip, recent);

  // 定期清理过期 IP，避免内存无限增长
  if (requestTimestamps.size > 1000) {
    for (const [key, times] of requestTimestamps) {
      const alive = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (alive.length === 0) requestTimestamps.delete(key);
      else requestTimestamps.set(key, alive);
    }
  }

  return false;
}

/**
 * 解析 Bearer 头。方案名大小写不敏感，允许方案名后多个空格；空令牌返回 null。
 * 独立导出便于单测，不依赖 NextRequest。
 */
export function parseBearerToken(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer[ \t]+(.+)$/i.exec(header.trim());
  const token = match?.[1]?.trim() ?? '';
  return token.length > 0 ? token : null;
}

/**
 * 比较请求头与已配置的令牌。expected 为空时返回 true，仅为兼容纯比较语义；
 * 生产环境缺配置的拒绝策略在 enforceApiGuard 中处理。
 * 对比保持简单字符串相等；令牌由调用方通过 TLS 传输，不在此层处理。
 */
export function hasValidApiToken(
  header: string | null,
  expected: string | null | undefined
): boolean {
  const token = expected?.trim() ?? '';
  if (!token) return true;
  return parseBearerToken(header) === token;
}

/** 显式注入鉴权配置；省略时读取 process.env，测试可据此覆盖环境。 */
export interface ApiGuardConfig {
  apiToken?: string | null;
  nodeEnv?: string | null;
}

/**
 * 校验请求的鉴权与限流。
 * 生产环境缺 API_AUTH_TOKEN 时返回 503（服务未配置）；其他环境放行并只警告一次。
 * 未通过时返回对应的 NextResponse（401/429/503），通过时返回 null 表示放行。
 */
export function enforceApiGuard<T>(
  request: NextRequest,
  config: ApiGuardConfig = {}
): NextResponse<ApiResponse<T>> | null {
  const rawToken = config.apiToken !== undefined ? config.apiToken : process.env.API_AUTH_TOKEN;
  const token = rawToken?.trim() ?? '';
  const nodeEnv = config.nodeEnv !== undefined ? config.nodeEnv : process.env.NODE_ENV;

  if (!token) {
    const isProduction = nodeEnv === 'production';
    warnMissingToken(isProduction);
    if (isProduction) {
      return NextResponse.json<ApiResponse<T>>(
        { success: false, error: MISSING_TOKEN_MESSAGE },
        { status: 503 }
      );
    }
  } else if (!hasValidApiToken(request.headers.get('authorization'), token)) {
    return NextResponse.json<ApiResponse<T>>({ success: false, error: '未授权' }, { status: 401 });
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json<ApiResponse<T>>(
      { success: false, error: '请求过于频繁，请稍后再试' },
      { status: 429 }
    );
  }

  return null;
}
