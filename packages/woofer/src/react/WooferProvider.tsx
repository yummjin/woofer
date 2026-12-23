'use client';

import React, { createContext, useContext, useMemo } from 'react';

import { BridgeClient } from '../bridge/BridgeClient';
import type { WooferBridgeConfig } from '../bridge/types';
import { platform } from '../platform/detect';

/** WooferProvider configuration */
export interface WooferConfig {
  /**
   * BridgeClient initialization options
   */
  bridgeConfig?: WooferBridgeConfig;
  /**
   * UA pattern for identifying the native app (regex string).
   * Accepted as a string so it can be passed as a prop from a Server Component.
   * @default 'ReactNative|Woofer(Android|IOS)'
   */
  userAgentPattern?: string;
}

interface WooferContextValue {
  bridge: BridgeClient;
  isInApp: boolean;
  platform: typeof platform;
}

const WooferContext = createContext<WooferContextValue | null>(null);

/**
 * Context Provider that exposes woofer functionality to child components.
 *
 * Shares the BridgeClient instance and platform detection result.
 * Place once at the app root layout.
 *
 * @example
 * // app/layout.tsx
 * <WooferProvider config={{ userAgentPattern: 'MyApp(Android|IOS)' }}>
 *   {children}
 * </WooferProvider>
 */
export function WooferProvider({
  config,
  children,
}: {
  config?: WooferConfig;
  children: React.ReactNode;
}): React.JSX.Element {
  const value = useMemo<WooferContextValue>(() => {
    const uaPattern = config?.userAgentPattern
      ? new RegExp(config.userAgentPattern)
      : undefined;
    const bridge = new BridgeClient({ ...config?.bridgeConfig, userAgentPattern: uaPattern });
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isInApp = platform.isInApp(ua, uaPattern);

    return { bridge, isInApp, platform };
  }, [config?.bridgeConfig?.timeout, config?.userAgentPattern]);

  return <WooferContext.Provider value={value}>{children}</WooferContext.Provider>;
}

/** @internal Hook to access WooferContext */
export function useWooferContext(): WooferContextValue {
  const ctx = useContext(WooferContext);

  if (!ctx) {
    throw new Error('useWoofer / useBridge must be used inside a WooferProvider.');
  }

  return ctx;
}
