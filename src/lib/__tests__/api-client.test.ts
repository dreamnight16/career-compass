import { describe, expect, it, vi } from 'vitest';
import { apiFetch } from '@/lib/api-client';
import { API_TOKEN_STORAGE_KEY } from '@/lib/api-token';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
  };
}

function jsonResponse(status: number): Response {
  return new Response(JSON.stringify({ success: status < 400 }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function authOf(init: RequestInit | undefined): string | null {
  return new Headers(init?.headers).get('authorization');
}

describe('apiFetch token contract', () => {
  it('does not prompt or add a header when no token is stored and auth is disabled', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(200));
    const askForToken = vi.fn(() => 'unused');
    const response = await apiFetch('/api/chat', {}, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage: memoryStorage(),
      askForToken,
    });

    expect(response.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(askForToken).not.toHaveBeenCalled();
    expect(authOf(fetchImpl.mock.calls[0][1])).toBeNull();
  });

  it('sends a stored token on the first request', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(200));
    const askForToken = vi.fn(() => 'unused');
    await apiFetch('/api/chat', {}, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage: memoryStorage({ [API_TOKEN_STORAGE_KEY]: 'stored' }),
      askForToken,
    });

    expect(askForToken).not.toHaveBeenCalled();
    expect(authOf(fetchImpl.mock.calls[0][1])).toBe('Bearer stored');
  });

  it('prompts after 401, stores the token per tab, and retries once', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(200));
    const storage = memoryStorage();
    const response = await apiFetch('/api/chat', { method: 'POST', body: '{}' }, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage,
      askForToken: () => '  secret  ',
    });

    expect(response.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(authOf(fetchImpl.mock.calls[0][1])).toBeNull();
    expect(authOf(fetchImpl.mock.calls[1][1])).toBe('Bearer secret');
    expect(storage.getItem(API_TOKEN_STORAGE_KEY)).toBe('secret');
  });

  it('returns the 401 without retrying when the user cancels', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => jsonResponse(401));
    const response = await apiFetch('/api/chat', {}, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage: memoryStorage(),
      askForToken: () => null,
    });

    expect(response.status).toBe(401);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('drops a rejected stored token before asking for a replacement', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(200));
    const storage = memoryStorage({ [API_TOKEN_STORAGE_KEY]: 'stale' });
    const response = await apiFetch('/api/chat', {}, {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      storage,
      askForToken: () => 'fresh',
    });

    expect(response.status).toBe(200);
    expect(authOf(fetchImpl.mock.calls[0][1])).toBe('Bearer stale');
    expect(authOf(fetchImpl.mock.calls[1][1])).toBe('Bearer fresh');
    expect(storage.getItem(API_TOKEN_STORAGE_KEY)).toBe('fresh');
  });
});
