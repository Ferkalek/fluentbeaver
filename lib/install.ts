export type InstallPlatform = 'iphone' | 'android' | 'desktop';

export type UserAgentInfo = {
  userAgent: string;
  maxTouchPoints?: number;
};

export function getInstallPlatform(info: UserAgentInfo): InstallPlatform {
  if (/iPhone|iPad|iPod/i.test(info.userAgent)) return 'iphone';
  if (/Macintosh/i.test(info.userAgent) && (info.maxTouchPoints ?? 0) > 1) return 'iphone';
  if (/Android/i.test(info.userAgent)) return 'android';
  return 'desktop';
}
