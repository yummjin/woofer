'use client';

import type { BridgeClient } from '../bridge/BridgeClient';

import { useWooferContext } from './WooferProvider';

/**
 * Returns the BridgeClient instance.
 *
 * Shares the singleton instance created by WooferProvider.
 *
 * @returns BridgeClient instance
 *
 * @example
 * const bridge = useBridge();
 * await bridge.call('haptic', 'light');
 */
export function useBridge(): BridgeClient {
  return useWooferContext().bridge;
}
