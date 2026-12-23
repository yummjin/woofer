'use client';

import { platform } from '../platform/detect';

import { useWooferContext } from './WooferProvider';

/**
 * Returns current platform info and whether the user is inside a native app.
 *
 * @returns platform utilities and isInApp flag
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
