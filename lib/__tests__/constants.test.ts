import { describe, expect, it } from 'vitest';
import {
  DAY_MS,
  FETCH_TIMEOUT_MS,
  LEARNED_LEVEL,
  REVIEW_WAIT_DAYS,
  SHEET_HOSTS,
  SHELL_CACHE_NAME,
  STUDY_TIMER_SECONDS,
  STORAGE_KEY,
  LANGUAGE_SETTINGS_KEY,
} from '../constants';

describe('constants', () => {
  it('keeps runtime values unchanged', () => {
    expect(STORAGE_KEY).toBe('fluentbeaver-data-v1');
    expect(LANGUAGE_SETTINGS_KEY).toBe('fluentbeaver-language-settings-v1');
    expect(SHELL_CACHE_NAME).toBe('fluentbeaver-shell-v1');
    expect(LEARNED_LEVEL).toBe(3);
    expect(REVIEW_WAIT_DAYS).toEqual({ 1: 0, 2: 1, 3: 3 });
    expect(DAY_MS).toBe(86400000);
    expect(FETCH_TIMEOUT_MS).toBe(12000);
    expect(STUDY_TIMER_SECONDS).toBe(3);
    expect(SHEET_HOSTS).toEqual(['docs.google.com', 'drive.google.com']);
  });
});
