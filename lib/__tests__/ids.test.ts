import { afterEach, describe, expect, it, vi } from 'vitest';
import { newId } from '../ids';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fallbackPattern = /^\d+-[0-9a-f]+$/;

describe('newId', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns unique UUIDs when crypto.randomUUID is available', () => {
    const ids = Array.from({ length: 100 }, () => newId());
    expect(ids.every(id => uuidPattern.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('falls back to a timestamp/random id when randomUUID is missing', () => {
    vi.stubGlobal('crypto', {});
    const ids = Array.from({ length: 100 }, () => newId());
    expect(ids.every(id => fallbackPattern.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('falls back when crypto is undefined', () => {
    vi.stubGlobal('crypto', undefined);
    const ids = Array.from({ length: 10 }, () => newId());
    expect(ids.every(id => fallbackPattern.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
