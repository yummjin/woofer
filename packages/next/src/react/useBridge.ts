'use client';

import type { BridgeClient } from '@woofer/core';

import { useWooferContext } from './WooferProvider';

/**
 * BridgeClient 인스턴스를 반환합니다.
 *
 * WooferProvider가 생성한 싱글톤 인스턴스를 공유합니다.
 *
 * @returns BridgeClient 인스턴스
 *
 * @example
 * const bridge = useBridge();
 * await bridge.call('haptic', 'light');
 */
export function useBridge(): BridgeClient {
  return useWooferContext().bridge;
}
