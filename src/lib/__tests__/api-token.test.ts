import { describe, expect, it } from 'vitest';
import {
  API_TOKEN_STORAGE_KEY,
  buildApiHeaders,
  normalizeApiToken,
  readApiToken,
  writeApiToken,
} from '@/lib/api-token';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
    removeItem: (key: string) => { data.delete(key); },
    dump: () => Object.fromEntries(data),
  };
}

describe('normalizeApiToken', () => {
  it('trims and rejects empty values', () => {
    expect(normalizeApiToken('  token  ')).toBe('token');
    expect(normalizeApiToken('')).toBeNull();
    expect(normalizeApiToken('   ')).toBeNull();
    expect(normalizeApiToken(null)).toBeNull();
    expect(normalizeApiToken(undefined)).toBeNull();
  });
});

describe('buildApiHeaders', () => {
  it('keeps existing headers when no token is configured', () => {
    const headers = buildApiHeaders({ 'Content-Type': 'application/json' }, null);
    expect(headers.get('content-type')).toBe('application/json');
    expect(headers.get('authorization')).toBeNull();
  });

  it('adds a trimmed bearer token without dropping other headers', () => {
    const headers = buildApiHeaders({ 'Content-Type': 'application/json' }, '  secret  ');
    expect(headers.get('authorization')).toBe('Bearer secret');
    expect(headers.get('content-type')).toBe('application/json');
  });
});

describe('per-tab token storage', () => {
  it('reads, writes and clears the token', () => {
    const storage = memoryStorage();
    expect(readApiToken(storage)).toBeNull();

    writeApiToken(storage, ' secret ');
    expect(storage.getItem(API_TOKEN_STORAGE_KEY)).toBe('secret');
    expect(readApiToken(storage)).toBe('secret');

    writeApiToken(storage, '   ');
    expect(storage.getItem(API_TOKEN_STORAGE_KEY)).toBeNull();
    expect(readApiToken(storage)).toBeNull();
  });

  it('survives blocked storage without losing the in-memory token', () => {
    const blocked = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
      removeItem: () => { throw new Error('blocked'); },
    };

    expect(readApiToken(blocked)).toBeNull();
    expect(writeApiToken(blocked, 'secret')).toBe('secret');
  });
});
