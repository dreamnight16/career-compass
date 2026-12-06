/**
 * API token storage and header helpers shared by the browser client and tests.
 *
 * The token is a deployment secret. It is kept in sessionStorage (per tab,
 * cleared when the tab closes) and never compiled into the bundle.
 */

export const API_TOKEN_STORAGE_KEY = 'career-compass-api-token';

export type TokenStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function normalizeApiToken(value: string | null | undefined): string | null {
  const token = value?.trim() ?? '';
  return token.length > 0 ? token : null;
}

export function readApiToken(storage: TokenStorage | null | undefined): string | null {
  if (!storage) return null;
  try {
    return normalizeApiToken(storage.getItem(API_TOKEN_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function writeApiToken(storage: TokenStorage | null | undefined, value: string | null): string | null {
  const token = normalizeApiToken(value);
  if (!storage) return token;
  try {
    if (token) storage.setItem(API_TOKEN_STORAGE_KEY, token);
    else storage.removeItem(API_TOKEN_STORAGE_KEY);
  } catch {
    // Private mode or blocked storage: requests still work while the token is
    // entered, but it cannot be remembered across requests.
  }
  return token;
}

export function buildApiHeaders(headers: HeadersInit | undefined, token: string | null | undefined): Headers {
  const result = new Headers(headers);
  const normalized = normalizeApiToken(token);
  if (normalized) result.set('Authorization', `Bearer ${normalized}`);
  return result;
}
