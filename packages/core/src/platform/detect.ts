const DEFAULT_UA_PATTERN = /ReactNative|Woofer(Android|IOS)/;

/**
 * 플랫폼 감지 유틸리티.
 *
 * 모든 함수는 선택적으로 `ua` 문자열을 받습니다.
 * 생략하면 `navigator.userAgent`를 사용합니다 (브라우저 환경 가정).
 */
export const platform = {
  /**
   * Android 환경인지 확인합니다.
   * @param ua - 직접 전달할 UserAgent 문자열 (SSR 등에서 사용)
   */
  isAndroid(ua?: string): boolean {
    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return /Android/i.test(agent);
  },

  /**
   * iOS 환경인지 확인합니다.
   * @param ua - 직접 전달할 UserAgent 문자열 (SSR 등에서 사용)
   */
  isIOS(ua?: string): boolean {
    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return /iPhone|iPad|iPod/i.test(agent);
  },

  /**
   * 네이티브 앱 웹뷰 안에서 실행 중인지 확인합니다.
   * `window.Bridge` 존재 여부 또는 UA 패턴으로 감지합니다.
   * @param ua - 직접 전달할 UserAgent 문자열 (SSR 등에서 사용)
   */
  isInApp(ua?: string): boolean {
    if (typeof window !== 'undefined' && 'Bridge' in window) {
      return true;
    }

    const agent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
    return DEFAULT_UA_PATTERN.test(agent);
  },

  /**
   * 주어진 UA 문자열이 woofer 네이티브 앱 패턴과 일치하는지 확인합니다.
   * @param ua - 검사할 UserAgent 문자열
   * @param pattern - 커스텀 패턴 (기본: `/ReactNative|Woofer(Android|IOS)/`)
   */
  isAppUserAgent(ua: string, pattern?: RegExp): boolean {
    return (pattern ?? DEFAULT_UA_PATTERN).test(ua);
  },
};
