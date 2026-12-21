'use client';

import React, { createContext, useContext, useMemo } from 'react';

import { BridgeClient, platform } from '@woofer/core';
import type { WooferBridgeConfig } from '@woofer/core';

/** WooferProvider 설정 */
export interface WooferConfig {
  /**
   * BridgeClient 초기화 옵션
   */
  bridgeConfig?: WooferBridgeConfig;
  /**
   * 네이티브 앱 UA 식별 패턴 (정규식 문자열)
   * Server Component에서 prop으로 전달할 수 있도록 string으로 받습니다.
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
 * woofer 기능을 하위 컴포넌트에 제공하는 Context Provider.
 *
 * BridgeClient 인스턴스와 플랫폼 감지 결과를 공유합니다.
 * 앱 루트 layout에 한 번만 배치합니다.
 *
 * @example
 * // app/layout.tsx
 * <WooferProvider config={{ userAgentPattern: /MyApp(Android|IOS)/ }}>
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
    const isInApp = platform.isInApp(ua);

    return { bridge, isInApp, platform };
  }, [config?.bridgeConfig, config?.userAgentPattern]);

  return <WooferContext.Provider value={value}>{children}</WooferContext.Provider>;
}

/** @internal WooferContext 접근 훅 */
export function useWooferContext(): WooferContextValue {
  const ctx = useContext(WooferContext);

  if (!ctx) {
    throw new Error('useWoofer / useBridge는 WooferProvider 하위에서만 사용할 수 있습니다.');
  }

  return ctx;
}
