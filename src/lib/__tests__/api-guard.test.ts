import { describe, expect, it } from 'vitest';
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
