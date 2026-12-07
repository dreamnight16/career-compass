import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { hasValidApiToken, parseBearerToken } from '@/lib/api-guard';

describe('parseBearerToken', () => {
  it('parses a standard bearer header', () => {
    expect(parseBearerToken('Bearer secret')).toBe('secret');
  });

  it('accepts a case-insensitive scheme and extra whitespace', () => {
    expect(parseBearerToken('bearer secret')).toBe('secret');
    expect(parseBearerToken('  Bearer   secret  ')).toBe('secret');
  });

  it('rejects missing, malformed and empty headers', () => {
    expect(parseBearerToken(null)).toBeNull();
    expect(parseBearerToken('')).toBeNull();
    expect(parseBearerToken('Basic secret')).toBeNull();
    expect(parseBearerToken('Bearer')).toBeNull();
    expect(parseBearerToken('Bearer    ')).toBeNull();
  });
});

describe('hasValidApiToken', () => {
  it('treats an unset or blank expected token as auth disabled', () => {
    expect(hasValidApiToken(null, undefined)).toBe(true);
    expect(hasValidApiToken('', '   ')).toBe(true);
  });

  it('requires an exact token match when configured', () => {
    expect(hasValidApiToken('Bearer secret', 'secret')).toBe(true);
    expect(hasValidApiToken('bearer secret', 'secret')).toBe(true);
    expect(hasValidApiToken('Bearer wrong', 'secret')).toBe(false);
    expect(hasValidApiToken(null, 'secret')).toBe(false);
  });
});

function makeRequest(headers: Record<string, string>): NextRequest {
  return { headers: new Headers(headers) } as unknown as NextRequest;
}

async function freshGuard(): Promise<typeof import('@/lib/api-guard')> {
  vi.resetModules();
  return import('@/lib/api-guard');
}

describe('enforceApiGuard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fails closed with 503 and one server-side error when production is missing the token', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { enforceApiGuard } = await freshGuard();

    const response = enforceApiGuard(makeRequest({ 'x-forwarded-for': '203.0.113.10' }), {
      apiToken: '',
      nodeEnv: 'production',
    });

    expect(response?.status).toBe(503);
    const body = await response!.json();
    expect(body.success).toBe(false);
    expect(body.error).toContain('API_AUTH_TOKEN');
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('keeps local development usable and warns only once', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { enforceApiGuard } = await freshGuard();

    expect(
      enforceApiGuard(makeRequest({ 'x-forwarded-for': '203.0.113.11' }), {
        apiToken: '',
        nodeEnv: 'development',
      })
    ).toBeNull();
    expect(
      enforceApiGuard(makeRequest({ 'x-forwarded-for': '203.0.113.12' }), {
        apiToken: '',
        nodeEnv: 'test',
      })
    ).toBeNull();

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(String(warnSpy.mock.calls[0]?.[0])).toContain('生产环境将返回 503');
  });

  it('requires the configured token when one is present', async () => {
    const { enforceApiGuard } = await freshGuard();

    const unauthorized = enforceApiGuard(
      makeRequest({ 'x-forwarded-for': '203.0.113.13' }),
      { apiToken: 'secret', nodeEnv: 'production' }
    );
    expect(unauthorized?.status).toBe(401);

    const authorized = enforceApiGuard(
      makeRequest({ authorization: 'Bearer secret', 'x-forwarded-for': '203.0.113.14' }),
      { apiToken: 'secret', nodeEnv: 'production' }
    );
    expect(authorized).toBeNull();
  });
});
