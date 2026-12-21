import type { BridgeCallback, NativeBridge, WooferBridgeConfig } from './types';

const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_UA_PATTERN = /ReactNative|Woofer(Android|IOS)/;

/**
 * 웹→네이티브 명령 호출을 Promise로 래핑하고 콜백 생명주기를 관리합니다.
 *
 * iOS는 `window.Bridge`, Android(구형)는 `window.Android`를 통해 명령을 전달합니다.
 * 네이티브는 등록된 콜백 이름을 호출해 결과를 돌려줍니다.
 */
export class BridgeClient {
  private readonly config: Required<WooferBridgeConfig>;
  private callbackCounter = 0;
  /** 진행 중인 refreshToken Promise — 중복 요청을 하나로 합칩니다 */
  private refreshingPromise: Promise<boolean> | null = null;

  constructor(config?: WooferBridgeConfig) {
    this.config = {
      timeout: config?.timeout ?? DEFAULT_TIMEOUT,
      userAgentPattern: config?.userAgentPattern ?? DEFAULT_UA_PATTERN,
    };
  }

  /**
   * 네이티브 명령을 호출하고 결과를 Promise로 반환합니다.
   *
   * @param command - 네이티브에 등록된 명령 이름
   * @param args - 명령에 전달할 인자
   * @returns 네이티브가 돌려준 결과 타입 T
   * @throws 타임아웃 또는 네이티브 에러 시 reject
   */
  call<T = void>(command: string, ...args: unknown[]): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const bridge = this.getNativeBridge();

      if (!bridge || typeof bridge[command] !== 'function') {
        reject(new Error(`Native command "${command}" is not available`));
        return;
      }

      const callbackName = `__woofer_cb_${command}_${this.callbackCounter++}`;

      const timer = setTimeout(() => {
        this.unregisterCallback(callbackName);
        reject(new Error(`Native command "${command}" timed out after ${this.config.timeout}ms`));
      }, this.config.timeout);

      const cleanup = this.registerCallback(callbackName, (result) => {
        clearTimeout(timer);
        cleanup();

        const cb = result as BridgeCallback<T>;
        if (cb.success) {
          resolve(cb.data as T);
        } else {
          reject(new Error(cb.error ?? `Native command "${command}" failed`));
        }
      });

      bridge[command](...args, callbackName);
    });
  }

  /**
   * 네이티브가 호출할 콜백을 `window`에 전역 등록합니다.
   *
   * @param name - 전역 함수 이름
   * @param handler - 네이티브로부터 받은 결과를 처리하는 함수
   * @returns 등록 해제 함수
   */
  registerCallback(name: string, handler: (result: unknown) => void): () => void {
    window[name] = handler;
    return () => this.unregisterCallback(name);
  }

  /**
   * `window.Bridge`(iOS) 또는 `window.Android`(구형 Android) 객체를 반환합니다.
   * 네이티브 앱 환경이 아니면 null을 반환합니다.
   */
  getNativeBridge(): NativeBridge | null {
    if (window.Bridge && typeof window.Bridge === 'object') {
      return window.Bridge;
    }

    if (window.Android && typeof window.Android === 'object') {
      return window.Android;
    }

    return null;
  }

  /**
   * 동시 다발적인 refreshToken 요청을 하나의 Promise로 합칩니다.
   * 첫 번째 호출자만 실제 네이티브를 호출하고 나머지는 같은 결과를 기다립니다.
   *
   * @returns 토큰 갱신 성공 여부
   */
  refreshToken(): Promise<boolean> {
    if (this.refreshingPromise !== null) {
      return this.refreshingPromise;
    }

    this.refreshingPromise = this.call<boolean>('refreshToken').finally(() => {
      this.refreshingPromise = null;
    });

    return this.refreshingPromise;
  }

  private unregisterCallback(name: string): void {
    delete window[name];
  }
}
