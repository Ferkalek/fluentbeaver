import { describe, expect, it } from 'vitest';
import { getInstallPlatform } from '../install';

describe('getInstallPlatform', () => {
  it('detects iPhone and iPad', () => {
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
      }),
    ).toBe('iphone');
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
      }),
    ).toBe('iphone');
  });

  it('detects iPadOS desktop-mode user agents', () => {
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148',
        maxTouchPoints: 5,
      }),
    ).toBe('iphone');
  });

  it('detects Android', () => {
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36',
      }),
    ).toBe('android');
  });

  it('falls back to desktop', () => {
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        maxTouchPoints: 0,
      }),
    ).toBe('desktop');
    expect(
      getInstallPlatform({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      }),
    ).toBe('desktop');
  });
});
