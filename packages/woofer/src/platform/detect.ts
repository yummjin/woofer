export const DEFAULT_UA_PATTERN = /ReactNative|Woofer(Android|IOS)/;

function getUA(ua?: string): string {
  return ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
}

export const platform = {
  isAndroid(ua?: string): boolean {
    return /Android/i.test(getUA(ua));
  },

  isIOS(ua?: string): boolean {
    return /iPhone|iPad|iPod/i.test(getUA(ua));
  },

  isInApp(ua?: string, pattern?: RegExp): boolean {
    if (typeof window !== 'undefined' && 'WooferBridge' in window) {
      return true;
    }
    return (pattern ?? DEFAULT_UA_PATTERN).test(getUA(ua));
  },

  isAppUserAgent(ua: string, pattern?: RegExp): boolean {
    return (pattern ?? DEFAULT_UA_PATTERN).test(ua);
  },
};
