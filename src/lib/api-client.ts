'use client';

/**
 * Fetch wrapper for the guarded API routes.
 *
 * The server only enables auth when API_AUTH_TOKEN is set. A deployment that
 * does so is expected to hand the token to its users out of band. On the first
 * 401 the browser asks for it, stores it in sessionStorage, and retries once;
 * that keeps the no-token local mode unchanged for deployments without a token.
 */

import {
  buildApiHeaders,
  normalizeApiToken,
  readApiToken,
  writeApiToken,
  type TokenStorage,
} from './api-token';

const TOKEN_PROMPT =
  '此部署启用了 API 鉴权。请输入部署方提供的访问令牌。它只保存在当前标签页，关闭标签页即清除。';

export type ApiFetchOptions = {
  fetchImpl?: typeof fetch;
  storage?: TokenStorage | null;
  askForToken?: () => string | null;
};

function browserSessionStorage(): TokenStorage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function promptForApiToken(): string | null {
  try {
    if (typeof window === 'undefined' || typeof window.prompt !== 'function') return null;
    return window.prompt(TOKEN_PROMPT);
  } catch {
    return null;
  }
}

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: ApiFetchOptions = {}
): Promise<Response> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const storage = options.storage === undefined ? browserSessionStorage() : options.storage;
  const askForToken = options.askForToken ?? promptForApiToken;

  const currentToken = readApiToken(storage);
  const first = await fetchImpl(input, {
    ...init,
    headers: buildApiHeaders(init.headers, currentToken),
  });
  if (first.status !== 401) return first;

  // A remembered token can be stale after a deployment rotates it. Drop it
  // before asking again so the user is not stuck retrying a bad value.
  if (currentToken) writeApiToken(storage, null);

  const entered = normalizeApiToken(askForToken());
  if (!entered) return first;

  writeApiToken(storage, entered);
  return fetchImpl(input, {
    ...init,
    headers: buildApiHeaders(init.headers, entered),
  });
}
