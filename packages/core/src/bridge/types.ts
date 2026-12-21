/** 네이티브로 전달되는 브릿지 명령 */
export interface BridgeCommand {
  /** 명령 이름 (예: 'share', 'haptic') */
  name: string;
  /** 명령에 함께 전달할 인자 */
  args: unknown[];
  /** 네이티브가 결과를 돌려줄 때 호출할 전역 콜백 함수 이름 */
  callbackName?: string;
}

/** 네이티브에서 호출하는 콜백 형태 */
export interface BridgeCallback<T = unknown> {
  /** 성공 여부 */
  success: boolean;
  /** 성공 시 반환 데이터 */
  data?: T;
  /** 실패 시 에러 메시지 */
  error?: string;
}

/** BridgeClient 초기화 옵션 */
export interface WooferBridgeConfig {
  /**
   * 명령 호출 타임아웃 (밀리초)
   * @default 10000
   */
  timeout?: number;
  /**
   * 네이티브 앱 UA 식별 패턴
   * @default /ReactNative|Woofer(Android|IOS)/
   */
  userAgentPattern?: RegExp;
}

/** window 에 주입된 네이티브 브릿지 객체 */
export interface NativeBridge {
  [command: string]: (...args: unknown[]) => unknown;
}

declare global {
  interface Window {
    Bridge?: NativeBridge;
    Android?: NativeBridge;
    [key: string]: unknown;
  }
}
