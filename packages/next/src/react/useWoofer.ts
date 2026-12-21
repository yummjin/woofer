'use client';

import { platform } from '@woofer/core';

import { useWooferContext } from './WooferProvider';

/**
 * 현재 플랫폼 정보와 네이티브 앱 여부를 반환합니다.
 *
 * @returns platform 유틸리티와 isInApp 플래그
 *
 * @example
 * const { isInApp, platform } = useWoofer();
 * if (isInApp) { ... }
 */
export function useWoofer(): {
  platform: typeof platform;
  isInApp: boolean;
} {
  const { isInApp, platform: p } = useWooferContext();
  return { isInApp, platform: p };
}
