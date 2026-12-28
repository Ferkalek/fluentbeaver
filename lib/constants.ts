export const STORAGE_KEY = 'fluentbeaver-data-v1';
export const LANGUAGE_SETTINGS_KEY = 'fluentbeaver-language-settings-v1';
export const NEW_DECK_DESTINATION = '__new__';
export const SHELL_CACHE_NAME = 'fluentbeaver-shell-v1';
export const LEARNED_LEVEL = 3;
export const REVIEW_WAIT_DAYS = { 1: 0, 2: 1, 3: 3 } as const;
export const DAY_MS = 86400000;
export const FETCH_TIMEOUT_MS = 12000;
export const STUDY_TIMER_SECONDS = 5;

export enum StudyFilter {
  All = 'all',
  Hidden = 'hidden',
  New = 'new',
  Learned = 'learned',
  Scheduled = 'scheduled',
  Waiting = 'waiting',
  Again = 'again',
  InProgress = 'inProgress',
}

export enum StudyMode {
  Normal = 'normal',
  Reverse = 'reverse',
  Timed = 'timed',
}

export enum StudyDirection {
  FrontToBack = 'frontToBack',
  BackToFront = 'backToFront',
}

export enum StudyRating {
  Again = 1,
  Hard = 2,
  Good = 3,
}

export const SHEET_HOSTS: readonly string[] = ['docs.google.com', 'drive.google.com'];

export const AUTHOR_SUPPORT_URLS = {
  koFi: 'https://ko-fi.com/antek64195',
  monobank: 'https://send.monobank.ua/jar/63pcbKoYv8',
} as const;

export type AuthorSupportMethod = keyof typeof AUTHOR_SUPPORT_URLS;
