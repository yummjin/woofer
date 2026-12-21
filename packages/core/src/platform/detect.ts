const DEFAULT_UA_PATTERN = /ReactNative|Woofer(Android|IOS)/;

export const platform = {
  isAndroid(ua?: string): boolean {
    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return /Android/i.test(agent);
  },

  isIOS(ua?: string): boolean {
    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return /iPhone|iPad|iPod/i.test(agent);
  },

  isInApp(ua?: string): boolean {
    if (typeof window !== 'undefined' && 'WooferBridge' in window) {
      return true;
    }
    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return DEFAULT_UA_PATTERN.test(agent);
  },

  isAppUserAgent(ua: string, pattern?: RegExp): boolean {
    return (pattern ?? DEFAULT_UA_PATTERN).test(ua);
  },
};
